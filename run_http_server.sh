#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT="${1:-8080}"
exec python3 "${SCRIPT_DIR}/server/http_server.py" --host 0.0.0.0 --port "${PORT}"
