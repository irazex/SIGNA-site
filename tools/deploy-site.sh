#!/usr/bin/env bash
# Publishes the four React pages (index/menu/about/visit), their compiled
# bundles in js/, content.json, the PHP renderer, the shared Stories head/footer,
# the Stories list and post pages, the pizza page (pizza.php, lib/pizza/,
# assets/pizza/), src/styles.css, the admin with its analytics endpoint, the
# discovery files and .htaccess to signa.cafe, then reads everything back.
# Story posts have their own script: tools/deploy-stories.sh.
#
#   tools/deploy-site.sh
#
# Upload bundles, templates and PHP dependencies before .htaccess starts routing
# requests to the renderer. Restore the previous .htaccess if that check fails.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

FTP_HOST="ftp://atlas.multihost.cloud/signa.cafe"
FTP_USER="aqq17894"
CRED_FILE="${SIGNA_FTP_CRED_FILE:-$HOME/.razex-creds/signa-ftp.txt}"
SITE="https://signa.cafe"
PAGES=(index.html menu.html about.html visit.html)

[ -f "$CRED_FILE" ] || { echo "missing FTP password file: $CRED_FILE" >&2; exit 1; }
FTP_CRED="$FTP_USER:$(cat "$CRED_FILE")"

# Prod must be a commit everyone can see: deploy = rsync-style overwrite, and
# what is not in origin/main cannot be rolled back to.
[ -z "$(git status --porcelain)" ] || { echo "working tree is dirty - commit first" >&2; exit 1; }
git fetch -q origin
[ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] || { echo "HEAD is not origin/main - push or pull first" >&2; exit 1; }
node tools/build-js.mjs --check
node tools/build-pizza.mjs --check

up() {
  local local_path="$1" remote_path="${2:-$1}"
  # IPv4 only, as in deploy-stories.sh: on 26.11.2026 three uploads hung on
  # connection timeouts of 4-7 minutes each before the retries got through.
  curl -4 -sS --ftp-create-dirs --max-time 120 --retry 3 --retry-all-errors \
       -T "$local_path" "$FTP_HOST/$remote_path" --user "$FTP_CRED"
  echo "  uploaded $local_path"
}
code() { curl -sS -o /dev/null -w '%{http_code}' --max-time 30 "$1" || echo 000; }

echo "deploying site to signa.cafe"
for photo in assets/place/*.webp; do
  up "$photo"
  if ! curl -fsS --max-time 60 "$SITE/$photo" | cmp -s "$photo" -; then
    echo "  $photo: live photo differs from the release" >&2
    exit 1
  fi
done
for f in js/*.js; do up "$f"; done
# Pizza layers: 37 files, 1.5 MB. Send only what differs from the live copy.
for f in assets/pizza/*.webp assets/og/pizza.jpg; do
  curl -fsS --max-time 60 "$SITE/$f" 2>/dev/null | cmp -s "$f" - || up "$f"
done

BACKUP="$(mktemp -d)/htaccess.prod"
curl -4 -sS --max-time 60 --retry 3 --retry-all-errors "$FTP_HOST/.htaccess" --user "$FTP_CRED" -o "$BACKUP"
up content.json
for p in "${PAGES[@]}"; do up "$p"; done
up src/site.jsx
up src/styles.css
for f in lib/pizza/*; do up "$f"; done
# Helpers first: pizza.php, stories.php and story.php call functions defined in lib/stories.php.
up lib/stories.php
up pizza.php
up stories.php
up story.php
up main-page.php
up sitemap.php
up llms.php
# Admin: the endpoint before the screen that reads it, admin.php last (it links the JSX by ?v=).
up analytics.php
up src/admin.jsx
up admin.php
up .htaccess
for u in / '/?lang=ru' '/menu.html?lang=id' /stories /pizza '/pizza?lang=id' /admin /sitemap.xml /llms.txt /js/core.js; do
  c=$(code "$SITE$u")
  case "$c" in
    2*|3*) ;;
    *) echo "  $u answered $c after .htaccess - restoring the previous one" >&2
       curl -4 -sS --max-time 120 --retry 3 --retry-all-errors -T "$BACKUP" "$FTP_HOST/.htaccess" --user "$FTP_CRED"
       exit 1 ;;
  esac
done

echo "read-back"
fail=0
for p in "${PAGES[@]}"; do
  path="/$p"
  [ "$p" != index.html ] || path=/
  live=$(curl -fsS --max-time 30 "$SITE$path")
  for v in $(grep -o 'js/[a-z]*\.js?v=[0-9a-f]*' "$p"); do
    printf '%s' "$live" | grep -q "$v" || { echo "  $p: live page does not link $v" >&2; fail=1; }
  done
  for lang in ru id; do
    localized=$(curl -fsS --max-time 30 "$SITE$path?lang=$lang")
    [[ "$localized" == *"<html lang=\"$lang\">"* ]] || { echo "  $path: $lang HTML missing" >&2; fail=1; }
    [[ "$localized" == *"rel=\"canonical\" href=\"$SITE$path?lang=$lang\""* ]] || { echo "  $path: $lang canonical missing" >&2; fail=1; }
  done
done
for lang in en ru id; do
  url="$SITE/pizza"; [ "$lang" = en ] || url="$url?lang=$lang"
  live=$(curl -fsS --max-time 30 "$url")
  [[ "$live" == *"<html lang=\"$lang\">"* ]] || { echo "  /pizza: $lang HTML missing" >&2; fail=1; }
  [[ "$live" == *"rel=\"canonical\" href=\"$url\""* ]] || { echo "  /pizza: $lang canonical missing" >&2; fail=1; }
  v=$(grep -o '/js/pizza.js?v=[0-9a-f]*' lib/pizza/meta.json)
  [[ "$live" == *"$v"* ]] || { echo "  /pizza: $lang page does not link $v" >&2; fail=1; }
done
remote=$(curl -sS --compressed --max-time 60 "$SITE/src/styles.css" | shasum | cut -c1-40)
[ "$remote" = "$(shasum < src/styles.css | cut -c1-40)" ] || { echo "  src/styles.css: live copy differs" >&2; fail=1; }
POST=$(node -e 'const s = require("./data/stories.json"); const t = new Date().toISOString().slice(0, 10); const p = s.posts.find((p) => p.date <= t && p.en); console.log(p ? p.slug : "")')
for u in /stories /stories/ru ${POST:+/stories/$POST}; do
  c=$(code "$SITE$u"); [ "$c" = 200 ] || { echo "  $u answered $c after lib/stories.php" >&2; fail=1; }
done
# The visitor counter (st_track) must be on every PHP page, or the admin loses them.
for u in /pizza /stories ${POST:+/stories/$POST}; do
  live=$(curl -fsS --max-time 30 "$SITE$u" || true)
  [[ "$live" == *"'/track.php'"* ]] || { echo "  $u: visitor counter missing" >&2; fail=1; }
done
# PHP sources and the admin JSX are not served as text: compare them over FTP.
for f in lib/stories.php pizza.php stories.php story.php analytics.php src/admin.jsx admin.php; do
  curl -4 -sS --max-time 60 --retry 3 --retry-all-errors "$FTP_HOST/$f" --user "$FTP_CRED" | cmp -s "$f" - \
    || { echo "  $f: host copy differs" >&2; fail=1; }
done
for f in js/*.js content.json; do
  remote=$(curl -sS --compressed --max-time 60 "$SITE/$f" | shasum | cut -c1-40)
  [ "$remote" = "$(shasum < "$f" | cut -c1-40)" ] || { echo "  $f: live copy differs" >&2; fail=1; }
done
hdr=$(curl -sS -D - -o /dev/null -H 'Accept-Encoding: gzip' "$SITE/js/core.js")
printf '%s' "$hdr" | grep -qi '^content-encoding: gzip' || { echo "  js/core.js is not compressed" >&2; fail=1; }
printf '%s' "$hdr" | grep -qi '^cache-control: .*immutable' || { echo "  js/core.js is not cached as immutable" >&2; fail=1; }
[ "$fail" = 0 ] && echo "done" || exit 1
