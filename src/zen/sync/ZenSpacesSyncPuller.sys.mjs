/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const lazy = {};

ChromeUtils.defineESModuleGetters(lazy, {
  UIState: "resource://services-sync/UIState.sys.mjs",
  Weave: "resource://services-sync/main.sys.mjs",
  ZenSpacesSyncApplier: "resource:///modules/zen/ZenSpacesSyncApplier.sys.mjs",
});

/**
 * Pulls space/folder structure from the remote Spaces sync collection on
 * demand. This is separate from the normal Sync engine pipeline: nothing is
 * marked as applied and no tabs or splits are materialized locally.
 */
class nsZenSpacesSyncPuller {
  #pending = null;

  async #getSpacesEngine() {
    const service = lazy.Weave.Service;
    const state = lazy.UIState.get();
    if (state.status !== lazy.UIState.STATUS_SIGNED_IN) {
      throw new Error("ZenSpacesSync: not signed in");
    }
    if (!service.isLoggedIn) {
      const loggedIn = await service.login();
      if (!loggedIn) {
        throw new Error("ZenSpacesSync: login failed");
      }
    }
    if (!service.clusterURL && !(await service.identity.setCluster())) {
      throw new Error("ZenSpacesSync: no sync cluster URL");
    }
    const info = await service._fetchInfo();
    if (!(await service._remoteSetup(info))) {
      throw new Error("ZenSpacesSync: remote setup failed");
    }
    const engine = service.engineManager?.get("spaces");
    if (!engine) {
      throw new Error("ZenSpacesSync: spaces engine is not registered");
    }
    return engine;
  }

  /**
   * Downloads and decrypts the remote structure records.
   *
   * @returns {Promise<{records: Array, failed: Array<string>}>}
   */
  async fetchStructureRecords() {
    const engine = await this.#getSpacesEngine();
    return engine.fetchStructureRecords();
  }

  /**
   * Fetches remote structure and returns a preview of what would change.
   */
  async previewStructure() {
    const pulled = await this.fetchStructureRecords();
    this.#pending = pulled;
    const summary = await lazy.ZenSpacesSyncApplier.previewStructure(
      pulled.records
    );
    return {
      ...summary,
      failed: [...summary.failed, ...pulled.failed],
    };
  }

  /**
   * Applies the structure fetched by the last previewStructure() call.
   */
  async applyStructure() {
    if (!this.#pending) {
      await this.previewStructure();
    }
    const pending = this.#pending;
    this.#pending = null;
    const report = await lazy.ZenSpacesSyncApplier.applyStructure(
      pending.records
    );
    return {
      ...report,
      failed: [...report.failed, ...pending.failed],
    };
  }
}

export const ZenSpacesSyncPuller = new nsZenSpacesSyncPuller();
