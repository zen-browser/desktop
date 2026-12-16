#!/usr/bin/env bash
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

set -eu

DUMP_REPO="https://github.com/zen-browser/site-search-dumps"
DUMP_BRANCH="deploy"
DUMP_FILE="site-search.json"
DESTINATION="$(pwd)/src/zen/urlbar/ZenSiteSearchDump.json"

CLONE_DIR="$(mktemp -d)"
trap 'rm -rf "$CLONE_DIR"' EXIT

status=0
git ls-remote --exit-code --heads "$DUMP_REPO" "$DUMP_BRANCH" > /dev/null || status=$?
if [ "$status" -eq 2 ]; then
  echo "::warning::$DUMP_REPO has no $DUMP_BRANCH branch, keeping the local site search list"
  exit 0
elif [ "$status" -ne 0 ]; then
  exit "$status"
fi

git clone --depth 1 --branch "$DUMP_BRANCH" "$DUMP_REPO" "$CLONE_DIR"

if [ ! -f "$CLONE_DIR/$DUMP_FILE" ]; then
  echo "::warning::$DUMP_FILE is missing from the $DUMP_BRANCH branch of $DUMP_REPO, keeping the local site search list"
  exit 0
fi

python3 -c '
import json, sys
sites = json.load(open(sys.argv[1], encoding="utf-8"))["sites"]
if not sites:
    sys.exit("The site search dump has no sites")
print(f"Site search dump: {len(sites)} sites")
' "$CLONE_DIR/$DUMP_FILE"

cp "$CLONE_DIR/$DUMP_FILE" "$DESTINATION"
