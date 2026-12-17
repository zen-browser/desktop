# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

import importlib.util
import os
import sys

import yaml

SDK_TOOLCHAINS_PATH = os.path.join(
    "taskcluster", "kinds", "toolchain", "macos-sdk.yml"
)
UNPACK_SDK_PATH = os.path.join("taskcluster", "scripts", "misc", "unpack-sdk.py")
BUILD_SDK_ALIAS = "macosx64-sdk-toolchain"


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


def main():
  if len(sys.argv) != 2:
    sys.exit("Usage: mach python ../scripts/fetch_macos_sdk.py <output directory>")
  out_dir = os.path.abspath(os.path.expanduser(sys.argv[1]))
  name, (url, sha512, extract_prefix) = build_sdk_arguments()
  print(f"Fetching {name} from {url}")
  os.makedirs(out_dir, exist_ok=True)
  load_unpack_sdk()(url, sha512, extract_prefix, out_dir)
  if not os.path.isfile(os.path.join(out_dir, "SDKSettings.json")):
    sys.exit(f"No macOS SDK was unpacked into {out_dir}")
  print(f"macOS SDK unpacked into {out_dir}")


if __name__ == "__main__":
  main()
