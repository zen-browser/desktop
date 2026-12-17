# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

import hashlib
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
from urllib.error import HTTPError
from urllib.parse import urlsplit, urlunsplit
from urllib.request import urlopen

SURFER_CONFIG_PATH = os.path.join(os.path.dirname(__file__), "..", "surfer.json")
SDK_TOOLCHAINS_URL = (
  "https://raw.githubusercontent.com/mozilla-firefox/firefox/{tag}"
  "/taskcluster/kinds/toolchain/macos-sdk.yml"
)
BUILD_SDK_ALIAS = "macosx64-sdk-toolchain"
DOWNLOAD_ROUND_DELAYS = [0, 5, 15, 30, 60, 120]


def firefox_tags():
  with open(SURFER_CONFIG_PATH, "r", encoding="utf-8") as f:
    version = json.load(f)["version"]
  if version.get("candidate"):
    candidate = version["candidate"].replace(".", "_")
    yield f"FIREFOX_{candidate}_BUILD{version.get('candidateBuild', 1)}"
  yield f"FIREFOX_{version['version'].replace('.', '_')}_RELEASE"


def sdk_toolchains():
  for tag in firefox_tags():
    try:
      with urlopen(SDK_TOOLCHAINS_URL.format(tag=tag)) as response:
        return tag, response.read().decode("utf-8")
    except HTTPError as e:
      print(f"No SDK toolchains at {tag}: {e}", file=sys.stderr)
  sys.exit("Could not find the macOS SDK toolchains for this Firefox version")


def build_sdk_arguments(toolchains):
  name = None
  arguments = {}
  aliased = None
  in_arguments = False
  for line in toolchains.splitlines():
    if line and not line[0].isspace() and line.endswith(":"):
      name = line[:-1]
      in_arguments = False
    elif line.strip() == "arguments:":
      in_arguments = True
      arguments[name] = []
    elif in_arguments and line.strip().startswith("- "):
      arguments[name].append(line.strip()[2:])
    else:
      in_arguments = False
      if line.strip() == f"- {BUILD_SDK_ALIAS}":
        aliased = name
  if aliased is None or len(arguments.get(aliased, [])) != 3:
    sys.exit(f"No toolchain is aliased {BUILD_SDK_ALIAS}")
  return aliased, arguments[aliased]


def file_sha512(path):
  digest = hashlib.sha512()
  with open(path, "rb") as f:
    for chunk in iter(lambda: f.read(1024 * 1024), b""):
      digest.update(chunk)
  return digest.hexdigest()


def download_routes(url):
  parts = urlsplit(url)
  addresses = sorted({
    info[4][0]
    for info in socket.getaddrinfo(parts.hostname, 443, socket.AF_INET, socket.SOCK_STREAM)
  })
  for scheme, port in (("https", 443), ("http", 80)):
    for address in addresses:
      yield urlunsplit(parts._replace(scheme=scheme)), f"{parts.hostname}:{port}:{address}"


def download_package(url, sha512, package_path):
  for delay in DOWNLOAD_ROUND_DELAYS:
    time.sleep(delay)
    for route_url, resolve in download_routes(url):
      result = subprocess.run([
        "curl", "--fail", "--silent", "--show-error", "--location",
        "--continue-at", "-", "--max-time", "600",
        "--resolve", resolve, "--output", package_path, route_url,
      ])
      size = os.path.getsize(package_path) if os.path.exists(package_path) else 0
      if size and file_sha512(package_path) == sha512:
        return
      print(f"{route_url} via {resolve}: curl exited {result.returncode} with {size} bytes on disk", file=sys.stderr)
      if result.returncode == 0:
        os.remove(package_path)
  sys.exit(f"Could not download a package matching sha512 {sha512} from {url}")


def main():
  if len(sys.argv) != 2:
    sys.exit("Usage: python3 scripts/fetch_macos_sdk.py <output directory>")
  if sys.platform != "darwin":
    sys.exit("The SDK package is unpacked with pkgutil, which needs macOS")
  out_dir = os.path.abspath(os.path.expanduser(sys.argv[1]))
  tag, toolchains = sdk_toolchains()
  name, (url, sha512, extract_prefix) = build_sdk_arguments(toolchains)
  print(f"Fetching {name} ({tag}) from {url}", flush=True)
  with tempfile.TemporaryDirectory() as work_dir:
    package_path = os.path.join(work_dir, "sdk.pkg")
    download_package(url, sha512, package_path)
    expanded = os.path.join(work_dir, "expanded")
    subprocess.run(["pkgutil", "--expand-full", package_path, expanded], check=True)
    sdk = os.path.join(expanded, "Payload", extract_prefix)
    if not os.path.isfile(os.path.join(sdk, "SDKSettings.json")):
      sys.exit(f"The package has no macOS SDK at {extract_prefix}")
    if os.path.exists(out_dir):
      shutil.rmtree(out_dir)
    os.makedirs(os.path.dirname(out_dir), exist_ok=True)
    shutil.move(sdk, out_dir)
  print(f"macOS SDK unpacked into {out_dir}")


if __name__ == "__main__":
  main()
