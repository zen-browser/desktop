#!/usr/bin/env bash
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

# Run once on a Mac, from the repo root, when the ZMN macOS build fails at
# "Fetch macOS SDK" (Apple's CDN refuses GitHub's runners).
#
# It downloads the exact SDK package Mozilla pins, checks its SHA-512, and
# attaches it to a DRAFT release "mac-sdk-<version>" of the fork. Drafts are
# only visible to people with push access, so the SDK is not made public.
# scripts/zmn-fetch-mac-sdk.py picks it up from there.
#
# Needs: gh signed in to an account with push access, and engine/ downloaded
# (npm run download), or pass the yml path as $1.

set -euo pipefail

repo=${ZMN_REPO:-abrarzaman2003/zmnbrowser}
yml=${1:-engine/taskcluster/kinds/toolchain/macos-sdk.yml}
test -f "$yml" || { echo "Can't find $yml"; exit 1; }

# The macOS entry: its first https line is the URL, the next line the SHA-512.
url=$(grep -m1 -E '^[[:space:]]*- https://.*CLTools_macOS.*SDK\.pkg' "$yml" | sed 's/^[[:space:]]*- //')
sha=$(grep -A1 -F "$url" "$yml" | tail -1 | sed 's/^[[:space:]]*- //')
version=$(grep -m1 -oE 'MacOSX[0-9.]+\.sdk' "$yml" | sed -E 's/MacOSX(.*)\.sdk/\1/')
tag="mac-sdk-$version"
echo "SDK $version from $url"

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
pkg="$tmp/CLTools_macOS_SDK-$version.pkg"
curl -fL --retry 3 -o "$pkg" "$url"
got=$(shasum -a 512 "$pkg" | cut -d' ' -f1)
if [ "$got" != "$sha" ]; then
  echo "SHA-512 doesn't match what Mozilla pins: $got"
  exit 1
fi

if gh release view "$tag" --repo "$repo" >/dev/null 2>&1; then
  gh release upload "$tag" "$pkg" --repo "$repo" --clobber
else
  gh release create "$tag" "$pkg" --repo "$repo" --draft \
    --title "$tag (private build input, do not publish)" \
    --notes "Apple's macOS $version SDK package, read by the ZMN macOS build. Keep this a draft: drafts are only visible to people with push access."
fi
echo "Done. Run the ZMN macOS build again."
