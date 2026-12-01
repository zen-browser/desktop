/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#include "ZenCommonUtils.h"

#include "nsIWidget.h"
#include "mozilla/gfx/Matrix.h"

#import <AppKit/AppKit.h>
#import <QuartzCore/QuartzCore.h>

#include <cmath>

static const CFTimeInterval kScaleInDuration = 0.36;
static const CGFloat kScaleInEaseX1 = 0.25;
static const CGFloat kScaleInEaseY1 = 0.1;
static const CGFloat kScaleInEaseX2 = 0.25;
static const CGFloat kScaleInEaseY2 = 1.0;
static const CGFloat kScaleInOvershoot = 0.37;
static const CGFloat kScaleInFloor = 0.001;

static CGFloat ZenEaseAt(CGFloat aT, CGFloat aP1, CGFloat aP2) {
  const CGFloat a = 1 + 3 * aP1 - 3 * aP2;
  const CGFloat b = 3 * aP2 - 6 * aP1;
  const CGFloat c = 3 * aP1;
  return ((a * aT + b) * aT + c) * aT;
}

static CGFloat ZenEaseSlopeAt(CGFloat aT, CGFloat aP1, CGFloat aP2) {
  const CGFloat a = 1 + 3 * aP1 - 3 * aP2;
  const CGFloat b = 3 * aP2 - 6 * aP1;
  const CGFloat c = 3 * aP1;
  return (3 * a * aT + 2 * b) * aT + c;
}

static CGFloat ZenEaseParameterFor(CGFloat aProgress) {
  CGFloat t = aProgress;
  for (int i = 0; i < 8; ++i) {
    const CGFloat error =
        ZenEaseAt(t, kScaleInEaseX1, kScaleInEaseX2) - aProgress;
    if (std::fabs(error) < 1e-6) {
      break;
    }
    const CGFloat slope = ZenEaseSlopeAt(t, kScaleInEaseX1, kScaleInEaseX2);
    if (std::fabs(slope) < 1e-6) {
      break;
    }
    t -= error / slope;
  }
  return std::fmin(1, std::fmax(0, t));
}

static CGFloat ZenScaleInAt(CGFloat aProgress) {
  if (aProgress <= 0) {
    return 0;
  }
  if (aProgress >= 1) {
    return 1;
  }
  const CGFloat eased =
      ZenEaseAt(ZenEaseParameterFor(aProgress), kScaleInEaseY1, kScaleInEaseY2);
  const CGFloat t = eased - 1;
  return 1 + (kScaleInOvershoot + 1) * t * t * t + kScaleInOvershoot * t * t;
}

@interface ZenWindowScaleIn : NSObject
- (instancetype)initWithWidget:(nsIWidget*)aWidget;
@end

@implementation ZenWindowScaleIn {
  nsIWidget* mWidget;
  NSTimer* mTimer;
  CFTimeInterval mStart;
}

- (instancetype)initWithWidget:(nsIWidget*)aWidget {
  if (!(self = [super init])) {
    return nil;
  }
  mWidget = aWidget;
  NS_ADDREF(mWidget);

  [self applyScale:0];
  mWidget->SetWindowOpacity(1);

  mStart = CACurrentMediaTime();
  mTimer = [NSTimer timerWithTimeInterval:1.0 / 120
                                   target:self
                                 selector:@selector(step)
                                 userInfo:nil
                                  repeats:YES];
  [NSRunLoop.mainRunLoop addTimer:mTimer forMode:NSRunLoopCommonModes];
  return self;
}

- (void)dealloc {
  NS_RELEASE(mWidget);
  [super dealloc];
}

- (void)applyScale:(CGFloat)aScale {
  const CGFloat scale = std::fmax(aScale, kScaleInFloor);
  const mozilla::LayoutDeviceIntSize size = mWidget->GetBounds().Size();
  const float midX = size.width / 2.0f;
  const float midY = size.height / 2.0f;
  mozilla::gfx::Matrix transform = mozilla::gfx::Matrix::Scaling(scale, scale);
  transform.PreTranslate(-midX, -midY);
  transform.PostTranslate(midX, midY);
  mWidget->SetWindowTransform(transform);
}

- (void)step {
  const CFTimeInterval elapsed = CACurrentMediaTime() - mStart;
  if (elapsed >= kScaleInDuration) {
    [self finish];
    return;
  }
  [self applyScale:ZenScaleInAt(elapsed / kScaleInDuration)];
}

- (void)finish {
  [[self retain] autorelease];
  NSTimer* timer = mTimer;
  mTimer = nil;

  mWidget->SetWindowTransform(mozilla::gfx::Matrix());
  mWidget->SetWindowOpacity(1);

  [timer invalidate];
}

@end

namespace zen {

void ScheduleWindowScaleIn(nsIWidget* aWindow) {
  if (!aWindow) {
    return;
  }
  if (NSWorkspace.sharedWorkspace.accessibilityDisplayShouldReduceMotion) {
    return;
  }
  aWindow->SetWindowOpacity(0);

  const RefPtr<nsIWidget> widget = aWindow;
  dispatch_async(dispatch_get_main_queue(), ^{
    [[[ZenWindowScaleIn alloc] initWithWidget:widget.get()] release];
  });
}

}  // namespace zen
