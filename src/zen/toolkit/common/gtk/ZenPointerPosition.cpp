/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#include "ZenCommonUtils.h"
#include "WidgetUtilsGtk.h"

#include <gdk/gdk.h>

namespace zen {

bool ZenCommonUtils::GetPointerPositionInternal(int32_t* aX, int32_t* aY) {
  // Wayland does not tell where the pointer is outside of our own windows.
  if (!mozilla::widget::GdkIsX11Display()) {
    return false;
  }
  gint x, y;
  gdk_device_get_position(mozilla::widget::GdkGetPointer(), nullptr, &x, &y);
  *aX = x;
  *aY = y;
  return true;
}

}  // namespace zen
