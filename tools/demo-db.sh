#!/usr/bin/env bash

# Manual PostgreSQL control for the macOS Demo. This never registers a service.
set -euo pipefail

POSTGRES_BIN="/opt/homebrew/opt/postgresql@16/bin"
DATA_DIR="/opt/homebrew/var/postgresql@16"
LOG_FILE="/tmp/school-net-property-matcher-postgresql.log"

usage() {
  echo "Usage: ./tools/demo-db.sh {start|stop|status}"
}

if [[ ! -x "$POSTGRES_BIN/pg_ctl" ]]; then
  echo "PostgreSQL 16 was not found at $POSTGRES_BIN." >&2
  echo "Install it first with: brew install postgresql@16" >&2
  exit 1
fi

case "${1:-}" in
  start)
    if "$POSTGRES_BIN/pg_ctl" status -D "$DATA_DIR" >/dev/null 2>&1; then
      echo "PostgreSQL is already running."
    else
      "$POSTGRES_BIN/pg_ctl" -D "$DATA_DIR" -l "$LOG_FILE" start
    fi
    ;;
  stop)
    if "$POSTGRES_BIN/pg_ctl" status -D "$DATA_DIR" >/dev/null 2>&1; then
      "$POSTGRES_BIN/pg_ctl" -D "$DATA_DIR" stop
    else
      echo "PostgreSQL is already stopped."
    fi
    ;;
  status)
    "$POSTGRES_BIN/pg_ctl" status -D "$DATA_DIR"
    ;;
  *)
    usage >&2
    exit 64
    ;;
esac
