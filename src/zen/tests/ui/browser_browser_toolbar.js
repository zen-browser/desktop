/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { HttpServer } = ChromeUtils.importESModule(
  "resource://testing-common/httpd.sys.mjs"
);
const { isLocalDevelopmentURI } = ChromeUtils.importESModule(
  "resource:///modules/zen/browsertoolbar/ZenBrowserToolbar.sys.mjs"
);

const PREF = "zen.developer-mode.enabled";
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
      [PREF, false],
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
    ok(
      !toolbar.style.getPropertyValue("--zen-browser-toolbar-background"),
      "A developer toolbar does not sample the page"
    );
    gZenBrowserToolbar.setColor(browser, [20, 20, 20]);
    ok(
      !toolbar.style.getPropertyValue("--zen-browser-toolbar-background"),
      "A developer toolbar ignores sampled colours"
    );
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
    () =>
      toolbar.style.getPropertyValue("--zen-browser-toolbar-background") ===
      `rgb(${HEADER_COLOR})`,
    "The pane toolbar takes the colour of the page header"
  );
  is(toolbar.style.colorScheme, "dark", "A dark header gets light text");

  const context = headerTab.linkedBrowser.browsingContext;
  context.zenBoostsData = 0xff00ff00;
  Services.obs.notifyObservers(null, "zen-boosts-update");
  await TestUtils.waitForCondition(
    () =>
      toolbar.style.getPropertyValue("--zen-browser-toolbar-background") !==
      `rgb(${HEADER_COLOR})`,
    "A boost on the page tints the sampled colour too"
  );
  context.zenBoostsData = 0;
  Services.obs.notifyObservers(null, "zen-boosts-update");
  await TestUtils.waitForCondition(
    () =>
      toolbar.style.getPropertyValue("--zen-browser-toolbar-background") ===
      `rgb(${HEADER_COLOR})`,
    "Removing the boost restores the sampled colour"
  );

  await SpecialPowers.pushPrefEnv({
    set: [["zen.browser-toolbar.tint-from-page", false]],
  });
  await TestUtils.waitForCondition(
    () => !toolbar.style.getPropertyValue("--zen-browser-toolbar-background"),
    "Turning tinting off restores the default surface"
  );
  await SpecialPowers.popPrefEnv();
  await TestUtils.waitForCondition(
    () =>
      toolbar.style.getPropertyValue("--zen-browser-toolbar-background") ===
      `rgb(${HEADER_COLOR})`,
    "Turning tinting back on samples the page again"
  );

  await SpecialPowers.spawn(headerTab.linkedBrowser, [], () => {
    content.document.querySelector("header").style.position = "static";
    content.scrollTo(0, 200);
  });
  await TestUtils.waitForCondition(
    () =>
      toolbar.style.getPropertyValue("--zen-browser-toolbar-background") ===
      "rgb(255,255,255)",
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
});

add_task(async function test_split_panes_in_single_toolbar_mode() {
  ok(
    gZenVerticalTabsManager._hasSetSingleToolbar,
    "The window starts with a single toolbar"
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
    !localToolbar.style.getPropertyValue("--zen-browser-toolbar-background"),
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
    set: [["zen.view.use-single-toolbar", false]],
  });
  await TestUtils.waitForCondition(
    () => !gZenVerticalTabsManager._hasSetSingleToolbar,
    "Multiple toolbars are active"
  );
  ok(
    !toolbarFor(publicTab.linkedBrowser),
    "Multiple toolbars hide the split pane toolbar"
  );
  ok(
    toolbarFor(localTab.linkedBrowser)?.hasAttribute("developer") &&
      !toolbarFor(localTab.linkedBrowser).hasAttribute("split"),
    "The developer toolbar stays without the split actions"
  );
  await SpecialPowers.popPrefEnv();
  await TestUtils.waitForCondition(
    () => gZenVerticalTabsManager._hasSetSingleToolbar,
    "The single toolbar is restored"
  );
  ok(
    toolbarFor(publicTab.linkedBrowser)?.hasAttribute("split"),
    "The single toolbar restores the split pane toolbar"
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
  await TestUtils.waitForCondition(
    () => siteData.checkVisibility(),
    "The site data icon returns once no pane toolbar is shown"
  );
});

add_task(async function test_empty_split_pane_has_no_toolbar() {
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
    ok(!toolbarFor(browser), "The toolbar leaves with the split");
  });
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
  const colorOf = () =>
    toolbar.style.getPropertyValue("--zen-browser-toolbar-background");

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
});
