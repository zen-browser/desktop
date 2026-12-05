/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#include "ZenCommonUtils.h"

#include <windows.h>

namespace zen {

bool ZenCommonUtils::GetPointerPositionInternal(int32_t* aX, int32_t* aY) {
  POINT point;
  if (!::GetCursorPos(&point)) {
    return false;
  }
  *aX = point.x;
  *aY = point.y;
  return true;
}

}  // namespace zen
