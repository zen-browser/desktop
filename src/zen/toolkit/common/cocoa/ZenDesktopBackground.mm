/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#include "ZenCommonUtils.h"
#include "nsCocoaUtils.h"
#include "nsObjCExceptions.h"

#import <AppKit/AppKit.h>

static const CGFloat kMaxDesktopBackgroundExtent = 2560.0;

namespace zen {

bool ZenCommonUtils::GetDesktopBackgroundPathInternal(nsAString& aPath) {
  NS_OBJC_BEGIN_TRY_BLOCK_RETURN;
  NSScreen* screen = NSScreen.mainScreen ?: NSScreen.screens.firstObject;
  NSURL* url =
      screen ? [NSWorkspace.sharedWorkspace desktopImageURLForScreen:screen]
             : nil;
  if (!url.isFileURL) {
    return false;
  }
  NSString* extension = url.pathExtension.lowercaseString;
  if ([@[ @"png", @"jpg", @"jpeg" ] containsObject:extension]) {
    nsCocoaUtils::GetStringForNSString(url.path, aPath);
    return true;
  }
  NSImage* image = [[[NSImage alloc] initWithContentsOfURL:url] autorelease];
  if (!image || image.size.width < 1 || image.size.height < 1) {
    return false;
  }
  CGFloat scale = MIN(1.0, kMaxDesktopBackgroundExtent /
                               MAX(image.size.width, image.size.height));
  NSInteger width = floor(image.size.width * scale);
  NSInteger height = floor(image.size.height * scale);
  NSBitmapImageRep* bitmap =
      [[[NSBitmapImageRep alloc] initWithBitmapDataPlanes:NULL
                                               pixelsWide:width
                                               pixelsHigh:height
                                            bitsPerSample:8
                                          samplesPerPixel:4
                                                 hasAlpha:YES
                                                 isPlanar:NO
                                           colorSpaceName:NSCalibratedRGBColorSpace
                                              bytesPerRow:0
                                             bitsPerPixel:0] autorelease];
  if (!bitmap) {
    return false;
  }
  [NSGraphicsContext saveGraphicsState];
  NSGraphicsContext.currentContext =
      [NSGraphicsContext graphicsContextWithBitmapImageRep:bitmap];
  [image drawInRect:NSMakeRect(0, 0, width, height)
           fromRect:NSZeroRect
          operation:NSCompositingOperationCopy
           fraction:1.0];
  [NSGraphicsContext restoreGraphicsState];
  NSData* data = [bitmap representationUsingType:NSBitmapImageFileTypeJPEG
                                      properties:@{
                                        NSImageCompressionFactor : @0.9
                                      }];
  NSString* path = [NSTemporaryDirectory()
      stringByAppendingPathComponent:@"zen-desktop-background.jpg"];
  if (![data writeToFile:path atomically:YES]) {
    return false;
  }
  nsCocoaUtils::GetStringForNSString(path, aPath);
  return true;
  NS_OBJC_END_TRY_BLOCK_RETURN(false);
}

}  // namespace zen
