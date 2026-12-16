/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#include "ZenCommonUtils.h"
#include "nsString.h"

#include <windows.h>

namespace zen {

bool ZenCommonUtils::GetDesktopBackgroundPathInternal(nsAString& aPath) {
  wchar_t path[MAX_PATH] = {};
  if (!::SystemParametersInfoW(SPI_GETDESKWALLPAPER, MAX_PATH, path, 0) ||
      !path[0]) {
    return false;
  }
  aPath.Assign(reinterpret_cast<const char16_t*>(path));
  return true;
}

}  // namespace zen
