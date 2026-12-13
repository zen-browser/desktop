// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { DeferredTask } from "resource://gre/modules/DeferredTask.sys.mjs";

/**
 * Runs a callback every `interval` milliseconds, timing the next run from the
 * end of the previous one. Unlike a bare DeferredTask, the first run can be
 * scheduled sooner than the interval (to catch up after a restart) and the
 * interval can change between runs.
 */
export class nsZenPeriodicTask {
  #task = null;
  #callback;

  /** @type {number} Milliseconds between runs. */
  interval;

  /**
   * @param {() => (void | Promise<void>)} callback
   * @param {number} [interval]
   */
  constructor(callback, interval = 0) {
    this.#callback = callback;
    this.interval = interval;
  }

  get isRunning() {
    return !!this.#task;
  }

  /**
   * Schedules the runs, replacing any schedule already in place.
   *
   * @param {number} [firstDelay] - Delay before the first run
   *   runs are `interval` apart. Negative values run at once.
   */
  start(firstDelay = this.interval) {
    this.stop();
    this.#arm(Math.max(0, firstDelay || 0));
  }

  /** Cancels any scheduled run; a run in progress completes. */
  stop() {
    if (!this.#task) {
      return;
    }
    // Finalizing an armed task would run it immediately, so disarm first.
    this.#task.disarm();
    this.#task.finalize();
    this.#task = null;
  }

  #arm(delay) {
    const task = new DeferredTask(async () => {
      try {
        await this.#callback();
      } finally {
        // Unless stopped or restarted meanwhile, time the next run from now.
        if (this.#task === task) {
          this.#task = null;
          task.finalize();
          this.#arm(this.interval);
        }
      }
    }, delay);
    this.#task = task;
    task.arm();
  }
}
