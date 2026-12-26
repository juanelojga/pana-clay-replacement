#!/bin/bash
# Runs only on an explicit uninstall, never on an update. Pana removes the trick folder but not
# the data, so delete it here (docs/backend.md §4). Backstage's Remove backs it up first.
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
# Backstage runs this with its own TRICK_APP_SUPPORT in the environment, so trust the inherited
# folder only when it is named after this install: the trick id, or <id>.beta for a Preview.
NAME="com.example.svelte-notes"
if [ "$(basename "$DIR")" = "$NAME.beta" ]; then NAME="$NAME.beta"; fi
if [ "$(basename "${TRICK_APP_SUPPORT:-}")" != "$NAME" ]; then
  TRICK_APP_SUPPORT="$HOME/app_support/$NAME"
fi
rm -rf "$TRICK_APP_SUPPORT"
