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
    if (
      name === "ZenBrowserToolbar:Color" &&
      topChromeWindow &&
      this.manager.isCurrentGlobal
    ) {
      topChromeWindow.gZenBrowserToolbar?.setColor(
        top.embedderElement,
        isColor(data) ? data : null
      );
    }
  }
}
