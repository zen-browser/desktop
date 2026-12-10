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

/**
 * How long ago a message arrived, as a short l10n id and its argument.
 *
 * @param {number} time
 * @param {number} now
 * @returns {[string, object]}
 */
function ageOf(time, now) {
  const minutes = Math.max(0, Math.round((now - time) / 60000));
  if (minutes < 60) {
    return ["zen-integrations-age-minutes", { minutes }];
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return ["zen-integrations-age-hours", { hours }];
  }
  return ["zen-integrations-age-days", { days: Math.floor(hours / 24) }];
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
  #hoveredTab = null;
  #showTimer = null;
  #hideTimer = null;
  #pillTimer = null;
  #renderPending = false;
  /** The sublabel last asked for per tab, so a slower format cannot win. */
  #sublabels = new WeakMap();

  init() {
    this.window.gZenIntegrationsUI = this;
    lazy.ZenIntegrationsManager.init().then(() => this.updatePills());

    this.#panel = this.document.getElementById("zen-integrations-panel");
    this.#panel.addEventListener("mouseover", this);
    this.#panel.addEventListener("mouseout", this);
    this.#panel.addEventListener("popupshown", this);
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

    this.addEventListener("TabHoverStart");
    this.addEventListener("TabHoverEnd");
    this.addEventListener("TabSelect");
    this.addEventListener("TabClose");
    Services.obs.addObserver(this, "zen-integrations-updated");
    this.#pillTimer = this.window.setInterval(() => this.updatePills(), 30000);
  }

  uninit() {
    Services.obs.removeObserver(this, "zen-integrations-updated");
    this.window.clearInterval(this.#pillTimer);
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
    if (topic !== "zen-integrations-updated") {
      return;
    }
    this.updatePills();
    if (this.isOpen && this.#integration?.contextKey === contextKey) {
      this.#renderWhenShown();
    }
  }

  /**
   * Re-rendering resizes the popup, which cuts its opening animation short,
   * so an update that arrives while it is still opening waits for popupshown.
   */
  #renderWhenShown() {
    if (this.#panel.state === "showing") {
      this.#renderPending = true;
    } else {
      this.#render();
    }
  }

  on_popupshown(event) {
    if (event.target === this.#panel && this.#renderPending) {
      this.#renderPending = false;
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
    for (const tab of this.window.gBrowser.tabs) {
      const integration = this.manager.isAnchorTab(tab)
        ? this.manager.integrationFor(tab)
        : null;
      const essential = tab.hasAttribute("zen-essential");
      let pill = null;
      let sublabel = null;
      if (integration && this.manager.isActive(integration)) {
        const { items } = this.manager.status(integration.contextKey);
        if (integration.kind === "events") {
          if (this.manager.isPillEnabled(integration.contextKey)) {
            pill = essential ? this.#pillFor(items, now) : null;
            sublabel = essential ? null : this.#nextEventSublabel(items, now);
          }
        } else if (!essential && items.length) {
          sublabel = [
            "zen-integrations-sublabel-unread",
            { count: items.length },
          ];
        }
      }
      this.#setPill(tab, pill);
      this.#setSublabel(tab, sublabel);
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
    this.document.l10n.setAttributes(element, pill.l10nId, pill.args);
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
    if (event.target.id === "tabbrowser-tab-tooltip") {
      // The panel takes the tooltip's place on a tab it opens for.
      if (this.#hoveredTab && this.#canShowFor(this.#hoveredTab)) {
        event.preventDefault();
      }
      return;
    }
    if (event.target === this.#menu) {
      this.#fillAccountsMenu();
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
      pillItem.setAttribute(
        "checked",
        this.manager.isPillEnabled(integration.contextKey)
      );
    }
  }

  on_command(event) {
    if (this.#menu.contains(event.target)) {
      if (this.#integration) {
        this.#onAction(event.target.dataset.action, event.target);
      }
      return;
    }
    const tab = this.window.TabContextMenu.contextTab;
    const integration = tab && this.manager.integrationFor(tab);
    if (integration && event.target.id === "context_zenIntegrationsPill") {
      this.manager.setPillEnabled(
        integration.contextKey,
        event.target.getAttribute("checked") === "true"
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
      !this.manager.isAnchorTab(tab)
    ) {
      return false;
    }
    return !!this.manager.integrationFor(tab);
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
    if (this.isOpen && this.#tab === tab) {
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
    this.#renderPending = false;
    this.#tab?.removeAttribute("zen-integrations-open");
    this.#tab = null;
    this.#integration = null;
  }

  on_click(event) {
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
    if (this.isOpen && this.#tab !== tab) {
      this.#panel.hidePopup();
    }
    this.#tab = tab;
    this.#integration = integration;
    this.#panel.setAttribute("kind", integration.kind);
    tab.setAttribute("zen-integrations-open", "true");
    this.#render();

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
    this.#panel.openPopup(tab, {
      position: essential ? corners.essential : corners.pinned,
      x: gap,
      y: 0,
    });
    this.manager.refresh(integration);
  }

  hide() {
    this.#cancelShow();
    this.#cancelHide();
    if (this.#menu.state !== "closed") {
      this.#menu.hidePopup();
    }
    if (this.isOpen) {
      this.#panel.hidePopup();
    }
  }

  get #hourHeight() {
    return parseFloat(
      this.window
        .getComputedStyle(this.#panel)
        .getPropertyValue("--zen-integrations-day-hour-height")
    );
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
    const compose = this.#panel.querySelector(".zen-integrations-compose");
    compose.hidden = !integration.composeUrl || !active;
    this.#panel.querySelector(".zen-integrations-settings").hidden = !active;
    this.document.l10n.setAttributes(
      compose,
      `zen-integrations-compose-${kind}`
    );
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
    } else if (status.loading && !status.fetchedAt) {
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
    return { events: this.#renderEvents, messages: this.#renderMessages };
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
        row.appendChild(this.#button(style || "", buttonL10nId, action));
      }
      message.appendChild(row);
    }
    body.appendChild(message);
  }

  #renderEvents(body, items) {
    const now = Date.now();
    const { start, end, hours } = this.#integration.eventsWindow;
    const hourHeight = this.#hourHeight;
    const minuteHeight = hourHeight / 60;

    const allDay = this.#element("div", "zen-integrations-all-day");
    const timed = [];
    items.forEach((item, index) => {
      if (item.allDay || item.end <= start || item.start >= end) {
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
    grid.style.height = `${hours * hourHeight}px`;
    for (let hour = 0; hour < hours; hour++) {
      const row = this.#element("div", "zen-integrations-hour");
      row.style.top = `${hour * hourHeight}px`;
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
      const top =
        ((Math.max(item.start, start) - start) / 60000) * minuteHeight;
      const bottom = ((Math.min(item.end, end) - start) / 60000) * minuteHeight;
      const height = Math.max(hourHeight / 2, bottom - top - 2);
      return { item, index, top, bottom: top + height, height };
    });
    this.#layoutColumns(blocks);
    for (const block of blocks) {
      const { item } = block;
      const node = this.#element("button", "zen-integrations-event");
      node.dataset.action = "open";
      node.dataset.index = block.index;
      node.style.top = `${block.top}px`;
      node.style.height = `${block.height}px`;
      node.style.setProperty("--zen-integrations-event-column", block.column);
      node.style.setProperty("--zen-integrations-event-columns", block.columns);
      if (item.color) {
        node.style.setProperty("--zen-integrations-event-color", item.color);
      }
      node.appendChild(
        this.#element("span", "zen-integrations-event-title", item.title)
      );
      if (block.height >= hourHeight * 0.8) {
        node.appendChild(
          this.#element(
            "span",
            "zen-integrations-event-time",
            `${formatTime(item.start)} – ${formatTime(item.end)}`
          )
        );
      }
      grid.appendChild(node);
    }

    const line = this.#element("div", "zen-integrations-now");
    line.style.top = `${((now - start) / 60000) * minuteHeight}px`;
    grid.appendChild(line);
    body.appendChild(grid);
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
