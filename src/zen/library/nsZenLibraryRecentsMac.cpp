/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#include "nsZenLibraryRecents.h"

#include <CoreServices/CoreServices.h>
#include <sys/stat.h>

#include <algorithm>
#include <utility>

#include "mozilla/Maybe.h"
#include "nsPrintfCString.h"
#include "nsTHashMap.h"

namespace zen {

namespace {

constexpr int32_t kWindowDays[] = {7, 30, 365, 0};
constexpr CFIndex kMaxResultsPerQuery = 20000;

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

void QueryWindow(int32_t aDays, RecentsFilter& aFilter, uint32_t aMaxItems,
                 nsTArray<RecentFile>& aFound) {
  nsAutoCString text(
      "(kMDItemContentTypeTree == \"public.image\" || "
      "kMDItemContentTypeTree == \"public.movie\")");
  if (aDays > 0) {
    text.Append(
        nsPrintfCString(" && kMDItemDateAdded >= $time.today(-%d)", aDays));
  }
  CFStringRef queryString = CFStringCreateWithCString(
      kCFAllocatorDefault, text.get(), kCFStringEncodingUTF8);
  if (!queryString) {
    return;
  }
  const void* sortKeys[] = {kMDItemDateAdded};
  CFArrayRef sorting =
      CFArrayCreate(kCFAllocatorDefault, sortKeys, 1, &kCFTypeArrayCallBacks);
  MDQueryRef query =
      MDQueryCreate(kCFAllocatorDefault, queryString, nullptr, sorting);
  CFRelease(sorting);
  CFRelease(queryString);
  if (!query) {
    return;
  }

  const void* scopeKeys[] = {kMDQueryScopeHome};
  CFArrayRef scopes =
      CFArrayCreate(kCFAllocatorDefault, scopeKeys, 1, &kCFTypeArrayCallBacks);
  MDQuerySetSearchScope(query, scopes, 0);
  CFRelease(scopes);
  MDQuerySetMaxCount(query, kMaxResultsPerQuery);

  if (MDQueryExecute(query, kMDQuerySynchronous)) {
    CFIndex count = MDQueryGetResultCount(query);
    for (CFIndex i = count - 1; i >= 0 && aFound.Length() < aMaxItems; --i) {
      auto item = static_cast<MDItemRef>(
          const_cast<void*>(MDQueryGetResultAtIndex(query, i)));
      if (!item) {
        continue;
      }
      auto pathRef =
          static_cast<CFStringRef>(MDItemCopyAttribute(item, kMDItemPath));
      if (!pathRef) {
        continue;
      }
      nsString path = StringFromCF(pathRef);
      CFRelease(pathRef);
      if (!aFilter.Accepts(path)) {
        continue;
      }
      struct stat info;
      if (lstat(NS_ConvertUTF16toUTF8(path).get(), &info) != 0 ||
          !S_ISREG(info.st_mode)) {
        continue;
      }
      RecentFile found;
      found.mPath = std::move(path);
      found.mAdded = MillisecondsFromCFDate(
          MDQueryGetAttributeValueOfResultAtIndex(query, kMDItemDateAdded, i));
      if (!found.mAdded) {
        found.mAdded =
            static_cast<int64_t>(info.st_birthtimespec.tv_sec) * 1000;
      }
      found.mSize = info.st_size;
#if defined(SF_DATALESS)
      found.mCloudPlaceholder = (info.st_flags & SF_DATALESS) != 0;
#endif
      aFound.AppendElement(std::move(found));
    }
  }
  CFRelease(query);
}

}  // namespace

void FindRecentFiles(const nsAString& aHome,
                     const nsTArray<nsString>& aExtensions, uint32_t aMaxItems,
                     nsTArray<RecentFile>& aFound) {
  RecentsFilter filter(aHome, aExtensions);
  for (int32_t days : kWindowDays) {
    aFound.Clear();
    QueryWindow(days, filter, aMaxItems, aFound);
    if (aFound.Length() >= aMaxItems) {
      break;
    }
  }
  std::stable_sort(aFound.begin(), aFound.end(),
                   [](const RecentFile& aLeft, const RecentFile& aRight) {
                     return aLeft.mAdded > aRight.mAdded;
                   });
}

}  // namespace zen
