#ifndef ZEN_PIP_ZENPICTUREINPICTUREINTERNAL_H_
#define ZEN_PIP_ZENPICTUREINPICTUREINTERNAL_H_

#import <Cocoa/Cocoa.h>
#include <vector>

@class CADisplayLink;

namespace zen_pip_throw {
struct Point;
struct Rect;
struct Screen;
}

@interface NSWindow (ZenPiPLiveResize)
// The only way into live-resize mode outside AppKit's tracking loop. It runs
// -viewWillStartLiveResize, which tells Gecko to stop laying out the picture per
// tick.
- (void)_startLiveResize;
- (void)_endLiveResize;
@end

namespace zen_pip {

constexpr CGFloat kPeek = 28;
constexpr CGFloat kReturnMargin = 16;
constexpr CFTimeInterval kCornerBendDuration = 0.2;

}

typedef NS_ENUM(NSInteger, ZenPiPEdge) { ZenPiPEdgeNone = 0, ZenPiPEdgeLeft = -1, ZenPiPEdgeRight = 1 };

// Shared gesture lifecycle for the swipe and the pinch. Chrome (window order,
// cursor, PiP controls, elevation, corner radius) is identical for both.
typedef NS_ENUM(NSInteger, ZenPiPGesture) { ZenPiPGestureSwipe = 1, ZenPiPGesturePinch = 2 };

@interface ZenPiPControl : NSView
@property (nonatomic, copy) void (^onClick)(void);
@property (nonatomic) BOOL hovered;
@end

@interface ZenPiPHandle : ZenPiPControl
@property (nonatomic) ZenPiPEdge edge;
@end

@interface ZenPiPOverlay : NSView
@property (nonatomic, readonly) ZenPiPHandle *handle;
@end

@interface ZenPiPController : NSObject
@property (nonatomic, readonly) NSWindow *window;
@property (nonatomic, readonly) ZenPiPOverlay *overlay;
@property (nonatomic, readonly) ZenPiPEdge stashedEdge;
+ (instancetype)forWindow:(NSWindow *)window;
+ (BOOL)attachToWindow:(NSWindow *)window;
+ (void)detachFromWindow:(NSWindow *)window;
+ (void)updateShadowPathForWindow:(NSWindow *)window radius:(CGFloat)radius;
+ (void)updateShadowPathForWindow:(NSWindow *)window size:(CGSize)size radius:(CGFloat)radius;
// Card under the pointer, or nil. Falls back to scanning visible cards when the
// platform reports a window of another app there.
+ (ZenPiPController *)controllerUnderPointer;
- (instancetype)initWithWindow:(NSWindow *)window;
- (void)roundCorners;
- (CGFloat)cornerRadius;
- (void)unstash;
- (void)stopMotion;
- (void)abandonSwipe;
- (NSScreen *)gestureHome;
- (void)dragReleasedAt:(NSPoint)pointer velocity:(NSPoint)velocity;
- (void)pinchBegan;
- (void)pinchEndedAtFrame:(NSRect)target;
- (void)setElevated:(BOOL)elevated animated:(BOOL)animated;
- (void)setPiPUIVisible:(BOOL)visible;
// Programmatic live resize for the pinch, so the window server scales the last
// composited frame instead of Gecko relaying out the picture. Both calls must be
// paired.
- (void)beginOwnedLiveResize;
- (void)endOwnedLiveResize;
// Lift the card above the frontmost app for a gesture without activating the app
// or fronting the browser window. Always paired.
- (void)frontForGesture;
- (void)standDownAfterGesture;
@end

@interface ZenPiPController () {
  NSWindow *_window;
  BOOL _detached;
  ZenPiPOverlay *_overlay;
  ZenPiPEdge _stashedEdge;
  // Level the card was lifted from, and whether the lift is still applied.
  NSInteger _restingLevel;
  BOOL _frontedForGesture;
  NSMutableArray *_observers;
  NSTimer *_slide;
  id _displayLink;  // CADisplayLink on macOS 14+; `id` keeps the availability check out of the class layout
  id _animateDisplayLink;
  NSRect _animateFrom;
  NSRect _animateTarget;
  CFTimeInterval _animateStartAt;
  BOOL _animateSizeChanges;
  BOOL _animatePinRight;
  BOOL _animatePinLeft;
  BOOL _animatePinTop;
  BOOL _animatePinBottom;
  CGFloat _animateAspect;
  double _animateInitialDistX;
  double _animateInitialDistY;
  BOOL _animating;
  BOOL _sawDrag;
  BOOL _swiping;
  BOOL _cursorHidden;
  BOOL _isPinching;
  BOOL _isElevated;
  BOOL _liveResizing;
  // A live resize this code started (pinch or snap), as opposed to a user edge
  // drag. Its notifications are ignored and the pinch path applies its chrome.
  BOOL _ownLiveResize;
  // The owned live resize belongs to a size-changing snap, so ending motion must
  // leave the mode. A pinch session ends its own.
  BOOL _ownLiveResizeForAnimation;
  BOOL _shadowSuppressedForResize;
  // Momentum carried from a throw into a chained swipe.
  NSPoint _swipeCarry;
  BOOL _carrying;
  CFTimeInterval _carryStart;
  CFTimeInterval _carryLastAt;
  // Throw state, so a chained swipe can read the spring's velocity.
  BOOL _throwActive;
  NSRect _throwFrom;
  NSRect _throwTarget;
  NSPoint _throwVelocity;
  CFTimeInterval _throwStartAt;
  uint64_t _gestureGeneration;
  NSPoint _swipeGrab;
  NSPoint _swipeLastDelta;
  NSTimeInterval _swipeLastAt;
  NSRect _swipeStart;
  __unsafe_unretained NSScreen *_lastScreen;
  __unsafe_unretained NSScreen *_swipeHome;
  __unsafe_unretained NSScreen *_stashScreen;
}
- (void)detach;
- (void)windowMoved;
- (void)fitCorners:(BOOL)animated;
- (void)bendCornersTo:(CGFloat)radius animated:(BOOL)animated;
- (void)screenChanged;
- (NSScreen *)homeScreen;
- (ZenPiPEdge)edgeBeyond;
- (BOOL)throwFrom:(NSPoint)grab velocity:(NSPoint)velocity;
- (void)throwTo:(NSRect)target velocity:(NSPoint)velocity;
- (void)settle;
- (void)rescueIfLost;
- (NSRect)frameStashedAt:(ZenPiPEdge)edge;
- (void)stashAt:(ZenPiPEdge)edge;
- (void)setStashedEdge:(ZenPiPEdge)edge;
- (void)animateTo:(NSRect)target;
- (void)animateTick:(id)sender;
- (void)cancelMotion;
- (void)swipeBegan:(NSEvent *)event;
- (void)beginGestureChrome:(ZenPiPGesture)kind chained:(BOOL)chained;
- (void)applyGestureChrome:(ZenPiPGesture)kind chained:(BOOL)chained;
- (void)endGestureChrome:(BOOL)restoreUI;
- (void)throwTick:(id)sender;
- (NSPoint)throwVelocityAt:(CFTimeInterval)now;
- (void)moveBy:(zen_pip_throw::Point)delta;
- (void)swipeMoved:(NSEvent *)event;
- (void)swipeEnded:(NSEvent *)event cancelled:(BOOL)cancelled;
- (void)completeSwipeEnded:(NSEvent *)event cancelled:(BOOL)cancelled;
- (void)clampToScreen;
- (void)hideCursorIfNeeded;
- (void)showCursorIfNeeded;
- (void)hideShadowForResize;
- (void)restoreShadowForResizeEnd;
@end

@interface ZenPiPController (Swipe)
+ (BOOL)handleSwipe:(NSEvent *)event;
+ (void)abandonSwipeOn:(NSWindow *)window;
@end

@interface ZenPiPZoom : NSObject
+ (BOOL)handle:(NSEvent *)event;
+ (BOOL)zooms:(NSWindow *)window;
+ (void)abandonZoomOn:(NSWindow *)window;
@end

namespace zen_pip {

NSScreen *ScreenFor(NSRect frame);
zen_pip_throw::Rect ThrowRect(NSRect r);
int ScreenIndex(NSScreen *screen);
std::vector<zen_pip_throw::Screen> ThrowScreens();
void InstallMonitors();
BOOL Attach(NSWindow *window);
void Detach(NSWindow *window);

}

#endif  // ZEN_PIP_ZENPICTUREINPICTUREINTERNAL_H_
