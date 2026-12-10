/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

/* eslint-disable mozilla/no-arbitrary-setTimeout */

// The platform's default select-tab modifier, as the user presses it.
let MODIFIER = "Control";
let PREFIX = "Ctrl+";
let SHORTCUT_MODIFIERS = { ctrlKey: true };
if (AppConstants.platform === "macosx") {
  [MODIFIER, PREFIX, SHORTCUT_MODIFIERS] = ["Meta", "⌘", { metaKey: true }];
} else if (AppConstants.MOZ_WIDGET_TOOLKIT === "gtk") {
  [MODIFIER, PREFIX, SHORTCUT_MODIFIERS] = ["Alt", "Alt+", { altKey: true }];
}

const HOLD_DELAY_MS = 200;

// The default select-tab modifiers attribute, and a different modifier to
// rebind shortcuts to.
const DEFAULT_MODIFIERS =
  AppConstants.MOZ_WIDGET_TOOLKIT === "gtk" ? "alt" : "accel";
let [OTHER, OTHER_MODIFIERS, OTHER_PREFIX] = ["Alt", "alt", "Alt+"];
if (AppConstants.platform === "macosx") {
  OTHER_PREFIX = "⌥";
} else if (AppConstants.MOZ_WIDGET_TOOLKIT === "gtk") {
  [OTHER, OTHER_MODIFIERS, OTHER_PREFIX] = ["Control", "control", "Ctrl+"];
}

const { CustomKeys } = ChromeUtils.importESModule(
  "moz-src:///browser/components/customkeys/CustomKeys.sys.mjs"
);

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/** Badge text shown on each tab of a window, keyed by tab. */
function badges(win = window) {
  const result = new Map();
  for (const tab of win.gBrowser.tabs) {
    const badge = tab.querySelector(".zen-tab-shortcut-hint");
    if (badge) {
      result.set(tab, badge.textContent);
    }
  }
  return result;
}

function pressModifier(win = window, key = MODIFIER) {
  EventUtils.synthesizeKey(`KEY_${key}`, { type: "keydown" }, win);
}

function releaseModifier(win = window, key = MODIFIER) {
  EventUtils.synthesizeKey(`KEY_${key}`, { type: "keyup" }, win);
}

async function holdModifierUntilBadges(win = window, key = MODIFIER) {
  // A late blur (e.g. from a window closed by an earlier task) would hide
  // the badges mid-hold.
  await SimpleTest.promiseFocus(win);
  pressModifier(win, key);
  await TestUtils.waitForCondition(
    () => badges(win).size,
    "badges appear while the modifier is held"
  );
  return badges(win);
}

async function openTabs(count) {
  const tabs = [];
  for (let i = 0; i < count; i++) {
    tabs.push(await addTab(`data:text/plain,tab${i}`));
  }
  return tabs;
}

async function pressShortcut(digit) {
  const selected = BrowserTestUtils.waitForEvent(
    gBrowser.tabContainer,
    "TabSelect"
  );
  EventUtils.synthesizeKey(digit, SHORTCUT_MODIFIERS);
  await selected;
}

/**
 * Presses the shortcut of every badge and checks that it selects the tab
 * that carried the badge.
 */
async function assertBadgesMatchShortcuts(shown) {
  for (const [tab, text] of shown) {
    if (tab.selected) {
      await BrowserTestUtils.switchTab(
        gBrowser,
        gBrowser.visibleTabs.find(t => t != tab)
      );
    }
    await pressShortcut(text.at(-1));
    is(gBrowser.selectedTab, tab, `${text} selects the tab badged ${text}`);
  }
}

add_setup(async function () {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.view.sidebar-expanded", true]],
  });
});

add_task(async function test_badges_appear_only_after_hold() {
  const tabs = await openTabs(3);

  await SimpleTest.promiseFocus(window);
  pressModifier();
  is(badges().size, 0, "no badges right after pressing the modifier");
  await wait(HOLD_DELAY_MS / 2);
  is(badges().size, 0, "no badges before the hold delay");
  await TestUtils.waitForCondition(() => badges().size, "badges appear");
  releaseModifier();
  is(badges().size, 0, "releasing the modifier hides the badges");

  tabs.forEach(tab => BrowserTestUtils.removeTab(tab));
});

add_task(async function test_badges_match_shortcuts_with_many_tabs() {
  const tabs = await openTabs(10);
  gBrowser.pinTab(tabs[0]);

  const shown = await holdModifierUntilBadges();
  releaseModifier();

  const texts = [...shown.values()].sort();
  Assert.deepEqual(
    texts,
    [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => PREFIX + n),
    "badges 1-8 plus the last-tab badge are shown once each"
  );
  await assertBadgesMatchShortcuts(shown);

  tabs.forEach(tab => BrowserTestUtils.removeTab(tab));
});

add_task(async function test_last_tab_keeps_its_number_with_few_tabs() {
  const tabs = await openTabs(2);

  const shown = await holdModifierUntilBadges();
  releaseModifier();

  ok(
    ![...shown.values()].includes(PREFIX + "9"),
    "with eight tabs or fewer no tab shows the last-tab badge"
  );
  await assertBadgesMatchShortcuts(shown);

  await BrowserTestUtils.switchTab(gBrowser, gBrowser.visibleTabs[0]);
  await pressShortcut("9");
  is(
    shown.get(gBrowser.selectedTab),
    PREFIX + shown.size,
    "the last-tab shortcut selects the tab with the highest number"
  );

  tabs.forEach(tab => BrowserTestUtils.removeTab(tab));
});

add_task(async function test_other_key_hides_badges() {
  const tabs = await openTabs(2);

  await holdModifierUntilBadges();
  EventUtils.synthesizeKey("c", SHORTCUT_MODIFIERS);
  is(badges().size, 0, "another key hides the badges");
  await wait(HOLD_DELAY_MS * 2);
  is(badges().size, 0, "badges stay hidden while the modifier is still held");
  releaseModifier();

  tabs.forEach(tab => BrowserTestUtils.removeTab(tab));
});

add_task(async function test_quick_shortcut_shows_nothing() {
  const tabs = await openTabs(2);

  pressModifier();
  EventUtils.synthesizeKey("c", SHORTCUT_MODIFIERS);
  releaseModifier();
  await wait(HOLD_DELAY_MS * 2);
  is(badges().size, 0, "a quick modifier+C never shows badges");

  tabs.forEach(tab => BrowserTestUtils.removeTab(tab));
});

add_task(async function test_badge_takes_close_button_slot() {
  await SpecialPowers.pushPrefEnv({ set: [["ui.prefersReducedMotion", 1]] });
  const tabs = await openTabs(2);
  gBrowser.pinTab(tabs[0]);

  const shown = await holdModifierUntilBadges();
  ok(shown.has(tabs[0]), "the pinned tab has a badge");
  for (const tab of shown.keys()) {
    const badge = tab.querySelector(".zen-tab-shortcut-hint");
    is(badge.getAttribute("aria-hidden"), "true", "badge is aria-hidden");
    for (const button of [".tab-close-button", ".tab-reset-button"]) {
      is(
        getComputedStyle(tab.querySelector(button)).display,
        "none",
        `${button} is hidden while the badge shows`
      );
    }
    is(
      getComputedStyle(badge).animationName,
      "none",
      "no animation under reduced motion"
    );
  }
  releaseModifier();

  tabs.forEach(tab => BrowserTestUtils.removeTab(tab));
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_only_focused_window_and_blur() {
  await SpecialPowers.pushPrefEnv({
    set: [["zen.window-sync.enabled", false]],
  });
  const tabs = await openTabs(2);
  const win2 = await BrowserTestUtils.openNewBrowserWindow();
  await win2.gZenWorkspaces.promiseInitialized;

  await holdModifierUntilBadges(win2);
  is(badges(window).size, 0, "the unfocused window shows no badges");
  releaseModifier(win2);

  await SimpleTest.promiseFocus(window);
  await holdModifierUntilBadges(window);
  await SimpleTest.promiseFocus(win2);
  is(badges(window).size, 0, "blurring the window hides its badges");
  releaseModifier(win2);

  await BrowserTestUtils.closeWindow(win2);
  tabs.forEach(tab => BrowserTestUtils.removeTab(tab));
  await SpecialPowers.popPrefEnv();
});

add_task(async function test_rebound_shortcut_shows_on_next_hold() {
  registerCleanupFunction(() => CustomKeys.resetKey("key_selectTab1"));
  const tabs = await openTabs(2);
  const first = gBrowser.visibleTabs[0];

  let shown = await holdModifierUntilBadges();
  releaseModifier();
  is(shown.get(first), PREFIX + "1", "default binding before rebinding");

  CustomKeys.changeKey("key_selectTab1", {
    modifiers: DEFAULT_MODIFIERS,
    key: "Y",
  });
  shown = await holdModifierUntilBadges();
  releaseModifier();
  is(shown.get(first), PREFIX + "Y", "the next hold shows the new binding");
  is(
    shown.get(first),
    ShortcutUtils.prettifyShortcut(document.getElementById("key_selectTab1")),
    "badge text is the prettified live binding"
  );

  CustomKeys.resetKey("key_selectTab1");
  tabs.forEach(tab => BrowserTestUtils.removeTab(tab));
});

add_task(async function test_disabled_and_bare_shortcuts_show_no_badge() {
  registerCleanupFunction(() => {
    CustomKeys.resetKey("key_selectTab1");
    CustomKeys.resetKey("key_selectTab3");
    document.getElementById("key_selectTab2").removeAttribute("disabled");
  });
  const tabs = await openTabs(4);
  const [first, second, third] = gBrowser.visibleTabs;

  CustomKeys.clearKey("key_selectTab1");
  document.getElementById("key_selectTab2").setAttribute("disabled", "true");
  CustomKeys.changeKey("key_selectTab3", { key: "3" });

  const shown = await holdModifierUntilBadges();
  releaseModifier();
  ok(!shown.has(first), "a cleared shortcut shows no badge");
  ok(!shown.has(second), "a disabled shortcut shows no badge");
  ok(!shown.has(third), "a bare-key shortcut shows no badge");
  is(shown.get(gBrowser.visibleTabs[3]), PREFIX + "4", "others still show");

  CustomKeys.resetKey("key_selectTab1");
  CustomKeys.resetKey("key_selectTab3");
  document.getElementById("key_selectTab2").removeAttribute("disabled");
  tabs.forEach(tab => BrowserTestUtils.removeTab(tab));
});

add_task(async function test_mixed_modifiers_show_only_held_set() {
  registerCleanupFunction(() => CustomKeys.resetKey("key_selectTab2"));
  const tabs = await openTabs(3);
  const [first, second] = gBrowser.visibleTabs;

  CustomKeys.changeKey("key_selectTab2", {
    modifiers: OTHER_MODIFIERS,
    key: "2",
  });

  let shown = await holdModifierUntilBadges();
  releaseModifier();
  is(shown.get(first), PREFIX + "1", "the default modifier badge shows");
  ok(!shown.has(second), "the other modifier's badge is not shown");

  shown = await holdModifierUntilBadges(window, OTHER);
  releaseModifier(window, OTHER);
  Assert.deepEqual(
    [...shown.entries()],
    [[second, OTHER_PREFIX + "2"]],
    "holding the other modifier shows only its badge"
  );

  CustomKeys.resetKey("key_selectTab2");
  tabs.forEach(tab => BrowserTestUtils.removeTab(tab));
});
