# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

import argparse
import json
import os
import sys
import urllib.error
import urllib.request

PING_TEMPLATE = "||{pings}|| {message}"


def get_pings() -> str:
  """The configured user IDs as Discord mentions."""
  ping_ids = os.getenv("DISCORD_PING_IDS", "")
  return " ".join(f"<@{ping.strip()}>" for ping in ping_ids.split(",")
                  if ping.strip())


def notify(message: str, username: str = None) -> bool:
  """Post `message` to the webhook. True if it was sent.

  `username` overrides the name the webhook posts under, so each caller can
  say which job is talking.
  """
  webhook_url = os.getenv("DISCORD_WEBHOOK_URL")
  if not webhook_url:
    print("No Discord webhook is configured, so nothing was sent.")
    return False

  pings = get_pings()
  content = PING_TEMPLATE.format(pings=pings, message=message) if pings else message
  payload = {"content": content}
  if username:
    payload["username"] = username

  request = urllib.request.Request(
      webhook_url,
      data=json.dumps(payload).encode(),
      headers={"Content-Type": "application/json"},
      method="POST",
  )
  try:
    with urllib.request.urlopen(request) as response:
      response.read()
  except urllib.error.URLError as e:
    print(f"Error sending webhook: {e}")
    return False
  return True


def main() -> int:
  parser = argparse.ArgumentParser(description=__doc__)
  parser.add_argument("message")
  parser.add_argument("--username", help="the name the webhook posts under")
  args = parser.parse_args()

  print(f"::warning::{args.message}")
  notify(args.message, username=args.username)
  return 0


if __name__ == "__main__":
  sys.exit(main())
