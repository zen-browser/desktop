/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

const { gZenBoostsManager } = ChromeUtils.importESModule(
  "resource:///modules/zen/boosts/ZenBoostsManager.sys.mjs"
);

const DOMAIN = "example.com";

function boostData() {
  return gZenBoostsManager.loadActiveBoostFromStore(DOMAIN).boostEntry
    .boostData;
}

function sendFromContent(browser, name, data, query = false) {
  return SpecialPowers.spawn(
    browser,
    [name, data, query],
    (messageName, messageData, isQuery) => {
      const actor = content.windowGlobalChild.getActor("ZenBoosts");
      return isQuery
        ? actor.sendQuery(messageName, messageData)
        : actor.sendAsyncMessage(messageName, messageData);
    }
  );
}

add_setup(async function () {
  const boost = gZenBoostsManager.createNewBoost(DOMAIN);
  boost.boostEntry.boostData.changeWasMade = true;
  gZenBoostsManager.makeBoostActiveForDomain(DOMAIN, boost.id);
  gZenBoostsManager.updateBoost(boost);
  gZenBoostsManager.addZapSelectorToActive("header", DOMAIN);

  registerCleanupFunction(() => {
    gZenBoostsManager.deleteBoost(boost);
  });
});

add_task(async function test_another_site_cannot_reach_the_boost() {
  await BrowserTestUtils.withNewTab("https://example.org/", async browser => {
    Assert.equal(
      await sendFromContent(browser, "ZenBoost:GetZapSelectors", DOMAIN, true),
      null,
      "Another site cannot read the boost's selectors"
    );
    for (const action of ["add", "clear"]) {
      await sendFromContent(browser, "ZenBoost:ZapSelector", {
        action,
        mode: "zap",
        domain: DOMAIN,
        selector: "body",
      });
    }
    await sendFromContent(browser, "ZenBoost:GetZapSelectors", DOMAIN, true);
    Assert.deepEqual(
      boostData().zapSelectors,
      ["header"],
      "Nor add to or clear them"
    );
  });
});

add_task(async function test_own_site_selectors_are_checked() {
  await BrowserTestUtils.withNewTab("https://example.com/", async browser => {
    const selectors = await sendFromContent(
      browser,
      "ZenBoost:GetZapSelectors",
      "example.org",
      true
    );
    Assert.deepEqual(
      selectors.zapSelectors,
      ["header"],
      "The site gets its own selectors whatever domain it names"
    );
    for (const selector of [
      "footer",
      "a{} body",
      'div[title="',
      "a) , body :is(b",
      "a /* b",
      "@media all",
    ]) {
      await sendFromContent(browser, "ZenBoost:ZapSelector", {
        action: "add",
        mode: "zap",
        selector,
      });
    }
    await sendFromContent(browser, "ZenBoost:GetZapSelectors", null, true);
    Assert.deepEqual(
      boostData().zapSelectors,
      ["header", "footer"],
      "Only a selector that cannot add rules of its own is saved"
    );
  });
});

add_task(async function test_safe_selectors() {
  for (const selector of [
    "div.a > span:nth-child(2)",
    'a[href="{x}"]',
    "#a\\{b",
    ".md\\:flex:not(.b, [c='d;e'])",
  ]) {
    Assert.ok(gZenBoostsManager.isSafeSelector(selector), selector);
  }
  for (const selector of ["", " ", "a{", "a}", "a;b", "a\\", "a\nb", "(a"]) {
    Assert.ok(!gZenBoostsManager.isSafeSelector(selector), selector);
  }
});

add_task(async function test_picker_escapes_tag_names() {
  const doc = new DOMParser().parseFromString(
    "<div><x{}body{color:red}y>target</x{}body{color:red}y></div>",
    "text/html"
  );
  const target = doc.body.firstElementChild.firstElementChild;
  Assert.ok(target.localName.includes("{"), "The tag name has CSS syntax");

  const component = new SelectorComponent(doc, null, [], () => {});
  const path = component.getSelectionPath(doc, 0, target);
  Assert.ok(gZenBoostsManager.isSafeSelector(path), `Safe selector: ${path}`);
  Assert.equal(
    doc.querySelector(path),
    target,
    "The escaped selector still matches the element"
  );
});
