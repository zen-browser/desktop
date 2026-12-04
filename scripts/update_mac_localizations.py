# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

"""Keep CFBundleLocalizations in the macOS Info.plist in step with locales.

macOS picks the language for system-rendered UI by intersecting the user's
AppleLanguages with the localizations the host bundle declares. Zen ships one
bundle for every language, so without this key that intersection is empty for
every non-English user and AppKit renders file pickers, the print panel and
AutoFill in English (gh-16812).

  python3 scripts/update_mac_localizations.py            # regenerate the patch
  python3 scripts/update_mac_localizations.py --check    # verify it is current
"""

import argparse
import os
import re
import sys

TEMPLATE = os.path.join(
    "engine", "browser", "app", "macbuild", "Contents", "Info.plist.in"
)
PATCH = os.path.join(
    "src", "browser", "app", "macbuild", "Contents", "Info-plist-in.patch"
)
LANGUAGES = os.path.join("locales", "supported-languages")

RENAMES = {"zh-CN": "zh-Hans", "zh-TW": "zh-Hant"}

ANCHOR = "\t<string>English</string>"
STRING = re.compile(r"^\+\t\t<string>([^<]+)</string>$")


def expected():
    with open(LANGUAGES, encoding="utf-8") as handle:
        listed = [line.strip() for line in handle if line.strip()]
    return ["en"] + [RENAMES.get(code, code) for code in listed]


def in_patch():
    if not os.path.exists(PATCH):
        return None
    with open(PATCH, encoding="utf-8") as handle:
        return [
            match.group(1)
            for match in (STRING.match(line) for line in handle)
            if match
        ]


def generate():
    lines = open(TEMPLATE, encoding="utf-8").read().split("\n")
    try:
        anchor = lines.index(ANCHOR)
    except ValueError:
        sys.exit(f"{ANCHOR!r} is not in {TEMPLATE}; the template changed")

    added = ["\t<key>CFBundleLocalizations</key>", "\t<array>"]
    added += [f"\t\t<string>{code}</string>" for code in expected()]
    added += ["\t</array>"]

    before = lines[anchor - 2 : anchor + 1]
    after = lines[anchor + 1 : anchor + 4]
    start = anchor - 1
    old_count = len(before) + len(after)

    target = "browser/app/macbuild/Contents/Info.plist.in"
    body = [
        f"diff --git a/{target} b/{target}",
        f"--- a/{target}",
        f"+++ b/{target}",
        f"@@ -{start},{old_count} +{start},{old_count + len(added)} @@",
    ]
    body += [f" {line}" for line in before]
    body += [f"+{line}" for line in added]
    body += [f" {line}" for line in after]

    os.makedirs(os.path.dirname(PATCH), exist_ok=True)
    with open(PATCH, "w", encoding="utf-8") as handle:
        handle.write("\n".join(body) + "\n")
    print(f"Wrote {PATCH} with {len(expected())} localizations.")


def check():
    want = expected()
    have = in_patch()
    if have is None:
        sys.exit(f"{PATCH} does not exist. Run this script without --check.")
    if have == want:
        print(f"{PATCH} lists all {len(want)} localizations.")
        return
    missing = [code for code in want if code not in have]
    extra = [code for code in have if code not in want]
    print(f"{PATCH} is out of step with {LANGUAGES}.", file=sys.stderr)
    if missing:
        print(f"  missing: {', '.join(missing)}", file=sys.stderr)
    if extra:
        print(f"  unexpected: {', '.join(extra)}", file=sys.stderr)
    if not missing and not extra:
        print("  same locales, different order", file=sys.stderr)
    sys.exit("Run `python3 scripts/update_mac_localizations.py` to regenerate.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    check() if args.check else generate()
