# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

import hashlib
import importlib.util
import os
import pathlib
import sys
import tempfile

import requests
import yaml

SDK_TOOLCHAINS_PATH = os.path.join(
    "taskcluster", "kinds", "toolchain", "macos-sdk.yml"
)
UNPACK_SDK_PATH = os.path.join("taskcluster", "scripts", "misc", "unpack-sdk.py")
BUILD_SDK_ALIAS = "macosx64-sdk-toolchain"
DOWNLOAD_ATTEMPTS = 5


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


def download_package(url, sha512, package_path):
  digest = hashlib.sha512()
  received = 0
  total = None
  with open(package_path, "wb") as f:
    for attempt in range(1, DOWNLOAD_ATTEMPTS + 1):
      headers = {"Range": f"bytes={received}-"} if received else {}
      try:
        with requests.get(url, stream=True, timeout=60, headers=headers) as response:
          response.raise_for_status()
          if received and response.status_code != 206:
            sys.exit(f"{url} does not resume: got status {response.status_code}")
          if total is None:
            total = int(response.headers["Content-Length"])
          for chunk in response.iter_content(chunk_size=1024 * 1024):
            digest.update(chunk)
            f.write(chunk)
            received += len(chunk)
      except requests.RequestException as e:
        print(f"Attempt {attempt}: {e}", file=sys.stderr)
      if total is not None and received >= total:
        break
      print(f"Attempt {attempt}: have {received} of {total} bytes", file=sys.stderr)
  if digest.hexdigest() != sha512:
    sys.exit(
      f"Got {received} of {total} bytes from {url} with sha512 {digest.hexdigest()}, expected {sha512}"
    )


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
