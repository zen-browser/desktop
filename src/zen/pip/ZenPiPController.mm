#import "ZenPictureInPictureInternal.h"
#import "ZenPiPThrowMath.h"
#import "ZenPiPZoomMath.h"

#if __has_include("mozilla/Services.h")
#include "mozilla/Services.h"
#include "nsCOMPtr.h"
#include "nsIObserverService.h"
#endif

#import <objc/runtime.h>
#import <QuartzCore/QuartzCore.h>
#import <ApplicationServices/ApplicationServices.h>

using namespace zen_pip;

namespace {

const void *const kControllerKey = &kControllerKey;
// A resize must stay above the frontmost app but below the menu bar, so the card
// is lifted to modal-panel level for the gesture.
constexpr NSInteger kGestureFrontLevel = NSModalPanelWindowLevel;

NSScreen *OverlappingScreen(NSRect frame) {
  NSScreen *best = nil;
  CGFloat bestArea = 0;
  for (NSScreen *screen in NSScreen.screens) {
    NSRect overlap = NSIntersectionRect(frame, screen.frame);
    CGFloat area = overlap.size.width * overlap.size.height;
    if (area > bestArea) best = screen, bestArea = area;
  }
  return best;
}

BOOL ScreenAt(CGFloat x, CGFloat y) {
  for (NSScreen *screen in NSScreen.screens)
    if (NSPointInRect(NSMakePoint(x, y), screen.frame)) return YES;
  return NO;
}

static __unsafe_unretained NSWindow *gDragged = nil;
NSPoint gLastMouse;
NSPoint gGrabLocal;
static __unsafe_unretained NSScreen *gDragHome = nil;
std::vector<zen_pip_throw::Sample> gDragSamples;

NSPoint ScreenLocation(NSEvent *event) {
  CGPoint point = CGEventGetLocation(event.CGEvent);
  return NSMakePoint(point.x, NSMaxY(NSScreen.screens.firstObject.frame) - point.y);
}

void SampleDrag(NSEvent *event, NSPoint mouse) {
  if (gDragSamples.size() >= 64) gDragSamples.erase(gDragSamples.begin(), gDragSamples.begin() + 32);
  gDragSamples.push_back({event.timestamp, mouse.x, mouse.y});
}

// The player document owns playback and the picture, so it hides its controls for
// the duration of a native gesture instead of animating them per tick.
void NotifyPiPGestureActive(bool active) {
#if __has_include("mozilla/Services.h")
  if (!NSThread.isMainThread) {
    dispatch_async(dispatch_get_main_queue(), ^{
      NotifyPiPGestureActive(active);
    });
    return;
  }
  if (nsCOMPtr<nsIObserverService> obs = mozilla::services::GetObserverService()) {
    obs->NotifyObservers(nullptr, active ? "zen-pip-gesture-begin" : "zen-pip-gesture-end", nullptr);
  }
#endif
}

}  // namespace

namespace zen_pip {

NSScreen *ScreenFor(NSRect frame) { return OverlappingScreen(frame) ?: NSScreen.mainScreen; }

zen_pip_throw::Rect ThrowRect(NSRect r) { return {NSMinX(r), NSMinY(r), NSWidth(r), NSHeight(r)}; }

int ScreenIndex(NSScreen *screen) {
  const NSUInteger index = screen ? [NSScreen.screens indexOfObjectIdenticalTo:screen] : NSNotFound;
  return index == NSNotFound ? -1 : (int)index;
}

std::vector<zen_pip_throw::Screen> ThrowScreens() {
  std::vector<zen_pip_throw::Screen> screens;
  for (NSScreen *screen in NSScreen.screens)
    screens.push_back({ThrowRect(screen.frame), ThrowRect(screen.visibleFrame)});
  return screens;
}

}  // namespace zen_pip

@implementation ZenPiPController

+ (instancetype)forWindow:(NSWindow *)window {
  if (!window || ![window isKindOfClass:[NSWindow class]]) return nil;
  return objc_getAssociatedObject(window, kControllerKey);
}

+ (BOOL)attachToWindow:(NSWindow *)window {
  if (!window || ![window isKindOfClass:[NSWindow class]]) return NO;
  if ([self forWindow:window]) return YES;
  ZenPiPController *controller = [[[ZenPiPController alloc] initWithWindow:window] autorelease];
  // Live resize (the pinch) only works on a resizable window. Page-created PiP
  // windows may not declare themselves resizable; the aspect ratio stays locked, so
  // this only allows a resize the card was already taking.
  window.styleMask |= NSWindowStyleMaskResizable;
  // Follow the user across Spaces, including another app's full-screen space.
  window.collectionBehavior |=
      NSWindowCollectionBehaviorCanJoinAllSpaces | NSWindowCollectionBehaviorFullScreenAuxiliary;
  [controller roundCorners];
  InstallMonitors();
  return YES;
}

+ (void)detachFromWindow:(NSWindow *)window {
  if (!window || ![window isKindOfClass:[NSWindow class]]) return;
  ZenPiPController *controller = [self forWindow:window];
  if (controller) {
    [controller detach];
  }
  [ZenPiPZoom abandonZoomOn:window];
}

- (instancetype)initWithWindow:(NSWindow *)window {
  if ((self = [super init])) {
    _window = window;
    _restingLevel = window.level;
    NSView *root = window.contentView;
    _overlay = [[ZenPiPOverlay alloc] initWithFrame:root.bounds];
    __unsafe_unretained ZenPiPController *weakSelf = self;
    _overlay.handle.onClick = ^{
      [weakSelf unstash];
    };
    [root addSubview:_overlay];
    objc_setAssociatedObject(window, kControllerKey, self, OBJC_ASSOCIATION_RETAIN_NONATOMIC);

    NSNotificationCenter *center = NSNotificationCenter.defaultCenter;
    _observers = [[NSMutableArray alloc] init];
    [_observers addObject:[center addObserverForName:NSWindowDidMoveNotification
                                             object:window
                                              queue:nil
                                         usingBlock:^(NSNotification *) {
                                           [weakSelf windowMoved];
                                         }]];
    [_observers addObject:[center addObserverForName:NSWindowDidResizeNotification
                                             object:window
                                              queue:nil
                                         usingBlock:^(NSNotification *) {
                                           [weakSelf windowMoved];
                                           // A gesture owns the frame for its duration; rebuilding
                                           // the radius and shadow per tick stutters the picture.
                                           if (weakSelf->_liveResizing || weakSelf->_isPinching) return;
                                           [weakSelf roundCorners];
                                         }]];
    [_observers addObject:[center addObserverForName:NSWindowDidChangeScreenNotification
                                             object:window
                                              queue:nil
                                         usingBlock:^(NSNotification *) {
                                           [weakSelf screenChanged];
                                         }]];
    [_observers addObject:[center addObserverForName:NSApplicationDidChangeScreenParametersNotification
                                             object:NSApp
                                              queue:nil
                                         usingBlock:^(NSNotification *) {
                                           [weakSelf screenChanged];
                                         }]];
    [_observers addObject:[center addObserverForName:NSWindowWillStartLiveResizeNotification
                                             object:window
                                              queue:nil
                                         usingBlock:^(NSNotification *) {
                                           // An owned live resize belongs to the pinch path,
                                           // which already set chrome, cursor and elevation.
                                           if (weakSelf->_ownLiveResize) return;
                                           [weakSelf frontForGesture];
                                           [weakSelf cancelMotion];
                                           [weakSelf showCursorIfNeeded];
                                           weakSelf->_carrying = NO;
                                           // A live resize must not inherit a half-finished swipe.
                                           weakSelf->_swiping = NO;
                                           weakSelf->_liveResizing = YES;
                                           // Mouse resize chrome: no controls over the picture,
                                           // no shadow to rasterise per tick.
                                           [weakSelf setPiPUIVisible:NO];
                                           [weakSelf hideShadowForResize];
                                         }]];
    [_observers addObject:[center addObserverForName:NSWindowDidEndLiveResizeNotification
                                             object:window
                                              queue:nil
                                         usingBlock:^(NSNotification *) {
                                           [weakSelf liveResizeEnded];
                                         }]];
    [_observers addObject:[center addObserverForName:NSWindowWillCloseNotification
                                             object:window
                                              queue:nil
                                         usingBlock:^(NSNotification *) {
                                           [weakSelf detach];
                                         }]];
  }
  return self;
}

- (void)detach {
  if (_detached) return;
  _detached = YES;
  [self endOwnedLiveResize];
  _liveResizing = NO;
  [self retain];
  [self showCursorIfNeeded];
  [ZenPiPController abandonSwipeOn:_window];
  [ZenPiPZoom abandonZoomOn:_window];
  if (gDragged == _window) {
    gDragged = nil;
    gDragHome = nil;
    gDragSamples.clear();
  }
  [self stopMotion];
  if (_observers) {
    for (id observer in _observers) [NSNotificationCenter.defaultCenter removeObserver:observer];
    [_observers removeAllObjects];
    [_observers release];
    _observers = nil;
  }
  [NSObject cancelPreviousPerformRequestsWithTarget:self];
  if (_overlay) {
    [_overlay removeFromSuperview];
    [_overlay release];
    _overlay = nil;
  }
  if (_window) {
    NSWindow *win = _window;
    _window = nil;
    objc_setAssociatedObject(win, kControllerKey, nil, OBJC_ASSOCIATION_RETAIN_NONATOMIC);
  }
  [self release];
}

- (void)dealloc {
  [self showCursorIfNeeded];
  if (!_detached) {
    [self detach];
  }
  [super dealloc];
}

+ (void)updateShadowPathForWindow:(NSWindow *)window size:(CGSize)size radius:(CGFloat)radius {
  if (!window) return;
  CALayer *layer = window.contentView.layer;
  if (!layer) return;
  [CATransaction begin];
  [CATransaction setDisableActions:YES];
  CGPathRef p = CGPathCreateWithRoundedRect(CGRectMake(0, 0, size.width, size.height), radius, radius, NULL);
  layer.shadowPath = p;
  CGPathRelease(p);
  [CATransaction commit];
}

+ (void)updateShadowPathForWindow:(NSWindow *)window radius:(CGFloat)radius {
  if (!window) return;
  [self updateShadowPathForWindow:window size:window.contentView.layer.bounds.size radius:radius];
}

- (void)setPiPUIVisible:(BOOL)visible {
  if (!_overlay) return;
  [NSAnimationContext runAnimationGroup:^(NSAnimationContext *ctx) {
    ctx.duration = 0.15;
    ctx.timingFunction = [CAMediaTimingFunction functionWithName:kCAMediaTimingFunctionEaseInEaseOut];
    _overlay.animator.alphaValue = visible ? 1.0 : 0.0;
  } completionHandler:nil];
  NotifyPiPGestureActive(!visible);
}

// Lift the shadow while the card is in motion, so a gesture reads as one object
// leaving the screen plane.
- (void)setElevated:(BOOL)elevated animated:(BOOL)animated {
  if (_isElevated == elevated || !_window) return;
  _isElevated = elevated;
  CALayer *layer = _window.contentView.layer;
  if (!layer) return;

  const CGFloat targetOpacity = elevated ? 0.38 : 0.20;
  const CGFloat targetRadius = elevated ? 24.0 : 10.0;
  const CGSize targetOffset = elevated ? CGSizeMake(0, -10) : CGSizeMake(0, -4);

  [ZenPiPController updateShadowPathForWindow:_window radius:10];

  if (!animated) {
    layer.shadowColor = [NSColor blackColor].CGColor;
    layer.shadowOpacity = targetOpacity;
    layer.shadowRadius = targetRadius;
    layer.shadowOffset = targetOffset;
    return;
  }

  [CATransaction begin];
  [CATransaction setAnimationDuration:0.20];
  [CATransaction setAnimationTimingFunction:[CAMediaTimingFunction functionWithName:kCAMediaTimingFunctionEaseInEaseOut]];

  for (NSString *key in @[ @"shadowOpacity", @"shadowRadius", @"shadowOffset" ]) {
    CABasicAnimation *animation = [CABasicAnimation animationWithKeyPath:key];
    if ([key isEqualToString:@"shadowOffset"]) {
      animation.fromValue = [NSValue valueWithSize:layer.shadowOffset];
      animation.toValue = [NSValue valueWithSize:targetOffset];
    } else {
      animation.fromValue = @([key isEqualToString:@"shadowOpacity"] ? layer.shadowOpacity : layer.shadowRadius);
      animation.toValue = @([key isEqualToString:@"shadowOpacity"] ? targetOpacity : targetRadius);
    }
    [layer addAnimation:animation forKey:key];
  }

  layer.shadowColor = [NSColor blackColor].CGColor;
  layer.shadowOpacity = targetOpacity;
  layer.shadowRadius = targetRadius;
  layer.shadowOffset = targetOffset;
  [CATransaction commit];
}

// The drop shadow is the most expensive thing to rasterise per frame, and the window
// server already scales it during a live resize. Off for the gesture, rebuilt from
// the final frame.
- (void)hideShadowForResize {
  if (!_window) return;
  CALayer *layer = _window.contentView.layer;
  if (!layer) return;
  _shadowSuppressedForResize = YES;
  [CATransaction begin];
  [CATransaction setDisableActions:YES];
  layer.shadowOpacity = 0.0;
  layer.shadowPath = nil;
  [CATransaction commit];
}

- (void)restoreShadowForResizeEnd {
  if (!_shadowSuppressedForResize) return;
  _shadowSuppressedForResize = NO;
  if (!_window) return;
  CALayer *layer = _window.contentView.layer;
  if (!layer) return;
  [CATransaction begin];
  [CATransaction setDisableActions:YES];
  layer.shadowColor = [NSColor blackColor].CGColor;
  layer.shadowOpacity = _isElevated ? 0.38 : 0.20;
  layer.shadowRadius = _isElevated ? 24.0 : 10.0;
  layer.shadowOffset = _isElevated ? CGSizeMake(0, -10) : CGSizeMake(0, -4);
  [CATransaction commit];
  [ZenPiPController updateShadowPathForWindow:_window radius:10];
}

- (void)beginOwnedLiveResize {
  if (_ownLiveResize || !_window || _window.inLiveResize) return;
  if (![_window respondsToSelector:@selector(_startLiveResize)]) return;
  _ownLiveResize = YES;
  // Treated exactly like a user edge drag: Gecko suppresses the displayport, so the
  // last composited frame is stretched instead of laid out again on every tick.
  [_window _startLiveResize];
}

- (void)endOwnedLiveResize {
  if (!_ownLiveResize) return;
  // Cleared first: AppKit posts the matching notification from inside
  // -endLiveResize, and it belongs to this session.
  _ownLiveResize = NO;
  _ownLiveResizeForAnimation = NO;
  if (_window && [_window respondsToSelector:@selector(_endLiveResize)]) {
    [_window _endLiveResize];
  }
}

- (void)roundCorners {
  if (!_window) return;
  // The snap animation already set up the layer; skip per-tick shadow rebuilds.
  if (_animating) return;
  NSView *content = _window.contentView;
  content.wantsLayer = YES;
  CALayer *layer = content.layer;
  if (layer.cornerCurve != kCACornerCurveCircular || layer.masksToBounds) {
    layer.cornerCurve = kCACornerCurveCircular;
    layer.masksToBounds = NO;  // Allow the shadow to cast outside the content.
  }
  CALayer *rim = _overlay.layer;
  rim.cornerCurve = kCACornerCurveCircular;
  // No hairline stroke: a light border reads as a frame around the picture. The
  // rounded clip and the shadow define the edge.
  rim.borderWidth = 0;
  rim.borderColor = NULL;
  [self fitCorners:NO];
  _window.opaque = NO;
  _window.backgroundColor = NSColor.clearColor;
  layer.backgroundColor = [NSColor blackColor].CGColor;

  layer.shadowColor = [NSColor blackColor].CGColor;
  layer.shadowOpacity = _shadowSuppressedForResize ? 0.0 : (_isElevated ? 0.38 : 0.20);
  layer.shadowRadius = _isElevated ? 24.0 : 10.0;
  layer.shadowOffset = _isElevated ? CGSizeMake(0, -10) : CGSizeMake(0, -4);
  [ZenPiPController updateShadowPathForWindow:_window radius:10];

  NSWindow *window = [_window retain];
  dispatch_async(dispatch_get_main_queue(), ^{
    if (window.isVisible) {
      [window invalidateShadow];
    }
    [window release];
  });
}

- (CGFloat)cornerRadius {
  return zen_pip_throw::CornerRadius(ThrowRect(_window.frame), ThrowRect([self homeScreen].visibleFrame));
}

- (void)fitCorners:(BOOL)animated {
  [self bendCornersTo:[self cornerRadius] animated:animated];
}

- (void)bendCornersTo:(CGFloat)radius animated:(BOOL)animated {
  CALayer *content = _window.contentView.layer, *rim = _overlay.layer;
  if (!content || !rim) return;
  if (animated && content.cornerRadius == radius && rim.cornerRadius == radius) return;
  NSWindow *window = [_window retain];
  [CATransaction begin];
  [CATransaction setDisableActions:YES];
  [CATransaction setCompletionBlock:^{
    if (window.isVisible) {
      [window invalidateShadow];
    }
    [window release];
  }];
  for (CALayer *layer in @[ content, rim ]) {
    if (animated) {
      CABasicAnimation *bend = [CABasicAnimation animationWithKeyPath:@"cornerRadius"];
      bend.fromValue = @((layer.presentationLayer ?: layer).cornerRadius);
      bend.toValue = @(radius);
      bend.duration = kCornerBendDuration;
      bend.timingFunction = [CAMediaTimingFunction functionWithName:kCAMediaTimingFunctionEaseInEaseOut];
      [layer addAnimation:bend forKey:@"cornerRadius"];
    } else {
      [layer removeAnimationForKey:@"cornerRadius"];
    }
    layer.cornerRadius = radius;
  }
  for (NSView *sub in _window.contentView.subviews) {
    if (sub != _overlay) {
      sub.wantsLayer = YES;
      sub.layer.cornerRadius = radius;
      sub.layer.cornerCurve = kCACornerCurveCircular;
      sub.layer.masksToBounds = YES;
      sub.layer.backgroundColor = [NSColor blackColor].CGColor;
    }
  }
  [CATransaction commit];
}

// Window, not app: a gesture started over another app must show the card above it
// without activating Zen or touching the browser window.
- (void)frontForGesture {
  if (!_window) return;
  if (!_frontedForGesture) {
    _frontedForGesture = YES;
    _restingLevel = _window.level;
  }
  // Re-asserted on every tick: Gecko also writes the level and would drop the card
  // behind the frontmost app mid-resize.
  if (_window.level < kGestureFrontLevel) {
    _window.level = static_cast<NSWindowLevel>(kGestureFrontLevel);
  }
  [_window orderFrontRegardless];
}

- (void)standDownAfterGesture {
  if (!_frontedForGesture) return;
  _frontedForGesture = NO;
  if (!_window) return;
  _window.level = static_cast<NSWindowLevel>(_restingLevel);
  [_window orderFrontRegardless];
}

- (void)screenChanged {
  [self homeScreen];
  if (_animating || _swiping || _isPinching || _liveResizing) return;
  [self fitCorners:YES];
}

- (void)liveResizeEnded {
  // Programmatic resizes end in pinchEndedAtFrame:. Only a real edge drag reaches
  // here, and it is the only caller that sets _liveResizing.
  if (!_liveResizing || _ownLiveResize) return;
  _liveResizing = NO;
  if (!_window) return;
  [self endGestureChrome:NO];
  // A live resize that stops next to a screen corner docks into it.
  NSScreen *screen = [self homeScreen];
  zen_pip_throw::Rect visible = ThrowRect(screen.visibleFrame);
  NSRect frame = _window.frame;
  const zen_pip_zoom::AnchorCorner corner = zen_pip_zoom::NearestDockCorner(
      {NSMinX(frame), NSMinY(frame), NSWidth(frame), NSHeight(frame)},
      {visible.x, visible.y, visible.w, visible.h}, zen_pip_zoom::kSnapTolerance);
  if (corner != zen_pip_zoom::kAnchorNone) {
    zen_pip_throw::Rect target = zen_pip_throw::CornerFrame(
        static_cast<zen_pip_throw::Corner>(corner), NSWidth(frame), NSHeight(frame), visible);
    if (!NSEqualRects(NSMakeRect(target.x, target.y, target.w, target.h), frame)) {
      [self animateTo:NSMakeRect(target.x, target.y, target.w, target.h)];
      return;
    }
  }
  [self rescueIfLost];
}

- (void)windowMoved {
  // Watchdog: a missed gesture end must not freeze the window.
  if (_swiping && NSProcessInfo.processInfo.systemUptime - _swipeLastAt > 1.0) {
    [self abandonSwipe];
  }
  // Chrome is frozen for the gesture: no screen lookups, corner bends or shadow
  // invalidation inside a per-frame setFrameOrigin:.
  if (_swiping || _animating || _isPinching || _liveResizing) return;
  [self homeScreen];
  [self fitCorners:YES];
  if (NSEvent.pressedMouseButtons & 1) _sawDrag = YES;
  [NSObject cancelPreviousPerformRequestsWithTarget:self selector:@selector(settle) object:nil];
  [self performSelector:@selector(settle) withObject:nil afterDelay:0.12];
}

- (NSScreen *)homeScreen {
  NSScreen *screen = OverlappingScreen(_window.frame);
  if (screen) _lastScreen = screen;
  return screen ?: _lastScreen ?: NSScreen.mainScreen;
}

- (ZenPiPEdge)edgeBeyond {
  NSRect frame = _window.frame;
  NSRect visible = [self homeScreen].visibleFrame;
  CGFloat half = NSWidth(frame) / 2;
  if (NSMaxX(frame) - NSMaxX(visible) > half && !ScreenAt(NSMaxX(visible) + 1, NSMidY(frame)))
    return ZenPiPEdgeRight;
  if (NSMinX(visible) - NSMinX(frame) > half && !ScreenAt(NSMinX(visible) - 1, NSMidY(frame)))
    return ZenPiPEdgeLeft;
  return ZenPiPEdgeNone;
}

- (void)settle {
  if (NSEvent.pressedMouseButtons & 1) {
    [self performSelector:@selector(settle) withObject:nil afterDelay:0.12];
    return;
  }
  BOOL dragged = _sawDrag;
  _sawDrag = NO;
  ZenPiPEdge edge = [self edgeBeyond];
  if (edge != ZenPiPEdgeNone) return [self stashAt:edge];
  if (_stashedEdge != ZenPiPEdgeNone && !dragged) return [self stashAt:_stashedEdge];
  if (_stashedEdge != ZenPiPEdgeNone) [self setStashedEdge:ZenPiPEdgeNone];
  [self rescueIfLost];
}

- (NSScreen *)gestureHome {
  return _stashedEdge != ZenPiPEdgeNone && _stashScreen ? _stashScreen : [self homeScreen];
}

- (void)rescueIfLost {
  if (_stashedEdge != ZenPiPEdgeNone || _animating || _swiping || !_window.visible) return;
  const auto screens = ThrowScreens();
  const auto rescued = zen_pip_throw::Rescue(ThrowRect(_window.frame), screens.data(), (int)screens.size(),
                                             ScreenIndex([self homeScreen]));
  const NSRect target = NSMakeRect(rescued.x, rescued.y, rescued.w, rescued.h);
  if (!NSEqualRects(target, _window.frame)) [self animateTo:target];
}

- (NSRect)frameStashedAt:(ZenPiPEdge)edge {
  NSRect frame = _window.frame;
  NSRect visible = [self homeScreen].visibleFrame;
  frame.origin.x = edge == ZenPiPEdgeRight ? NSMaxX(visible) - kPeek : NSMinX(visible) - NSWidth(frame) + kPeek;
  frame.origin.y = MIN(MAX(NSMinY(frame), NSMinY(visible)), NSMaxY(visible) - NSHeight(frame));
  return frame;
}

- (void)stashAt:(ZenPiPEdge)edge {
  _stashScreen = [self homeScreen];
  [self setStashedEdge:edge];
  [self animateTo:[self frameStashedAt:edge]];
}

- (void)unstash {
  ZenPiPEdge edge = _stashedEdge;
  if (edge == ZenPiPEdgeNone) return;
  NSRect frame = _window.frame;
  NSRect visible = [self homeScreen].visibleFrame;
  frame.origin.x =
      edge == ZenPiPEdgeRight ? NSMaxX(visible) - NSWidth(frame) - kReturnMargin : NSMinX(visible) + kReturnMargin;
  [self setStashedEdge:ZenPiPEdgeNone];
  [self animateTo:frame];
}

- (void)setStashedEdge:(ZenPiPEdge)edge {
  _stashedEdge = edge;
  ZenPiPHandle *handle = _overlay.handle;
  if (edge != ZenPiPEdgeNone) {
    handle.edge = edge;
    handle.hidden = NO;
    _overlay.needsLayout = YES;
  }
  [NSAnimationContext runAnimationGroup:^(NSAnimationContext *context) {
    context.duration = 0.25;
    handle.animator.alphaValue = edge != ZenPiPEdgeNone ? 1 : 0;
  } completionHandler:^{
    if (self->_stashedEdge == ZenPiPEdgeNone) handle.hidden = YES;
  }];
}

// Motion only: stop the spring or timer, leaving cursor, PiP controls and elevation
// alone. Safe to call synchronously on the gesture-start path.
- (void)cancelMotion {
  if (_slide) {
    [_slide invalidate];
    [_slide release];
    _slide = nil;
  }
  if (_displayLink) {
    // The ivar is `id` because the class targets macOS 11; invalidate only where
    // CADisplayLink exists.
    if (@available(macOS 14.0, *)) {
      [(CADisplayLink *)_displayLink invalidate];
    }
    [_displayLink release];
    _displayLink = nil;
  }
  if (_animateDisplayLink) {
    if (@available(macOS 14.0, *)) {
      [(CADisplayLink *)_animateDisplayLink invalidate];
    }
    [_animateDisplayLink release];
    _animateDisplayLink = nil;
  }
  _animating = NO;
  _throwActive = NO;
  // A snap animation's live resize ends here so the picture repaints at its final
  // size. A pinch session is untouched: it calls this per wheel event.
  if (_ownLiveResizeForAnimation) {
    [self endOwnedLiveResize];
  }
}

- (void)stopMotion {
  [self cancelMotion];
  _carrying = NO;
  _swiping = NO;
  // Safety net: a gesture that ended through another path must not leave the card
  // lifted.
  if (!_isPinching && !_liveResizing && !_animating) [self standDownAfterGesture];
  [self showCursorIfNeeded];
  // Safety net: restore a shadow suppressed for a gesture that something else took
  // over.
  [self restoreShadowForResizeEnd];
  if (!_isPinching && !_liveResizing) {
    [self setPiPUIVisible:YES];
  }
}

- (void)animateTo:(NSRect)target {
  [self cancelMotion];
  [_window orderFrontRegardless];
  NSRect from = _window.frame;
  if (NSEqualRects(from, target)) {
    [self setPiPUIVisible:YES];
    [self showCursorIfNeeded];
    return;
  }
  _animating = YES;
  [self setElevated:YES animated:YES];
  [self bendCornersTo:zen_pip_throw::kFreeRadius animated:NO];
  [self setPiPUIVisible:NO];

  _animateFrom = from;
  _animateTarget = target;
  _animateStartAt = CACurrentMediaTime();
  _animateInitialDistX = NSMinX(from) - NSMinX(target);
  _animateInitialDistY = NSMinY(from) - NSMinY(target);
  const double initialDistW = NSWidth(from) - NSWidth(target);
  const double initialDistH = NSHeight(from) - NSHeight(target);
  _animateSizeChanges = (fabs(initialDistW) > 0.5 || fabs(initialDistH) > 0.5);
  if (_animateSizeChanges) {
    // The snap changes size too, so freeze the picture and drop the shadow for its
    // ~250 ms. Both are restored in cancelMotion or at the end of the tick.
    [self hideShadowForResize];
    [self beginOwnedLiveResize];
    _ownLiveResizeForAnimation = _ownLiveResize;
  }

  _animatePinRight = fabs(NSMaxX(from) - NSMaxX(target)) < 5.0;
  _animatePinLeft = fabs(NSMinX(from) - NSMinX(target)) < 5.0;
  _animatePinTop = fabs(NSMaxY(from) - NSMaxY(target)) < 5.0;
  _animatePinBottom = fabs(NSMinY(from) - NSMinY(target)) < 5.0;
  _animateAspect = NSWidth(from) / MAX(NSHeight(from), 1.0);

  if (@available(macOS 14.0, *)) {
    CADisplayLink *link = [_window.contentView displayLinkWithTarget:self selector:@selector(animateTick:)];
    link.preferredFrameRateRange = CAFrameRateRangeMake(60, 120, 120);
    [link addToRunLoop:NSRunLoop.mainRunLoop forMode:NSRunLoopCommonModes];
    _animateDisplayLink = [link retain];
    return;
  }

  __unsafe_unretained ZenPiPController *weakSelf = self;
  _slide = [[NSTimer scheduledTimerWithTimeInterval:1.0 / 120
                                           repeats:YES
                                             block:^(NSTimer *timer) {
                                               [weakSelf animateTick:timer];
                                             }] retain];
  [NSRunLoop.currentRunLoop addTimer:_slide forMode:NSRunLoopCommonModes];
}

- (void)animateTick:(id)sender {
  if (!_window || !_window.visible) {
    [self stopMotion];
    return;
  }

  CFTimeInterval now = CACurrentMediaTime();
  if (@available(macOS 14.0, *)) {
    if ([sender isKindOfClass:[CADisplayLink class]]) {
      CADisplayLink *dl = (CADisplayLink *)sender;
      if (dl.targetTimestamp > 0) now = dl.targetTimestamp;
    }
  }

  const double t = now - _animateStartAt;
  const NSRect from = _animateFrom;
  const NSRect target = _animateTarget;

  NSRect current = target;
  BOOL done = false;
  if (_animateSizeChanges) {
    const auto s = zen_pip_throw::SpringAt(1.0, 0, t, 0.38, 0.76);
    done = (std::fabs(s.offset) < 0.005 && std::fabs(s.velocity) < 0.05) || t > 0.55;
    if (!done) {
      const double progress = 1.0 - s.offset;
      const CGFloat curW = MAX(round(NSWidth(from) + (NSWidth(target) - NSWidth(from)) * progress), 100.0);
      const CGFloat curH = MAX(round(curW / _animateAspect), 60.0);

      CGFloat curX;
      if (_animatePinRight && !_animatePinLeft) {
        curX = NSMaxX(target) - curW;
      } else if (_animatePinLeft && !_animatePinRight) {
        curX = NSMinX(target);
      } else {
        curX = round(NSMinX(from) + (NSMinX(target) - NSMinX(from)) * progress);
      }

      CGFloat curY;
      if (_animatePinTop && !_animatePinBottom) {
        curY = NSMaxY(target) - curH;
      } else if (_animatePinBottom && !_animatePinTop) {
        curY = NSMinY(target);
      } else {
        curY = round(NSMinY(from) + (NSMinY(target) - NSMinY(from)) * progress);
      }
      current = NSMakeRect(curX, curY, curW, curH);
    }
  } else {
    const auto sx = zen_pip_throw::SpringAt(_animateInitialDistX, 0, t, 0.38, 0.76);
    const auto sy = zen_pip_throw::SpringAt(_animateInitialDistY, 0, t, 0.38, 0.76);
    done = zen_pip_throw::Resolved(sx, sy);
    if (!done) {
      current = NSMakeRect(round(NSMinX(target) + sx.offset), round(NSMinY(target) + sy.offset),
                           NSWidth(target), NSHeight(target));
    }
  }

  if (!done) {
    [_window setFrame:current display:NO];
    if (_animateSizeChanges) {
      [ZenPiPController updateShadowPathForWindow:_window size:current.size radius:10];
    }
    return;
  }

  [_window setFrame:target display:NO];
  [_window.contentView setNeedsDisplay:YES];
  [ZenPiPController updateShadowPathForWindow:_window size:target.size radius:10];
  [self cancelMotion];
  [self standDownAfterGesture];
  // Card at its final size: rebuild the resting shadow.
  [self restoreShadowForResizeEnd];
  _sawDrag = NO;
  [self fitCorners:YES];
  [self rescueIfLost];
  [self setElevated:NO animated:YES];
  [self setPiPUIVisible:YES];
  [self showCursorIfNeeded];
}

- (BOOL)throwFrom:(NSPoint)grab velocity:(NSPoint)velocity {
  NSRect frame = _window.frame;
  NSScreen *screen = [self homeScreen];
  zen_pip_throw::Corner corner =
      zen_pip_throw::PickCorner({grab.x, grab.y}, {velocity.x, velocity.y}, ThrowRect(screen.frame));
  if (corner == zen_pip_throw::kNoCorner) return NO;
  zen_pip_throw::Rect target =
      zen_pip_throw::CornerFrame(corner, NSWidth(frame), NSHeight(frame), ThrowRect(screen.visibleFrame));
  [self throwTo:NSMakeRect(target.x, target.y, target.w, target.h) velocity:velocity];
  return YES;
}

- (void)throwTo:(NSRect)target velocity:(NSPoint)velocity {
  [self cancelMotion];
  [self bendCornersTo:zen_pip_throw::kFreeRadius animated:NO];
  [NSObject cancelPreviousPerformRequestsWithTarget:self selector:@selector(settle) object:nil];
  _sawDrag = NO;
  _carrying = NO;
  if (_stashedEdge != ZenPiPEdgeNone) [self setStashedEdge:ZenPiPEdgeNone];
  [self setPiPUIVisible:NO];

  // Kept on the instance so a chained swipe can read the spring's velocity instead
  // of killing it.
  _throwFrom = _window.frame;
  _throwTarget = target;
  _throwVelocity = velocity;
  _throwStartAt = CACurrentMediaTime();
  _throwActive = YES;
  _animating = YES;

  if (@available(macOS 14.0, *)) {
    CADisplayLink *link = [_window.contentView displayLinkWithTarget:self selector:@selector(throwTick:)];
    link.preferredFrameRateRange = CAFrameRateRangeMake(60, 120, 120);
    [link addToRunLoop:NSRunLoop.mainRunLoop forMode:NSRunLoopCommonModes];
    _displayLink = [link retain];
    return;
  }

  // Fallback for pre-14 macOS: timer, origin only, never display:YES.
  __unsafe_unretained ZenPiPController *weakSelf = self;
  _slide = [[NSTimer scheduledTimerWithTimeInterval:1.0 / 120
                                           repeats:YES
                                             block:^(NSTimer *timer) {
                                               [weakSelf throwTick:timer];
                                             }] retain];
  [NSRunLoop.currentRunLoop addTimer:_slide forMode:NSRunLoopCommonModes];
}

- (void)throwTick:(id)sender {
  if (!_window || !_window.visible) {
    [self stopMotion];
    return;
  }
  CFTimeInterval now = CACurrentMediaTime();
  if (@available(macOS 14.0, *)) {
    if ([sender isKindOfClass:[CADisplayLink class]]) {
      CADisplayLink *dl = (CADisplayLink *)sender;
      if (dl.targetTimestamp > 0) now = dl.targetTimestamp;
    }
  }
  const double t = now - _throwStartAt;
  const auto x = zen_pip_throw::SpringAt(NSMinX(_throwFrom) - NSMinX(_throwTarget), _throwVelocity.x, t);
  const auto y = zen_pip_throw::SpringAt(NSMinY(_throwFrom) - NSMinY(_throwTarget), _throwVelocity.y, t);
  const BOOL done = zen_pip_throw::Resolved(x, y);
  const NSPoint origin = done
                             ? _throwTarget.origin
                             : NSMakePoint(round(NSMinX(_throwTarget) + x.offset), round(NSMinY(_throwTarget) + y.offset));
  if (!NSEqualPoints(origin, _window.frame.origin)) {
    [_window setFrameOrigin:origin];
  }
  if (!done) return;
  [self stopMotion];
  [self endGestureChrome:YES];
  [self rescueIfLost];
}

- (void)dragReleasedAt:(NSPoint)pointer velocity:(NSPoint)velocity {
  const BOOL reduceMotion = NSWorkspace.sharedWorkspace.accessibilityDisplayShouldReduceMotion;
  const BOOL flings = !reduceMotion && zen_pip_throw::DragFlings({velocity.x, velocity.y}) &&
                      [self edgeBeyond] == ZenPiPEdgeNone;
  const BOOL thrown = flings && [self throwFrom:pointer velocity:velocity];
  if (!thrown) [self rescueIfLost];
}

- (void)swipeBegan:(NSEvent *)event {
  // A throw in flight means a chained flick: read the spring velocity before
  // cancelling so the window keeps moving.
  const BOOL chainedSwipe = _throwActive;
  const NSPoint carry = chainedSwipe ? [self throwVelocityAt:CACurrentMediaTime()] : NSZeroPoint;

  [NSObject cancelPreviousPerformRequestsWithTarget:self selector:@selector(settle) object:nil];

  // A pinch cannot stay active under a swipe; its end timer would snap the window
  // mid-flick.
  _isPinching = NO;

  // Motion-critical part only. Chrome is deferred to beginGestureChrome.
  [self cancelMotion];
  _swiping = YES;
  // A pinch in flight loses: its idle timer would snap the window mid-flick. Safe
  // because endGestureChrome no-ops while `_swiping` is set.
  [ZenPiPZoom abandonZoomOn:_window];
  _swipeStart = _window.frame;
  _swipeHome = [self gestureHome];
  [self frontForGesture];

  CGPoint point = CGEventGetLocation(event.CGEvent);
  NSPoint pointer = NSMakePoint(point.x, NSMaxY(NSScreen.screens.firstObject.frame) - point.y);
  _swipeGrab = NSMakePoint(MIN(MAX(pointer.x - NSMinX(_swipeStart), 0), NSWidth(_swipeStart)),
                           MIN(MAX(pointer.y - NSMinY(_swipeStart), 0), NSHeight(_swipeStart)));
  _swipeLastDelta = NSZeroPoint;

  if (chainedSwipe && (carry.x != 0 || carry.y != 0)) {
    _swipeCarry = carry;
    _carrying = YES;
    _carryStart = _carryLastAt = CACurrentMediaTime();
  } else {
    _carrying = NO;
  }

  // Move first: this is the only visible response on frame one.
  [self swipeMoved:event];
  [self beginGestureChrome:ZenPiPGestureSwipe chained:chainedSwipe];
}

- (NSPoint)throwVelocityAt:(CFTimeInterval)now {
  if (!_throwActive) return NSZeroPoint;
  const double t = MAX(0.0, now - _throwStartAt);
  const auto x = zen_pip_throw::SpringAt(NSMinX(_throwFrom) - NSMinX(_throwTarget), _throwVelocity.x, t);
  const auto y = zen_pip_throw::SpringAt(NSMinY(_throwFrom) - NSMinY(_throwTarget), _throwVelocity.y, t);
  return NSMakePoint(x.velocity, y.velocity);
}

+ (ZenPiPController *)controllerUnderPointer {
  const NSPoint mouse = NSEvent.mouseLocation;
  const NSInteger windowNumber = [NSWindow windowNumberAtPoint:mouse belowWindowWithWindowNumber:0];
  if (windowNumber > 0) {
    NSWindow *window = [NSApp windowWithWindowNumber:windowNumber];
    // Cards can own child panels; resolve up to the window with a controller.
    while (window && ![self forWindow:window] && window.parentWindow) {
      window = window.parentWindow;
    }
    ZenPiPController *controller = window ? [self forWindow:window] : nil;
    if (controller && controller.window.isVisible) return controller;
  }

  // Nothing under the pointer (a gap or the desktop), or the platform reports a
  // window of another app: fall back to a visible card under the pointer, so a
  // gesture aimed at a card covered by another app still lands.
  for (NSWindow *candidate in NSApp.windows) {
    if (!candidate.visible) continue;
    if (!NSPointInRect(mouse, candidate.frame)) continue;
    ZenPiPController *controller = [self forWindow:candidate];
    if (controller && controller.window.isVisible) return controller;
  }
  return nil;
}

// Chrome for both gesture kinds, applied one loop turn after the first moved frame
// and dropped if the gesture is already over.
- (void)beginGestureChrome:(ZenPiPGesture)kind chained:(BOOL)chained {
  [self frontForGesture];
  const uint64_t generation = ++_gestureGeneration;
  [self retain];
  dispatch_async(dispatch_get_main_queue(), ^{
    if (_gestureGeneration == generation) {
      if ((kind == ZenPiPGestureSwipe && _swiping) || (kind == ZenPiPGesturePinch && _isPinching)) {
        [self applyGestureChrome:kind chained:chained];
      }
    }
    [self release];
  });
}

- (void)applyGestureChrome:(ZenPiPGesture)kind chained:(BOOL)chained {
  if (!_window) return;
  // Window, not app: fronting the card does not drag the browser window forward.
  [self frontForGesture];
  [self setPiPUIVisible:NO];
  if (kind == ZenPiPGesturePinch) {
    // A resize is a sustained gesture: drop the shadow for its duration instead of
    // re-rasterising per tick.
    [self hideShadowForResize];
  } else {
    [self setElevated:YES animated:YES];
  }
  [self hideCursorIfNeeded];
}

// Shared tail: controls and shadow back, radius unfrozen, cursor back. Idempotent,
// and a no-op while a swipe owns the window.
- (void)endGestureChrome:(BOOL)restoreUI {
  if (!_window || _swiping) return;
  [self showCursorIfNeeded];
  if (restoreUI) [self setPiPUIVisible:YES];
  // Rebuild the resting shadow once from the final frame.
  [self restoreShadowForResizeEnd];
  [self setElevated:NO animated:YES];
  if (!_animating) {
    [self standDownAfterGesture];
    [self fitCorners:YES];
    [ZenPiPController updateShadowPathForWindow:_window
                                          size:_window.contentView.bounds.size
                                        radius:[self cornerRadius]];
  }
}

- (void)moveBy:(zen_pip_throw::Point)delta {
  zen_pip_throw::Point d = delta;
  if (_carrying) {
    // Blend the cancelled throw's momentum into the new swipe for ~120 ms.
    const CFTimeInterval now = CACurrentMediaTime();
    const double age = MAX(0.0, now - _carryStart);
    const double dt = MIN(MAX(now - _carryLastAt, 0.0), 0.05);
    _carryLastAt = now;
    const double decay = std::exp(-age / 0.06);
    d.x += _swipeCarry.x * decay * dt;
    d.y += _swipeCarry.y * decay * dt;
    if (decay < 0.02) _carrying = NO;
  }
  if (d.x == 0 && d.y == 0) return;
  const auto screens = ThrowScreens();
  const auto next = zen_pip_throw::MoveWithin(ThrowRect(_window.frame), d, screens.data(), (int)screens.size(),
                                              ScreenIndex(_swipeHome));
  const NSPoint origin = NSMakePoint(next.x, next.y);
  if (NSEqualPoints(origin, _window.frame.origin)) return;
  [_window setFrameOrigin:origin];
}

- (void)abandonSwipe {
  if (!_swiping) return;
  _swiping = NO;
  _carrying = NO;
  [self endGestureChrome:YES];
}

- (void)swipeMoved:(NSEvent *)event {
  const auto delta =
      zen_pip_throw::FingerDelta(event.scrollingDeltaX, event.scrollingDeltaY, event.isDirectionInvertedFromDevice);
  _swipeLastDelta = NSMakePoint(delta.x, delta.y);
  _swipeLastAt = NSProcessInfo.processInfo.systemUptime;
  [self moveBy:delta];
}

- (void)swipeEnded:(NSEvent *)event cancelled:(BOOL)cancelled {
  [self moveBy:zen_pip_throw::FingerDelta(event.scrollingDeltaX, event.scrollingDeltaY,
                                          event.isDirectionInvertedFromDevice)];
  // No debounce: the throw starts on this event. swipeBegan carries the spring
  // velocity for a fast re-touch.
  [self completeSwipeEnded:event cancelled:cancelled];
}

- (void)completeSwipeEnded:(NSEvent *)event cancelled:(BOOL)cancelled {
  _swiping = NO;
  _carrying = NO;
  // Fingers off the trackpad: show the cursor now, even if the window keeps
  // gliding. Controls stay hidden until settle.
  [self showCursorIfNeeded];
  const NSPoint last = _swipeLastDelta;
  const BOOL fresh = NSProcessInfo.processInfo.systemUptime - _swipeLastAt <= zen_pip_throw::kVelocityWindow;
  const BOOL flings = !cancelled && fresh && !NSWorkspace.sharedWorkspace.accessibilityDisplayShouldReduceMotion &&
                      zen_pip_throw::SwipeFlings({last.x, last.y});
  const NSRect frame = _window.frame;
  const NSPoint grab = NSMakePoint(NSMinX(frame) + _swipeGrab.x, NSMinY(frame) + _swipeGrab.y);
  const ZenPiPEdge edge = [self edgeBeyond];
  BOOL thrown = NO;
  if (edge != ZenPiPEdgeNone) {
    [self stashAt:edge];
  } else {
    if (_stashedEdge != ZenPiPEdgeNone) [self setStashedEdge:ZenPiPEdgeNone];
    const auto velocity = zen_pip_throw::SwipeVelocity({last.x, last.y});
    thrown = flings && [self throwFrom:grab velocity:NSMakePoint(velocity.x, velocity.y)];
  }
  if (thrown || edge != ZenPiPEdgeNone) {
    // Motion owns the chrome; the throw or snap restores it when it settles.
  } else {
    [self endGestureChrome:YES];
  }
  [self rescueIfLost];
}

- (void)hideCursorIfNeeded {
  if (_cursorHidden) return;
  [NSCursor hide];
  _cursorHidden = YES;
}

- (void)showCursorIfNeeded {
  if (!_cursorHidden) return;
  [NSCursor unhide];
  _cursorHidden = NO;
}

- (void)pinchBegan {
  if (_swiping) [self abandonSwipe];
  _isPinching = YES;
  [self frontForGesture];
  // Announce now, not with the chrome: the page freezes the remote video viewport
  // from this notification, before the first size change lands.
  NotifyPiPGestureActive(YES);
  // Same lifecycle as a swipe: kill any spring, then apply chrome after the resize
  // lands.
  [self cancelMotion];
  [self beginGestureChrome:ZenPiPGesturePinch chained:NO];
}

- (void)pinchEndedAtFrame:(NSRect)target {
  _isPinching = NO;
  // Cue for the page to unfreeze the remote video viewport. Sent on every ending,
  // including cancel, or the page stays frozen.
  NotifyPiPGestureActive(NO);
  // A swipe that started meanwhile owns the window; do not snap under it.
  if (_swiping) return;
  if (NSIsEmptyRect(target)) {
    [self clampToScreen];
    [self endGestureChrome:NO];
    [self setPiPUIVisible:YES];
    return;
  }
  [self endGestureChrome:NO];
  [self animateTo:target];
}

// Fit the window back on screen without changing its size. A cursor-following
// resize can push an edge past the visible frame.
- (void)clampToScreen {
  if (!_window) return;
  NSRect visible = [self homeScreen].visibleFrame;
  NSRect frame = _window.frame;
  NSRect fit =
      NSMakeRect(std::clamp(NSMinX(frame), NSMinX(visible), std::max(NSMinX(visible), NSMaxX(visible) - NSWidth(frame))),
                 std::clamp(NSMinY(frame), NSMinY(visible), std::max(NSMinY(visible), NSMaxY(visible) - NSHeight(frame))),
                 NSWidth(frame), NSHeight(frame));
  if (!NSEqualRects(fit, frame)) [_window setFrame:fit display:NO];
}

@end

namespace zen_pip {

void InstallMonitors() {
  static dispatch_once_t onceToken;
  dispatch_once(&onceToken, ^{
    // Dragging the card is tracked from the mouse monitors: AppKit's own drag moves
    // the window but would not record the samples the throw needs.
    [NSEvent
        addLocalMonitorForEventsMatchingMask:NSEventMaskLeftMouseDown | NSEventMaskLeftMouseDragged |
                                             NSEventMaskLeftMouseUp
                                     handler:^NSEvent *(NSEvent *event) {
                                       if (event.type == NSEventTypeLeftMouseDown) {
                                         NSWindow *window = event.window;
                                         ZenPiPController *controller =
                                             (window && [window isKindOfClass:[NSWindow class]])
                                                 ? [ZenPiPController forWindow:window]
                                                 : nil;
                                         if (!controller) {
                                           controller = [ZenPiPController controllerUnderPointer];
                                           if (controller) window = controller.window;
                                         }
                                         if (!controller) return event;
                                         gDragged = window;
                                         [ZenPiPController abandonSwipeOn:window];
                                         [ZenPiPZoom abandonZoomOn:window];
                                         [controller stopMotion];
                                         NSPoint mouse = ScreenLocation(event);
                                         gLastMouse = mouse;
                                         gGrabLocal = NSMakePoint(mouse.x - NSMinX(window.frame),
                                                                  mouse.y - NSMinY(window.frame));
                                         gDragHome = [controller gestureHome];
                                         gDragSamples.clear();
                                         SampleDrag(event, mouse);
                                         return event;
                                       }
                                       NSWindow *window = gDragged;
                                       if (!window || ![window isKindOfClass:[NSWindow class]]) {
                                         gDragged = nil;
                                         gDragSamples.clear();
                                         return event;
                                       }
                                       if (event.type == NSEventTypeLeftMouseUp) {
                                         gDragged = nil;
                                         const NSPoint grabbed =
                                             NSMakePoint(NSMinX(window.frame) + gGrabLocal.x,
                                                         NSMinY(window.frame) + gGrabLocal.y);
                                         const auto velocity = zen_pip_throw::ReleaseVelocity(
                                             gDragSamples.data(), (int)gDragSamples.size(), event.timestamp);
                                         gDragSamples.clear();
                                         [[ZenPiPController forWindow:window]
                                             dragReleasedAt:grabbed
                                                 velocity:NSMakePoint(velocity.x, velocity.y)];
                                         return event;
                                       }
                                       NSPoint mouse = ScreenLocation(event);
                                       SampleDrag(event, mouse);
                                       const auto screens = ThrowScreens();
                                       const auto next = zen_pip_throw::MoveWithin(
                                           ThrowRect(window.frame), {mouse.x - gLastMouse.x, mouse.y - gLastMouse.y},
                                           screens.data(), (int)screens.size(), ScreenIndex(gDragHome));
                                       gLastMouse = mouse;
                                       [window setFrameOrigin:NSMakePoint(next.x, next.y)];
                                       return event;
                                     }];

    [NSEvent addLocalMonitorForEventsMatchingMask:NSEventMaskScrollWheel | NSEventMaskMagnify
                                          handler:^NSEvent *(NSEvent *event) {
                                            return [ZenPiPController handleSwipe:event] || [ZenPiPZoom handle:event]
                                                       ? nil
                                                       : event;
                                          }];

    // Magnify reaches the active app only, so a pinch over an inactive Zen needs a
    // global monitor. It cannot consume, so the other app may get the first step;
    // once the card is in front, the local monitor owns the rest.
    [NSEvent addGlobalMonitorForEventsMatchingMask:NSEventMaskMagnify
                                           handler:^(NSEvent *event) {
                                             if (NSApp.isActive) return;
                                             ZenPiPController *controller =
                                                 [ZenPiPController controllerUnderPointer];
                                             if (!controller || ![ZenPiPZoom zooms:controller.window]) return;
                                             [controller frontForGesture];
                                             [ZenPiPZoom handle:event];
                                           }];
  });
}

BOOL Attach(NSWindow *window) { return [ZenPiPController attachToWindow:window]; }

void Detach(NSWindow *window) { [ZenPiPController detachFromWindow:window]; }

}  // namespace zen_pip
