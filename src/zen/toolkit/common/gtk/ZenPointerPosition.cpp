/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#include "ZenCommonUtils.h"
#include "mozilla/WidgetUtilsGtk.h"

#include <gdk/gdk.h>

namespace zen {

bool ZenCommonUtils::GetPointerPositionInternal(int32_t* aX, int32_t* aY) {
  if (!mozilla::widget::GdkIsX11Display()) {
    return false;
  }
  GdkDevice* pointer = mozilla::widget::GdkGetPointer();
  if (!pointer) {
    return false;
  }
  gint x = 0;
  gint y = 0;
  gdk_device_get_position(pointer, nullptr, &x, &y);
  *aX = x;
  *aY = y;
  return true;
}

}  // namespace zen
