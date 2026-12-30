/* Any copyright is dedicated to the Public Domain.
   https://creativecommons.org/publicdomain/zero/1.0/ */

"use strict";

// Regression test for gh-17240: sync must never emit or store a container
// icon/color the contextual identities API rejects, or
// browser.contextualIdentities.query() throws for every container.

const { ContextualIdentityService } = ChromeUtils.importESModule(
  "moz-src:///toolkit/components/contextualidentity/ContextualIdentityService.sys.mjs",
);
const { syncableContainerColor, syncableContainerIcon } =
  ChromeUtils.importESModule(
    "resource:///modules/zen/ZenSpacesSyncModel.sys.mjs",
  );

function containerRecord(guid, { name, icon, color }) {
  return {
    id: guid,
    deleted: false,
    cleartext: {
      kind: "container",
      data: { guid, name, icon, color },
    },
  };
}

add_task(async function test_SyncableContainerIconColor() {
  // Values the service itself reports as supported pass through.
  const validIcon = ContextualIdentityService.containerIcons[0];
  const validColor = ContextualIdentityService.containerColors[0];
  Assert.ok(validIcon, "The service reports at least one icon");
  Assert.ok(validColor, "The service reports at least one color");
  Assert.equal(
    syncableContainerIcon(validIcon),
    validIcon,
    "A service-supported icon passes through",
  );
  Assert.equal(
    syncableContainerColor(validColor),
    validColor,
    "A service-supported color passes through",
  );

  // Legacy color names resolve through the service's alias map instead of
  // being rejected.
  const aliases = ContextualIdentityService.containerColorAliases;
  if (aliases && aliases.size) {
    const [legacy, canonical] = aliases.entries().next().value;
    Assert.equal(
      syncableContainerColor(legacy),
      canonical,
      "A legacy color alias resolves to its canonical name",
    );
  }

  // Empty / unknown values fall back rather than syncing "" or a bad name.
  Assert.equal(syncableContainerIcon(""), "circle", "An empty icon falls back");
  Assert.equal(
    syncableContainerColor(""),
    "toolbar",
    "An empty color falls back",
  );
  Assert.equal(
    syncableContainerIcon(null),
    "circle",
    "A missing icon falls back",
  );
  Assert.equal(
    syncableContainerColor(undefined),
    "toolbar",
    "A missing color falls back",
  );
  Assert.equal(
    syncableContainerIcon("not-a-real-icon"),
    "circle",
    "An unknown icon falls back",
  );
  Assert.equal(
    syncableContainerColor("not-a-color"),
    "toolbar",
    "An unknown color falls back",
  );
});

add_task(async function test_ApplyNormalizesInvalidContainerIconColor() {
  await gZenWorkspaces.promiseInitialized;

  const guid = "test-gh17240-container";
  const failed = await ZenSpacesSyncApplier.applyBatch([
    containerRecord(guid, {
      name: "gh-17240 container",
      icon: "",
      color: "not-a-color",
    }),
  ]);
  Assert.deepEqual(failed, [], "The container record applies cleanly");

  const contextId = ZenSpacesSyncModel.contextIdForGuid(guid);
  Assert.ok(contextId, "The container guid resolves locally");
  registerCleanupFunction(() => {
    if (ContextualIdentityService.getPublicIdentityFromId(contextId)) {
      ContextualIdentityService.remove(contextId);
    }
    ZenSpacesSyncModel.forgetContainerGuid(guid);
    ZenSpacesSyncModel.noteApplied(guid, null);
  });

  const identity = ContextualIdentityService.getPublicIdentityFromId(contextId);
  Assert.ok(identity, "The container exists locally");
  Assert.equal(identity.icon, "circle", "Empty icon is stored as circle");
  Assert.equal(identity.color, "toolbar", "Unknown color is stored as toolbar");
  Assert.ok(
    ContextualIdentityService.getContainerIconURL(identity.icon),
    "The stored icon resolves through the API",
  );
  Assert.ok(
    ContextualIdentityService.getContainerColorCode(identity.color),
    "The stored color resolves through the API",
  );
});
