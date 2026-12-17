# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

import hashlib
import importlib.util
import os
import pathlib
import socket
import subprocess
import sys
import tempfile
import time
from urllib.parse import urlsplit, urlunsplit

import yaml

SDK_TOOLCHAINS_PATH = os.path.join(
    "taskcluster", "kinds", "toolchain", "macos-sdk.yml"
)
UNPACK_SDK_PATH = os.path.join("taskcluster", "scripts", "misc", "unpack-sdk.py")
BUILD_SDK_ALIAS = "macosx64-sdk-toolchain"
DOWNLOAD_ROUND_DELAYS = [0, 5, 15, 30, 60, 120]


def build_sdk_arguments():
  with open(SDK_TOOLCHAINS_PATH, "r", encoding="utf-8") as f:
    toolchains = yaml.safe_load(f)
  for name, toolchain in toolchains.items():
    run = toolchain.get("run", {}) if isinstance(toolchain, dict) else {}
    if BUILD_SDK_ALIAS in run.get("toolchain-alias", []):
      return name, run["arguments"]
  raise RuntimeError(f"No toolchain is aliased {BUILD_SDK_ALIAS} in {SDK_TOOLCHAINS_PATH}")


def load_unpack_sdk():
  spec = importlib.util.spec_from_file_location("unpack_sdk", UNPACK_SDK_PATH)
  module = importlib.util.module_from_spec(spec)
  spec.loader.exec_module(module)
  return module.unpack_sdk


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
    sys.exit("Usage: mach python ../scripts/fetch_macos_sdk.py <output directory>")
  out_dir = os.path.abspath(os.path.expanduser(sys.argv[1]))
  name, (url, sha512, extract_prefix) = build_sdk_arguments()
  print(f"Fetching {name} from {url}")
  os.makedirs(out_dir, exist_ok=True)
  with tempfile.TemporaryDirectory() as package_dir:
    package_path = os.path.join(package_dir, "sdk.pkg")
    download_package(url, sha512, package_path)
    load_unpack_sdk()(pathlib.Path(package_path).as_uri(), sha512, extract_prefix, out_dir)
  if not os.path.isfile(os.path.join(out_dir, "SDKSettings.json")):
    sys.exit(f"No macOS SDK was unpacked into {out_dir}")
  print(f"macOS SDK unpacked into {out_dir}")


if __name__ == "__main__":
  main()
