// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  JSONFile: "resource://gre/modules/JSONFile.sys.mjs",
});

/**
 * Shared backbone for a feature that owns a set of providers, such as live
 * folders and integrations.
 */
export class nsZenProviderManager {
  #file = null;
  #stateFile;
  #providers;
  #importOptions;
  #observingWake = false;

  /** @type {Map<string, Function>} Provider classes by their static `type`. */
  registry = new Map();
  stateRestored = Promise.withResolvers();

  /**
   * @param {object} options
   * @param {string} options.stateFile - File name inside the profile directory.
   * @param {{path: string, module: string}[]} options.providers - Modules
   *   exporting the provider classes.
   * @param {object} [options.importOptions] - Passed to ChromeUtils.importESModule.
   */
  constructor({ stateFile, providers, importOptions }) {
    this.#stateFile = stateFile;
    this.#providers = providers;
    this.#importOptions = importOptions;
  }

  loadProviders() {
    for (const provider of this.#providers) {
      const module = ChromeUtils.importESModule(
        provider.path,
        this.#importOptions
      );
      const ProviderClass = module[provider.module];
      this.registry.set(ProviderClass.type, ProviderClass);
    }
  }

  /**
   * Reads the state file; the subclass resolves `stateRestored` once it has
   * acted on the data.
   *
   * @returns {Promise<any>} The stored data, or an empty object the first time.
   */
  async loadState() {
    this.#file = new lazy.JSONFile({
      path: PathUtils.join(PathUtils.profileDir, this.#stateFile),
      compression: "lz4",
    });
    await this.#file.load();
    return this.#file.data;
  }

  get storedState() {
    return this.#file?.dataReady ? this.#file.data : null;
  }

  set storedState(data) {
    this.#file.data = data;
  }

  /**
   * @param {boolean} [soon] - Coalesce with other saves, or write right away
   *   (for shutdown).
   */
  saveState(soon = true) {
    if (!this.#file?.dataReady) {
      return;
    }
    if (soon) {
      this.#file.saveSoon();
    } else {
      this.#file._save();
    }
  }

  startObservingWake() {
    if (!this.#observingWake) {
      Services.obs.addObserver(this, "wake_notification");
      this.#observingWake = true;
    }
  }

  stopObservingWake() {
    if (this.#observingWake) {
      Services.obs.removeObserver(this, "wake_notification");
      this.#observingWake = false;
    }
  }

  observe(_subject, topic) {
    if (topic === "wake_notification") {
      this.onWake();
    }
  }

  /** Called after the machine wakes from sleep; reschedule fetches here. */
  onWake() {}

  uninit() {
    this.stopObservingWake();
    this.registry.clear();
  }
}
