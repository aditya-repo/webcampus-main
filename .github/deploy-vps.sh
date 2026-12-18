#!/usr/bin/env bash
set -euo pipefail

release_dir="${1:?Release directory is required}"
app_dir=/srv/webcampus
current="$app_dir/current"
next_link="$app_dir/.current-next"
service=webcampus-college.service
health_url=http://127.0.0.1:3001/api/health

# Old releases each hold a full node_modules and build (about 1 GB), so keep
# only the live one, this new one and the two before them; otherwise the disk
# fills up and npm ci fails with ENOSPC. Runs first, to make room for this build.
prune_releases() {
  local keep=2 dir
  while IFS= read -r dir; do
    # -ef compares the folders themselves, however their paths are written.
    [[ "$dir" -ef "$current" || "$dir" -ef "$release_dir" ]] && continue
    if ((keep > 0)); then
      keep=$((keep - 1))
      continue
    fi
    rm -rf -- "$dir"
  done < <(find "$app_dir/releases" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' | sort -rn | cut -d' ' -f2-)
}
prune_releases
df -h "$app_dir" | tail -1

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
  exit 0
fi

systemctl show "$service" -p ActiveState -p SubState -p Result -p ExecMainStatus >&2 || true
printf 'On the VPS, inspect the service logs with: sudo journalctl -u %s -n 60 --no-pager\n' "$service" >&2
if [[ -n "$previous_release" ]]; then
  activate "$previous_release"
  sudo -n /usr/bin/systemctl restart "$service"
  wait_for_health
else
  sudo -n /usr/bin/systemctl stop "$service"
  unlink "$current"
fi
exit 1
