// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at http://mozilla.org/MPL/2.0/.

{
  let lazy = {};

  ChromeUtils.defineESModuleGetters(lazy, {
    AddonManager: "resource://gre/modules/AddonManager.sys.mjs",
    CustomizableUI:
      "moz-src:///browser/components/customizableui/CustomizableUI.sys.mjs",
    AddonRepository: "resource://gre/modules/addons/AddonRepository.sys.mjs",
    Region: "resource://gre/modules/Region.sys.mjs",
    SearchService: "moz-src:///toolkit/components/search/SearchService.sys.mjs",
  });

  const kZenElementsToIgnore = [
    "zen-browser-background",
    "zen-toast-container",
  ];

  const kEssentialApps = [
    { url: "https://obsidian.md", icon: "obsidian", color: "#7c3aed" },
    { url: "https://discord.com", icon: "discord", color: "#5865f2" },
    { url: "https://trello.com", icon: "trello", color: "#0052cc" },
    { url: "https://slack.com", icon: "slack", color: "#e01e5a" },
    { url: "https://github.com", icon: "github", color: "#57606a" },
    { url: "https://app.tuta.com/", icon: "tuta", color: "#c00002" },
    { url: "https://notion.com", icon: "notion", color: "#37352f" },
    { url: "https://calendar.google.com", icon: "calendar", color: "#4285f4" },
    { url: "https://figma.com", icon: "figma", color: "#f24e1e" },
  ];

  const kAdBlockerId = "uBlock0@raymondhill.net";

  const gChoices = {
    setDefaultBrowser: false,
    essentials: new Set(),
    blockAds: true,
    searchEngineId: null,
  };

  let _adBlocker;

  async function fetchAdBlocker() {
    if (_adBlocker !== undefined) {
      return _adBlocker;
    }
    try {
      const [found, installed] = await Promise.all([
        lazy.AddonRepository.getAddonsByIDs([kAdBlockerId]),
        lazy.AddonManager.getAddonsByIDs([kAdBlockerId]),
      ]);
      _adBlocker = installed[0] || !found[0]?.sourceURI ? null : found[0];
    } catch (ex) {
      console.error(ex);
      _adBlocker = null;
    }
    return _adBlocker;
  }

  function clearBrowserElements() {
    for (const element of document.getElementById("browser").children) {
      if (kZenElementsToIgnore.includes(element.id)) {
        continue;
      }
      element.style.display = "none";
    }
  }

  function getMotion() {
    return gZenUIManager.motion;
  }

  function animate(...args) {
    return getMotion().animate(...args);
  }

  function parseXUL(xul) {
    return window.MozXULElement.parseXULToFragment(xul);
  }

  function initializeZenWelcome() {
    document.documentElement.setAttribute("zen-welcome-stage", "true");
    const XUL = `
      <html:video id="zen-welcome-video" autoplay="" loop="" muted=""
                    disablepictureinpicture="" tabindex="-1"
                    src="chrome://browser/content/zen-videos/welcome-background.webm"></html:video>
      <html:div id="zen-welcome">
        <html:div id="zen-welcome-start">
          <html:h1 id="zen-welcome-title"></html:h1>
          <button class="footer-button primary" id="zen-welcome-start-button">
          </button>
        </html:div>
        <html:div id="zen-welcome-pages">
          <html:div id="zen-welcome-page-sidebar">
            <html:button id="zen-welcome-back" data-l10n-id="zen-welcome-back"></html:button>
            <html:div id="zen-welcome-page-sidebar-content"></html:div>
            <html:div id="zen-welcome-page-sidebar-buttons"></html:div>
          </html:div>
          <html:div id="zen-welcome-page-content"></html:div>
        </html:div>
      </html:div>
    `;
    document.getElementById("browser").appendChild(parseXUL(XUL));
    const video = document.getElementById("zen-welcome-video");
    video.play().catch(() => {});
    window.MozXULElement.insertFTLIfNeeded("browser/zen-welcome.ftl");
    window.MozXULElement.insertFTLIfNeeded("browser/migrationWizard.ftl");
    window.MozXULElement.insertFTLIfNeeded("browser/zen-migration.ftl");
  }

  var _iconToData = {};

  async function getIconData(iconURL) {
    if (_iconToData[iconURL]) {
      return _iconToData[iconURL];
    }
    const response = await fetch(iconURL);
    if (!response.ok) {
      console.error(`Failed to fetch icon: ${iconURL}`);
      return null;
    }
    const blob = await response.blob();
    const reader = new FileReader();
    const data = await new Promise(resolve => {
      reader.onloadend = () => {
        const base64Data = reader.result.split(",")[1];
        _iconToData[iconURL] = `data:${blob.type};base64,${base64Data}`;
        resolve(_iconToData[iconURL]);
      };
      reader.readAsDataURL(blob);
    });
    return data;
  }

  function createIconWrapper(url) {
    const iconWrapper = document.createElement("div");
    iconWrapper.className = "engine-icon-wrapper";
    const iconBackdrop = document.createElement("img");
    iconBackdrop.className = "engine-icon-backdrop";
    const icon = document.createElement("img");
    icon.className = "engine-icon";
    icon.width = icon.height = 40;
    if (url) {
      icon.src = url;
      iconBackdrop.src = url;
    }
    iconWrapper.append(iconBackdrop, icon);
    return iconWrapper;
  }

  function createOption({ id, group, checked, l10n, text, extra }) {
    const label = document.createElement("label");
    label.className = "zen-welcome-option";
    label.setAttribute("for", id);
    const input = document.createElement("input");
    input.type = "radio";
    input.id = id;
    input.name = group;
    input.checked = !!checked;
    label.appendChild(input);
    const radio = document.createElement("span");
    radio.className = "zen-welcome-option-radio no-squircles";
    label.appendChild(radio);
    if (extra) {
      label.appendChild(extra);
    }
    const labelText = document.createElement("span");
    labelText.className = "zen-welcome-option-label";
    if (l10n) {
      document.l10n.setAttributes(labelText, l10n);
    } else {
      labelText.textContent = text;
    }
    label.appendChild(labelText);
    return label;
  }

  const _startedInstalls = new Set();

  function unpinInstalledAddon(addon) {
    const widgetId =
      addon.id.toLowerCase().replace(/[^a-z0-9_-]/g, "_") + "-browser-action";
    try {
      if (lazy.CustomizableUI.getPlacementOfWidget(widgetId)) {
        lazy.CustomizableUI.addWidgetToArea(
          widgetId,
          lazy.CustomizableUI.AREA_ADDONS
        );
      }
    } catch (ex) {
      console.error(ex);
    }
  }

  function installAddons(addons) {
    for (const addon of addons) {
      if (_startedInstalls.has(addon.id)) {
        continue;
      }
      _startedInstalls.add(addon.id);
      (async () => {
        try {
          const install = await lazy.AddonManager.getInstallForURL(
            addon.sourceURI.spec,
            { name: addon.name, icons: addon.icons }
          );
          await install.install();
          unpinInstalledAddon(addon);
        } catch (ex) {
          console.error(`Failed to install ${addon.id}`, ex);
        }
      })();
    }
  }

  function removeVideoBackground() {
    const video = document.getElementById("zen-welcome-video");
    if (!video) {
      return;
    }
    animate(video, { opacity: 0 }, { duration: 0.6, ease: "easeOut" }).then(
      () => {
        video.pause();
        video.remove();
      }
    );
  }

  const kSpring = { type: "spring", bounce: 0.35, visualDuration: 0.35 };
  const kExit = { duration: 0.12, ease: "easeIn" };
  const kFade = { duration: 0.25, ease: "easeOut" };

  class nsZenWelcomePages {
    #index = -1;
    #pages;
    #content = null;
    #renderToken = 0;
    #buttonsToken = 0;

    constructor(pages) {
      this.#pages = pages;
      this.init();
      this.next();
    }

    get textContainer() {
      return document.getElementById("zen-welcome-page-sidebar-content");
    }

    get contentContainer() {
      return document.getElementById("zen-welcome-page-content");
    }

    get buttonsContainer() {
      return document.getElementById("zen-welcome-page-sidebar-buttons");
    }

    get backButton() {
      return document.getElementById("zen-welcome-back");
    }

    get currentPage() {
      return this.#pages[this.#index];
    }

    get content() {
      return this.#content;
    }

    init() {
      document.getElementById("zen-welcome-start").remove();
      const pages = document.getElementById("zen-welcome-pages");
      pages.style.display = "flex";
      animate(pages, { opacity: [0, 1] }, { ...kFade, duration: 0.45 });
      this.backButton.addEventListener("click", () => this.back());
    }

    next() {
      this.currentPage?.commit?.(this.#content);
      this.#show(this.#index + 1, 1);
    }

    back() {
      if (this.#index <= 0) {
        return;
      }
      this.#show(this.#index - 1, -1);
    }

    #show(index, direction) {
      const previous = this.currentPage;
      while (this.#pages[index]?.skip?.()) {
        index += direction;
      }
      if (index < 0) {
        return;
      }
      this.#index = index;
      const page = this.currentPage;
      if (!page) {
        this.finish();
        return;
      }
      previous?.leave?.();
      this.#exit(this.textContainer, { x: [0, -80 * direction] });
      this.#exit(this.contentContainer, {});
      this.backButton.toggleAttribute("disabled", index === 0);
      this.updateButtons();
      this.#renderText(page, direction);
      this.#renderContent(page);
    }

    #exit(container, keyframes) {
      for (const element of container.children) {
        if (element.hasAttribute("exiting")) {
          continue;
        }
        element.setAttribute("exiting", "");
        animate(element, { opacity: [1, 0], ...keyframes }, kExit).then(() =>
          element.remove()
        );
      }
    }

    async #renderText(page, direction) {
      const token = ++this.#renderToken;
      const text = document.createElement("div");
      text.className = "zen-welcome-text";
      const title = document.createElement("h1");
      document.l10n.setAttributes(title, page.title);
      text.appendChild(title);
      for (const id of page.descriptions ?? []) {
        const p = document.createElement("p");
        document.l10n.setAttributes(p, id);
        text.appendChild(p);
      }
      await document.l10n.translateFragment(text);
      if (token !== this.#renderToken) {
        return;
      }
      this.textContainer.appendChild(text);
      animate(
        [...text.children],
        { opacity: [0, 1], x: [120 * direction, 0] },
        {
          ...kSpring,
          bounce: 0.4,
          visualDuration: 0.3,
          delay: getMotion().stagger(0.03),
        }
      );
    }

    #renderContent(page) {
      const content = document.createElement("div");
      content.className = "zen-welcome-page";
      if (page.id) {
        content.setAttribute("page", page.id);
      }
      page.render(content, this);
      this.contentContainer.appendChild(content);
      this.#content = content;
      animate(content, { opacity: [0, 1] }, kFade);
    }

    async updateButtons() {
      const token = ++this.#buttonsToken;
      const fragment = document.createDocumentFragment();
      for (const button of this.currentPage.buttons) {
        const element = document.createElement("button");
        element.className = button.primary
          ? "zen-big-accent-button primary"
          : "zen-big-accent-button";
        document.l10n.setAttributes(element, button.l10n);
        element.addEventListener("click", () => {
          if (button.onclick?.(this) !== false) {
            this.next();
          }
        });
        fragment.appendChild(element);
      }
      await document.l10n.translateFragment(fragment);
      if (token === this.#buttonsToken) {
        this.buttonsContainer.replaceChildren(fragment);
      }
    }

    async finish() {
      ++this.#buttonsToken;
      this.buttonsContainer.replaceChildren();
      this.backButton.toggleAttribute("disabled", true);
      gZenWorkspaces.reorganizeTabsAfterWelcome();
      const promises = [this.#applyChoices()];
      await animate("#zen-welcome", { opacity: [1, 0] });
      this.contentContainer.remove();
      await Promise.all(promises);
      _iconToData = undefined; // Unload icon data
      document.getElementById("zen-welcome").remove();
      document.documentElement.removeAttribute("zen-welcome-stage");
      unlockWindowSize();
      for (const element of document.getElementById("browser").children) {
        if (kZenElementsToIgnore.includes(element.id)) {
          continue;
        }
        element.style.opacity = 0;
        element.style.removeProperty("display");
      }
      window.requestAnimationFrame(() => {
        window.dispatchEvent(new window.Event("resize")); // To recalculate the layout
      });
      gZenFolders.relayoutCollapsedFolders();
      let elementsToIgnore = kZenElementsToIgnore
        .map(id => `#${id}`)
        .join(", ");
      await animate(`#browser > *:not(${elementsToIgnore})`, {
        opacity: [0, 1],
      });
      _adBlocker = undefined;
      _startedInstalls.clear();
    }

    async #applyChoices() {
      await applyChosenSearchEngine(gChoices.searchEngineId);
      preserveSearchEngineAcrossRegionUpdate(gChoices.searchEngineId);
      await this.#pinEssentials();
      let tabsToGroup = [];
      if (!gBrowser.selectedTab.hasAttribute("zen-empty-tab")) {
        tabsToGroup.push(gBrowser.selectedTab);
      }
      gZenFolders.createFolder(tabsToGroup, {
        renameFolder: false,
        label: "zen basics",
      });
    }

    async #pinEssentials() {
      const apps = kEssentialApps.filter(app =>
        gChoices.essentials.has(app.url)
      );
      if (!apps.length) {
        return;
      }
      await PlacesUtils.history.insertMany(
        apps.map(app => ({
          url: app.url,
          visits: [{ transition: PlacesUtils.history.TRANSITIONS.TYPED }],
        }))
      );
      const { TabStateCache } = ChromeUtils.importESModule(
        "moz-src:///browser/components/sessionstore/TabStateCache.sys.mjs"
      );
      for (const app of apps) {
        const tab = window.gBrowser.addTrustedTab(app.url, {
          inBackground: true,
          createLazyBrowser: true,
        });
        const icon = await getIconData(
          `chrome://browser/content/zen-images/favicons/${app.icon}.svg`
        );
        // Update the persistent tab state cache with |tabData| information.
        TabStateCache.update(tab.linkedBrowser.permanentKey, {
          history: { entries: [{ url: app.url }], index: 0 },
          image: icon,
        });
        gBrowser.setIcon(tab, icon);
        tab.removeAttribute("pending"); // Make it appear loaded
        gZenPinnedTabManager.addToEssentials(tab);
      }
    }
  }

  class ZenSearchEngineStore {
    constructor() {
      this._engines = [];
    }

    async init() {
      const visibleEngines = await lazy.SearchService.getVisibleEngines();
      this.initSpecificEngine(visibleEngines);
    }

    getEngines() {
      return this._engines.filter(
        engine =>
          !(
            engine.name.toLowerCase().includes("wikipedia") ||
            engine.name.toLowerCase().includes("ebay")
          )
      );
    }

    initSpecificEngine(engines) {
      for (const engine of engines) {
        try {
          this._engines.push(this._cloneEngine(engine));
        } catch (e) {
          // Ignore engines that throw an exception when cloning.
          console.error(e);
        }
      }
    }

    getEngineByName(aName) {
      return this._engines.find(engine => engine.name == aName);
    }

    _cloneEngine(aEngine) {
      const clonedObj = {};

      for (const i of ["name", "alias", "_iconURI", "hidden"]) {
        clonedObj[i] = aEngine[i];
      }

      clonedObj.originalEngine = aEngine;

      return clonedObj;
    }

    async getDefaultEngine() {
      let engineName = await lazy.SearchService.getDefault();
      return this.getEngineByName(engineName._name);
    }

    async setDefaultEngine(engine) {
      await lazy.SearchService.setDefault(
        engine.originalEngine,
        lazy.SearchService.CHANGE_REASON.USER
      );
    }
  }

  async function applyChosenSearchEngine(engineId) {
    if (!engineId) {
      return;
    }
    await lazy.SearchService.init();
    const engine = lazy.SearchService.getEngineById(engineId);
    if (!engine) {
      return;
    }
    if (engine.hidden) {
      engine.hidden = false;
    }
    const current = await lazy.SearchService.getDefault();
    if (current?.id !== engine.id) {
      await lazy.SearchService.setDefault(
        engine,
        lazy.SearchService.CHANGE_REASON.USER
      );
    }
  }

  /**
   * When home region detection finishes after onboarding, SearchService reloads
   * engines for the detected region. If the user's chosen engine matched the
   * pre-region app default, SearchService cleared `defaultEngineId` and would
   * silently switch to the new regional default. Re-apply the user's explicit
   * welcome choice once that reload completes unless they changed it manually.
   *
   * @param {string|null} engineId
   */
  function preserveSearchEngineAcrossRegionUpdate(engineId) {
    if (!engineId || lazy.Region.home) {
      return;
    }
    let awaitingReload = false;
    const cleanup = () => {
      Services.obs.removeObserver(observer, lazy.Region.REGION_TOPIC);
      Services.obs.removeObserver(observer, "browser-search-service");
      Services.obs.removeObserver(observer, "browser-search-engine-modified");
      window.removeEventListener("unload", cleanup);
    };
    const observer = {
      observe(_subject, topic, data) {
        if (topic === lazy.Region.REGION_TOPIC) {
          awaitingReload = true;
        } else if (
          topic === "browser-search-service" &&
          data === "engines-reloaded" &&
          awaitingReload
        ) {
          cleanup();
          applyChosenSearchEngine(engineId).catch(console.error);
        } else if (
          topic === "browser-search-engine-modified" &&
          data === "engine-default" &&
          !awaitingReload
        ) {
          cleanup();
        }
      },
    };
    Services.obs.addObserver(observer, lazy.Region.REGION_TOPIC);
    Services.obs.addObserver(observer, "browser-search-service");
    Services.obs.addObserver(observer, "browser-search-engine-modified");
    window.addEventListener("unload", cleanup, { once: true });
  }

  const kNextButton = { l10n: "zen-generic-next", primary: true };

  const kDefaultBrandImage = "chrome://global/skin/icons/defaultFavicon.svg";

  /**
   * Browsers with data to import, most recently used first.
   *
   * @returns {Promise<object[]>} Sources with `key`, `name`, `image` and
   *   `profiles`, the browser's profiles (`{ id, name }`) or `[null]` for a
   *   browser without any.
   */
  async function getImportableBrowsers() {
    const l10n = new Localization([
      "branding/brand.ftl",
      "browser/migrationWizard.ftl",
      "browser/zen-migration.ftl",
    ]);
    const sources = [];
    await Promise.all(
      MigrationUtils.availableMigratorKeys.map(async key => {
        try {
          const migrator = await MigrationUtils.getMigrator(key);
          if (!migrator?.enabled) {
            return;
          }
          const hasPermissions = await migrator.hasPermissions();
          if (!hasPermissions && !(await migrator.canGetPermissions())) {
            return;
          }
          let profiles = hasPermissions
            ? await migrator.getSourceProfiles()
            : [null];
          if (Array.isArray(profiles) && !profiles.length) {
            return;
          }
          if (!Array.isArray(profiles)) {
            // Single profile browsers report no profile list.
            profiles = [null];
          }
          const nameId = migrator.constructor.displayNameL10nID;
          let displayName = nameId;
          try {
            displayName = (await l10n.formatValue(nameId)) || nameId;
          } catch {}
          const lastUsed = (await migrator.getLastUsedDate()).getTime();
          sources.push({
            key,
            name: displayName,
            image: migrator.constructor.brandImage || kDefaultBrandImage,
            lastUsed,
            profiles,
          });
        } catch (ex) {
          console.error(`Could not check the ${key} migrator`, ex);
        }
      })
    );
    return sources.sort((a, b) => b.lastUsed - a.lastUsed);
  }

  /**
   * A browser's card on the import page, followed by its profiles to pick
   * from when it has more than one.
   *
   * @param {object} source One of getImportableBrowsers' entries
   * @param {number} index Its position in the list
   */
  function createImportSource(source, index) {
    const container = document.createElement("div");
    container.className = "zen-welcome-import-source";
    const option = createOption({
      id: "zen-welcome-import-" + index,
      group: "zen-welcome-import",
      text: source.name,
      extra: createIconWrapper(source.image),
    });
    option.querySelector("input").dataset.sourceIndex = index;
    container.appendChild(option);
    if (source.profiles.length > 1) {
      const profiles = document.createElement("div");
      profiles.className = "zen-welcome-import-profiles";
      const list = document.createElement("div");
      list.className = "zen-welcome-import-profiles-list";
      source.profiles.forEach((profile, profileIndex) => {
        const row = document.createElement("label");
        row.className = "zen-welcome-import-profile";
        const input = document.createElement("input");
        input.type = "radio";
        input.name = `zen-welcome-import-profile-${index}`;
        input.value = profileIndex;
        input.checked = profileIndex === 0;
        const check = document.createElement("span");
        check.className = "zen-welcome-import-profile-check no-squircles";
        const text = document.createElement("span");
        text.className = "zen-welcome-import-profile-name";
        text.textContent = profile?.name || profile?.id || source.name;
        row.append(input, check, text);
        list.appendChild(row);
      });
      profiles.appendChild(list);
      container.appendChild(profiles);
    }
    return container;
  }

  function updateExpandedImportSource(content) {
    for (const source of content.querySelectorAll(
      ".zen-welcome-import-source"
    )) {
      source.toggleAttribute(
        "expanded",
        source.querySelector("input[name='zen-welcome-import']").checked
      );
    }
  }

  async function setDefaultBrowser() {
    const shellSvc =
      AppConstants.HAVE_SHELL_SERVICE && window.getShellService();
    if (!shellSvc) {
      return;
    }
    try {
      await shellSvc.setDefaultBrowser(false);
    } catch (ex) {
      console.error(ex);
    }
  }

  function getWelcomePages() {
    return [
      {
        id: "import",
        title: "zen-welcome-import-title",
        descriptions: ["zen-welcome-import-description"],
        buttons: [kNextButton],
        async render(content) {
          content.appendChild(
            createOption({
              id: "zen-welcome-import-no",
              group: "zen-welcome-import",
              l10n: "zen-welcome-import-no",
              checked: true,
            })
          );
          const sources = await getImportableBrowsers();
          if (!content.isConnected) {
            return;
          }
          content.importSources = sources;
          sources.forEach((source, index) => {
            content.appendChild(createImportSource(source, index));
          });
          content.addEventListener("change", event => {
            if (event.target.name === "zen-welcome-import") {
              updateExpandedImportSource(content);
            }
          });
          updateExpandedImportSource(content);
        },
        commit(content) {
          const checked = content.querySelector(
            "input[name='zen-welcome-import']:checked"
          );
          const source = content.importSources?.[checked?.dataset.sourceIndex];
          if (!source) {
            return;
          }
          const profileIndex =
            checked
              .closest(".zen-welcome-import-source")
              .querySelector("input[type='radio'][value]:checked")?.value ?? 0;
          const profile = source.profiles[profileIndex];
          MigrationUtils.showMigrationWizard(window, {
            entrypoint: MigrationUtils.MIGRATION_ENTRYPOINTS.FIRSTRUN,
            isStartupMigration: true,
            migratorKey: source.key,
            profileId: profile?.id,
          });
        },
      },
      {
        id: "colors",
        title: "zen-welcome-workspace-colors-title",
        descriptions: ["zen-welcome-workspace-colors-description"],
        buttons: [kNextButton],
        render(content) {
          removeVideoBackground();
          const anchor = document.createElement("div");
          anchor.id = "zen-welcome-workspace-colors-anchor";
          content.appendChild(anchor);
          const panel = gZenThemePicker.panel;
          panel.setAttribute("noautohide", "true");
          panel.setAttribute("consumeoutsideclicks", "false");
          panel.setAttribute("nonnative", "");
          panel.addEventListener(
            "popupshowing",
            () => {
              const panelRect = panel.getBoundingClientRect();
              // 20 is the shadow width * 2
              anchor.style.height =
                panelRect.height -
                (AppConstants.platform == "macosx" ? -90 : 20) +
                "px";
              anchor.style.width = panelRect.width - 20 + "px";
            },
            { once: true }
          );
          PanelMultiView.openPopup(panel, anchor, { position: "overlap" });
        },
        leave() {
          const panel = gZenThemePicker.panel;
          panel.removeAttribute("noautohide");
          panel.removeAttribute("consumeoutsideclicks");
          panel.removeAttribute("nonnative");
          animate(panel, { opacity: [1, 0] }, kExit).then(() => {
            panel.hidePopup();
            panel.removeAttribute("style");
          });
        },
      },
      {
        id: "search",
        title: "zen-welcome-default-search-title",
        descriptions: ["zen-welcome-default-search-description"],
        buttons: [kNextButton],
        async render(content) {
          const engineStore = new ZenSearchEngineStore();
          await engineStore.init();
          const defaultEngine = await lazy.SearchService.getDefault();
          const selectedId = gChoices.searchEngineId ?? defaultEngine?.id;
          for (const engine of engineStore.getEngines()) {
            const iconWrapper = createIconWrapper();
            engine.originalEngine.getIconURL(96).then(url => {
              for (const img of iconWrapper.children) {
                img.src = url;
              }
            });
            const engineId = engine.originalEngine.id;
            const option = createOption({
              id: "zen-welcome-engine-" + engine.name.replace(/\s+/g, "-"),
              group: "zen-welcome-search-engine",
              text: engine.name,
              checked: engineId === selectedId,
              extra: iconWrapper,
            });
            const input = option.querySelector("input");
            input.dataset.engineId = engineId;
            input.addEventListener("change", () => {
              gChoices.searchEngineId = engineId;
              engineStore.setDefaultEngine(engine);
            });
            content.appendChild(option);
          }
        },
        commit(content) {
          const checked = content.querySelector(
            "input[name='zen-welcome-search-engine']:checked"
          );
          const engineId = checked?.dataset.engineId;
          if (engineId) {
            gChoices.searchEngineId = engineId;
            applyChosenSearchEngine(engineId).catch(console.error);
          }
        },
      },
      {
        id: "block-ads",
        title: "zen-welcome-block-ads-title",
        descriptions: ["zen-welcome-block-ads-description"],
        buttons: [kNextButton],
        // Nothing to offer once we know the add-on can't be installed.
        skip() {
          return _adBlocker === null;
        },
        async render(content, pages) {
          content.appendChild(
            createOption({
              id: "zen-welcome-block-ads-yes",
              group: "zen-welcome-block-ads",
              l10n: "zen-welcome-block-ads-yes",
              checked: gChoices.blockAds,
            })
          );
          content.appendChild(
            createOption({
              id: "zen-welcome-block-ads-no",
              group: "zen-welcome-block-ads",
              l10n: "zen-welcome-block-ads-no",
              checked: !gChoices.blockAds,
            })
          );
          // The lookup is warmed at startup, so this usually settled long ago.
          if ((await fetchAdBlocker()) === null && content.isConnected) {
            pages.next();
          }
        },
        commit(content) {
          gChoices.blockAds = content.querySelector(
            "#zen-welcome-block-ads-yes"
          ).checked;
          if (gChoices.blockAds && _adBlocker) {
            installAddons([_adBlocker]);
          }
        },
      },
      {
        id: "essentials",
        title: "zen-welcome-essentials-title",
        descriptions: ["zen-welcome-essentials-description"],
        buttons: [
          kNextButton,
          {
            l10n: "zen-welcome-skip",
            onclick(pages) {
              for (const button of pages.content.querySelectorAll(
                ".zen-welcome-essential[selected]"
              )) {
                button.removeAttribute("selected");
              }
            },
          },
        ],
        render(content) {
          content.appendChild(
            parseXUL(`
              <html:div class="zen-welcome-mock-browser">
                <html:div class="zen-welcome-mock-browser-sidebar">
                  <html:div class="zen-welcome-mock-browser-dots">
                    <html:div class="no-squircles"></html:div>
                    <html:div class="no-squircles"></html:div>
                    <html:div class="no-squircles"></html:div>
                  </html:div>
                  <html:div id="zen-welcome-essentials"></html:div>
                  <html:div class="zen-welcome-mock-tab"></html:div>
                  <html:div class="zen-welcome-mock-tab"></html:div>
                </html:div>
              </html:div>
            `)
          );
          const grid = content.querySelector("#zen-welcome-essentials");
          for (const app of kEssentialApps) {
            const button = document.createElement("button");
            button.className = "zen-welcome-essential";
            button.dataset.url = app.url;
            button.style.setProperty(
              "--zen-welcome-app-icon",
              `url("chrome://browser/content/zen-images/favicons/${app.icon}.svg")`
            );
            button.style.setProperty("--zen-welcome-app-color", app.color);
            button.toggleAttribute(
              "selected",
              gChoices.essentials.has(app.url)
            );
            button.addEventListener("click", () => {
              button.toggleAttribute("selected");
            });
            grid.appendChild(button);
          }
        },
        commit(content) {
          gChoices.essentials = new Set(
            [
              ...content.querySelectorAll(".zen-welcome-essential[selected]"),
            ].map(button => button.dataset.url)
          );
        },
      },
      {
        id: "default-browser",
        title: "zen-welcome-default-browser-title",
        descriptions: ["zen-welcome-default-browser-description"],
        buttons: [kNextButton],
        render(content) {
          content.appendChild(
            createOption({
              id: "zen-welcome-set-default-browser",
              group: "zen-welcome-default-browser",
              l10n: "zen-welcome-set-default-browser",
              checked: gChoices.setDefaultBrowser,
            })
          );
          content.appendChild(
            createOption({
              id: "zen-welcome-dont-set-default-browser",
              group: "zen-welcome-default-browser",
              l10n: "zen-welcome-dont-set-default-browser",
              checked: !gChoices.setDefaultBrowser,
            })
          );
        },
        commit(content) {
          gChoices.setDefaultBrowser = content.querySelector(
            "#zen-welcome-set-default-browser"
          ).checked;
          if (gChoices.setDefaultBrowser) {
            setDefaultBrowser();
          }
        },
      },
      {
        id: "finish",
        title: "zen-welcome-start-browsing-title",
        descriptions: ["zen-welcome-start-browsing-description-1"],
        buttons: [{ l10n: "zen-welcome-start-browsing", primary: true }],
        render() {},
      },
    ];
  }

  async function animateInitialStage() {
    const [title1, title2] = await document.l10n.formatValues([
      { id: "zen-welcome-title-line1" },
      { id: "zen-welcome-title-line2" },
    ]);
    const titleElement = document.getElementById("zen-welcome-title");
    for (const line of [title1, title2]) {
      const lineElement = document.createElement("span");
      for (const char of line) {
        if (char === " ") {
          lineElement.append(" ");
          continue;
        }
        const charElement = document.createElement("span");
        charElement.className = "zen-welcome-char";
        charElement.textContent = char;
        lineElement.appendChild(charElement);
      }
      titleElement.appendChild(lineElement);
    }
    const chars = titleElement.querySelectorAll(".zen-welcome-char");
    await animate(
      chars,
      { opacity: [0, 1], y: [50, 0] },
      {
        delay: getMotion().stagger(0.035, { startDelay: 0.8 }),
        type: "spring",
        bounce: 0.3,
        visualDuration: 0.45,
      }
    );
    const button = document.getElementById("zen-welcome-start-button");
    button.addEventListener(
      "click",
      async () => {
        await animate(
          "#zen-welcome-title .zen-welcome-char, #zen-welcome-start-button",
          { opacity: [1, 0], y: [0, -14] },
          {
            duration: 0.3,
            ease: "easeIn",
            delay: getMotion().stagger(0.012),
          }
        );
        new nsZenWelcomePages(getWelcomePages());
      },
      { once: true }
    );
    await animate(
      button,
      { opacity: [0, 1], y: [20, 0], filter: ["blur(2px)", "blur(0px)"] },
      {
        delay: 0.1,
        type: "spring",
        stiffness: 300,
        damping: 20,
        mass: 1.8,
      }
    );
  }

  const kSizeLockProperties = [
    "min-width",
    "max-width",
    "min-height",
    "max-height",
  ];

  function lockWindowSize(width, height) {
    const style = document.documentElement.style;
    style.setProperty("min-width", `${width}px`, "important");
    style.setProperty("max-width", `${width}px`, "important");
    style.setProperty("min-height", `${height}px`, "important");
    style.setProperty("max-height", `${height}px`, "important");
  }

  function unlockWindowSize() {
    const style = document.documentElement.style;
    for (const property of kSizeLockProperties) {
      style.removeProperty(property);
    }
  }

  function centerWindowOnScreen() {
    window.addEventListener(
      "MozAfterPaint",
      function () {
        const width = Math.min(1200, screen.availWidth);
        const height = Math.min(720, screen.availHeight);
        window.resizeTo(width, height);
        window.focus();
        const appWin = window.docShell.treeOwner
          .QueryInterface(Ci.nsIInterfaceRequestor)
          .getInterface(Ci.nsIAppWindow);
        appWin.rollupAllPopups();
        window.moveTo(
          screen.availLeft + (screen.availWidth - width) / 2,
          screen.availTop + (screen.availHeight - height) / 2
        );
        lockWindowSize(width, height);
      },
      { once: true }
    );
  }

  function startZenWelcome() {
    fetchAdBlocker();
    clearBrowserElements();
    centerWindowOnScreen();
    initializeZenWelcome();
    animateInitialStage();
  }

  startZenWelcome();
}
