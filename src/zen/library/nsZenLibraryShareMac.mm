/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#include "nsZenLibraryRecents.h"

#import <Cocoa/Cocoa.h>

namespace zen {

namespace {

NSSharingService* ServiceNamed(const nsAString& aService) {
#pragma clang diagnostic push
#pragma clang diagnostic ignored "-Wdeprecated-declarations"
  NSSharingServiceName name = nil;
  if (aService.EqualsLiteral("messages")) {
    name = NSSharingServiceNameComposeMessage;
  } else if (aService.EqualsLiteral("airdrop")) {
    name = NSSharingServiceNameSendViaAirDrop;
  }
  return name ? [NSSharingService sharingServiceNamed:name] : nil;
#pragma clang diagnostic pop
}

NSArray* ItemsForPath(const nsAString& aPath) {
  NSString* path =
      [NSString stringWithCharacters:reinterpret_cast<const unichar*>(
                                         aPath.BeginReading())
                              length:aPath.Length()];
  return @[ [NSURL fileURLWithPath:path] ];
}

}  // namespace

bool CanShareFile(const nsAString& aPath, const nsAString& aService) {
  @autoreleasepool {
    NSSharingService* service = ServiceNamed(aService);
    return service && [service canPerformWithItems:ItemsForPath(aPath)];
  }
}

nsresult ShareFile(const nsAString& aPath, const nsAString& aService) {
  @autoreleasepool {
    NSSharingService* service = ServiceNamed(aService);
    NSArray* items = ItemsForPath(aPath);
    if (!service || ![service canPerformWithItems:items]) {
      return NS_ERROR_NOT_AVAILABLE;
    }
    [service performWithItems:items];
    return NS_OK;
  }
}

}  // namespace zen
