# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

"""Fetch the macOS SDK the way `mach configure` bootstraps it, but sturdier.

configure downloads the SDK package from Apple's CDN once and fails the whole
build on any error. Since 2026-12-18 the package URL Mozilla pins answers 403
(from GitHub's runners and from a Mac alike). So this script looks in order:

1. A DRAFT release of this repo tagged "mac-sdk-<version>" (for example
   mac-sdk-27.2). Draft releases are only visible to people with push access,
   so Apple's SDK is not republished. Make it once on a Mac with
   scripts/zmn-upload-mac-sdk.sh. It holds either
   - MacOSX<version>.sdk.tar.gz, an SDK folder already unpacked on the Mac
     (its SDKSettings.json must name the same version), or
   - the .pkg itself, which must match the SHA-512 Mozilla pins.
2. Apple's CDN, as configure does, with a few retries.

The SDK ends up in ~/.mozbuild/MacOSX<version>.sdk with the index file
configure writes, so configure sees it as up to date and skips the download.
The workflow caches the result, so later builds skip all of this.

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


def draft_release_asset(version):
    repo = os.environ.get("GITHUB_REPOSITORY")
    if not repo or not os.environ.get("GH_TOKEN"):
        return None
    tag = f"mac-sdk-{version}"
    res = subprocess.run(
        ["gh", "api", f"repos/{repo}/releases?per_page=100"],
        capture_output=True, text=True,
    )
    if res.returncode != 0:
        print(f"Could not list releases: {res.stderr.strip()}", flush=True)
        return None
    release = next((r for r in json.loads(res.stdout) if r["tag_name"] == tag), None)
    if not release:
        print(f"No release {tag}, trying Apple", flush=True)
        return None
    for suffix in (".sdk.tar.gz", ".pkg"):
        for asset in release["assets"]:
            if asset["name"].endswith(suffix):
                return repo, tag, asset
    print(f"Release {tag} has no .sdk.tar.gz or .pkg, trying Apple", flush=True)
    return None


def fetch_asset(repo, asset, out):
    print(f"Downloading {asset['name']}", flush=True)
    with open(out, "wb") as fh:
        res = subprocess.run(
            ["gh", "api", "-H", "Accept: application/octet-stream",
             f"repos/{repo}/releases/assets/{asset['id']}"],
            stdout=fh,
        )
    return res.returncode == 0


def install_tarball(tarball, version, sdk_dir):
    shutil.rmtree(sdk_dir, ignore_errors=True)
    parent = os.path.dirname(sdk_dir)
    os.makedirs(parent, exist_ok=True)
    tmp = tempfile.mkdtemp(dir=parent)
    try:
        subprocess.run(["tar", "-xzf", tarball, "-C", tmp], check=True)
        found = [d for d in os.listdir(tmp) if d.endswith(".sdk")]
        if len(found) != 1:
            sys.exit(f"The tarball should hold one .sdk folder, found {found}")
        with open(os.path.join(tmp, found[0], "SDKSettings.json")) as fh:
            got = json.load(fh).get("Version")
        if got != version:
            sys.exit(f"The tarball holds SDK {got}, the build needs {version}")
        os.rename(os.path.join(tmp, found[0]), sdk_dir)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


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
        "Apple's CDN refuses this download. On a Mac that has the SDK, run "
        "scripts/zmn-upload-mac-sdk.sh once, then run the build again."
    )


def unpack_pkg(command, pkg, sha512, prefix, name, base, sdk_dir):
    shutil.rmtree(sdk_dir, ignore_errors=True)
    os.makedirs(base, exist_ok=True)
    env = dict(os.environ)
    env.pop("MOZ_AUTOMATION", None)  # would point unpack-sdk.py at Mozilla's CI cache
    script = os.path.join(TOPSRCDIR, "taskcluster/scripts/misc", command["script"])
    subprocess.run(
        [sys.executable, script, "file://" + pkg, sha512, prefix, name],
        cwd=base, env=env, check=True,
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

    version = name[len("MacOSX"):-len(".sdk")]
    with tempfile.TemporaryDirectory() as tmp:
        found = draft_release_asset(version)
        if found and found[2]["name"].endswith(".sdk.tar.gz"):
            tarball = os.path.join(tmp, "sdk.tar.gz")
            if not fetch_asset(found[0], found[2], tarball):
                sys.exit("Could not download the SDK from the draft release")
            install_tarball(tarball, version, sdk_dir)
        else:
            pkg = os.path.join(tmp, "sdk.pkg")
            if not (found and fetch_asset(found[0], found[2], pkg)
                    and sha512_of(pkg) == sha512):
                if found:
                    print("The release's .pkg doesn't match, trying Apple", flush=True)
                download(url, sha512, pkg)
            unpack_pkg(command, pkg, sha512, prefix, name, base, sdk_dir)

    os.makedirs(os.path.dirname(index_file), exist_ok=True)
    with open(index_file, "w") as fh:
        fh.write(index)
    print(f"Installed {sdk_dir}")


if __name__ == "__main__":
    main()
