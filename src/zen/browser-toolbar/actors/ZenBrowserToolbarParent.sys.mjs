// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

function isColor(data) {
  return (
    Array.isArray(data) &&
    data.length === 3 &&
    data.every(
      channel => Number.isInteger(channel) && channel >= 0 && channel <= 255
    )
  );
}

export class ZenBrowserToolbarParent extends JSWindowActorParent {
  receiveMessage({ name, data }) {
    const { topChromeWindow, top } = this.browsingContext;
    const toolbar = topChromeWindow?.gZenBrowserToolbar;
    if (!toolbar || !this.manager.isCurrentGlobal) {
      return;
    }
    if (name === "ZenBrowserToolbar:Loaded") {
      toolbar.onPageLoaded(top.embedderElement);
      if (toolbar.isSampled(top.embedderElement)) {
        this.sendAsyncMessage("ZenBrowserToolbar:Observe");
      }
    } else if (
      name === "ZenBrowserToolbar:Color" &&
      toolbar.isSampled(top.embedderElement)
    ) {
      toolbar.setColor(top.embedderElement, isColor(data) ? data : null);
    }
  }
}
