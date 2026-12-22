/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

// Globals the chrome window holds that neither Gecko's generated types nor
// browser-window.d.ts declare. Written by hand, so update_ts_types.py leaves
// it alone.
//
// Zen's managers are assigned as `window.gZenX = new nsZenX()` without the
// class being exported, so there is no type to point at and they are `any` for
// now. Narrowing one means exporting its class and importing the type here.

declare var gZenWorkspaces: any;
declare var gZenUIManager: any;
declare var gZenVerticalTabsManager: any;
declare var gZenFolders: any;
declare var gZenGlanceManager: any;
declare var gZenPinnedTabManager: any;
declare var gZenViewSplitter: any;
declare var gZenCompactModeManager: any;
declare var gZenThemePicker: any;
declare var gZenEmojiPicker: any;
declare var gZenMediaController: any;
declare var gZenIntegrationsUI: any;
declare var gZenStartup: any;
declare var ZenThemeModifier: any;
declare var ZenHasPolyfill: any;

// browser.xhtml scripts and lazy module getters.
declare var gNavToolbox: XULElement;
declare var gReduceMotion: boolean;
declare var TabContextMenu: any;
declare var TAB_DROP_TYPE: string;
declare var PanelMultiView: any;
declare var SessionStore: any;
declare var PlacesUtils: any;
declare var AppConstants: any;
declare var XPCOMUtils: any;

// Element types used in JSDoc across src/zen.
type Tab = MozTabbrowserTab;
type Browser = XULBrowserElement;
declare class MozTabbrowserTab extends XULElement {
  [key: string]: any;
}
declare class MozTabbrowserTabGroup extends XULElement {
  [key: string]: any;
}
