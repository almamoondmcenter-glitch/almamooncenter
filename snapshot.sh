#!/usr/bin/env bash
# Only for an approved private host. No passwords on the command line.
set -euo pipefail
umask 077
: "${AM_BACKUP_DIR:?private absolute directory required}"
[[ "$AM_BACKUP_DIR" = /* && ! -L "$AM_BACKUP_DIR" && -O "$AM_BACKUP_DIR" && "$(stat -c %a "$AM_BACKUP_DIR")" = 700 ]] || exit 2
cd "$AM_BACKUP_DIR"
exec 9>.lock
flock -n 9 || exit 3
case "${1:-}" in
 check)
  find . -maxdepth 1 -type f -name 'am-*.dump.gpg' -size +0c -mmin -1440 -print -quit | grep -q . || { echo "Backup overdue" >&2; exit 1; }
  ;;
 inspect)
  [[ "${2:-}" =~ ^am-[0-9]{8}T[0-9]{6}Z.dump.gpg$ ]] || exit 2
  gpg --batch --decrypt -- "$2" | pg_restore --list >/dev/null
  echo "Readable archive index only. Full restore rehearsal still required."
  ;;
 create)
  : "${PGSERVICE:?use a restricted service with verified TLS}" "${AM_RECIPIENT:?GPG fingerprint required}"
  [[ "$AM_RECIPIENT" =~ ^[a-fA-F0-9]{40,64}$ ]] || exit 2
  file="am-$(date -u +%Y%m%dT%H%M%SZ).dump.gpg"
  tmp=$(mktemp .pending-XXXXXXXX)
  trap 'rm -f -- "$tmp"' EXIT
  trap 'date -u "+%FT%TZ failed" >> history.log' ERR
  export PGSSLMODE=verify-full
  pg_dump --no-password --format=custom --data-only --table=public.am_cms_entries --table='am_web.*' --strict-names |
   gpg --batch --encrypt --recipient "$AM_RECIPIENT" > "$tmp"
  test -s "$tmp"
  ln "$tmp" "$file"
  sha256sum "$file" >> history.log
  ;;
 *) echo "create | check | inspect filename" >&2; exit 2;;
esac
