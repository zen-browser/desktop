/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { HttpServer } = ChromeUtils.importESModule(
  "resource://testing-common/httpd.sys.mjs"
);
const { isLocalDevelopmentURI } = ChromeUtils.importESModule(
  "resource:///modules/zen/browsertoolbar/ZenBrowserToolbar.sys.mjs"
);

requestLongerTimeout(2);

const HEADER_COLOR = [20, 40, 160];
let localURL;

function toolbarFor(browser) {
  return browser
    .closest(".browserStack")
    .querySelector(":scope > .zen-browser-toolbar");
}

async function openAddress(toolbar) {
  EventUtils.synthesizeMouseAtCenter(
    toolbar.querySelector(".zen-browser-toolbar-url"),
    {}
  );
  await TestUtils.waitForCondition(
    () => gURLBar.hasAttribute("breakout-extend") && gURLBar.focused,
    "The address button opens the URL bar"
  );
  await new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))
  );
}

async function closeAddress() {
  gURLBar.handleRevert();
  gURLBar.blur();
  await TestUtils.waitForCondition(
    () => !gURLBar.hasAttribute("breakout-extend"),
    "The URL bar closes"
  );
}

function backgroundOf(toolbar) {
  return toolbar.style.backgroundColor.replace(/\s/g, "");
}

function addressOf(browser) {
  const toolbar = toolbarFor(browser);
  return toolbar?.hasAttribute("developer")
    ? toolbar.querySelector(".zen-browser-toolbar-input").value
    : toolbar
        ?.querySelector(".zen-browser-toolbar-address")
        .getAttribute("value");
}

add_setup(function () {
  const server = new HttpServer();
  server.registerPathHandler("/dev", (request, response) => {
    response.setHeader("Content-Type", "text/html");
    response.write(
      `<!doctype html><title>Local development test</title>
       <body style="margin: 0; background: white">
       <header style="height: 60px; background: rgb(${HEADER_COLOR})"></header>
       <main style="height: 3000px"></main>`
    );
  });
  server.start(-1);
  localURL = `http://localhost:${server.identity.primaryPort}/dev?test=1`;
  registerCleanupFunction(() => new Promise(resolve => server.stop(resolve)));
});

add_task(function test_local_development_uris() {
  const cases = [
    ["http://localhost:3000", true],
    ["http://127.0.0.1:5173", true],
    // eslint-disable-next-line sdl/no-insecure-url -- IPv6 loopback must work with HTTP.
    ["http://[::1]:8080", true],
    ["https://localhost:3000", true],
    ["http://LOCALHOST:4000/path?q=1#fragment", true],
    ["https://example.com", false],
    ["https://localhost.example.com", false],
    ["http://localhost@example.com", false],
    ["http://127.0.0.2:5173", false],
    ["ftp://localhost", false],
    ["about:blank", false],
  ];

  for (const [spec, expected] of cases) {
    is(isLocalDevelopmentURI(Services.io.newURI(spec)), expected, spec);
  }
});

add_task(async function test_each_browser_owns_its_toolbar() {
  await BrowserTestUtils.withNewTab(localURL, async browser => {
    const tab = gBrowser.getTabForBrowser(browser);
    const toolbar = toolbarFor(browser);
    ok(toolbar, "A local page gets a developer toolbar");
    ok(tab.hasAttribute("zen-developer-mode"), "The tab is marked");
    is(addressOf(browser), localURL, "The toolbar shows the address");

    const backgroundURL = localURL + "&background";
    const background = BrowserTestUtils.addTab(gBrowser, backgroundURL);
    await BrowserTestUtils.browserLoaded(background.linkedBrowser);
    ok(
      !toolbarFor(background.linkedBrowser),
      "A background tab is left alone until it is selected"
    );
    gBrowser.selectedTab = background;
    const backgroundToolbar = toolbarFor(background.linkedBrowser);
    ok(backgroundToolbar, "Selecting a local tab gives it its own toolbar");
    isnot(backgroundToolbar, toolbar, "Toolbars are not shared between tabs");
    is(
      addressOf(background.linkedBrowser),
      backgroundURL,
      "The selected toolbar shows its own address"
    );
    is(addressOf(browser), localURL, "The other toolbar is untouched");
    gBrowser.selectedTab = tab;
    BrowserTestUtils.removeTab(background);

    BrowserTestUtils.startLoadingURIString(browser, "https://example.com/");
    await BrowserTestUtils.browserLoaded(browser);
    ok(!toolbarFor(browser), "Leaving localhost removes the toolbar");
    ok(!tab.hasAttribute("zen-developer-mode"), "The tab mark is removed");

    BrowserTestUtils.startLoadingURIString(browser, localURL);
    await BrowserTestUtils.browserLoaded(browser);
    ok(toolbarFor(browser), "Returning to localhost recreates the toolbar");
    is(addressOf(browser), localURL, "The recreated toolbar shows the address");
  });
});

add_task(async function test_preferences_remove_toolbars() {
  await BrowserTestUtils.withNewTab(localURL, async browser => {
    for (const [pref, value] of [
      ["zen.browser-toolbar.enabled", false],
      ["devtools.policy.disabled", true],
    ]) {
      await SpecialPowers.pushPrefEnv({ set: [[pref, value]] });
      ok(!toolbarFor(browser), `${pref} removes the toolbar`);
      await SpecialPowers.popPrefEnv();
      ok(toolbarFor(browser), `${pref} restores the toolbar`);
    }
  });
});

add_task(async function test_toolbar_commands() {
  await BrowserTestUtils.withNewTab(localURL, async browser => {
    const toolbar = toolbarFor(browser);

    await SimpleTest.promiseClipboardChange(localURL, () =>
      EventUtils.synthesizeMouseAtCenter(
        toolbar.querySelector(".zen-browser-toolbar-copy"),
        {}
      )
    );
    ok(true, "The copy button copies the address");

    const { DevToolsShim } = ChromeUtils.importESModule(
      "chrome://devtools-startup/content/DevToolsShim.sys.mjs"
    );
    const ready = new Promise(resolve =>
      DevToolsShim.on("toolbox-ready", function listener(toolbox) {
        DevToolsShim.off("toolbox-ready", listener);
        resolve(toolbox);
      })
    );
    EventUtils.synthesizeMouseAtCenter(
      toolbar.querySelector(".zen-browser-toolbar-inspector"),
      {}
    );
    const toolbox = await ready;
    is(
      toolbox.currentToolId,
      "inspector",
      "The inspector button opens the inspector"
    );
    await toolbox.destroy();
  });
});

add_task(async function test_developer_toolbar_wears_the_accent() {
  await BrowserTestUtils.withNewTab(localURL, async browser => {
    const toolbar = toolbarFor(browser);
    await new Promise(resolve => setTimeout(resolve, 300));
    ok(!backgroundOf(toolbar), "A developer toolbar does not sample the page");
    gZenBrowserToolbar.setColor(browser, [20, 20, 20]);
    ok(!backgroundOf(toolbar), "A developer toolbar ignores sampled colours");
  });
});

add_task(async function test_developer_field_opens_urlbar_inline() {
  await BrowserTestUtils.withNewTab(localURL, async browser => {
    const toolbar = toolbarFor(browser);
    const input = toolbar.querySelector(".zen-browser-toolbar-input");
    is(input.value, localURL, "The developer field shows the address");
    EventUtils.synthesizeMouseAtCenter(input, {});
    await TestUtils.waitForCondition(
      () => gURLBar.hasAttribute("breakout-extend") && gURLBar.focused,
      "The developer field opens the URL bar"
    );
    await new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    );
    ok(gURLBar.hasAttribute("zen-inline-urlbar"), "The URL bar opens inline");
    const bar = gURLBar.getBoundingClientRect();
    const anchor = toolbar.getBoundingClientRect();
    Assert.lessOrEqual(
      Math.abs(bar.top - anchor.top),
      2,
      "The URL bar covers the toolbar"
    );
    Assert.lessOrEqual(
      Math.abs(bar.width - anchor.width),
      2,
      "The URL bar spans the toolbar"
    );
    await closeAddress();
    ok(
      !gURLBar.hasAttribute("zen-inline-urlbar"),
      "Closing the URL bar leaves inline mode"
    );
  });
});

add_task(async function test_split_pane_follows_page_header() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.view.use-single-toolbar", false],
      ["zen.view.toolbar-style", "minimal"],
    ],
  });
  const headerURL = `data:text/html,<body style="margin:0;background:white"><header style="position:sticky;top:0;height:60px;background:rgb(${HEADER_COLOR})"></header><main style="height:3000px"></main>`;
  const headerTab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    headerURL
  );
  const otherTab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "https://example.com/"
  );
  gZenViewSplitter.splitTabs([headerTab, otherTab], "vsep");
  await TestUtils.waitForCondition(
    () => gBrowser.tabpanels.hasAttribute("zen-split-view"),
    "The tabs are split"
  );
  const toolbar = toolbarFor(headerTab.linkedBrowser);
  await TestUtils.waitForCondition(
    () => backgroundOf(toolbar) === `rgb(${HEADER_COLOR})`,
    "The pane toolbar takes the colour of the page header"
  );
  is(toolbar.style.colorScheme, "dark", "A dark header gets light text");

  const context = headerTab.linkedBrowser.browsingContext;
  context.zenBoostsData = 0xff00ff00;
  Services.obs.notifyObservers(null, "zen-boosts-update");
  await TestUtils.waitForCondition(
    () => backgroundOf(toolbar) !== `rgb(${HEADER_COLOR})`,
    "A boost on the page tints the sampled colour too"
  );
  context.zenBoostsData = 0;
  Services.obs.notifyObservers(null, "zen-boosts-update");
  await TestUtils.waitForCondition(
    () => backgroundOf(toolbar) === `rgb(${HEADER_COLOR})`,
    "Removing the boost restores the sampled colour"
  );

  await SpecialPowers.pushPrefEnv({
    set: [["zen.browser-toolbar.tint-from-page", false]],
  });
  await TestUtils.waitForCondition(
    () => !backgroundOf(toolbar),
    "Turning tinting off restores the default surface"
  );
  await SpecialPowers.popPrefEnv();
  await TestUtils.waitForCondition(
    () => backgroundOf(toolbar) === `rgb(${HEADER_COLOR})`,
    "Turning tinting back on samples the page again"
  );

  await SpecialPowers.spawn(headerTab.linkedBrowser, [], () => {
    content.document.querySelector("header").style.position = "static";
    content.scrollTo(0, 200);
  });
  await TestUtils.waitForCondition(
    () => backgroundOf(toolbar) === "rgb(255,255,255)",
    "Scrolling a non-sticky header away makes the toolbar follow the page body"
  );
  is(toolbar.style.colorScheme, "light", "A light page gets dark text");

  await openAddress(toolbar);
  ok(
    gURLBar.hasAttribute("zen-floating-urlbar"),
    "A pane address opens the floating URL bar"
  );
  await closeAddress();

  gZenViewSplitter.toggleShortcut("unsplit");
  await TestUtils.waitForCondition(
    () => !gBrowser.tabpanels.hasAttribute("zen-split-view"),
    "The view is unsplit"
  );
  BrowserTestUtils.removeTab(otherTab);
  BrowserTestUtils.removeTab(headerTab);
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_split_panes_in_minimal_toolbar_mode() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.view.use-single-toolbar", false],
      ["zen.view.toolbar-style", "minimal"],
    ],
  });
  is(
    gZenVerticalTabsManager.toolbarMode,
    "minimal",
    "The window is in minimal toolbar mode"
  );
  const publicTab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "https://example.com/"
  );
  BrowserTestUtils.startLoadingURIString(
    publicTab.linkedBrowser,
    "https://example.com/browser/"
  );
  await BrowserTestUtils.browserLoaded(publicTab.linkedBrowser);
  const localTab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    localURL
  );
  gZenViewSplitter.splitTabs([publicTab, localTab], "vsep");
  await TestUtils.waitForCondition(
    () => gBrowser.tabpanels.hasAttribute("zen-split-view"),
    "The tabs are split"
  );

  const publicToolbar = toolbarFor(publicTab.linkedBrowser);
  const localToolbar = toolbarFor(localTab.linkedBrowser);
  ok(publicToolbar?.hasAttribute("split"), "A split pane gets a toolbar");
  ok(
    !publicToolbar.hasAttribute("developer"),
    "A public pane has no developer actions"
  );
  is(
    addressOf(publicTab.linkedBrowser),
    "example.com",
    "A pane toolbar shows the host of its page"
  );
  is(
    addressOf(localTab.linkedBrowser),
    localURL,
    "A developer toolbar keeps showing the full address"
  );
  ok(
    localToolbar.hasAttribute("split") &&
      localToolbar.hasAttribute("developer"),
    "A local pane keeps its developer actions next to the split actions"
  );
  ok(
    !backgroundOf(localToolbar),
    "A developer pane keeps the accent instead of the page colour"
  );
  ok(
    !localToolbar.querySelector(".zen-browser-toolbar-back").checkVisibility(),
    "A developer pane has no navigation buttons"
  );
  ok(
    localToolbar
      .querySelector(".zen-browser-toolbar-unsplit")
      .checkVisibility(),
    "A developer pane keeps the split actions"
  );
  const back = publicToolbar.querySelector(".zen-browser-toolbar-back");
  const unsplit = publicToolbar.querySelector(".zen-browser-toolbar-unsplit");
  const root = document.documentElement;
  gBrowser.selectedTab = publicTab;
  ok(back.checkVisibility(), "The selected pane shows navigation");
  const layoutMenu = document.getElementById("zen-split-view-layout-menu");
  const layoutShown = BrowserTestUtils.waitForPopupEvent(layoutMenu, "shown");
  EventUtils.synthesizeMouseAtCenter(
    publicToolbar.querySelector(".zen-browser-toolbar-layout"),
    {}
  );
  await layoutShown;
  ok(
    layoutMenu.querySelector(".zen-split-view-menu-move-before").disabled,
    "The leftmost pane cannot move further left"
  );
  is(
    layoutMenu
      .querySelector(".zen-split-view-menu-orientation")
      .getAttribute("data-l10n-id"),
    "zen-split-view-menu-stack",
    "A side by side pane offers the stacked layout"
  );
  const layoutHidden = BrowserTestUtils.waitForPopupEvent(layoutMenu, "hidden");
  EventUtils.synthesizeMouseAtCenter(
    layoutMenu.querySelector(".zen-split-view-menu-move-after"),
    {}
  );
  await layoutHidden;
  const publicContainer = publicTab.linkedBrowser.closest(
    ".browserSidebarContainer"
  );
  await TestUtils.waitForCondition(
    () => publicContainer.style.inset.split(" ")[3] === "50%",
    "Move Right puts the pane on the right"
  );
  const layoutShownAgain = BrowserTestUtils.waitForPopupEvent(
    layoutMenu,
    "shown"
  );
  EventUtils.synthesizeMouseAtCenter(
    toolbarFor(publicTab.linkedBrowser).querySelector(
      ".zen-browser-toolbar-layout"
    ),
    {}
  );
  await layoutShownAgain;
  ok(
    layoutMenu.querySelector(".zen-split-view-menu-move-after").disabled &&
      !layoutMenu.querySelector(".zen-split-view-menu-move-before").disabled,
    "The rightmost pane can only move left"
  );
  const layoutHiddenAgain = BrowserTestUtils.waitForPopupEvent(
    layoutMenu,
    "hidden"
  );
  EventUtils.synthesizeMouseAtCenter(
    layoutMenu.querySelector(".zen-split-view-menu-move-before"),
    {}
  );
  await layoutHiddenAgain;
  await TestUtils.waitForCondition(
    () => publicContainer.style.inset.split(" ")[3] === "0%",
    "Move Left puts the pane back on the left"
  );
  ok(
    root.hasAttribute("zen-browser-toolbar-navigation"),
    "The toolbar of the selected pane takes over navigation"
  );
  const siteData = document.getElementById("zen-site-data-icon-button");
  ok(
    !siteData.checkVisibility(),
    "The URL bar hides its site data icon while a pane toolbar is shown"
  );
  gBrowser.selectedTab = localTab;
  const reload = publicToolbar.querySelector(".zen-browser-toolbar-reload");
  const hidden = { visibilityProperty: true };
  ok(
    back.checkVisibility(hidden) && !reload.checkVisibility(hidden),
    "An unselected pane keeps back and forward but hides reload"
  );
  ok(unsplit.checkVisibility(), "An unselected pane keeps its close button");
  EventUtils.synthesizeMouseAtCenter(back, {});
  await TestUtils.waitForCondition(
    () => publicTab.linkedBrowser.currentURI.spec === "https://example.com/",
    "The pane's back button navigates that pane"
  );
  is(gBrowser.selectedTab, publicTab, "Using a pane button selects the pane");
  gBrowser.selectedTab = localTab;
  ok(
    !root.hasAttribute("zen-browser-toolbar-navigation"),
    "A developer pane leaves navigation to the main toolbar"
  );
  ok(
    siteData.checkVisibility(),
    "A developer pane keeps the URL bar's site data icon"
  );
  gBrowser.selectedTab = publicTab;

  await SpecialPowers.pushPrefEnv({
    set: [["zen.view.toolbar-style", "integrated"]],
  });
  await TestUtils.waitForCondition(
    () => gZenVerticalTabsManager.toolbarMode === "integrated",
    "Integrated toolbar is active"
  );
  ok(
    !toolbarFor(publicTab.linkedBrowser),
    "Integrated toolbar hides the split pane toolbar"
  );
  ok(
    toolbarFor(localTab.linkedBrowser)?.hasAttribute("developer") &&
      toolbarFor(localTab.linkedBrowser).hasAttribute("split"),
    "The developer toolbar stays with split actions in integrated mode"
  );
  await SpecialPowers.popPrefEnv();
  await TestUtils.waitForCondition(
    () => gZenVerticalTabsManager.toolbarMode === "minimal",
    "Minimal toolbar is restored"
  );
  ok(
    toolbarFor(publicTab.linkedBrowser)?.hasAttribute("split"),
    "Minimal toolbar restores the split pane toolbar"
  );

  gBrowser.selectedTab = publicTab;
  EventUtils.synthesizeMouseAtCenter(
    toolbarFor(publicTab.linkedBrowser).querySelector(
      ".zen-browser-toolbar-unsplit"
    ),
    {}
  );
  await TestUtils.waitForCondition(
    () =>
      !publicTab.isConnected &&
      !gBrowser.tabpanels.hasAttribute("zen-split-view"),
    "The close button closes the pane's tab and leaves the split view"
  );
  is(
    gBrowser.selectedTab,
    localTab,
    "Closing a pane keeps the remaining pane in front"
  );
  ok(
    !root.hasAttribute("zen-browser-toolbar-navigation"),
    "Unsplitting gives navigation back to the main toolbar"
  );
  ok(
    toolbarFor(localTab.linkedBrowser) &&
      !toolbarFor(localTab.linkedBrowser).hasAttribute("split"),
    "The local pane keeps only its developer toolbar"
  );

  BrowserTestUtils.removeTab(localTab);
  await SpecialPowers.popPrefEnv();
  await TestUtils.waitForCondition(
    () => siteData.checkVisibility(),
    "The site data icon returns once no pane toolbar is shown"
  );
});

add_task(async function test_empty_split_pane_has_no_toolbar() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.view.use-single-toolbar", false],
      ["zen.view.toolbar-style", "minimal"],
    ],
  });
  await BrowserTestUtils.withNewTab("https://example.com/", async browser => {
    const originalTab = gBrowser.getTabForBrowser(browser);
    const emptyTab = gZenWorkspaces._emptyTab;
    document.getElementById("cmd_zenNewEmptySplit").doCommand();
    await TestUtils.waitForCondition(
      () => gBrowser.selectedTab === emptyTab && gURLBar.view.isOpen,
      "The empty pane is staged with the URL bar open"
    );

    ok(
      !toolbarFor(emptyTab.linkedBrowser),
      "The empty pane does not get a toolbar"
    );
    ok(toolbarFor(browser)?.hasAttribute("split"), "The other pane keeps its");

    EventUtils.synthesizeKey("KEY_Escape");
    await TestUtils.waitForCondition(
      () => !originalTab.splitView && gBrowser.selectedTab === originalTab,
      "The staged pane is discarded"
    );
    ok(
      !toolbarFor(browser)?.hasAttribute("split"),
      "The split attribute leaves with the split"
    );
  });
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_glance_gets_a_toolbar_inside_its_card() {
  const glanceTab = await gZenGlanceManager.openGlance({
    url: localURL,
    clientX: 0,
    clientY: 0,
    width: 0,
    height: 0,
    triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal(),
  });
  await TestUtils.waitForCondition(
    () =>
      glanceTab.linkedBrowser.currentURI?.spec === localURL &&
      toolbarFor(glanceTab.linkedBrowser),
    "The glance loads its page and gets a toolbar"
  );
  const toolbar = toolbarFor(glanceTab.linkedBrowser);
  ok(
    toolbar?.hasAttribute("developer"),
    "A glance on a local page gets a developer toolbar inside its stack"
  );
  is(
    addressOf(glanceTab.linkedBrowser),
    localURL,
    "The glance toolbar shows the glance address"
  );
  await gZenGlanceManager.closeGlance({ onTabClose: true });
});

add_task(async function test_split_pane_tints_like_safari() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.view.use-single-toolbar", false],
      ["zen.view.toolbar-style", "minimal"],
    ],
  });
  const base =
    "https://example.com/browser/zen/tests/ui/color-tinting/index.html";
  const other = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "https://example.com/"
  );
  const demo = await BrowserTestUtils.openNewForegroundTab(gBrowser, base);
  gZenViewSplitter.splitTabs([demo, other], "vsep");
  await TestUtils.waitForCondition(
    () => gBrowser.tabpanels.hasAttribute("zen-split-view"),
    "The tabs are split"
  );
  const toolbar = toolbarFor(demo.linkedBrowser);
  const colorOf = () => backgroundOf(toolbar);

  for (const [name, query, expected] of [
    ["a fixed bar over the body", "", "rgb(255,204,51)"],
    ["no fixed bar", "?b=0088ff&f=0,ffcc33&m=0,363636", "rgb(0,136,255)"],
    ["a bar with a backdrop filter", "?nt=b", ""],
    ["a bar at opacity 0", "?hide=o", "rgb(0,136,255)"],
    ["a hidden bar", "?hide=h", "rgb(0,136,255)"],
    ["a bar with display none", "?hide=d", "rgb(0,136,255)"],
    ["a bar off screen", "?hide=x", "rgb(0,136,255)"],
  ]) {
    BrowserTestUtils.startLoadingURIString(demo.linkedBrowser, base + query);
    await BrowserTestUtils.browserLoaded(demo.linkedBrowser);
    await TestUtils.waitForCondition(
      () => colorOf() === expected,
      `${name} tints the toolbar like Safari (${expected || "no tint"})`
    );
    await SpecialPowers.spawn(demo.linkedBrowser, [], () =>
      content.sessionStorage.clear()
    );
  }
  ok(true, "The Safari colour tinting demo tints as documented");

  gZenViewSplitter.toggleShortcut("unsplit");
  await TestUtils.waitForCondition(
    () => !gBrowser.tabpanels.hasAttribute("zen-split-view"),
    "The view is unsplit"
  );
  BrowserTestUtils.removeTab(demo);
  BrowserTestUtils.removeTab(other);
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_portrait_capture_panel() {
  await BrowserTestUtils.withNewTab(localURL, async browser => {
    const toolbar = toolbarFor(browser);
    const panel = document.getElementById("zen-browser-toolbar-capture");
    const button = toolbar.querySelector(".zen-browser-toolbar-portrait");
    const shown = BrowserTestUtils.waitForPopupEvent(panel, "shown");
    EventUtils.synthesizeMouseAtCenter(button, {});
    await shown;
    is(panel.anchorNode, button, "The panel opens from the portrait button");

    const preview = panel.querySelector(".zen-browser-toolbar-capture-preview");
    const cornerOf = () =>
      [...preview.getContext("2d").getImageData(1, 1, 1, 1).data].slice(0, 3);
    Assert.greater(preview.width, 0, "The preview is painted");
    const hue = panel.querySelector(".zen-browser-toolbar-capture-hue");
    const hueBox = hue.parentElement;
    ok(hueBox.hasAttribute("selected"), "A coloured background is the default");
    const coloured = cornerOf();
    Assert.greater(
      Math.max(...coloured) - Math.min(...coloured),
      40,
      "The default background is saturated"
    );

    const plain = panel.querySelector(".zen-browser-toolbar-capture-plain");
    EventUtils.synthesizeMouseAtCenter(plain, {});
    ok(plain.hasAttribute("selected"), "The plain swatch is selected");
    await TestUtils.waitForCondition(
      () => cornerOf().join(",") === "28,28,30",
      "The plain swatch fades to neutral"
    );

    hue.value = 210;
    hue.dispatchEvent(new Event("input", { bubbles: true }));
    ok(hueBox.hasAttribute("selected"), "Moving the slider selects the colour");
    ok(!plain.hasAttribute("selected"), "The plain swatch is deselected");
    await TestUtils.waitForCondition(() => {
      const [red, , blue] = cornerOf();
      return blue > red;
    }, "The slider fades to the chosen hue");
    const hued = cornerOf();

    const desktop = panel.querySelector(".zen-browser-toolbar-capture-desktop");
    if (desktop.hidden) {
      info("The desktop background is not available here");
    } else {
      ok(
        desktop.getAttribute("image").startsWith("data:image/jpeg"),
        "The desktop swatch shows a thumbnail of the desktop"
      );
      EventUtils.synthesizeMouseAtCenter(desktop, {});
      ok(desktop.hasAttribute("selected"), "The desktop swatch is selected");
      await TestUtils.waitForCondition(
        () => cornerOf().join(",") !== hued.join(","),
        "The desktop background replaces the colour"
      );
      EventUtils.synthesizeMouseAtCenter(plain, {});
    }

    Services.clipboard.emptyClipboard(Services.clipboard.kGlobalClipboard);
    const hidden = BrowserTestUtils.waitForPopupEvent(panel, "hidden");
    EventUtils.synthesizeMouseAtCenter(
      panel.querySelector(".zen-browser-toolbar-capture-copy"),
      {}
    );
    await hidden;
    await TestUtils.waitForCondition(
      () =>
        Services.clipboard.hasDataMatchingFlavors(
          ["image/png", "application/x-moz-nativeimage"],
          Services.clipboard.kGlobalClipboard
        ),
      "Copy puts an image on the clipboard"
    );
    await TestUtils.waitForCondition(
      () =>
        document
          .getElementById("zen-toast-container")
          .querySelector(
            "[data-l10n-id='zen-browser-toolbar-capture-copied-toast']"
          ),
      "A toast confirms the copy"
    );
    gZenUIManager.hideToast("zen-browser-toolbar-capture-copied-toast");
    await TestUtils.waitForCondition(
      () => !document.querySelector("#zen-toast-container > .zen-toast"),
      "The toast is taken down"
    );

    const reopened = BrowserTestUtils.waitForPopupEvent(panel, "shown");
    EventUtils.synthesizeMouseAtCenter(button, {});
    await reopened;
    Assert.greater(preview.width, 0, "Reopening captures the pane again");
    const closed = BrowserTestUtils.waitForPopupEvent(panel, "hidden");
    EventUtils.synthesizeKey("KEY_Escape");
    await closed;
    ok(true, "Escape closes the panel");
  });
});

add_task(async function test_split_pane_context_menu() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.view.use-single-toolbar", false],
      ["zen.view.toolbar-style", "minimal"],
    ],
  });
  const other = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "https://example.com/browser/"
  );
  const tab = await BrowserTestUtils.openNewForegroundTab(
    gBrowser,
    "https://example.com/"
  );
  gZenViewSplitter.splitTabs([tab, other], "vsep");
  await TestUtils.waitForCondition(
    () => gBrowser.tabpanels.hasAttribute("zen-split-view"),
    "The tabs are split"
  );
  const toolbar = toolbarFor(other.linkedBrowser);
  const menu = document.getElementById("zen-browser-toolbar-menu");
  is(
    toolbar.getAttribute("context"),
    menu.id,
    "A split pane toolbar has the pane context menu"
  );
  ok(
    !toolbarFor(tab.linkedBrowser).hasAttribute("developer") &&
      toolbarFor(tab.linkedBrowser).getAttribute("context") === menu.id,
    "Every split pane gets the menu"
  );

  async function open() {
    const shown = BrowserTestUtils.waitForPopupEvent(menu, "shown");
    menu.openPopup(toolbar, "after_start", 0, 0, true);
    await shown;
  }
  async function activate(item) {
    const hidden = BrowserTestUtils.waitForPopupEvent(menu, "hidden");
    menu.activateItem(item);
    await hidden;
  }

  await open();
  is(gBrowser.selectedTab, other, "Opening the menu selects its pane");
  const share = menu.querySelector(".share-tab-url-item");
  ok(
    share &&
      share.previousElementSibling.matches(".zen-browser-toolbar-menu-copy"),
    "The Share submenu sits after Copy URL"
  );
  const fullURL = menu.querySelector(".zen-browser-toolbar-menu-full-url");
  is(
    fullURL.getAttribute("data-l10n-id"),
    "zen-browser-toolbar-menu-show-full-url",
    "The menu offers to show the full URL"
  );
  await activate(fullURL);
  await TestUtils.waitForCondition(
    () => addressOf(other.linkedBrowser) === "example.com/browser",
    "Showing the full URL spells the address out"
  );
  await open();
  is(
    fullURL.getAttribute("data-l10n-id"),
    "zen-browser-toolbar-menu-hide-full-url",
    "The menu then offers to hide it again"
  );
  await activate(fullURL);
  await TestUtils.waitForCondition(
    () => addressOf(other.linkedBrowser) === "example.com",
    "Hiding the full URL shows the host again"
  );

  await open();
  await SimpleTest.promiseClipboardChange("https://example.com/browser/", () =>
    activate(menu.querySelector(".zen-browser-toolbar-menu-copy"))
  );
  ok(true, "Copy URL copies the pane's address");

  gZenViewSplitter.toggleShortcut("unsplit");
  await TestUtils.waitForCondition(
    () => !gBrowser.tabpanels.hasAttribute("zen-split-view"),
    "The view is unsplit"
  );
  BrowserTestUtils.removeTab(tab);
  BrowserTestUtils.removeTab(other);
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_minimal_toolbar() {
  await SpecialPowers.pushPrefEnv({
    set: [
      ["zen.view.use-single-toolbar", false],
      ["zen.view.toolbar-style", "minimal"],
    ],
  });
  const root = document.documentElement;
  await TestUtils.waitForCondition(
    () =>
      root.hasAttribute("zen-minimal-toolbar") &&
      !root.hasAttribute("zen-single-toolbar") &&
      gZenVerticalTabsManager.toolbarMode === "minimal",
    "Minimal toolbar mode is active"
  );

  await BrowserTestUtils.withNewTab(
    `data:text/html,<body style="margin:0;background:white">`,
    async browser => {
      const toolbar = await TestUtils.waitForCondition(
        () => toolbarFor(browser),
        "A white tab gets a minimal toolbar"
      );
      await TestUtils.waitForCondition(
        () => backgroundOf(toolbar) === "rgb(255,255,255)",
        "The minimal toolbar tints to match a white page"
      );
      is(toolbar.style.colorScheme, "light", "A white page gets dark text");
    }
  );

  await BrowserTestUtils.withNewTab(
    "https://example.com/browser/",
    async browser => {
      const toolbar = await TestUtils.waitForCondition(
        () => toolbarFor(browser),
        "A regular tab gets a minimal toolbar"
      );
      ok(toolbar.hasAttribute("minimal"), "The toolbar is marked as minimal");
      ok(
        !toolbar.hasAttribute("split"),
        "A non-split tab is not marked as split"
      );
      is(
        addressOf(browser),
        "example.com",
        "The minimal toolbar shows the host by default"
      );
      await SpecialPowers.pushPrefEnv({
        set: [["zen.browser-toolbar.full-url", true]],
      });
      await TestUtils.waitForCondition(
        () => addressOf(browser) === "example.com/browser",
        "Enabling full-url shows the full address in the minimal toolbar"
      );
      await SpecialPowers.popPrefEnv();
      await TestUtils.waitForCondition(
        () => addressOf(browser) === "example.com",
        "Disabling full-url returns to showing only the host"
      );
      ok(
        toolbar.querySelector(".zen-browser-toolbar-back").checkVisibility(),
        "Navigation buttons are visible"
      );
      const sidebarToggle = toolbar.querySelector(
        ".zen-browser-toolbar-sidebar"
      );
      ok(
        !sidebarToggle.checkVisibility(),
        "Sidebar toggle is hidden when compact mode is off"
      );
      ok(
        gZenCompactModeManager.canHideSidebar &&
          !gZenCompactModeManager.canHideToolbar,
        "Compact mode hides the sidebar and keeps the minimal toolbar"
      );
      try {
        gZenCompactModeManager.preference = true;
        await TestUtils.waitForCondition(
          () =>
            root.getAttribute("zen-compact-mode") === "true" &&
            !root.hasAttribute("zen-compact-animating") &&
            sidebarToggle.checkVisibility(),
          "Sidebar toggle appears in minimal toolbar when compact mode is active"
        );
      } finally {
        await TestUtils.waitForCondition(
          () => !root.hasAttribute("zen-compact-animating"),
          "Compact mode animation settles before restoring"
        );
        gZenCompactModeManager.preference = false;
        await TestUtils.waitForCondition(
          () =>
            root.getAttribute("zen-compact-mode") !== "true" &&
            !root.hasAttribute("zen-compact-animating") &&
            !sidebarToggle.checkVisibility(),
          "Sidebar toggle hides again when leaving compact mode"
        );
      }
      ok(
        toolbar
          .querySelector(".zen-browser-toolbar-site-info")
          .checkVisibility(),
        "Site info button is visible"
      );
      ok(
        !toolbar
          .querySelector(".zen-browser-toolbar-layout")
          .checkVisibility() &&
          !toolbar
            .querySelector(".zen-browser-toolbar-unsplit")
            .checkVisibility(),
        "Split-only buttons are hidden"
      );
      ok(
        root.hasAttribute("zen-browser-toolbar-navigation"),
        "The minimal toolbar owns navigation"
      );

      const emptyTab = gZenWorkspaces._emptyTab;
      const prevTab = gBrowser.selectedTab;
      try {
        gBrowser.selectedTab = emptyTab;
        const emptyToolbar = await TestUtils.waitForCondition(
          () => toolbarFor(emptyTab.linkedBrowser),
          "The empty tab gets a minimal toolbar"
        );
        ok(
          emptyToolbar.hasAttribute("empty") &&
            emptyToolbar.hasAttribute("minimal"),
          "The empty tab toolbar has empty and minimal attributes"
        );
        ok(
          !emptyToolbar
            .querySelector(".zen-browser-toolbar-navigation")
            .checkVisibility() &&
            !emptyToolbar
              .querySelector(".zen-browser-toolbar-copy-domain")
              .checkVisibility() &&
            !emptyToolbar
              .querySelector(".zen-browser-toolbar-split")
              .checkVisibility(),
          "All buttons are hidden in the empty minimal toolbar state"
        );
        ok(
          emptyToolbar
            .querySelector(".zen-browser-toolbar-url")
            .checkVisibility(),
          "The empty state address prompt remains visible"
        );
      } finally {
        gBrowser.selectedTab = prevTab;
      }

      await openAddress(toolbar);
      ok(
        gURLBar.hasAttribute("zen-floating-urlbar"),
        "Opening the address from the minimal toolbar floats the URL bar"
      );
      await closeAddress();

      Services.prefs.setStringPref("zen.view.toolbar-style", "integrated");
      await TestUtils.waitForCondition(
        () =>
          !root.hasAttribute("zen-minimal-toolbar") &&
          gZenVerticalTabsManager.toolbarMode === "integrated" &&
          !toolbarFor(browser),
        "Switching to integrated toolbar removes the minimal toolbar"
      );
    }
  );

  await SpecialPowers.popPrefEnv();
});
