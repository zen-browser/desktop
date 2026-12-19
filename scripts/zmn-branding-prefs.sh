#!/usr/bin/env bash
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

# Surfer writes engine/browser/branding/<brand>/pref/firefox-branding.js on
# `npm run import`, pointing the update and release-notes links at
# zen-browser.app. Branding prefs load after the app's own prefs, so they
# can't be overridden from prefs/*.yaml. Run this after the import to point
# them at ZMN's releases instead ("Download manually" opened Zen's site).

set -euo pipefail

repo=${ZMN_REPO:-abrarzaman2003/zmnbrowser}
releases="https://github.com/$repo/releases/latest"
changed=0
for file in engine/browser/branding/*/pref/firefox-branding.js; do
  [ -f "$file" ] || continue
  for pref in app.update.url.manual app.update.url.details app.releaseNotesURL \
              app.releaseNotesURL.aboutDialog app.releaseNotesURL.prompt \
              startup.homepage_override_url; do
    sed -i.bak -E "s#^pref\\(\"${pref//./\\.}\", \"[^\"]*\"\\);#pref(\"$pref\", \"$releases\");#" "$file"
  done
  rm -f "$file.bak"
  if grep -qE 'app\.update\.url\.manual", "https://zen-browser' "$file"; then
    echo "Error: could not rewrite $file" >&2
    exit 1
  fi
  echo "Updated $file"
  changed=1
done
if [ "$changed" = 0 ]; then
  echo "Error: no firefox-branding.js under engine/browser/branding (run npm run import first)" >&2
  exit 1
fi
