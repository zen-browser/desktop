#!/usr/bin/env bash
# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

# Makes a signed complete update (MAR) of a finished, signed macOS app and
# the update.xml that points to it. Used by .github/workflows/zmn-macos-build.yml.
#
# Usage: zmn-make-update.sh APP_PATH OUT_DIR DOWNLOAD_URL_BASE
#
#   APP_PATH           the .app bundle, after code signing
#   OUT_DIR            gets zmn-macos-aarch64.mar and update.xml
#   DOWNLOAD_URL_BASE  where the MAR will be downloadable, without the file name
#
# Environment:
#   ZMN_MAR_KEY   path to the MAR signing private key (PEM)
#   ZMN_MAR_CERT  path to the matching certificate (PEM), used to check the result
#   MARDOR        path to the `mar` command of the Python "mar" package (mardor)
#   UPDATE_PACKAGING_DIR  engine/tools/update-packaging
#   ZMN_DISPLAY_VERSION   version shown to the user (optional)
#   ZMN_MAR_CHANNEL_ID    MAR channel, for macOS apps (the Surfer brand, e.g. release)
#
# Mozilla's own `mar` and `signmar` tools are built for the target (macOS), so
# they cannot run on the Linux build machine. mardor writes the same signed
# format (RSA 4096, SHA-384, the format Firefox's updater checks).

set -euo pipefail

app_path=${1:?APP_PATH}
out_dir=${2:?OUT_DIR}
url_base=${3:?DOWNLOAD_URL_BASE}

: "${ZMN_MAR_KEY:?ZMN_MAR_KEY must point to the private key}"
: "${ZMN_MAR_CERT:?ZMN_MAR_CERT must point to the certificate}"
: "${MARDOR:?MARDOR must point to the mardor mar command}"
: "${UPDATE_PACKAGING_DIR:?UPDATE_PACKAGING_DIR must point to engine/tools/update-packaging}"

app_path=$(cd "$app_path" && pwd)
mkdir -p "$out_dir"
out_dir=$(cd "$out_dir" && pwd)
resources="$app_path/Contents/Resources"

ini_value() {
  # ini_value FILE SECTION KEY
  awk -F= -v section="[$2]" -v key="$3" '
    $0 == section { in_section = 1; next }
    /^\[/ { in_section = 0 }
    in_section && $1 == key { sub(/^[^=]*=/, ""); print; exit }
  ' "$1"
}

app_version=$(ini_value "$resources/application.ini" App Version)
build_id=$(ini_value "$resources/application.ini" App BuildID)
platform_version=$(ini_value "$resources/platform.ini" Build Milestone)
# The MAR channel the app accepts. Linux and Windows builds keep it in
# update-settings.ini. On macOS it is compiled into the UpdateSettings
# framework instead (UpdateSettingsGetAcceptedMARChannels), so there it comes
# from ZMN_MAR_CHANNEL_ID (Surfer sets ACCEPTED_MAR_CHANNEL_IDS to the brand)
# and is checked against the framework binary.
channel_id=""
settings=$(find "$app_path/Contents" -name update-settings.ini | head -1)
if [ -n "$settings" ]; then
  channel_id=$(ini_value "$settings" Settings ACCEPTED_MAR_CHANNEL_IDS | cut -d, -f1)
fi
if [ -z "$channel_id" ] && [ -n "${ZMN_MAR_CHANNEL_ID:-}" ]; then
  framework=$(find "$app_path/Contents" -path "*UpdateSettings.framework/*" -name UpdateSettings -type f | head -1)
  if [ -z "$framework" ]; then
    echo "Error: no update-settings.ini or UpdateSettings framework in the app" >&2
    exit 1
  fi
  if ! python3 -c 'import sys; sys.exit(b"\0" + sys.argv[1].encode() + b"\0" not in open(sys.argv[2], "rb").read())' \
      "$ZMN_MAR_CHANNEL_ID" "$framework"; then
    echo "Error: MAR channel '$ZMN_MAR_CHANNEL_ID' is not in $framework" >&2
    exit 1
  fi
  channel_id=$ZMN_MAR_CHANNEL_ID
fi
display_version=${ZMN_DISPLAY_VERSION:-$app_version}

for value in app_version build_id platform_version channel_id; do
  if [ -z "${!value}" ]; then
    echo "Error: could not read $value from the app" >&2
    exit 1
  fi
done
echo "App version $app_version, build $build_id, platform $platform_version, MAR channel $channel_id"

# make_full_update.sh runs "$MAR -V version -H channel -C workdir -c output.mar files".
# Mozilla's mar writes output.mar inside the -C directory; mardor writes it
# relative to where it was started, so this wrapper changes directory first.
wrapper=$(mktemp -d)/mar
cat > "$wrapper" <<EOF
#!/usr/bin/env bash
args=()
dir=
while [ \$# -gt 0 ]; do
  case "\$1" in
    -C) dir="\$2"; shift 2 ;;
    *) args+=("\$1"); shift ;;
  esac
done
if [ -n "\$dir" ]; then cd "\$dir"; fi
exec "$MARDOR" -k "$ZMN_MAR_KEY" "\${args[@]}"
EOF
chmod +x "$wrapper"

mar_name=zmn-macos-aarch64.mar
mar_path="$out_dir/$mar_name"
rm -f "$mar_path"

MAR="$wrapper" MOZ_PRODUCT_VERSION="$app_version" MAR_CHANNEL_ID="$channel_id" \
  bash "$UPDATE_PACKAGING_DIR/make_full_update.sh" -q "$mar_path" "$app_path" zen

# Check the signature against the certificate the app was built with.
public_pem=$(mktemp)
openssl x509 -in "$ZMN_MAR_CERT" -pubkey -noout > "$public_pem"
"$MARDOR" -k "$public_pem" -v "$mar_path"
"$MARDOR" -T "$mar_path" | head -12

size=$(wc -c < "$mar_path" | tr -d ' ')
hash=$(sha512sum "$mar_path" | awk '{print $1}')

cat > "$out_dir/update.xml" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<updates>
  <update type="minor" displayVersion="$display_version" appVersion="$app_version" platformVersion="$platform_version" buildID="$build_id">
    <patch type="complete" URL="$url_base/$mar_name" hashFunction="sha512" hashValue="$hash" size="$size"/>
  </update>
</updates>
EOF
cat "$out_dir/update.xml"
