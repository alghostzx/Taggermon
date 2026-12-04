#!/bin/sh
set -eu

# Apply requested umask (default 002 for media-server friendly permissions)
umask "${UMASK:-002}"

if [ "$(id -u)" = "0" ]; then
  PUID="${PUID:-1000}"
  PGID="${PGID:-1000}"
  CONFIG_PATH="${CONFIG_DIR:-/config}"

  # Ensure writable HOME for CLI tools like calibre (ebook-meta / ebook-convert)
  export HOME="/home/node"
  mkdir -p "$HOME" "$CONFIG_PATH"
  chown -R "${PUID}:${PGID}" "$HOME" "$CONFIG_PATH" 2>/dev/null || true

  exec gosu "${PUID}:${PGID}" "$@"
fi

# Already running as non-root (e.g. Docker `user: "1000:1000"`)
if [ -z "${HOME:-}" ] || [ ! -w "$HOME" ]; then
  export HOME="/tmp"
fi

exec "$@"
