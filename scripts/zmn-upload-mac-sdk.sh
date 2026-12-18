#!/usr/bin/env bash
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

# Run once on a Mac, from the repo root, when the ZMN macOS build fails at
# "Fetch macOS SDK" (the SDK URL Mozilla pins answers 403).
#
# Packs the macOS SDK this Mac already uses for ZMN builds (the version the
# build needs, found in $MACOS_SDK_DIR or ~/.mozbuild) into
# MacOSX<version>.sdk.tar.gz and attaches it to a DRAFT release
# "mac-sdk-<version>" of the fork. Drafts are only visible to people with
# push access, so the SDK is not made public. scripts/zmn-fetch-mac-sdk.py
# picks it up from there.
#
# Needs: gh signed in to an account with push access, and engine/ downloaded.

set -euo pipefail

repo=${ZMN_REPO:-abrarzaman2003/zmnbrowser}
conf=engine/build/moz.configure/toolchain.configure
test -f "$conf" || { echo "Run this from the repo root, with engine/ downloaded"; exit 1; }
version=$(grep -A1 'def mac_sdk_min_version' "$conf" | grep -oE '"[0-9.]+"' | tr -d '"')
name="MacOSX$version.sdk"
tag="mac-sdk-$version"

sdk=""
for dir in "${MACOS_SDK_DIR:-}" "$HOME/.mozbuild/macos-sdk/$name" "$HOME/.mozbuild/$name"; do
  if [ -n "$dir" ] && [ -f "$dir/SDKSettings.json" ]; then
    got=$(plutil -extract Version raw -o - "$dir/SDKSettings.json" 2>/dev/null || true)
    if [ "$got" = "$version" ]; then sdk=$dir; break; fi
    echo "Skipping $dir: it is SDK $got, the build needs $version"
  fi
done
if [ -z "$sdk" ]; then
  echo "No macOS $version SDK found in \$MACOS_SDK_DIR, ~/.mozbuild/macos-sdk or ~/.mozbuild."
  exit 1
fi
sdk=$(cd "$sdk" && pwd -P)
echo "Packing $sdk"

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
out="$tmp/$name.tar.gz"
# COPYFILE_DISABLE keeps macOS's ._ metadata files out of the archive.
# -h is not used: the SDK's own symlinks stay symlinks.
COPYFILE_DISABLE=1 tar -C "$(dirname "$sdk")" -czf "$out" -s "#^$(basename "$sdk")#$name#" "$(basename "$sdk")"
ls -lh "$out"

if gh release view "$tag" --repo "$repo" >/dev/null 2>&1; then
  gh release upload "$tag" "$out" --repo "$repo" --clobber
else
  gh release create "$tag" "$out" --repo "$repo" --draft \
    --title "$tag (private build input, do not publish)" \
    --notes "Apple's macOS $version SDK, read by the ZMN macOS build. Keep this a draft: drafts are only visible to people with push access."
fi
echo "Done. Run the ZMN macOS build again."
