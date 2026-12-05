/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#import "ZenPictureInPictureInternal.h"
#import "ZenPiPThrowMath.h"

#import <QuartzCore/QuartzCore.h>

using namespace zen_pip;

@implementation ZenPiPController (Swipe)

static __unsafe_unretained NSWindow *gSwipeWindow = nil;
static __unsafe_unretained NSWindow *gSwipeMomentum = nil;

+ (void)abandonSwipeOn:(NSWindow *)window {
  if (!window) return;
  if (gSwipeWindow == window) gSwipeWindow = nil;
  if (gSwipeMomentum == window) gSwipeMomentum = nil;
  [[self forWindow:window] abandonSwipe];
}

// A trackpad scroll over the card is a swipe, not a page scroll. Command+scroll
// belongs to the zoom, and a mouse wheel is left alone.
+ (BOOL)handleSwipe:(NSEvent *)event {
  if (event.type != NSEventTypeScrollWheel) return NO;
  const NSEventPhase phase = event.phase, momentum = event.momentumPhase;
  if (momentum != NSEventPhaseNone) {
    const BOOL ours = gSwipeMomentum != nil;
    if (momentum & (NSEventPhaseEnded | NSEventPhaseCancelled)) gSwipeMomentum = nil;
    return ours;
  }
  if (phase == NSEventPhaseNone) return NO;
  if (!event.hasPreciseScrollingDeltas || (event.modifierFlags & NSEventModifierFlagCommand)) {
    return NO;
  }
  if (phase & NSEventPhaseMayBegin) {
    return [self controllerUnderPointer] != nil;
  }
  if (phase & NSEventPhaseBegan) {
    gSwipeMomentum = nil;
    ZenPiPController *controller = [self controllerUnderPointer];
    if (!controller) return NO;
    if (gSwipeWindow != controller.window) {
      [self abandonSwipeOn:gSwipeWindow];
    }
    gSwipeWindow = controller.window;
    [controller swipeBegan:event];
    return YES;
  }
  NSWindow *window = gSwipeWindow;
  ZenPiPController *controller = window ? [self forWindow:window] : nil;
  if (!controller) return NO;
  if (phase & (NSEventPhaseEnded | NSEventPhaseCancelled)) {
    gSwipeWindow = nil;
    gSwipeMomentum = window;
    [controller swipeEnded:event cancelled:(phase & NSEventPhaseCancelled) != 0];
  } else {
    [controller swipeMoved:event];
  }
  return YES;
}

@end
