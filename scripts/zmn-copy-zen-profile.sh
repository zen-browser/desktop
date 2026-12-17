#!/usr/bin/env bash
# Copies your official Zen profiles into ZMN's own profile folder, once.
#
#   bash scripts/zmn-copy-zen-profile.sh
#
# ZMN keeps its profiles in ~/Library/Application Support/ZMN, separate from
# Zen's ~/Library/Application Support/zen, so the two apps can run side by
# side. Run this with both apps quit, before the first ZMN launch (or after,
# with --force, which moves the fresh ZMN folder aside first). Zen's folder is
# only read, never changed.
set -euo pipefail

support="$HOME/Library/Application Support"
src="$support/zen"
dst="$support/ZMN"
force=0
[ "${1:-}" = "--force" ] && force=1

if [ ! -f "$src/profiles.ini" ]; then
  echo "No Zen profiles found at $src" >&2
  exit 1
fi
if pgrep -x zen >/dev/null; then
  echo "Quit Zen and ZMN first (a 'zen' process is running)." >&2
  exit 1
fi
if [ -e "$dst" ]; then
  if [ "$force" != 1 ]; then
    echo "$dst already exists. Re-run with --force to move it aside and copy again." >&2
    exit 1
  fi
  backup="$dst.before-copy-$(date +%Y%m%d-%H%M%S)"
  mv "$dst" "$backup"
  echo "Moved the existing ZMN folder to $backup"
fi

echo "Copying $src -> $dst"
ditto "$src" "$dst"

# Zen's profiles.ini ties its default profile to Zen's install. Drop the
# install sections and mark that profile as the plain default, so ZMN picks
# it up instead of creating an empty profile.
rm -f "$dst/installs.ini"
python3 - "$dst/profiles.ini" <<'EOF'
import configparser, sys
path = sys.argv[1]
ini = configparser.RawConfigParser()
ini.optionxform = str
ini.read(path)
default = None
for s in ini.sections():
    if s.startswith("Install") and ini.has_option(s, "Default"):
        default = ini.get(s, "Default")
for s in [s for s in ini.sections() if s.startswith("Install")]:
    ini.remove_section(s)
for s in ini.sections():
    if s.startswith("Profile"):
        if ini.has_option(s, "Default"):
            ini.remove_option(s, "Default")
        if default and ini.get(s, "Path", fallback=None) == default:
            ini.set(s, "Default", "1")
with open(path, "w") as f:
    ini.write(f, space_around_delimiters=False)
print("Default profile:", default or "(none found, ZMN will ask)")
EOF

echo "Done. Open ZMN; your tabs, settings and user.js come along."
