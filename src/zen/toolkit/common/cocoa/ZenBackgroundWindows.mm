/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#include "ZenBackgroundWindows.h"
#include "ZenCommonUtils.h"
#include "ZenNativeWindow.h"

#include "nsObjCExceptions.h"

#import <AppKit/AppKit.h>
#import <QuartzCore/QuartzCore.h>
#include <unistd.h>

// When a link is opened from another application, macOS activates (and
// unhides) this one, and only then hands over the link. Activating brings our
// windows forward, which reaches the screen some 25 ms later and before the
// link does. The activation says that an Apple event is coming though, so the
// windows go back right away, before any of it shows, and come forward again
// if the link turns out not to be for a little window.

namespace {

constexpr CFTimeInterval kActivationInterval = 1.0;
constexpr int64_t kLinkDelayMs = 150;
// Set in the data2 of the activation event when an Apple event to handle, such
// as a link, is what caused it. Not documented. Without it the windows still
// go back, only later, once the link is there.
constexpr NSInteger kActivatedForAppleEvent = 0x400;

CFTimeInterval sActivatedAt = 0;
bool sWasHidden = false;
// Front to back, pairs of our window number and that of the window above it.
NSArray<NSArray<NSNumber*>*>* sCoveredWindows = nil;
NSArray<NSWindow*>* sWaitingWindows = nil;
bool sExpectsLittleWindow = true;
uint64_t sActivation = 0;
NSHashTable<NSWindow*>* sParkedWindows = nil;

bool IsRegularWindow(NSWindow* aWindow) {
  return aWindow.canBecomeMainWindow && aWindow.level == NSNormalWindowLevel &&
         !(aWindow.styleMask & NSWindowStyleMaskFullScreen);
}

bool ActivatedJustNow() {
  return sActivatedAt &&
         CACurrentMediaTime() - sActivatedAt < kActivationInterval;
}

NSArray<NSArray<NSNumber*>*>* CopyCoveredWindows() {
  NSMutableArray* covered = [[NSMutableArray alloc] init];
  NSArray* windows = (NSArray*)CGWindowListCopyWindowInfo(
      kCGWindowListOptionOnScreenOnly | kCGWindowListExcludeDesktopElements,
      kCGNullWindowID);
  NSNumber* above = nil;
  for (NSDictionary* window in windows) {
    if ([window[(id)kCGWindowLayer] intValue] != 0) {
      continue;
    }
    NSNumber* number = window[(id)kCGWindowNumber];
    if ([window[(id)kCGWindowOwnerPID] intValue] != getpid()) {
      above = number;
    } else if (above) {
      [covered addObject:@[ number, above ]];
    }
  }
  [windows release];
  return covered;
}

void OrderOutUntilAsked(NSWindow* aWindow) {
  if (!sParkedWindows) {
    sParkedWindows = [[NSHashTable weakObjectsHashTable] retain];
  }
  [sParkedWindows addObject:aWindow];
  [aWindow orderOut:nil];
}

bool ActivatedForAppleEvent() {
  NSEvent* event = NSApp.currentEvent;
  return event.type == NSEventTypeAppKitDefined &&
         event.subtype == NSEventSubtypeApplicationActivated &&
         (event.data2 & kActivatedForAppleEvent);
}

NSArray<NSWindow*>* SendWindowsBack() {
  NSMutableArray<NSWindow*>* moved = [NSMutableArray array];
  if (sWasHidden) {
    for (NSWindow* window in NSApp.orderedWindows) {
      if (window.isVisible && IsRegularWindow(window)) {
        [moved addObject:window];
      }
    }
    for (NSWindow* window in moved) {
      OrderOutUntilAsked(window);
    }
    return moved;
  }
  // Back to front, as each one ends up right below the window above it.
  for (NSArray<NSNumber*>* pair in sCoveredWindows.reverseObjectEnumerator) {
    NSWindow* window = [NSApp windowWithWindowNumber:pair[0].integerValue];
    if (window.isVisible && IsRegularWindow(window)) {
      [window orderWindow:NSWindowBelow relativeTo:pair[1].integerValue];
      [moved insertObject:window atIndex:0];
    }
  }
  return moved;
}

void ForgetWaitingWindows() {
  [sWaitingWindows release];
  sWaitingWindows = nil;
}

void BringWaitingWindowsForward() {
  NSArray<NSWindow*>* windows = [sWaitingWindows autorelease];
  sWaitingWindows = nil;
  for (NSWindow* window in windows.reverseObjectEnumerator) {
    [sParkedWindows removeObject:window];
    [window orderFront:nil];
  }
  [windows.firstObject makeKeyWindow];
}

bool HasRegularWindowOnScreen() {
  for (NSWindow* window in NSApp.windows) {
    if (window.isVisible && IsRegularWindow(window)) {
      return true;
    }
  }
  return false;
}

}  // namespace

@interface ZenBackgroundWindowsObserver : NSObject
@end

@implementation ZenBackgroundWindowsObserver
+ (void)load {
  NSNotificationCenter* center = NSNotificationCenter.defaultCenter;
  [center addObserver:self
             selector:@selector(willUnhide)
                 name:NSApplicationWillUnhideNotification
               object:nil];
  [center addObserver:self
             selector:@selector(willBecomeActive)
                 name:NSApplicationWillBecomeActiveNotification
               object:nil];
  [center addObserver:self
             selector:@selector(didBecomeActive)
                 name:NSApplicationDidBecomeActiveNotification
               object:nil];
  [center addObserver:self
             selector:@selector(didResignActive)
                 name:NSApplicationDidResignActiveNotification
               object:nil];
}

+ (void)willUnhide {
  sWasHidden = true;
  sActivatedAt = CACurrentMediaTime();
}

+ (void)didResignActive {
  sActivatedAt = 0;
  sWasHidden = false;
  ForgetWaitingWindows();
}

+ (void)didBecomeActive {
  if (!sExpectsLittleWindow || !ActivatedJustNow() ||
      !ActivatedForAppleEvent()) {
    return;
  }
  ForgetWaitingWindows();
  sWaitingWindows = [SendWindowsBack() copy];
  const uint64_t activation = sActivation;
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW,
                               int64_t(kActivationInterval * NSEC_PER_SEC)),
                 dispatch_get_main_queue(), ^{
                   if (activation == sActivation) {
                     BringWaitingWindowsForward();
                   }
                 });
}

+ (void)willBecomeActive {
  ++sActivation;
  // Unhiding comes first, and is part of the same activation.
  if (!(sWasHidden && ActivatedJustNow())) {
    sWasHidden = false;
    sActivatedAt = CACurrentMediaTime();
    [sCoveredWindows release];
    sCoveredWindows = CopyCoveredWindows();
  }
  if (sParkedWindows.count && !ActivatedForAppleEvent()) {
    dispatch_after(
        dispatch_time(DISPATCH_TIME_NOW, kLinkDelayMs * NSEC_PER_MSEC),
        dispatch_get_main_queue(), ^{
          if (sActivatedAt && NSApp.isActive && !HasRegularWindowOnScreen() &&
              zen::ShowParkedWindows()) {
            sWasHidden = true;
          }
        });
  }
}
@end

namespace zen {

void ZenCommonUtils::KeepWindowsInBackgroundInternal() {
  NS_OBJC_BEGIN_TRY_IGNORE_BLOCK;
  sExpectsLittleWindow = true;
  ForgetWaitingWindows();
  if (!ActivatedJustNow()) {
    return;
  }
  SendWindowsBack();
  sActivatedAt = 0;
  sWasHidden = false;
  [sCoveredWindows release];
  sCoveredWindows = nil;
  NS_OBJC_END_TRY_IGNORE_BLOCK;
}

void ZenCommonUtils::ConcealWindowInternal(mozIDOMWindowProxy* aWindow) {
  if (nsCOMPtr<nsIWidget> widget = GetWidget(aWindow)) {
    // The opening animation would show it.
    widget->SuppressAnimation(true);
  }
  GetNativeWindow(aWindow).alphaValue = 0;
}

void ZenCommonUtils::ParkWindowInternal(mozIDOMWindowProxy* aWindow) {
  NS_OBJC_BEGIN_TRY_IGNORE_BLOCK;
  if (NSWindow* window = GetNativeWindow(aWindow)) {
    OrderOutUntilAsked(window);
    window.alphaValue = 1;
    if (nsCOMPtr<nsIWidget> widget = GetWidget(aWindow)) {
      widget->SuppressAnimation(false);
    }
  }
  NS_OBJC_END_TRY_IGNORE_BLOCK;
}

void ZenCommonUtils::RevealWindowInternal(mozIDOMWindowProxy* aWindow) {
  NS_OBJC_BEGIN_TRY_IGNORE_BLOCK;
  NSWindow* window = GetNativeWindow(aWindow);
  window.alphaValue = 1;
  if (nsCOMPtr<nsIWidget> widget = GetWidget(aWindow)) {
    widget->SuppressAnimation(false);
  }
  if (window && [sParkedWindows containsObject:window]) {
    [sParkedWindows removeObject:window];
    [window orderFront:nil];
  }
  NS_OBJC_END_TRY_IGNORE_BLOCK;
}

void ZenCommonUtils::BringWindowsForwardInternal(mozIDOMWindowProxy* aWindow) {
  NS_OBJC_BEGIN_TRY_IGNORE_BLOCK;
  sExpectsLittleWindow = false;
  if (!sWaitingWindows.count) {
    return;
  }
  BringWaitingWindowsForward();
  [GetNativeWindow(aWindow) makeKeyAndOrderFront:nil];
  NS_OBJC_END_TRY_IGNORE_BLOCK;
}

bool ShowParkedWindows() {
  NS_OBJC_BEGIN_TRY_BLOCK_RETURN;
  NSArray<NSWindow*>* windows = sParkedWindows.allObjects;
  if (!windows.count) {
    return false;
  }
  [sParkedWindows removeAllObjects];
  for (NSWindow* window in windows) {
    [window orderFront:nil];
  }
  [windows.lastObject makeKeyAndOrderFront:nil];
  return true;
  NS_OBJC_END_TRY_BLOCK_RETURN(false);
}

}  // namespace zen
