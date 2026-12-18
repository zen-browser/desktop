/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#ifndef mozilla_nsZenLibraryRecents_h_
#define mozilla_nsZenLibraryRecents_h_

#include <functional>

#include "mozilla/AlreadyAddRefed.h"
#include "mozilla/UniquePtr.h"
#include "nsError.h"
#include "nsISupportsImpl.h"
#include "nsString.h"
#include "nsTArray.h"

namespace zen {

struct RecentFile {
  nsString mPath;
  int64_t mAdded = 0;
  int64_t mSize = 0;
  bool mCloudPlaceholder = false;
};

/**
 * @brief Whether a name ends in one of the extensions asked for.
 * @param aLeafName The name of the file, without its folder.
 * @param aExtensions Lowercased extensions, without the dot.
 */
bool HasWantedExtension(const nsAString& aLeafName,
                        const nsTArray<nsString>& aExtensions);

#if defined(XP_MACOSX)
bool CanShareFile(const nsAString& aPath, const nsAString& aService);
nsresult ShareFile(const nsAString& aPath, const nsAString& aService);

void FindRecentFiles(const nsAString& aHome,
                     const nsTArray<nsString>& aExtensions, uint32_t aMaxItems,
                     nsTArray<RecentFile>& aFound);

class RecentsWatch final {
 public:
  NS_INLINE_DECL_THREADSAFE_REFCOUNTING(RecentsWatch)

  using Listener = std::function<void(nsTArray<RecentFile>&& aAdded,
                                      nsTArray<nsString>&& aRemoved)>;

  static already_AddRefed<RecentsWatch> Start(const nsAString& aHome,
                                              nsTArray<nsString>&& aExtensions,
                                              Listener&& aListener);
  void Stop();

  struct State;

 private:
  explicit RecentsWatch(mozilla::UniquePtr<State> aState);
  ~RecentsWatch();

  mozilla::UniquePtr<State> mState;
};
#endif

}  // namespace zen

#endif
