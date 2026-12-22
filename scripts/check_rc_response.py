# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

import json
import sys
import requests
from typing import Optional

from discord_notify import notify

METADATA_FILENAME = "surfer.json"
TAGS_API_URL = "https://hg.mozilla.org/releases/mozilla-release/json-tags"


def get_current_version() -> Optional[str]:
  """Retrieve the current version from the metadata file."""
  try:
    with open(METADATA_FILENAME) as f:
      metadata = json.load(f)
      return metadata["version"]["candidate"], metadata["version"]["candidateBuild"]
  except (FileNotFoundError, json.JSONDecodeError) as e:
    print(f"Error reading current version: {e}")
    return None


def get_repo_data() -> Optional[str]:
  """Retrieve the repository data from the API."""
  try:
    print(f"Retrieving repository data from {TAGS_API_URL}")
    response = requests.get(TAGS_API_URL)
    response.raise_for_status()  # Raise an error for bad responses
    return response.json()
  except requests.RequestException as e:
    print(f"Error retrieving repository data: {e}")
    return None


def get_rc_response() -> Optional[str]:
  """Get the release candidate response from the response file."""
  try:
    data = get_repo_data()
    for tag_dict in data["tags"]:
      tag = tag_dict["tag"]
      if (tag.startswith("FIREFOX") and tag.endswith("_BUILD1")
              and "ESR" not in tag and "b" not in tag and "ANDROID" not in tag):
        version = (tag.replace("FIREFOX_", "").replace("_BUILD1",
                                                       "").replace("_", "."))
        build = int(tag.split("_BUILD")[-1])
        return version, build
  except (FileNotFoundError, json.JSONDecodeError) as e:
    print(f"Error reading RC response: {e}")
  return None


def rc_should_be_updated(rc_response: str, current_version: str, rc_build: int, current_build: int) -> bool:
  return rc_response and (rc_response != current_version or rc_build != current_build)


def main() -> int:
  current_version, current_build = get_current_version()
  rc_response, rc_build = get_rc_response()

  if rc_should_be_updated(rc_response, current_version, rc_build, current_build):
    notify(f"New Firefox RC version is available: **{rc_response}**",
           username="Firefox RC Checker")
    return 0

  print(f"Current version: {current_version}, RC version: {rc_response}")
  return 0


if __name__ == "__main__":
  sys.exit(main())
