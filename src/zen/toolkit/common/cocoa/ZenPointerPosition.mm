/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#include "ZenCommonUtils.h"
#include "nsCocoaUtils.h"
#include "nsObjCExceptions.h"

#import <AppKit/AppKit.h>

namespace zen {

bool ZenCommonUtils::GetPointerPositionInternal(int32_t* aX, int32_t* aY) {
  NS_OBJC_BEGIN_TRY_BLOCK_RETURN;
  NSPoint point = [NSEvent mouseLocation];
  *aX = NSToIntRound(point.x);
  *aY = NSToIntRound(nsCocoaUtils::FlippedScreenY(point.y));
  return true;
  NS_OBJC_END_TRY_BLOCK_RETURN(false);
}

}  // namespace zen
