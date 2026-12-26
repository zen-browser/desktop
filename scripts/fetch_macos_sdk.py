# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

import hashlib
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
from urllib.parse import urlsplit, urlunsplit

SDK_PACKAGE_URL = (
  "https://swcdn.apple.com/content/downloads/08/36/142-28105-A_F0FG4R1Z8A"
  "/izhlhjech0hbdntjjczgxtbxekul3hbw4l/CLTools_macOSNMOS_SDK.pkg"
)
SDK_PACKAGE_SHA512 = (
  "7f35eb3f73b74a8ec729568a4df39e68d7d917da2be21c96c518308c7da9cf3c"
  "c10dc20160b00558462423a5040fcac66988b0457c05aaa101df700d45390998"
)
SDK_PACKAGE_PREFIX = "Library/Developer/CommandLineTools/SDKs/MacOSX27.3.sdk"
DOWNLOAD_ROUND_DELAYS = [0, 5, 15, 30, 60, 120]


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
  url, sha512, extract_prefix = SDK_PACKAGE_URL, SDK_PACKAGE_SHA512, SDK_PACKAGE_PREFIX
  print(f"Fetching {os.path.basename(extract_prefix)} from {url}", flush=True)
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
