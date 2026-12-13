// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.
const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  fetchWithContainer: "resource:///modules/ZenContainerFetch.sys.mjs",
  nsZenPeriodicTask: "resource:///modules/ZenPeriodicTask.sys.mjs",
});

export class nsZenLiveFolderProvider {
  #task = null;

  constructor({ id, manager, state }) {
    this.id = id;
    this.manager = manager;
    this.state = { ...state };
  }

  fetchItems() {
    throw new Error("Unimplemented");
  }

  getMetadata() {
    throw new Error("Unimplemented");
  }

  async refresh() {
    this.#task?.stop();
    const result = await this.#fetchLiveFolder();
    this.start();
    return result;
  }

  start() {
    this.#task ??= new lazy.nsZenPeriodicTask(() => this.#fetchLiveFolder());
    this.#task.interval = this.state.interval;
    // Catch up at once if the last fetch is older than the interval.
    const sinceLastFetch = Date.now() - (this.state.lastFetched || 0);
    this.#task.start(this.state.interval - sinceLastFetch);
  }

  stop() {
    this.#task?.stop();
  }

  async #fetchLiveFolder() {
    try {
      const items = await this.fetchItems();
      this.items = Array.isArray(items) ? items : [];
      this.state.lastFetched = Date.now();
      this.requestSave();

      this.manager.onLiveFolderFetch(this, items);
      return items;
    } catch {}

    return null;
  }

  get options() {
    return [];
  }

  onOptionTrigger(option) {
    const key = option.getAttribute("option-key");

    switch (key) {
      case "refresh": {
        this.refresh();
        break;
      }
      case "setInterval": {
        const intervalMs = Number.parseInt(option.getAttribute("option-value"));
        if (intervalMs > 0) {
          this.state.interval = intervalMs;
          this.requestSave();
          this.stop();
          this.start();
        }

        break;
      }
    }
  }

  onActionButtonClick(errorId) {
    switch (errorId) {
      case "zen-live-folder-failed-fetch": {
        this.refresh();
        break;
      }
    }
  }

  requestSave() {
    this.manager.saveState();
  }

  fetch(url, { maxContentLength = 5 * 1024 * 1024, headers = {} } = {}) {
    let userContextId = 0;
    let folder = this.manager.getFolderForLiveFolder(this);
    if (folder) {
      let space = folder.documentGlobal.gZenWorkspaces.getWorkspaceFromId(
        folder.getAttribute("zen-workspace-id")
      );
      if (space) {
        userContextId = space.containerTabId || 0;
      }
    }
    return lazy.fetchWithContainer(url, {
      userContextId,
      headers,
      maxContentLength,
    });
  }
}
