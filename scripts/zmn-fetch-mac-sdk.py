# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

"""Fetch the macOS SDK the way `mach configure` bootstraps it, but sturdier.

configure downloads the SDK package from Apple's CDN once and fails the whole
build on any error. Since 2026-12-18 Apple's CDN refuses GitHub's runners
(a 403, then connections cut before the first byte), while it still serves
an ordinary Mac. So this script looks for the package in two places:

1. A DRAFT release of this repo tagged "mac-sdk-<version>" (for example
   mac-sdk-27.2) with the .pkg attached. Draft releases are only visible to
   people with push access, so Apple's SDK is not republished. Make it once
   on a Mac with scripts/zmn-upload-mac-sdk.sh.
2. Apple's CDN, as configure does, with a few retries.

Either way the package must match the SHA-512 Mozilla pins, so a wrong file
is never used. It is unpacked with Mozilla's own unpack-sdk.py, and the same
index file is written, so configure sees the SDK as up to date and skips the
download. The workflow caches the result, so later builds skip all of this.

Run from engine/:  ./mach python --virtualenv build ../scripts/zmn-fetch-mac-sdk.py
"""

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time

from mozbuild.toolchains import toolchain_task_definitions
from mozbuild.util import TASKCLUSTER_ROOT_URL

TOPSRCDIR = os.getcwd()


def sdk_name():
    path = os.path.join(TOPSRCDIR, "build/moz.configure/toolchain.configure")
    with open(path) as fh:
        m = re.search(r"def mac_sdk_min_version\(\):\s*return \"([0-9.]+)\"", fh.read())
    if not m:
        sys.exit("Could not find mac_sdk_min_version in toolchain.configure")
    return f"MacOSX{m.group(1)}.sdk"


def find_task(tasks, name):
    task = tasks.get(f"toolchain-{name}")
    if task:
        return task
    for t in tasks.values():
        if name in t.get("attributes", {}).get("toolchain-alias", []):
            return t
    sys.exit(f"No toolchain task for {name}")


def sha512_of(path):
    out = subprocess.run(["sha512sum", path], capture_output=True, text=True, check=True)
    return out.stdout.split()[0]


def from_draft_release(version, sha512, out):
    repo = os.environ.get("GITHUB_REPOSITORY")
    if not repo or not os.environ.get("GH_TOKEN"):
        return False
    tag = f"mac-sdk-{version}"
    res = subprocess.run(
        ["gh", "api", f"repos/{repo}/releases?per_page=100"],
        capture_output=True, text=True,
    )
    if res.returncode != 0:
        print(f"Could not list releases: {res.stderr.strip()}", flush=True)
        return False
    release = next((r for r in json.loads(res.stdout) if r["tag_name"] == tag), None)
    asset = release and next(
        (a for a in release["assets"] if a["name"].endswith(".pkg")), None
    )
    if not asset:
        print(f"No release {tag} with a .pkg, trying Apple", flush=True)
        return False
    print(f"Downloading {asset['name']} from release {tag}", flush=True)
    with open(out, "wb") as fh:
        res = subprocess.run(
            ["gh", "api", "-H", "Accept: application/octet-stream",
             f"repos/{repo}/releases/assets/{asset['id']}"],
            stdout=fh,
        )
    if res.returncode == 0 and sha512_of(out) == sha512:
        return True
    print(f"The package in release {tag} is missing or doesn't match, trying Apple",
          flush=True)
    return False


def download(url, sha512, out, attempts=2):
    for attempt in range(1, attempts + 1):
        print(f"Downloading the macOS SDK, try {attempt} of {attempts}", flush=True)
        ok = subprocess.run(
            ["curl", "-fL", "--retry", "3", "--retry-all-errors",
             "--retry-delay", "10", "-o", out, url]
        ).returncode == 0
        if ok:
            digest = sha512_of(out)
            if digest == sha512:
                return
            print(f"SHA-512 mismatch: {digest}", flush=True)
        if attempt < attempts:
            delay = 30 * attempt
            print(f"Waiting {delay}s before trying again", flush=True)
            time.sleep(delay)
    sys.exit(
        f"Could not download {url}\n"
        "Apple's CDN refuses this runner. On a Mac, run "
        "scripts/zmn-upload-mac-sdk.sh once, then run the build again."
    )


def main():
    # Same setting configure uses, so both share one cached task list.
    os.environ.setdefault("TASKCLUSTER_ROOT_URL", TASKCLUSTER_ROOT_URL)
    name = sdk_name()
    task = find_task(toolchain_task_definitions(), name)
    index = task["optimization"]["index-search"][0].split(".")[-1]
    command = task["attributes"]["toolchain-command"]
    url, sha512, prefix = command["arguments"]

    base = os.environ.get("MOZBUILD_STATE_PATH", os.path.expanduser("~/.mozbuild"))
    index_file = os.path.join(base, "indices", name)
    sdk_dir = os.path.join(base, name)
    if os.path.isdir(sdk_dir) and os.path.exists(index_file):
        with open(index_file) as fh:
            if fh.read().strip() == index:
                print(f"{name} is already up to date")
                return

    with tempfile.TemporaryDirectory() as tmp:
        pkg = os.path.join(tmp, "sdk.pkg")
        version = name[len("MacOSX"):-len(".sdk")]
        if not from_draft_release(version, sha512, pkg):
            download(url, sha512, pkg)
        shutil.rmtree(sdk_dir, ignore_errors=True)
        os.makedirs(base, exist_ok=True)
        env = dict(os.environ)
        env.pop("MOZ_AUTOMATION", None)  # would point unpack-sdk.py at Mozilla's CI cache
        script = os.path.join(TOPSRCDIR, "taskcluster/scripts/misc", command["script"])
        subprocess.run(
            [sys.executable, script, "file://" + pkg, sha512, prefix, name],
            cwd=base, env=env, check=True,
        )

    os.makedirs(os.path.dirname(index_file), exist_ok=True)
    with open(index_file, "w") as fh:
        fh.write(index)
    print(f"Installed {sdk_dir}")


if __name__ == "__main__":
    main()
