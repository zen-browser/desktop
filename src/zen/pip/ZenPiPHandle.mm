/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#import "ZenPictureInPictureInternal.h"
#import <QuartzCore/QuartzCore.h>

using namespace zen_pip;

@implementation ZenPiPHandle {
  NSTrackingArea *_tracking;
  NSImageView *_chevron;
  void (^_onClick)(void);
}

- (instancetype)initWithFrame:(NSRect)frame {
  if ((self = [super initWithFrame:frame])) {
    self.wantsLayer = YES;
    _chevron = [[NSImageView alloc] init];
    _chevron.contentTintColor = [NSColor colorWithWhite:1 alpha:0.95];
    _chevron.symbolConfiguration =
        [NSImageSymbolConfiguration configurationWithPointSize:15 weight:NSFontWeightSemibold];
    [self addSubview:_chevron];
    [self setHovered:NO];
  }
  return self;
}

- (void)dealloc {
  if (_tracking) {
    [self removeTrackingArea:_tracking];
    [_tracking release];
    _tracking = nil;
  }
  [_chevron release];
  _chevron = nil;
  [_onClick release];
  _onClick = nil;
  [super dealloc];
}

- (void (^)(void))onClick {
  return _onClick;
}

- (void)setOnClick:(void (^)(void))onClick {
  if (_onClick != onClick) {
    [_onClick release];
    _onClick = [onClick copy];
  }
}

- (void)setEdge:(ZenPiPEdge)edge {
  _edge = edge;
  NSString *name = edge == ZenPiPEdgeLeft ? @"chevron.compact.right" : @"chevron.compact.left";
  _chevron.image = [NSImage imageWithSystemSymbolName:name accessibilityDescription:nil];
  self.needsLayout = YES;
}

- (void)setHovered:(BOOL)hovered {
  _hovered = hovered;
  self.layer.backgroundColor = [NSColor colorWithWhite:0 alpha:hovered ? 0.7 : 0.5].CGColor;
}

- (BOOL)isFlipped { return YES; }
- (BOOL)acceptsFirstMouse:(NSEvent *)event { return YES; }
- (BOOL)mouseDownCanMoveWindow { return NO; }

- (void)updateTrackingAreas {
  [super updateTrackingAreas];
  if (_tracking) {
    [self removeTrackingArea:_tracking];
    [_tracking release];
    _tracking = nil;
  }
  _tracking = [[NSTrackingArea alloc]
      initWithRect:NSZeroRect
           options:NSTrackingMouseEnteredAndExited | NSTrackingActiveAlways | NSTrackingInVisibleRect |
                   NSTrackingCursorUpdate
             owner:self
          userInfo:nil];
  [self addTrackingArea:_tracking];
}

- (void)mouseEntered:(NSEvent *)event {
  self.hovered = YES;
}

- (void)mouseExited:(NSEvent *)event {
  self.hovered = NO;
}

- (void)cursorUpdate:(NSEvent *)event {
  [NSCursor.pointingHandCursor set];
}

// Dragging belongs to the window-level monitor; starting an AppKit drag loop here
// would fight it and move the card twice.
- (void)mouseUp:(NSEvent *)event {
  if (self.onClick) self.onClick();
}

- (void)layout {
  [super layout];
  NSSize size = NSMakeSize(16, 28);
  _chevron.frame =
      NSMakeRect(floor((NSWidth(self.bounds) - size.width) / 2), floor((NSHeight(self.bounds) - size.height) / 2),
                 size.width, size.height);
}

@end
