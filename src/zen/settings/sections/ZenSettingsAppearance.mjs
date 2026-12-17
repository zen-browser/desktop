/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const kSingleToolbarPref = "zen.view.use-single-toolbar";
const kExpandedSidebarPref = "zen.view.sidebar-expanded";
const kBackdropPref = "widget.windows.mica.toplevel-backdrop";

export class ZenSettingsAppearance {
  constructor(settings) {
    this.settings = settings;
    this.#initLayout();
    this.#initBackdrop();
    this.#initWallpaper();
  }

  #initWallpaper() {
    const { BrowserWindowTracker: tracker } = ChromeUtils.importESModule(
      "resource:///modules/BrowserWindowTracker.sys.mjs"
    );
    for (const area of ["sidebar", "main"]) {
      const control = suffix =>
        document.getElementById("zen-wallpaper-" + area + "-" + suffix);
      const mode = control("mode");
      const path = control("path");
      const file = control("file");
      const error = control("error");
      const apply = control("apply");
      let uuid;
      let picker;
      const options = control("options");
      const fit = control("fit");
      const sliders = ["opacity", "blur", "brightness", "x", "y"];
      let values;
      const updateLabel = key => {
        control(key + "-value").textContent =
          values[key] + (key === "blur" ? " px" : "%");
      };
      const renderStyle = () => {
        values = picker.getWallpaperStyle(uuid, area);
        fit.value = values.fit;
        control("x").disabled = control("y").disabled =
          values.fit === "stretch";
        for (const key of sliders) {
          control(key).value = values[key];
          updateLabel(key);
        }
      };
      for (const key of sliders) {
        control(key).addEventListener("input", event => {
          values[key] = event.target.valueAsNumber;
          updateLabel(key);
          picker.applyWallpaperStyle(uuid, area, values);
        });
        control(key).addEventListener("change", () => {
          picker.setWallpaperStyle(uuid, area, values);
        });
      }
      fit.addEventListener("command", () => {
        values.fit = fit.value;
        picker.setWallpaperStyle(uuid, area, values);
        renderStyle();
      });
      control("reset").addEventListener("click", () => {
        picker.setWallpaperStyle(uuid, area, null);
        renderStyle();
      });
      const showEditor = visible => {
        options.hidden = !visible || !picker.getWallpaper(uuid, area).uri;
        if (options.hidden) {
          options.open = false;
        } else {
          renderStyle();
        }
        file.hidden = control("editor").hidden = !visible;
        error.hidden = true;
      };
      let lastPath;
      let lastEnabled;
      const checkFile = async saved => {
        if (!saved?.enabled || saved.path !== path.value) {
          return;
        }
        const exists = await IOUtils.exists(saved.path).catch(() => false);
        if (saved.path === path.value && mode.value === "image") {
          error.hidden = exists;
          if (!exists) {
            options.hidden = true;
          } else if (options.hidden) {
            showEditor(true);
          }
        }
      };
      const refresh = () => {
        const win = tracker.getTopWindow();
        const active = win?.gZenWorkspaces?.activeWorkspace;
        const next = win?.gZenThemePicker;
        const saved = active && next?.getWallpaper(active, area);
        if (
          uuid === active &&
          picker === next &&
          lastPath === saved?.path &&
          lastEnabled === saved?.enabled &&
          uuid
        ) {
          checkFile(saved);
          return;
        }
        uuid = active;
        picker = next;
        lastPath = saved?.path;
        lastEnabled = saved?.enabled;
        mode.disabled = !uuid || !picker;
        mode.value = saved?.enabled ? "image" : "color";
        path.value = saved?.path || "";
        showEditor(mode.value === "image");
        checkFile(saved);
      };
      const save = async browse => {
        const target = uuid;
        apply.disabled = file.disabled = mode.disabled = true;
        try {
          if (browse) {
            if (!(await picker.chooseWallpaper(target, window, area))) {
              return;
            }
          } else {
            await picker.setWallpaperPath(target, area, path.value);
          }
          if (target === uuid) {
            path.value = picker.getWallpaper(target, area).path;
            showEditor(true);
            error.hidden = true;
          }
        } catch {
          if (target === uuid) {
            error.hidden = false;
          }
        } finally {
          apply.disabled = file.disabled = mode.disabled = false;
        }
      };
      mode.addEventListener("command", () => {
        const image = mode.value === "image";
        showEditor(image);
        const saved = picker.getWallpaper(uuid, area);
        if (saved.uri) {
          picker.setWallpaperEnabled(uuid, image, area);
        }
        path.value = saved.path;
        if (image) {
          path.focus();
        }
      });
      path.addEventListener("keydown", event => {
        if (event.key === "Enter" && !apply.disabled) {
          event.preventDefault();
          save(false);
        }
      });
      path.addEventListener("input", () => {
        error.hidden = true;
      });
      apply.addEventListener("click", () => save(false));
      file.addEventListener("click", () => save(true));
      this.settings.watchTopics(["zen-wallpaper-changed"], refresh);
      window.addEventListener("activate", refresh);
      refresh();
    }
  }

  #initBackdrop() {
    const list = document.getElementById("zen-settings-backdrop");
    if (!list) {
      return;
    }
    list.closest(".zen-settings-row").hidden = !window.matchMedia(
      "(-moz-windows-mica)"
    ).matches;
    this.settings.watchPrefs([kBackdropPref], () => {
      const backdrop = Services.prefs.getIntPref(kBackdropPref, 0);
      list.value = backdrop == 1 || backdrop == 2 ? String(backdrop) : "3";
      list.disabled = Services.prefs.prefIsLocked(kBackdropPref);
    });
    list.addEventListener("command", () => {
      Services.prefs.setIntPref(kBackdropPref, parseInt(list.value, 10));
    });
  }

  #initLayout() {
    const group = document.getElementById("zen-settings-layout");
    const options = [...group.querySelectorAll(".zen-settings-layout-option")];
    const currentLayout = () => {
      if (!Services.prefs.getBoolPref(kExpandedSidebarPref, true)) {
        return "collapsed";
      }
      return Services.prefs.getBoolPref(kSingleToolbarPref, true)
        ? "single"
        : "multiple";
    };
    const select = layout => {
      Services.prefs.setBoolPref(kExpandedSidebarPref, layout != "collapsed");
      Services.prefs.setBoolPref(kSingleToolbarPref, layout == "single");
    };
    this.settings.watchPrefs([kSingleToolbarPref, kExpandedSidebarPref], () => {
      const layout = currentLayout();
      group.dataset.value = layout;
      for (const option of options) {
        const isSelected = option.dataset.layout == layout;
        option.setAttribute("aria-checked", isSelected);
        option.tabIndex = isSelected ? 0 : -1;
      }
    });
    group.addEventListener("click", event => {
      const option = event.target.closest(".zen-settings-layout-option");
      if (option) {
        select(option.dataset.layout);
      }
    });
    group.addEventListener("keydown", event => {
      const offset = {
        ArrowRight: 1,
        ArrowDown: 1,
        ArrowLeft: -1,
        ArrowUp: -1,
      }[event.key];
      const index = options.indexOf(document.activeElement);
      const next = options[index + offset];
      if (offset && next) {
        event.preventDefault();
        next.focus();
        select(next.dataset.layout);
      }
    });
  }
}
