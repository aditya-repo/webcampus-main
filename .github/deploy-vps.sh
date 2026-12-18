#!/usr/bin/env bash
set -euo pipefail

release_dir="${1:?Release directory is required}"
app_dir=/srv/webcampus
current="$app_dir/current"
next_link="$app_dir/.current-next"
service=webcampus-college.service
health_url=http://127.0.0.1:3001/api/health

# One deploy at a time on this server: both apps share the disk, and two
# installs at once can fill it.
exec 9>"$HOME/.webcampus-deploy.lock"
if ! flock -w 1800 9; then
  printf 'Another deploy is still running on this server.\n' >&2
  exit 1
fi

# At most this many releases stay on the server: the live one and the one
# before it (the rollback). Each holds a full node_modules and build, about 1 GB.
max_releases=2

# Deletes every release except the live one, the one being deployed and the
# one named in $1 (if any). A folder that cannot be deleted is reported, not fatal.
prune_releases() {
  local also_keep="${1:-}" dir
  while IFS= read -r dir; do
    # -ef compares the folders themselves, however their paths are written.
    [[ "$dir" -ef "$current" || "$dir" -ef "$release_dir" ]] && continue
    [[ -n "$also_keep" && "$dir" -ef "$also_keep" ]] && continue
    # Read-only folders (some npm packages ship them) would stop rm -rf.
    chmod -R u+w -- "$dir" 2>/dev/null || true
    if ! rm -rf -- "$dir"; then
      printf 'Could not delete old release %s (owner: %s). Remove it with: sudo rm -rf %q\n' \
        "$dir" "$(stat -c %U -- "$dir" 2>/dev/null || echo unknown)" "$dir" >&2
    fi
  done < <(find "$app_dir/releases" -mindepth 1 -maxdepth 1 -type d)
}

# Lists what is left and warns when more than max_releases remain.
report_releases() {
  local -a left
  mapfile -t left < <(find "$app_dir/releases" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort)
  printf 'Releases on the server (%d, keeping at most %d):\n' "${#left[@]}" "$max_releases"
  printf '  %s\n' "${left[@]}"
  if ((${#left[@]} > max_releases)); then
    printf '::warning::%d releases remain in %s; the extra ones could not be deleted (see above).\n' \
      "${#left[@]}" "$app_dir/releases" >&2
  fi
  df -h "$app_dir" | tail -1
}

# A failed deploy deletes its own release, so failures never pile up.
remove_failed_release() {
  local status=$?
  if ((status != 0)) && ! [[ "$release_dir" -ef "$current" ]]; then
    cd /
    rm -rf -- "$release_dir"
    printf 'Removed the failed release %s.\n' "$release_dir" >&2
  fi
}
trap remove_failed_release EXIT

# A link left by a deploy that was cut off part-way.
rm -f -- "$next_link"

# Room for this install: only the live release stays (it is the rollback if this one fails).
prune_releases
report_releases

cd "$release_dir"
env_file="$app_dir/shared/.env.production"
if [[ ! -r "$env_file" ]]; then
  printf 'The webcampus account must be able to read %s.\n' "$env_file" >&2
  exit 1
fi
ln -s "$env_file" .env.local
node --env-file=.env.local - <<'NODE'
const base = process.env.WEBCAMPUS_ADMIN_API_URL?.trim();
if (!base || !URL.canParse(base) || !["http:", "https:"].includes(new URL(base).protocol)) {
  throw new Error("Set WEBCAMPUS_ADMIN_API_URL to the admin API HTTP(S) URL.");
}
NODE

npm ci --include=dev
npm run build -- --webpack

activate() {
  ln -sfn "$1" "$next_link"
  mv -Tf "$next_link" "$current"
}

wait_for_health() {
  local result
  for attempt in {1..15}; do
    if result="$(curl --noproxy '*' -sS --max-time 6 -o /dev/null -w '%{http_code}' "$health_url" 2>&1)" &&
      [[ "$result" == 200 ]]; then
      return 0
    fi
    sleep 2
  done
  printf 'Health check failed for %s (last curl result: %s).\n' "$health_url" "$result" >&2
  return 1
}

previous_release="$(readlink "$current" || true)"
activate "$release_dir"

if ! sudo -n /usr/bin/systemctl restart "$service"; then
  printf 'systemd could not restart %s.\n' "$service" >&2
elif wait_for_health; then
  printf 'Deployed %s\n' "$release_dir"
  # Healthy: keep at most two releases, this one and the one it replaced (for a rollback).
  prune_releases "$previous_release"
  report_releases
  exit 0
fi

systemctl show "$service" -p ActiveState -p SubState -p Result -p ExecMainStatus >&2 || true
printf 'On the VPS, inspect the service logs with: sudo journalctl -u %s -n 60 --no-pager\n' "$service" >&2
if [[ -n "$previous_release" ]]; then
  activate "$previous_release"
  sudo -n /usr/bin/systemctl restart "$service"
  wait_for_health || true
else
  sudo -n /usr/bin/systemctl stop "$service"
  unlink "$current"
fi
exit 1
