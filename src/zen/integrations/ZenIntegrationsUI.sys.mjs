// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";
import { ZenUIComponent } from "resource:///modules/zen/ui/ZenUIComponent.sys.mjs";

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  ZenIntegrationsManager:
    "resource:///modules/zen/integrations/ZenIntegrationsManager.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
  isWebUrl:
    "resource:///modules/zen/integrations/ZenGoogleCalendarAgenda.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
});

XPCOMUtils.defineLazyPreferenceGetter(
  lazy,
  "hoverDelay",
  "zen.integrations.hover-delay",
  400
);

ChromeUtils.defineLazyGetter(lazy, "timeFormat", () => {
  return new Intl.DateTimeFormat(Services.locale.appLocaleAsBCP47, {
    hour: "numeric",
    minute: "2-digit",
  });
});

ChromeUtils.defineLazyGetter(lazy, "hourFormat", () => {
  return new Intl.DateTimeFormat(Services.locale.appLocaleAsBCP47, {
    hour: "numeric",
  });
});

/**
 * "6 PM" for a whole hour, "6:30 PM" otherwise.
 *
 * @param {number} ms
 * @returns {string}
 */
function formatTime(ms) {
  const date = new Date(ms);
  return date.getMinutes()
    ? lazy.timeFormat.format(date)
    : lazy.hourFormat.format(date);
}

const HOUR_MS = 60 * 60 * 1000;

const MEETING_PREF = "zen.integrations.meeting-reminder.enabled";
const COUNTDOWN_PREF = "zen.integrations.meeting-countdown.enabled";

const MEETING_GRACE_MS = 10 * 60 * 1000;
const retiredMeetings = new Map();

function retireMeeting(row) {
  const expires = row.meeting.item.start + MEETING_GRACE_MS;
  if (expires > Date.now()) {
    retiredMeetings.set(row.dataset.key, expires);
  }
}

/**
 * The word for where a pull request stands.
 *
 * @param {object} pr
 * @returns {string} A Fluent id.
 */
function pullStatusId(pr) {
  if (pr.isDraft) {
    return "zen-integrations-pull-draft";
  }
  if (pr.state === "MERGED" || pr.state === "CLOSED") {
    return `zen-integrations-pull-${pr.state.toLowerCase()}`;
  }
  return "zen-integrations-pull-open";
}

/**
 * How long ago something happened, as an l10n id and its argument.
 *
 * @param {number} time
 * @param {number} now
 * @param {boolean} [long]
 * @returns {[string, object]}
 */
function ageOf(time, now, long = false) {
  const suffix = long ? "-ago" : "";
  const minutes = Math.max(0, Math.round((now - time) / 60000));
  if (long && minutes < 1) {
    return ["zen-integrations-age-just-now", {}];
  }
  if (minutes < 60) {
    return [`zen-integrations-age-minutes${suffix}`, { minutes }];
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return [`zen-integrations-age-hours${suffix}`, { hours }];
  }
  return [
    `zen-integrations-age-days${suffix}`,
    { days: Math.floor(hours / 24) },
  ];
}

/**
 * Per-window panel that opens when a pinned or essential tab with an
 * integration is hovered, and shows what the integration fetched.
 */
export class ZenIntegrationsUI extends ZenUIComponent {
  #panel = null;
  #menu = null;
  #tab = null;
  #integration = null;
  #nextTab = null;
  /** Whether the open panel lists items, which then stay put until it closes. */
  #showsItems = false;
  #hoveredTab = null;
  #showTimer = null;
  #hideTimer = null;
  #pillTimer = null;
  #tabsProgressListener = {
    onLocationChange: (_browser, webProgress) => {
      if (
        webProgress.isTopLevel &&
        this.document.querySelector(".zen-integrations-meeting:not([leaving])")
      ) {
        this.updatePills();
      }
    },
  };
  /** The sublabel last asked for per tab, so a slower format cannot win. */
  #sublabels = new WeakMap();

  init() {
    this.window.gZenIntegrationsUI = this;
    lazy.ZenIntegrationsManager.init().then(() => this.updatePills());

    this.#panel = this.document.getElementById("zen-integrations-panel");
    this.#panel.addEventListener("mouseover", this);
    this.#panel.addEventListener("mouseout", this);
    this.#panel.addEventListener("popupshowing", this);
    this.#panel.addEventListener("popuphidden", this);
    this.#panel.addEventListener("click", this);
    this.#menu = this.document.getElementById("zen-integrations-menu");
    this.#menu.addEventListener("command", this);
    this.#menu.addEventListener("popupshowing", this);
    this.#menu.addEventListener("popuphidden", this);
    this.#insertContextMenuItem();
    this.document
      .getElementById("tabbrowser-tab-tooltip")
      .addEventListener("popupshowing", this);
    this.document
      .getElementById("tab-preview-panel")
      .addEventListener("popupshowing", this);

    this.addEventListener("TabHoverStart");
    this.addEventListener("TabHoverEnd");
    this.addEventListener("TabSelect");
    this.addEventListener("TabClose");
    Services.obs.addObserver(this, "zen-integrations-updated");
    Services.prefs.addObserver(MEETING_PREF, this);
    Services.prefs.addObserver(COUNTDOWN_PREF, this);
    this.window.gBrowser.addTabsProgressListener(this.#tabsProgressListener);
  }

  uninit() {
    this.window.gBrowser.removeTabsProgressListener(this.#tabsProgressListener);
    Services.obs.removeObserver(this, "zen-integrations-updated");
    Services.prefs.removeObserver(MEETING_PREF, this);
    Services.prefs.removeObserver(COUNTDOWN_PREF, this);
    if (this.#pillTimer) {
      this.window.clearInterval(this.#pillTimer);
      this.#pillTimer = null;
    }
    this.#cancelShow();
    this.#cancelHide();
  }

  get manager() {
    return lazy.ZenIntegrationsManager;
  }

  get panel() {
    return this.#panel;
  }

  get isOpen() {
    return this.#panel.state === "open" || this.#panel.state === "showing";
  }

  observe(_subject, topic, contextKey) {
    if (topic === "nsPref:changed") {
      this.updatePills();
      return;
    }
    if (topic !== "zen-integrations-updated") {
      return;
    }
    this.updatePills();
    if (
      this.isOpen &&
      !this.#showsItems &&
      this.#integration?.contextKey === contextKey
    ) {
      this.#render();
    }
  }

  // Pills on Essentials and sublabels on pinned tabs
  // ------------------------------------------------
  /**
   * Shows on every Essential with upcoming events how far away the next one
   * is, from a quarter of an hour before it starts until a quarter of an
   * hour after, and under every other pinned tab's title what is next.
   */
  updatePills() {
    const now = Date.now();
    // Dismissals are shared across windows only while a reminder can appear.
    for (const [key, expires] of retiredMeetings) {
      if (expires <= now) {
        retiredMeetings.delete(key);
      }
    }
    let meeting = null;
    let needsTimer = false;
    const meetingsEnabled = Services.prefs.getBoolPref(MEETING_PREF, true);
    const countdownEnabled = Services.prefs.getBoolPref(COUNTDOWN_PREF, true);
    let openPages = null;
    const isOpen = url => {
      openPages ??= new Set(
        this.window.gBrowser.tabs.map(tab =>
          this.#pageOf(tab.linkedBrowser?.currentURI?.spec)
        )
      );
      return openPages.has(this.#pageOf(url));
    };
    for (const tab of this.window.gBrowser.tabs) {
      const integration = this.manager.isAnchorTab(tab)
        ? this.manager.integrationFor(tab)
        : null;
      // Most tabs are neither anchors nor marked by an earlier sweep, so
      // they are left without touching their DOM.
      if (
        !integration &&
        !tab.hasAttribute("zen-integrations-pill") &&
        !tab.hasAttribute("zen-integrations-sublabel")
      ) {
        continue;
      }
      const essential = tab.hasAttribute("zen-essential");
      const inSplit = !!tab.group?.hasAttribute("split-view-group");
      let pill = null;
      let sublabel = null;
      if (integration && !inSplit && this.manager.isActive(integration)) {
        const { items } = this.manager.status(integration.contextKey);
        if (integration.kind === "events") {
          if (items.length && (meetingsEnabled || countdownEnabled)) {
            needsTimer = true;
          }
          const item =
            meetingsEnabled &&
            this.#meetingAbout(items, integration, now, isOpen);
          if (item && (!meeting || item.start < meeting.item.start)) {
            meeting = { item, integration, tab };
          }
          if (countdownEnabled) {
            pill = essential ? this.#pillFor(items, now) : null;
            sublabel = essential ? null : this.#nextEventSublabel(items, now);
          }
        } else if (
          integration.kind === "messages" &&
          !essential &&
          items.length
        ) {
          sublabel = [
            "zen-integrations-sublabel-unread",
            { count: items.length },
          ];
        }
      }
      this.#setPill(tab, pill);
      this.#setSublabel(tab, sublabel);
    }
    this.#showMeeting(meeting, { retire: meetingsEnabled });
    if (needsTimer && !this.#pillTimer) {
      this.#pillTimer = this.window.setInterval(
        () => this.updatePills(),
        30000
      );
    } else if (!needsTimer && this.#pillTimer) {
      this.window.clearInterval(this.#pillTimer);
      this.#pillTimer = null;
    }
  }

  #setPill(tab, pill) {
    let element = tab.querySelector(".zen-integrations-pill");
    if (!pill) {
      element?.remove();
      tab.removeAttribute("zen-integrations-pill");
      return;
    }
    if (!element) {
      element = this.#element("span", "zen-integrations-pill");
      tab.querySelector(".tab-content").appendChild(element);
      tab.setAttribute("zen-integrations-pill", "true");
    }
    const args = JSON.stringify(pill.args);
    if (
      element.dataset.l10nId !== pill.l10nId ||
      (element.dataset.l10nArgs ?? "{}") !== args
    ) {
      this.document.l10n.setAttributes(element, pill.l10nId, pill.args);
    }
  }

  /**
   * Sets or clears the tab's sublabel, leaving alone one that live folders
   * own or the "back to pinned url" hint of a tab that moved on.
   *
   * @param {MozTabbrowserTab} tab
   * @param {[string, object] | null} sublabel - A Fluent id and its args.
   */
  async #setSublabel(tab, sublabel) {
    const label = tab.querySelector(".zen-tab-sublabel");
    if (
      !sublabel ||
      tab.hasAttribute("zen-live-folder-item-id") ||
      tab.getAttribute("zen-pinned-changed") === "true"
    ) {
      this.#sublabels.delete(tab);
      if (tab.hasAttribute("zen-integrations-sublabel")) {
        tab.removeAttribute("zen-integrations-sublabel");
        tab.removeAttribute("zen-show-sublabel");
        this.document.l10n.setArgs(label, {
          tabSubtitle: "zen-default-pinned",
        });
      }
      return;
    }
    const request = JSON.stringify(sublabel);
    this.#sublabels.set(tab, request);
    const text = await this.document.l10n.formatValue(...sublabel);
    if (
      this.#sublabels.get(tab) !== request ||
      tab.getAttribute("zen-show-sublabel") === text
    ) {
      return;
    }
    tab.setAttribute("zen-integrations-sublabel", "true");
    tab.setAttribute("zen-show-sublabel", text);
    this.document.l10n.setArgs(label, { tabSubtitle: text });
  }

  /**
   * The next timed event that has not ended: "Stand-up in 25m" within the
   * hour, "Stand-up now" once begun, "Stand-up at 3:30 PM" further out.
   *
   * @param {object[]} items
   * @param {number} now
   * @returns {[string, object] | null}
   */
  #nextEventSublabel(items, now) {
    const next = items
      .filter(item => !item.allDay && item.end > now)
      .sort((a, b) => a.start - b.start)[0];
    if (!next) {
      return null;
    }
    const minutes = Math.round((next.start - now) / 60000);
    const title = next.title;
    if (minutes <= 0) {
      return ["zen-integrations-sublabel-now", { title }];
    }
    if (minutes <= 60) {
      return ["zen-integrations-sublabel-in", { title, minutes }];
    }
    return [
      "zen-integrations-sublabel-at",
      { title, time: formatTime(next.start) },
    ];
  }

  // The meeting under the Essentials
  // --------------------------------
  /**
   * The video meeting to offer under the Essentials
   *
   * @param {object[]} items
   * @param {nsZenIntegration} integration
   * @param {number} now
   * @param {(url: string) => boolean} isOpen
   * @returns {object | null}
   */
  #meetingAbout(items, integration, now, isOpen) {
    let best = null;
    for (const item of items) {
      if (
        item.allDay ||
        !item.meetUrl ||
        item.start - 2 * 60 * 1000 > now ||
        Math.min(item.start + MEETING_GRACE_MS, item.end) <= now ||
        isOpen(item.meetUrl) ||
        retiredMeetings.has(this.#meetingKey(integration, item))
      ) {
        continue;
      }
      if (!best || item.start < best.start) {
        best = item;
      }
    }
    return best;
  }

  /**
   * A page's host and path, so a meeting counts as open whatever query or
   * fragment its tab ended up with.
   *
   * @param {string} [spec]
   * @returns {string}
   */
  #pageOf(spec) {
    if (!URL.canParse(spec ?? "")) {
      return "";
    }
    const { host, pathname } = new URL(spec);
    return `${host}${pathname.replace(/\/$/, "")}`.toLowerCase();
  }

  #meetingKey(integration, item) {
    return `${integration.contextKey}:${item.id}:${item.start}`;
  }

  get #reducedMotion() {
    return this.window.gReduceMotion;
  }

  /**
   * Puts the meeting at the top of every space, or takes it away.
   *
   * @param {{item: object, integration: nsZenIntegration,
   *   tab: MozTabbrowserTab} | null} meeting
   * @param {object} [options]
   * @param {boolean} [options.retire] - Whether a meeting taken away is
   *   gone for good, rather than hidden while the reminder is turned off.
   */
  #showMeeting(meeting, { retire = true } = {}) {
    const key = meeting && this.#meetingKey(meeting.integration, meeting.item);
    let template = null;
    for (const space of this.document.querySelectorAll("zen-workspace")) {
      if (!space.indicator) {
        continue;
      }
      const row = space.querySelector(
        ":scope > .zen-integrations-meeting:not([leaving])"
      );
      if (!meeting) {
        if (row) {
          this.#dismissMeetingRow(row, { retire });
        }
        continue;
      }
      if (row) {
        this.#updateMeetingRow(row, meeting, key);
        continue;
      }
      template ??= this.#meetingRowTemplate();
      const newRow = template.firstElementChild.cloneNode(true);
      newRow.addEventListener("click", this);
      this.#updateMeetingRow(newRow, meeting, key);
      space.indicator.before(newRow);
      this.#revealMeetingRow(newRow);
    }
  }

  /**
   * Points a row at a meeting, touching the DOM only for what changed. A row
   * that moves on to another meeting keeps its place, so the sidebar below
   * it never moves.
   *
   * @param {HTMLElement} row
   * @param {object} meeting
   * @param {string} key
   */
  #updateMeetingRow(row, meeting, key) {
    if (row.dataset.key && row.dataset.key !== key) {
      retireMeeting(row);
    }
    row.meeting = meeting;
    if (row.dataset.key === key) {
      return;
    }
    row.dataset.key = key;
    const title = row.querySelector(".zen-integrations-meeting-title");
    if (title.textContent !== meeting.item.title) {
      title.textContent = meeting.item.title;
    }
  }

  #meetingRowTemplate() {
    const fragment = this.document.createDocumentFragment();
    const row = this.#element("div", "zen-integrations-meeting");
    row.setAttribute("role", "button");
    const content = this.#element("div", "zen-integrations-meeting-content");
    const icon = this.#element("img", "zen-integrations-meeting-icon");
    icon.src = "chrome://browser/skin/zen-icons/video.svg";
    icon.alt = "";
    const title = this.document.createXULElement("label");
    title.className = "zen-integrations-meeting-title";
    const dismiss = this.#element("button", "zen-integrations-meeting-dismiss");
    dismiss.dataset.meetingAction = "dismiss";
    this.document.l10n.setAttributes(
      dismiss,
      "zen-integrations-meeting-dismiss"
    );
    const cross = this.#element("img");
    cross.src = "chrome://browser/skin/zen-icons/close.svg";
    cross.alt = "";
    dismiss.appendChild(cross);
    const join = this.#element("button", "zen-integrations-meeting-join");
    join.dataset.meetingAction = "join";
    this.document.l10n.setAttributes(join, "zen-integrations-meeting-join");
    content.append(icon, title, dismiss, join);
    row.appendChild(content);
    fragment.appendChild(row);
    return fragment;
  }

  /**
   * Opens a meeting in a new tab the way a link on the calendar page would.
   *
   * @param {nsZenIntegration} integration
   * @param {object} item
   */
  #joinMeeting(integration, item) {
    if (!lazy.isWebUrl(item.meetUrl)) {
      return;
    }
    const { userContextId } = integration;
    this.window.openLinkIn(item.meetUrl, "tab", {
      triggeringPrincipal:
        Services.scriptSecurityManager.createContentPrincipal(integration.uri, {
          userContextId,
        }),
      userContextId,
    });
  }

  #onMeetingClick(row, event) {
    const { integration, item, tab } = row.meeting;
    switch (
      event.target.closest("[data-meeting-action]")?.dataset.meetingAction
    ) {
      case "join":
        this.#joinMeeting(integration, item);
        return;
      case "dismiss":
        retireMeeting(row);
        this.updatePills();
        return;
    }
    this.manager.openItem(integration, item, tab);
  }

  /**
   * Fades the row in as it opens.
   *
   * @param {HTMLElement} row
   */
  async #revealMeetingRow(row) {
    if (this.#reducedMotion) {
      return;
    }
    row.style.height = "0px";
    row.style.opacity = "0";
    const height = await this.window.promiseDocumentFlushed(
      () =>
        this.window.windowUtils.getBoundsWithoutFlushing(row.firstElementChild)
          .height
    );
    row.style.removeProperty("height");
    row.style.removeProperty("opacity");
    row.animate(
      [
        { height: "0px", opacity: 0 },
        { height: `${height}px`, opacity: 1 },
      ],
      { duration: 250, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
  }

  /**
   * Fades the row back into nothing and folds the space it took.
   *
   * @param {HTMLElement} row
   * @param {object} [options]
   * @param {boolean} [options.retire] - Whether its meeting is not offered
   *   again.
   */
  #dismissMeetingRow(row, { retire = true } = {}) {
    if (retire) {
      retireMeeting(row);
    }
    row.setAttribute("leaving", "true");
    if (this.#reducedMotion) {
      row.remove();
      return;
    }
    const height = this.window.windowUtils.getBoundsWithoutFlushing(row).height;
    row.firstElementChild.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "scale(0.96)" },
      ],
      { duration: 250, easing: "ease-in", fill: "forwards" }
    );
    row
      .animate([{ height: `${height}px` }, { height: "0px" }], {
        duration: 350,
        delay: 150,
        easing: "cubic-bezier(0.65, 0, 0.35, 1)",
        fill: "forwards",
      })
      .finished.then(
        () => row.remove(),
        () => row.remove()
      );
  }

  #pillFor(items, now) {
    const window = 15 * 60 * 1000;
    let best = null;
    for (const item of items) {
      const delta = item.start - now;
      if (item.allDay || item.end <= now || Math.abs(delta) > window) {
        continue;
      }
      if (!best || Math.abs(delta) < Math.abs(best.start - now)) {
        best = item;
      }
    }
    if (!best) {
      return null;
    }
    const minutes = Math.round((best.start - now) / 60000);
    if (minutes > 0) {
      return { l10nId: "zen-integrations-pill-in", args: { minutes } };
    }
    if (minutes < 0) {
      return {
        l10nId: "zen-integrations-pill-ago",
        args: { minutes: -minutes },
      };
    }
    return { l10nId: "zen-integrations-pill-now", args: {} };
  }

  // Tab context menu
  // ----------------
  #insertContextMenuItem() {
    const menu = this.document.getElementById("tabContextMenu");
    const item = this.document.createXULElement("menuitem");
    item.id = "context_zenIntegrationsPill";
    item.setAttribute("type", "checkbox");
    item.hidden = true;
    item.addEventListener("command", this);
    const anchor =
      this.document.getElementById("context_zen-edit-tab-icon") ||
      this.document.getElementById("context_zen-edit-pinned-page");
    if (anchor) {
      anchor.after(item);
    } else {
      menu.appendChild(item);
    }
    menu.addEventListener("popupshowing", this);
  }

  /** Says in the options menu how long ago the items were fetched. */
  async #fillUpdatedItem() {
    const item = this.#menu.querySelector(".zen-integrations-updated");
    const { fetchedAt } = this.manager.status(this.#integration.contextKey);
    item.hidden = !fetchedAt;
    if (!fetchedAt) {
      return;
    }
    const [id, args] = ageOf(fetchedAt, Date.now(), true);
    if (id === "zen-integrations-age-just-now") {
      this.document.l10n.setAttributes(
        item,
        "zen-integrations-menu-updated-now"
      );
      return;
    }
    const age = await this.document.l10n.formatValue(id, args);
    this.document.l10n.setAttributes(item, "zen-integrations-menu-updated", {
      age,
    });
  }

  /** Lists the container's Google accounts in the options menu. */
  #fillAccountsMenu() {
    const menu = this.#menu.querySelector(".zen-integrations-account");
    const popup = menu.querySelector(".zen-integrations-accounts");
    const integration = this.#integration;
    const accounts = integration?.accounts || [];
    menu.hidden = accounts.length < 2;
    popup.replaceChildren();
    for (const { slot, email } of accounts) {
      const item = this.document.createXULElement("menuitem");
      item.setAttribute("type", "radio");
      item.setAttribute("label", email);
      item.dataset.action = "account";
      item.dataset.slot = slot;
      if (String(slot) === String(integration.slot)) {
        item.setAttribute("checked", "true");
      }
      popup.appendChild(item);
    }
  }

  on_popupshowing(event) {
    if (event.target === this.#panel) {
      this.#render();
      return;
    }
    if (
      event.target.id === "tabbrowser-tab-tooltip" ||
      event.target.id === "tab-preview-panel"
    ) {
      if (this.#hoveredTab && this.#canShowFor(this.#hoveredTab)) {
        event.preventDefault();
      }
      return;
    }
    if (event.target === this.#menu) {
      this.#fillAccountsMenu();
      this.#fillUpdatedItem();
      const meetings = this.#menu.querySelector(".zen-integrations-meetings");
      meetings.hidden = this.#integration?.kind !== "events";
      if (Services.prefs.getBoolPref(MEETING_PREF, true)) {
        meetings.setAttribute("checked", "true");
      } else {
        meetings.removeAttribute("checked");
      }
      return;
    }
    if (event.target.id !== "tabContextMenu") {
      return;
    }
    const tab = this.window.TabContextMenu.contextTab;
    const pillItem = this.document.getElementById(
      "context_zenIntegrationsPill"
    );
    const integration =
      tab && this.manager.isAnchorTab(tab)
        ? this.manager.integrationFor(tab)
        : null;
    pillItem.hidden =
      integration?.kind !== "events" || !this.manager.isActive(integration);
    if (integration) {
      this.document.l10n.setAttributes(
        pillItem,
        "zen-integrations-context-pill"
      );
      // Menus only read checked="true"; an empty value counts as off.
      if (Services.prefs.getBoolPref(COUNTDOWN_PREF, true)) {
        pillItem.setAttribute("checked", "true");
      } else {
        pillItem.removeAttribute("checked");
      }
    }
  }

  on_command(event) {
    if (this.#menu.contains(event.target)) {
      if (this.#integration) {
        this.#onAction(event.target.dataset.action, event.target);
      }
      return;
    }
    if (event.target.id === "context_zenIntegrationsPill") {
      Services.prefs.setBoolPref(
        COUNTDOWN_PREF,
        event.target.hasAttribute("checked")
      );
    }
  }

  // Hovering tabs
  // -------------
  on_TabSelect() {
    this.hide();
  }

  on_TabClose(event) {
    if (event.target === this.#tab) {
      this.hide();
    }
  }

  /**
   * Whether hovering the tab should open the panel.
   *
   * @param {MozTabbrowserTab} tab
   * @returns {boolean}
   */
  #canShowFor(tab) {
    if (
      this.window.gBrowser.tabContainer.hasAttribute("movingtab") ||
      tab.group?.hasAttribute("split-view-group") ||
      !this.manager.isAnchorTab(tab)
    ) {
      return false;
    }
    const integration = this.manager.integrationFor(tab);
    if (!integration) {
      return false;
    }
    return (
      !integration.constructor.alwaysOn ||
      !!this.manager.status(integration.contextKey).items.length
    );
  }

  on_TabHoverStart(event) {
    const tab = event.target;
    this.#hoveredTab = tab;
    this.#cancelShow();
    if (!this.#canShowFor(tab)) {
      if (this.isOpen && tab !== this.#tab) {
        this.#scheduleHide();
      }
      return;
    }
    this.#cancelHide();
    if (this.isOpen) {
      if (this.#tab !== tab) {
        this.show(tab);
      }
      return;
    }
    this.#showTimer = lazy.setTimeout(() => {
      this.#showTimer = null;
      if (this.#hoveredTab === tab) {
        this.show(tab);
      }
    }, lazy.hoverDelay);
  }

  on_TabHoverEnd(event) {
    if (this.#hoveredTab === event.target) {
      this.#hoveredTab = null;
    }
    this.#cancelShow();
    if (this.isOpen) {
      this.#scheduleHide();
    }
  }

  // The pointer resting on the panel keeps it open.
  on_mouseover() {
    this.#cancelHide();
  }

  on_mouseout(event) {
    if (!this.#panel.contains(event.relatedTarget)) {
      this.#scheduleHide();
    }
  }

  on_popuphidden(event) {
    if (event.target === this.#menu) {
      this.#scheduleHide();
      return;
    }
    if (event.target !== this.#panel) {
      return;
    }
    this.#tab?.removeAttribute("zen-integrations-open");
    this.#tab = null;
    this.#integration = null;
    const next = this.#nextTab;
    this.#nextTab = null;
    if (next?.isConnected) {
      this.show(next);
    }
  }

  on_click(event) {
    const meetingRow = event.currentTarget.classList?.contains(
      "zen-integrations-meeting"
    )
      ? event.currentTarget
      : null;
    if (meetingRow) {
      this.#onMeetingClick(meetingRow, event);
      return;
    }
    const action = event.target.closest?.("[data-action]");
    if (!action || !this.#integration) {
      return;
    }
    event.preventDefault();
    this.#onAction(action.dataset.action, action);
  }

  // Panel
  // -----
  #cancelShow() {
    lazy.clearTimeout(this.#showTimer);
    this.#showTimer = null;
  }

  #cancelHide() {
    lazy.clearTimeout(this.#hideTimer);
    this.#hideTimer = null;
  }

  #scheduleHide() {
    this.#cancelHide();
    // The devtools "Disable Popup Auto-Hide" switch, so the panel can be
    // inspected.
    if (Services.prefs.getBoolPref("ui.popup.disable_autohide", false)) {
      return;
    }
    this.#hideTimer = lazy.setTimeout(() => {
      this.#hideTimer = null;
      if (
        this.#menu.state === "open" ||
        this.#panel.matches(":hover") ||
        this.#tab?.matches(":hover")
      ) {
        return;
      }
      this.hide();
    }, 200);
  }

  /**
   * Opens the panel next to a tab.
   *
   * @param {MozTabbrowserTab} tab
   */
  show(tab) {
    const integration = this.manager.integrationFor(tab);
    if (!integration) {
      return;
    }
    this.window.gBrowser.tabContainer.previewPanel?.deactivate(null, {
      force: true,
    });
    if (this.isOpen && this.#tab !== tab) {
      this.#panel.hidePopup(true);
    }
    if (this.#panel.state === "hiding") {
      this.#nextTab = tab;
      return;
    }
    this.#tab?.removeAttribute("zen-integrations-open");
    this.#tab = tab;
    this.#integration = integration;
    this.#panel.setAttribute("kind", integration.kind);
    tab.setAttribute("zen-integrations-open", "true");

    const isRightSide = this.window.gZenVerticalTabsManager._prefsRightSide;
    this.#panel.setAttribute("side", isRightSide ? "right" : "left");
    // An essential is a small square, so the panel hangs off its bottom
    // corner. A pinned tab is a full row, so the panel sits beside its
    // middle, centred on it.
    const essential = tab.hasAttribute("zen-essential");
    this.#panel.setAttribute("placement", essential ? "essential" : "pinned");
    const corners = isRightSide
      ? { essential: "bottomleft topright", pinned: "leftcenter rightcenter" }
      : { essential: "bottomright topleft", pinned: "rightcenter leftcenter" };
    let gap = essential ? 0 : 8;
    if (isRightSide) {
      gap = -gap;
    }
    const position = essential ? corners.essential : corners.pinned;
    this.#panel.openPopup(tab, { position, x: gap, y: 0 });
    this.manager.refresh(integration);
  }

  hide() {
    this.#nextTab = null;
    this.#cancelShow();
    this.#cancelHide();
    if (this.#menu.state !== "closed") {
      this.#menu.hidePopup();
    }
    if (this.isOpen) {
      this.#panel.hidePopup(true);
    }
  }

  #onAction(action, element) {
    const integration = this.#integration;
    const tab = this.#tab;
    switch (action) {
      case "enable":
        this.manager.optIn(integration.type);
        this.#render();
        break;
      case "dismiss":
        this.hide();
        this.manager.optOut(integration.type);
        break;
      case "account":
        integration.useAccount(Number(element.dataset.slot));
        break;
      case "retry":
        this.manager.refresh(integration, { force: true });
        break;
      case "menu":
        this.#menu.openPopup(element, "before_end", 0, -4);
        break;
      case "home":
        this.hide();
        this.manager.openItem(integration, { url: integration.homeUrl }, tab);
        break;
      case "disable":
        this.hide();
        this.manager.optOut(integration.type);
        break;
      case "meetings":
        Services.prefs.setBoolPref(
          MEETING_PREF,
          element.hasAttribute("checked")
        );
        break;
      case "feedback":
        this.hide();
        this.window.openTrustedLinkIn(
          "https://links.zen-browser.app/integration-feedback",
          "tab"
        );
        break;
      case "compose":
        this.hide();
        this.manager.openItem(
          integration,
          { url: integration.composeUrl },
          tab
        );
        break;
      case "open": {
        const item = this.#itemFor(element);
        if (item) {
          this.hide();
          this.manager.openItem(integration, item, tab);
        }
        break;
      }
      case "join": {
        const item = this.#itemFor(element);
        if (item?.meetUrl) {
          this.hide();
          this.#joinMeeting(integration, item);
        }
        break;
      }
    }
  }

  #itemFor(element) {
    const index = Number(element?.dataset.index);
    return this.manager.status(this.#integration.contextKey).items[index];
  }

  // Rendering
  // ---------
  #element(tag, className, text) {
    const element = this.document.createElementNS(
      "http://www.w3.org/1999/xhtml",
      tag
    );
    if (className) {
      element.className = className;
    }
    if (text != null) {
      element.textContent = text;
    }
    return element;
  }

  #button(className, l10nId, action, index) {
    const button = this.document.createXULElement("toolbarbutton");
    button.className = className;
    button.dataset.action = action;
    if (index !== undefined) {
      button.dataset.index = index;
    }
    this.document.l10n.setAttributes(button, l10nId);
    return button;
  }

  #render() {
    const integration = this.#integration;
    const status = this.manager.status(integration.contextKey);
    const { kind } = integration;
    const provider = integration.displayName;

    const active = this.manager.isActive(integration);
    this.#showsItems = active && !!status.items.length;
    const compose = this.#panel.querySelector(".zen-integrations-compose");
    compose.hidden = !integration.composeUrl || !active;
    this.#panel.querySelector(".zen-integrations-settings").hidden =
      !active || integration.constructor.alwaysOn;
    if (integration.composeUrl) {
      this.document.l10n.setAttributes(
        compose,
        `zen-integrations-compose-${kind}`
      );
    }
    this.document.l10n.setAttributes(
      this.#menu.querySelector('[data-action="home"]'),
      "zen-integrations-menu-open",
      { provider }
    );
    this.document.l10n.setAttributes(
      this.#menu.querySelector('[data-action="disable"]'),
      `zen-integrations-menu-disable-${kind}`
    );

    const body = this.#panel.querySelector(".zen-integrations-body");
    body.replaceChildren();
    body.toggleAttribute(
      "with-actions",
      active && !integration.constructor.alwaysOn
    );

    const args = { provider };
    if (!active) {
      if (integration.iconURL) {
        const icon = this.#element("img", "zen-integrations-message-icon");
        icon.src = integration.iconURL;
        icon.alt = "";
        body.appendChild(icon);
      }
      this.#renderMessage(body, `zen-integrations-prompt-${kind}`, args, [
        ["zen-integrations-prompt-dismiss", "dismiss", "zen-ghost-button"],
        [
          "zen-integrations-prompt-enable",
          "enable",
          "zen-raised-button zen-squircle-before",
        ],
      ]);
    } else if (status.items.length) {
      this.#renderers[kind].call(this, body, status.items);
    } else if (!status.fetchedAt && !status.error) {
      this.#renderMessage(body, "zen-integrations-loading", args);
    } else if (status.error === "sign-in") {
      this.#renderMessage(body, `zen-integrations-sign-in-${kind}`, args, [
        [
          "zen-integrations-open-button",
          "home",
          "zen-raised-button zen-squircle-before",
        ],
      ]);
    } else if (status.error) {
      this.#renderMessage(body, `zen-integrations-failed-${kind}`, args, [
        ["zen-integrations-retry", "retry"],
      ]);
    } else if (kind === "events") {
      // A free afternoon still shows the hours going by.
      this.#renderEvents(body, []);
    } else {
      this.#renderMessage(body, `zen-integrations-empty-${kind}`, args);
    }
    // Replacing the content under the pointer loses its mouseout, so the
    // hide timer checks again whether the pointer is still here.
    if (this.isOpen) {
      this.#scheduleHide();
    }
  }

  get #renderers() {
    return {
      events: this.#renderEvents,
      messages: this.#renderMessages,
      pages: this.#renderPages,
      files: this.#renderPages,
      pull: this.#renderPull,
    };
  }

  #renderPull(body, items) {
    const [pr] = items;
    const card = this.#element("button", "zen-integrations-pull");
    card.dataset.action = "open";
    card.dataset.index = 0;
    card.appendChild(
      this.#element("span", "zen-integrations-pull-title", pr.title)
    );

    const meta = this.#element("span", "zen-integrations-pull-meta");
    if (pr.avatarUrl) {
      const avatar = this.#element("img", "zen-integrations-pull-avatar");
      avatar.src = pr.avatarUrl;
      avatar.alt = "";
      meta.appendChild(avatar);
    }
    if (pr.author) {
      meta.appendChild(this.#element("span", "", pr.author));
    }
    const status = this.#element("span", "zen-integrations-pull-status");
    status.dataset.state = pr.isDraft ? "draft" : pr.state.toLowerCase();
    this.document.l10n.setAttributes(status, pullStatusId(pr));
    meta.appendChild(status);
    meta.appendChild(this.#element("span", "", `#${pr.number}`));
    card.appendChild(meta);

    body.appendChild(card);
  }

  #renderPages(body, items) {
    const now = Date.now();
    const list = this.#element("div", "zen-integrations-messages");
    items.forEach((item, index) => {
      const row = this.#element("button", "zen-integrations-page");
      row.dataset.action = "open";
      row.dataset.index = index;
      // An emoji, the generic page glyph for a missing one, or nothing
      // when the service has no icon per item.
      if (item.icon !== null) {
        const icon = this.#element(
          "span",
          "zen-integrations-page-icon",
          item.icon
        );
        icon.toggleAttribute("empty", !item.icon);
        row.appendChild(icon);
      }
      const text = this.#element("span", "zen-integrations-page-text");
      text.appendChild(
        this.#element("span", "zen-integrations-page-title", item.title)
      );
      const age = this.#element("span", "zen-integrations-page-age");
      this.document.l10n.setAttributes(age, ...ageOf(item.time, now, true));
      text.appendChild(age);
      row.appendChild(text);
      list.appendChild(row);
    });
    body.appendChild(list);
  }

  #renderMessages(body, items) {
    const now = Date.now();
    const list = this.#element("div", "zen-integrations-messages");
    items.forEach((item, index) => {
      const row = this.#element("button", "zen-integrations-mail");
      row.dataset.action = "open";
      row.dataset.index = index;
      const header = this.#element("div", "zen-integrations-mail-header");
      header.appendChild(
        this.#element(
          "span",
          "zen-integrations-mail-sender",
          item.sender || item.senderEmail
        )
      );
      const age = this.#element("span", "zen-integrations-mail-age");
      this.document.l10n.setAttributes(age, ...ageOf(item.time, now));
      header.appendChild(age);
      row.appendChild(header);
      const subject = this.#element(
        "span",
        "zen-integrations-mail-subject",
        item.title
      );
      if (!item.title) {
        this.document.l10n.setAttributes(
          subject,
          "zen-integrations-mail-no-subject"
        );
      }
      row.appendChild(subject);
      if (item.snippet) {
        row.appendChild(
          this.#element("span", "zen-integrations-mail-snippet", item.snippet)
        );
      }
      list.appendChild(row);
    });
    body.appendChild(list);
  }

  #renderMessage(
    body,
    l10nId,
    args = {},
    buttons = [],
    className = "zen-integrations-message"
  ) {
    const message = this.#element("div", className);
    const text = this.#element("p", "zen-integrations-message-text");
    this.document.l10n.setAttributes(text, l10nId, args);
    message.appendChild(text);
    if (buttons.length) {
      const row = this.#element("div", "zen-integrations-message-buttons");
      row.toggleAttribute("stacked", buttons.length > 1);
      for (const [buttonL10nId, action, style] of buttons) {
        const button = this.#button(style || "", buttonL10nId, action);
        this.document.l10n.setArgs(button, args);
        row.appendChild(button);
      }
      message.appendChild(row);
    }
    body.appendChild(message);
  }

  #renderEvents(body, items) {
    const now = Date.now();
    const { start, end, hours } = this.#integration.eventsWindow;

    const liveIndex = items.findIndex(
      item =>
        !item.allDay &&
        item.meetUrl &&
        item.start - 10 * 60 * 1000 <= now &&
        item.end > now
    );
    if (liveIndex !== -1) {
      const banner = this.#button(
        "zen-raised-button zen-squircle-before zen-integrations-join-meeting",
        "zen-integrations-join-meeting",
        "join",
        liveIndex
      );
      this.document.l10n.setArgs(banner, { title: items[liveIndex].title });
      banner.setAttribute("crop", "end");
      body.appendChild(banner);
    }
    // Geometry is handed to CSS in minutes, so the hour height token is
    // never read back from computed style, which would flush the window.
    const minutesFrom = ms => (ms - start) / 60000;

    const allDay = this.#element("div", "zen-integrations-all-day");
    const timed = [];
    items.forEach((item, index) => {
      if (!item.allDay && (item.end <= start || item.start >= end)) {
        // Over already, or beyond the window: nothing to draw.
        return;
      }
      if (item.allDay) {
        const chip = this.#element(
          "button",
          "zen-integrations-chip",
          item.title
        );
        chip.dataset.action = "open";
        chip.dataset.index = index;
        if (item.color) {
          chip.style.setProperty("--zen-integrations-event-color", item.color);
        }
        allDay.appendChild(chip);
      } else {
        timed.push({ item, index });
      }
    });
    if (allDay.childElementCount) {
      body.appendChild(allDay);
    }

    const grid = this.#element("div", "zen-integrations-day-grid");
    grid.style.setProperty("--zen-integrations-day-hours", hours);
    for (let hour = 0; hour < hours; hour++) {
      const row = this.#element("div", "zen-integrations-hour");
      row.style.setProperty("--zen-integrations-hour-index", hour);
      row.appendChild(
        this.#element(
          "span",
          "zen-integrations-hour-label",
          formatTime(start + hour * HOUR_MS)
        )
      );
      grid.appendChild(row);
    }

    const blocks = timed.map(({ item, index }) => {
      const top = minutesFrom(Math.max(item.start, start));
      const bottom = minutesFrom(Math.min(item.end, end));
      const minutes = Math.max(30, bottom - top);
      return { item, index, top, bottom: top + minutes, minutes };
    });
    this.#layoutColumns(blocks);
    for (const block of blocks) {
      const { item } = block;
      const node = this.#element("button", "zen-integrations-event");
      node.dataset.action = "open";
      node.dataset.index = block.index;
      node.style.setProperty("--zen-integrations-event-start", block.top);
      node.style.setProperty("--zen-integrations-event-minutes", block.minutes);
      node.style.setProperty("--zen-integrations-event-column", block.column);
      node.style.setProperty("--zen-integrations-event-columns", block.columns);
      if (item.color) {
        node.style.setProperty("--zen-integrations-event-color", item.color);
      }
      node.appendChild(
        this.#element("span", "zen-integrations-event-title", item.title)
      );
      if (item.meetUrl) {
        const camera = this.#element("img", "zen-integrations-event-camera");
        camera.src = "chrome://browser/skin/zen-icons/video.svg";
        camera.alt = "";
        node.appendChild(camera);
      }
      grid.appendChild(node);
    }

    const line = this.#element("div", "zen-integrations-now");
    line.style.setProperty("--zen-integrations-now-minutes", minutesFrom(now));
    grid.appendChild(line);
    const view = this.#element("div", "zen-integrations-day-view");
    view.appendChild(grid);
    body.appendChild(view);
  }

  /**
   * Spreads overlapping events into side by side columns.
   *
   * @param {object[]} blocks - Laid out top to bottom in px, gets `column`
   *   and `columns` set.
   */
  #layoutColumns(blocks) {
    blocks.sort((a, b) => a.top - b.top || b.bottom - a.bottom);
    let cluster = [];
    let clusterEnd = -1;
    const ends = [];
    const finish = () => {
      const columns = Math.max(1, ...cluster.map(block => block.column + 1));
      for (const block of cluster) {
        block.columns = columns;
      }
      cluster = [];
      ends.length = 0;
    };
    for (const block of blocks) {
      if (cluster.length && block.top >= clusterEnd) {
        finish();
      }
      let column = ends.findIndex(end => end <= block.top);
      if (column === -1) {
        column = ends.length;
      }
      ends[column] = block.bottom;
      block.column = column;
      cluster.push(block);
      clusterEnd = Math.max(clusterEnd, block.bottom);
    }
    if (cluster.length) {
      finish();
    }
  }
}
