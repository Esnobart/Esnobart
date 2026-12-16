#!/usr/bin/env bash
set -euo pipefail
fail() { echo "$*" >&2; exit 1; }
[[ $(id -u) == 0 ]] || fail 'Root required'
mapfile -t matches < <(docker ps -q --filter label=com.docker.compose.service=web --filter publish=443)
[[ ${#matches[@]} == 1 ]] || fail 'Expected exactly one Compose web container publishing 443'
web=${matches[0]}
inside() { docker exec "$web" "$@"; }
[[ $(inside printenv SITE_DOMAIN) == moonfox.store ]] || fail 'Unexpected web service'
cfg=$(docker inspect -f '{{range .Mounts}}{{if eq .Destination "/etc/caddy/Caddyfile"}}{{.Source}}{{end}}{{end}}' "$web")
[[ -f "$cfg" && ! -L "$cfg" ]] || fail 'Expected a bind-mounted Caddyfile'
docker inspect -f '{{range .Mounts}}{{println .Destination}}{{end}}' "$web" | grep -Fxq /data || fail 'Missing persistent Caddy data volume'
inside caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
curl -fsS --max-time 10 --resolve moonfox.store:443:127.0.0.1 https://moonfox.store/ -o /dev/null
base=/opt/esnobart
mkdir -p -m 700 "$base"
cd "$base"
exec 9>deploy.lock
flock -n 9 || fail 'Another deployment is running'
[[ $1 != check ]] || exit 0
[[ $1 =~ ^[a-f0-9]{64}$ ]] || fail 'Invalid release ID'
echo "$1  $1.tar.gz" | sha256sum -c -
release=$(mktemp -d "$base/release.XXXXXXXX")
root=/data/esnobart/${release##*/}
inside mkdir -p "$root"
docker exec -i "$web" tar xzf - -C "$root" < "$1.tar.gz"
inside test -s "$root/index.html"
cp "$cfg" "$release/before"
sed '/^# BEGIN ESNOBART$/,/^# END ESNOBART$/d' "$cfg" > "$release/next"
if grep -q '^# BEGIN ESNOBART$' "$cfg"; then
  [[ $(grep -cx '# BEGIN ESNOBART' "$cfg") == 1 && $(grep -cx '# END ESNOBART' "$cfg") == 1 ]] || fail 'Invalid deployment markers'
fi
if grep -Fiq esnobart.com "$release/next"; then fail 'Existing unmanaged domain configuration'; fi
cat >> "$release/next" <<EOF
# BEGIN ESNOBART
esnobart.com {
    root * $root
    encode zstd gzip
    header Cache-Control "no-cache"
    header /assets/* Cache-Control "public, max-age=31536000, immutable"
    file_server
}
www.esnobart.com {
    redir https://esnobart.com{uri} permanent
}
# END ESNOBART
EOF
docker exec -i "$web" caddy validate --config - --adapter caddyfile < "$release/next"
cmp -s "$cfg" "$release/before" || fail 'Caddyfile changed during deployment'
reload() { inside caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile; }
rollback() {
  echo 'Restoring the previous Caddyfile' >&2
  cat "$release/before" > "$cfg"
  reload
}
# Preserve the inode of the single-file bind mount.
trap rollback EXIT
cat "$release/next" > "$cfg"
reload
curl -fsS --max-time 10 --resolve moonfox.store:443:127.0.0.1 https://moonfox.store/ -o /dev/null
trap - EXIT
echo "Configuration loaded. Backup in $release/before"
rm -- "$1.tar.gz"
if curl -fsS --retry 3 --retry-all-errors --max-time 10 https://esnobart.com/ | cmp - <(inside cat "$root/index.html"); then
  echo 'Verified the public HTTPS homepage.'
else
  echo 'Public HTTPS not verified. Check DNS and Caddy certificate logs.' >&2
  exit 2
fi
