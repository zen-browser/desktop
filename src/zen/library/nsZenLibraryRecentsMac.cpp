/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#include "nsZenLibraryRecents.h"

#include <CoreServices/CoreServices.h>
#include <dispatch/dispatch.h>
#include <sys/stat.h>

#include <algorithm>
#include <utility>

#include "mozilla/Maybe.h"
#include "nsPrintfCString.h"
#include "nsTHashMap.h"

namespace zen {

namespace {

constexpr int32_t kWindowDays[] = {7, 30, 365, 0};

nsString StringFromCF(CFStringRef aString) {
  nsString result;
  if (!aString) {
    return result;
  }
  CFIndex length = CFStringGetLength(aString);
  result.SetLength(length);
  CFStringGetCharacters(aString, CFRangeMake(0, length),
                        reinterpret_cast<UniChar*>(result.BeginWriting()));
  return result;
}

int64_t MillisecondsFromCFDate(CFTypeRef aValue) {
  if (!aValue || CFGetTypeID(aValue) != CFDateGetTypeID()) {
    return 0;
  }
  CFAbsoluteTime time = CFDateGetAbsoluteTime(static_cast<CFDateRef>(aValue));
  return static_cast<int64_t>((time + kCFAbsoluteTimeIntervalSince1970) * 1000);
}

class RecentsFilter {
 public:
  RecentsFilter(const nsAString& aHome, const nsTArray<nsString>& aExtensions)
      : mHome(aHome), mExtensions(aExtensions) {
    if (!StringEndsWith(mHome, u"/"_ns)) {
      mHome.Append(u'/');
    }
  }

  const nsTArray<nsString>& Extensions() const { return mExtensions; }

  bool Accepts(const nsAString& aPath) {
    if (!StringBeginsWith(aPath, mHome)) {
      return false;
    }
    const nsDependentSubstring relative = Substring(aPath, mHome.Length());
    int32_t start = 0;
    bool first = true;
    while (true) {
      int32_t slash = relative.FindChar(u'/', start);
      if (slash == kNotFound) {
        break;
      }
      const nsDependentSubstring folder =
          Substring(relative, start, slash - start);
      if (IsSkippedFolder(folder) ||
          (first && folder.EqualsLiteral("Library"))) {
        return false;
      }
      first = false;
      start = slash + 1;
    }
    const nsDependentSubstring leafName = Substring(relative, start);
    if (leafName.IsEmpty() || leafName.First() == u'.' ||
        !HasWantedExtension(leafName, mExtensions)) {
      return false;
    }
    if (start == 0) {
      return true;
    }
    return !IsInsideRepository(Substring(aPath, 0, mHome.Length() + start - 1));
  }

 private:
  static bool IsSkippedFolder(const nsAString& aName) {
    return aName.IsEmpty() || aName.First() == u'.' ||
           aName.RFindChar(u'.') > 0 || aName.LowerCaseEqualsLiteral("cache") ||
           aName.LowerCaseEqualsLiteral("caches") ||
           aName.LowerCaseEqualsLiteral("node_modules");
  }

  bool IsInsideRepository(const nsAString& aFolder) {
    nsTArray<nsString> visited;
    nsString folder(aFolder);
    bool inside = false;
    while (folder.Length() >= mHome.Length()) {
      if (mozilla::Maybe<bool> known = mRepositories.MaybeGet(folder)) {
        inside = *known;
        break;
      }
      visited.AppendElement(folder);
      nsAutoString marker(folder);
      marker.AppendLiteral(u"/.git");
      struct stat info;
      if (stat(NS_ConvertUTF16toUTF8(marker).get(), &info) == 0) {
        inside = true;
        break;
      }
      int32_t slash = folder.RFindChar(u'/');
      if (slash <= 0) {
        break;
      }
      folder.Truncate(slash);
    }
    for (const nsString& path : visited) {
      mRepositories.InsertOrUpdate(path, inside);
    }
    return inside;
  }

  nsString mHome;
  const nsTArray<nsString>& mExtensions;
  nsTHashMap<nsStringHashKey, bool> mRepositories;
};

constexpr const char* kMediaPredicate =
    "((kMDItemContentTypeTree == \"public.image\" || "
    "kMDItemContentTypeTree == \"public.movie\") && "
    "kMDItemContentType != \"public.mpeg-2-transport-stream\" && "
    "kMDItemContentType != \"public.avchd-mpeg-2-transport-stream\")";

constexpr const char* kDocumentPredicate =
    "kMDItemContentTypeTree == \"com.adobe.pdf\" || "
    "kMDItemContentTypeTree == \"public.composite-content\" || "
    "kMDItemContentTypeTree == \"public.spreadsheet\" || "
    "kMDItemContentTypeTree == \"public.presentation\" || "
    "kMDItemContentType == \"public.rtf\" || "
    "kMDItemContentType == \"public.plain-text\" || "
    "kMDItemContentType == \"net.daringfireball.markdown\" || "
    "kMDItemContentType == \"public.comma-separated-values-text\" || "
    "kMDItemContentType == \"org.idpf.epub-container\"";

nsAutoCString KindPredicate(const nsTArray<nsString>& aExtensions) {
  nsAutoCString text("(");
  text.Append(kMediaPredicate);
  if (aExtensions.Contains(u"pdf"_ns)) {
    text.AppendLiteral(" || ");
    text.Append(kDocumentPredicate);
  }
  text.AppendLiteral(")");
  return text;
}

MDQueryRef CreateQuery(const nsACString& aText, CFArrayRef aSorting) {
  CFStringRef queryString = CFStringCreateWithBytes(
      kCFAllocatorDefault, reinterpret_cast<const UInt8*>(aText.BeginReading()),
      aText.Length(), kCFStringEncodingUTF8, false);
  if (!queryString) {
    return nullptr;
  }
  MDQueryRef query =
      MDQueryCreate(kCFAllocatorDefault, queryString, nullptr, aSorting);
  CFRelease(queryString);
  if (!query) {
    return nullptr;
  }
  const void* scopeKeys[] = {kMDQueryScopeHome};
  CFArrayRef scopes =
      CFArrayCreate(kCFAllocatorDefault, scopeKeys, 1, &kCFTypeArrayCallBacks);
  MDQuerySetSearchScope(query, scopes, 0);
  CFRelease(scopes);
  return query;
}

nsString PathOfItem(MDItemRef aItem) {
  auto pathRef =
      static_cast<CFStringRef>(MDItemCopyAttribute(aItem, kMDItemPath));
  nsString path = StringFromCF(pathRef);
  if (pathRef) {
    CFRelease(pathRef);
  }
  return path;
}

mozilla::Maybe<RecentFile> ReadRecentFile(nsString&& aPath, CFTypeRef aAdded,
                                          RecentsFilter& aFilter) {
  if (aPath.IsEmpty() || !aFilter.Accepts(aPath)) {
    return mozilla::Nothing();
  }
  struct stat info;
  if (lstat(NS_ConvertUTF16toUTF8(aPath).get(), &info) != 0 ||
      !S_ISREG(info.st_mode)) {
    return mozilla::Nothing();
  }
  RecentFile found;
  found.mPath = std::move(aPath);
  found.mAdded = MillisecondsFromCFDate(aAdded);
  if (!found.mAdded) {
    found.mAdded = static_cast<int64_t>(info.st_birthtimespec.tv_sec) * 1000;
  }
  found.mSize = info.st_size;
#if defined(SF_DATALESS)
  found.mCloudPlaceholder = (info.st_flags & SF_DATALESS) != 0;
#endif
  return mozilla::Some(std::move(found));
}

void QueryWindow(int32_t aDays, int32_t aSkippedDays, RecentsFilter& aFilter,
                 uint32_t aMaxItems, nsTArray<RecentFile>& aFound) {
  nsAutoCString text(KindPredicate(aFilter.Extensions()));
  if (aDays > 0) {
    text.Append(
        nsPrintfCString(" && kMDItemDateAdded >= $time.today(-%d)", aDays));
  }
  if (aSkippedDays > 0) {
    text.Append(nsPrintfCString(" && kMDItemDateAdded < $time.today(-%d)",
                                aSkippedDays));
  }
  const void* sortKeys[] = {kMDItemDateAdded};
  CFArrayRef sorting =
      CFArrayCreate(kCFAllocatorDefault, sortKeys, 1, &kCFTypeArrayCallBacks);
  MDQueryRef query = CreateQuery(text, sorting);
  CFRelease(sorting);
  if (!query) {
    return;
  }

  if (MDQueryExecute(query, kMDQuerySynchronous)) {
    CFIndex count = MDQueryGetResultCount(query);
    for (CFIndex i = count - 1; i >= 0 && aFound.Length() < aMaxItems; --i) {
      auto item = static_cast<MDItemRef>(
          const_cast<void*>(MDQueryGetResultAtIndex(query, i)));
      if (!item) {
        continue;
      }
      mozilla::Maybe<RecentFile> found = ReadRecentFile(
          PathOfItem(item),
          MDQueryGetAttributeValueOfResultAtIndex(query, kMDItemDateAdded, i),
          aFilter);
      if (found) {
        aFound.AppendElement(found.extract());
      }
    }
  }
  CFRelease(query);
}

}  // namespace

void FindRecentFiles(const nsAString& aHome,
                     const nsTArray<nsString>& aExtensions, uint32_t aMaxItems,
                     nsTArray<RecentFile>& aFound) {
  RecentsFilter filter(aHome, aExtensions);
  int32_t skippedDays = 0;
  for (int32_t days : kWindowDays) {
    QueryWindow(days, skippedDays, filter, aMaxItems, aFound);
    if (aFound.Length() >= aMaxItems) {
      break;
    }
    skippedDays = days;
  }
  std::stable_sort(aFound.begin(), aFound.end(),
                   [](const RecentFile& aLeft, const RecentFile& aRight) {
                     return aLeft.mAdded > aRight.mAdded;
                   });
}

struct RecentsWatch::State {
  State(const nsAString& aHome, nsTArray<nsString>&& aExtensions,
        Listener&& aListener)
      : mExtensions(std::move(aExtensions)),
        mFilter(aHome, mExtensions),
        mListener(std::move(aListener)) {}

  void Consider(MDItemRef aItem, nsTArray<RecentFile>& aAdded,
                nsTArray<nsString>& aRemoved) {
    nsString path = PathOfItem(aItem);
    CFTypeRef addedDate = MDItemCopyAttribute(aItem, kMDItemDateAdded);
    mozilla::Maybe<RecentFile> found =
        ReadRecentFile(nsString(path), addedDate, mFilter);
    if (addedDate) {
      CFRelease(addedDate);
    }
    mozilla::Maybe<nsString> known = mKnown.MaybeGet(aItem);
    if (known && found && *known == found->mPath) {
      return;
    }
    if (known) {
      Forget(aItem, aRemoved);
    }
    if (found) {
      CFRetain(aItem);
      mKnown.InsertOrUpdate(aItem, found->mPath);
      aAdded.AppendElement(found.extract());
    }
  }

  void Forget(MDItemRef aItem, nsTArray<nsString>& aRemoved) {
    if (auto entry = mKnown.Extract(aItem)) {
      aRemoved.AppendElement(std::move(*entry));
      CFRelease(aItem);
    }
  }

  void ConsiderAll(CFArrayRef aItems, bool aRemoving,
                   nsTArray<RecentFile>& aAdded, nsTArray<nsString>& aRemoved) {
    if (!aItems) {
      return;
    }
    for (CFIndex i = 0, count = CFArrayGetCount(aItems); i < count; ++i) {
      auto item = static_cast<MDItemRef>(
          const_cast<void*>(CFArrayGetValueAtIndex(aItems, i)));
      if (!item) {
        continue;
      }
      if (aRemoving) {
        Forget(item, aRemoved);
      } else {
        Consider(item, aAdded, aRemoved);
      }
    }
  }

  void Close() {
    if (mQuery) {
      CFNotificationCenterRemoveEveryObserver(
          CFNotificationCenterGetLocalCenter(), this);
      MDQueryStop(mQuery);
      CFRelease(mQuery);
      mQuery = nullptr;
    }
    for (const void* item : mKnown.Keys()) {
      CFRelease(item);
    }
    mKnown.Clear();
    mListener = nullptr;
  }

  nsTArray<nsString> mExtensions;
  RecentsFilter mFilter;
  Listener mListener;
  MDQueryRef mQuery = nullptr;
  dispatch_queue_t mQueue = nullptr;
  nsTHashMap<nsPtrHashKey<const void>, nsString> mKnown;
};

namespace {

void OnQueryNotification(CFNotificationCenterRef, void* aObserver,
                         CFNotificationName aName, const void* aObject,
                         CFDictionaryRef aInfo) {
  auto* state = static_cast<RecentsWatch::State*>(aObserver);
  if (!state->mListener || aObject != state->mQuery) {
    return;
  }
  nsTArray<RecentFile> added;
  nsTArray<nsString> removed;
  if (CFEqual(aName, kMDQueryDidFinishNotification)) {
    for (CFIndex i = 0, count = MDQueryGetResultCount(state->mQuery); i < count;
         ++i) {
      auto item = static_cast<MDItemRef>(
          const_cast<void*>(MDQueryGetResultAtIndex(state->mQuery, i)));
      if (item) {
        state->Consider(item, added, removed);
      }
    }
  } else if (aInfo) {
    state->ConsiderAll(static_cast<CFArrayRef>(CFDictionaryGetValue(
                           aInfo, kMDQueryUpdateAddedItems)),
                       false, added, removed);
    state->ConsiderAll(static_cast<CFArrayRef>(CFDictionaryGetValue(
                           aInfo, kMDQueryUpdateChangedItems)),
                       false, added, removed);
    state->ConsiderAll(static_cast<CFArrayRef>(CFDictionaryGetValue(
                           aInfo, kMDQueryUpdateRemovedItems)),
                       true, added, removed);
  }
  if (!added.IsEmpty() || !removed.IsEmpty()) {
    state->mListener(std::move(added), std::move(removed));
  }
}

void CloseOnQueue(void* aState) {
  static_cast<RecentsWatch::State*>(aState)->Close();
}

}  // namespace

RecentsWatch::RecentsWatch(mozilla::UniquePtr<State> aState)
    : mState(std::move(aState)) {}

RecentsWatch::~RecentsWatch() { Stop(); }

already_AddRefed<RecentsWatch> RecentsWatch::Start(
    const nsAString& aHome, nsTArray<nsString>&& aExtensions,
    Listener&& aListener) {
  mozilla::UniquePtr<State> state(
      new State(aHome, std::move(aExtensions), std::move(aListener)));
  nsAutoCString text(KindPredicate(state->mExtensions));
  text.AppendLiteral(" && kMDItemDateAdded >= $time.now(-60)");
  state->mQuery = CreateQuery(text, nullptr);
  if (!state->mQuery) {
    return nullptr;
  }
  state->mQueue =
      dispatch_queue_create("zen.library.recents", DISPATCH_QUEUE_SERIAL);
  MDQuerySetDispatchQueue(state->mQuery, state->mQueue);
  CFNotificationCenterRef center = CFNotificationCenterGetLocalCenter();
  CFNotificationCenterAddObserver(
      center, state.get(), OnQueryNotification, kMDQueryDidFinishNotification,
      state->mQuery, CFNotificationSuspensionBehaviorDeliverImmediately);
  CFNotificationCenterAddObserver(
      center, state.get(), OnQueryNotification, kMDQueryDidUpdateNotification,
      state->mQuery, CFNotificationSuspensionBehaviorDeliverImmediately);
  RefPtr<RecentsWatch> watch = new RecentsWatch(std::move(state));
  if (!MDQueryExecute(watch->mState->mQuery, kMDQueryWantsUpdates)) {
    watch->Stop();
    return nullptr;
  }
  return watch.forget();
}

void RecentsWatch::Stop() {
  if (!mState || !mState->mQueue) {
    return;
  }
  dispatch_sync_f(mState->mQueue, mState.get(), CloseOnQueue);
  dispatch_release(mState->mQueue);
  mState->mQueue = nullptr;
}

}  // namespace zen
