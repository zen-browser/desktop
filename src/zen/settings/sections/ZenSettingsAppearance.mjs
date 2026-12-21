/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const kSingleToolbarPref = "zen.view.use-single-toolbar";
const kToolbarStylePref = "zen.view.toolbar-style";
const kExpandedSidebarPref = "zen.view.sidebar-expanded";
const kBackdropPref = "widget.windows.mica.toplevel-backdrop";

export class ZenSettingsAppearance {
  constructor(settings) {
    this.settings = settings;
    this.#initLayout();
    this.#initBackdrop();
  }

  #initBackdrop() {
    const list = document.getElementById("zen-settings-backdrop");
    if (!list) {
      return;
    }
    document.getElementById("zen-settings-backdrop-group").hidden =
      !window.matchMedia("(-moz-windows-mica)").matches;
    this.settings.watchPrefs([kBackdropPref], () => {
      const backdrop = Services.prefs.getIntPref(kBackdropPref, 0);
      list.value = backdrop == 1 || backdrop == 2 ? String(backdrop) : "3";
      list.disabled = Services.prefs.prefIsLocked(kBackdropPref);
    });
    list.addEventListener("command", () => {
      Services.prefs.setIntPref(kBackdropPref, parseInt(list.value, 10));
    });
  }

  #initThumbnailGroup(group, onSelect) {
    const options = [...group.querySelectorAll(".zen-settings-layout-option")];
    const render = value => {
      group.dataset.value = value;
      for (const option of options) {
        const isSelected = !option.disabled && option.dataset.value == value;
        option.setAttribute("aria-checked", isSelected);
        option.tabIndex = isSelected ? 0 : -1;
      }
    };
    group.addEventListener("click", event => {
      const option = event.target.closest(".zen-settings-layout-option");
      if (option && !option.disabled) {
        onSelect(option.dataset.value);
      }
    });
    group.addEventListener("keydown", event => {
      const offset = {
        ArrowRight: 1,
        ArrowDown: 1,
        ArrowLeft: -1,
        ArrowUp: -1,
      }[event.key];
      const enabled = options.filter(option => !option.disabled);
      const index = enabled.indexOf(document.activeElement);
      const next = enabled[index + offset];
      if (offset && next) {
        event.preventDefault();
        next.focus();
        onSelect(next.dataset.value);
      }
    });
    return render;
  }

  #initLayout() {
    const sidebarPicker = document.getElementById("zen-settings-sidebar-style");
    const toolbarPicker = document.getElementById("zen-settings-toolbar-style");
    const sidebarOption = toolbarPicker.querySelector('[data-value="sidebar"]');

    const renderSidebar = this.#initThumbnailGroup(sidebarPicker, value => {
      Services.prefs.setBoolPref(kExpandedSidebarPref, value == "expanded");
    });
    const renderToolbar = this.#initThumbnailGroup(toolbarPicker, value => {
      if (value == "sidebar") {
        Services.prefs.setBoolPref(kSingleToolbarPref, true);
      } else {
        Services.prefs.setBoolPref(kSingleToolbarPref, false);
        Services.prefs.setStringPref(kToolbarStylePref, value);
      }
    });

    this.settings.watchPrefs(
      [kSingleToolbarPref, kExpandedSidebarPref, kToolbarStylePref],
      () => {
        const sidebarExpanded = Services.prefs.getBoolPref(
          kExpandedSidebarPref,
          true
        );
        const useSingleToolbar = Services.prefs.getBoolPref(
          kSingleToolbarPref,
          true
        );
        const toolbarStyle = Services.prefs.getStringPref(
          kToolbarStylePref,
          "integrated"
        );
        renderSidebar(sidebarExpanded ? "expanded" : "collapsed");
        sidebarOption.disabled = !sidebarExpanded;
        let activeToolbar = "integrated";
        if (sidebarExpanded && useSingleToolbar) {
          activeToolbar = "sidebar";
        } else if (toolbarStyle === "minimal") {
          activeToolbar = "minimal";
        }
        renderToolbar(activeToolbar);
      }
    );
  }
}
