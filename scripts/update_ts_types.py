# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

import os
import shutil

# Copied as they sit in the engine. index.d.ts references the others by
# relative path, so the layout has to be mirrored rather than flattened.
TOP_LEVEL = [
    "index.d.ts",
    "browser-window.d.ts",
    "browser-window-globals.d.ts",
    "lib.gecko.augmentations.d.ts",
    "lib.gecko.custom.d.ts",
    "lib.gecko.esnext.d.ts",
    "lib.gecko.tweaks.d.ts",
    "lib.gecko.xpidl.d.ts",
]

GENERATED = [
    "lib.gecko.darwin.d.ts",
    "lib.gecko.dom.d.ts",
    "lib.gecko.glean.d.ts",
    "lib.gecko.linux.d.ts",
    "lib.gecko.modules.d.ts",
    "lib.gecko.nsresult.d.ts",
    "lib.gecko.services.d.ts",
    "lib.gecko.win32.d.ts",
    "lib.gecko.xpcom.d.ts",
]

KEPT = ["zen.d.ts", "zen-globals.d.ts"]

ENGINE_PATH = os.path.join("engine", "tools", "@types")
SRC_PATH = os.path.join("src", "zen", "@types")
ZEN_REFERENCE = '/// <reference types="./zen.d.ts" />'


def copy(relative):
    source = os.path.join(ENGINE_PATH, relative)
    target = os.path.join(SRC_PATH, relative)
    if not os.path.exists(source):
        print(f"missing, skipped: {source}")
        return False
    os.makedirs(os.path.dirname(target), exist_ok=True)
    shutil.copy2(source, target)
    return True


def update_ts_types():
    os.system("cd engine && ./mach ts build && ./mach ts update")

    copied = 0
    for name in TOP_LEVEL:
        copied += copy(name)
    for name in GENERATED:
        copied += copy(os.path.join("generated", name))

    subs = os.path.join(ENGINE_PATH, "subs")
    if os.path.isdir(subs):
        target = os.path.join(SRC_PATH, "subs")
        shutil.rmtree(target, ignore_errors=True)
        shutil.copytree(subs, target)
        copied += 1

    index = os.path.join(SRC_PATH, "index.d.ts")
    with open(index, encoding="utf-8") as handle:
        body = handle.read()
    if ZEN_REFERENCE not in body:
        with open(index, "a", encoding="utf-8") as handle:
            handle.write(f"\n{ZEN_REFERENCE}\n")

    for name in KEPT:
        if not os.path.exists(os.path.join(SRC_PATH, name)):
            print(f"warning: {name} is gone; the Zen globals are untyped without it")

    print(f"Copied {copied} item(s) into {SRC_PATH}.")


if __name__ == "__main__":
    update_ts_types()
    print("Updated TypeScript types. Run `npm run typecheck` to check them.")
