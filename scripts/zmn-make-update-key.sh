#!/usr/bin/env bash
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

# One-time setup: makes the key that signs this fork's browser updates and
# stores it as GitHub Actions secrets. Run it on your own Mac, once:
#
#   bash scripts/zmn-make-update-key.sh
#
# Every build embeds the certificate, and the installed browser only accepts
# updates signed with the matching private key. Keep the backup safe: if the
# key is lost, the next build needs a fresh DMG install instead of an update.
#
# Works with macOS's own openssl (LibreSSL) and with OpenSSL 3.

set -euo pipefail

repo=${ZMN_REPO:-abrarzaman2003/zmnbrowser}
key_dir=${ZMN_KEY_DIR:-$HOME/zmn-update-key}

if [ -e "$key_dir/private_key.pem" ]; then
  echo "A key already exists in $key_dir. Delete it first to make a new one." >&2
  exit 1
fi

mkdir -p "$key_dir"
chmod 700 "$key_dir"

openssl genrsa -out "$key_dir/private_key.pem" 4096
chmod 600 "$key_dir/private_key.pem"
openssl req -new -x509 \
  -key "$key_dir/private_key.pem" \
  -out "$key_dir/cert.pem" \
  -subj "/CN=ZMN MAR Signing" \
  -days 36500
openssl x509 -in "$key_dir/cert.pem" -outform DER -out "$key_dir/public_key.der"

echo
echo "Key made in $key_dir"

b64() {
  base64 < "$1" | tr -d '\n'
}

if command -v gh > /dev/null && gh auth status > /dev/null 2>&1; then
  b64 "$key_dir/private_key.pem" | gh secret set ZMN_MAR_PRIVATE_KEY_PEM_BASE64 --repo "$repo"
  b64 "$key_dir/cert.pem" | gh secret set ZMN_MAR_CERT_PEM_BASE64 --repo "$repo"
  echo "Saved both secrets to $repo."
else
  echo "GitHub CLI is not signed in, so add the secrets by hand:"
  echo "  github.com/$repo > Settings > Secrets and variables > Actions > New repository secret"
  echo
  echo "1. Name: ZMN_MAR_PRIVATE_KEY_PEM_BASE64"
  b64 "$key_dir/private_key.pem" | pbcopy 2> /dev/null && echo "   The value is on your clipboard now. Paste it, save, then press Enter here."
  read -r _
  echo "2. Name: ZMN_MAR_CERT_PEM_BASE64"
  b64 "$key_dir/cert.pem" | pbcopy 2> /dev/null && echo "   The value is on your clipboard now. Paste it and save."
fi

echo
echo "Back up $key_dir somewhere safe (a password manager works), then you can delete it."
