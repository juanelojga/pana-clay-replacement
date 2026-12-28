#!/bin/bash
# Creates the data folder and applies the database migrations (backend/app.py). Safe to run again.
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
# Backstage runs this with its own TRICK_APP_SUPPORT in the environment, so trust the inherited
# folder only when it is named after this install: the trick id, or <id>.beta for a Preview.
NAME="com.juanelojga.leads"
if [ "$(basename "$DIR")" = "$NAME.beta" ]; then NAME="$NAME.beta"; fi
if [ "$(basename "${TRICK_APP_SUPPORT:-}")" != "$NAME" ]; then
  TRICK_APP_SUPPORT="$HOME/app_support/$NAME"
fi
export TRICK_APP_SUPPORT
umask 077
mkdir -p "$TRICK_APP_SUPPORT"
chmod 700 "$TRICK_APP_SUPPORT"
python3 "$DIR/backend/app.py" --migrate
