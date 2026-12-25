#!/usr/bin/env bash
# Publishes dist/ as a new version of the temibox-dist repository, watched by
# Packagist (package netprogfr/temibox).
#
#   packaging/publish-dist.sh 0.3.7
#
# Run by .github/workflows/release.yml after the build. DIST_REPO replaces the
# target repository (to try the script on a local clone).
set -euo pipefail

VERSION="${1:?Usage: publish-dist.sh <version>}"
VERSION="${VERSION#v}"
DIST_REPO="${DIST_REPO:-git@gitlab.com:netprogfr/temibox-dist.git}"
SOURCE="${GITHUB_SHA:-$(git rev-parse HEAD)}"

if ! [[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.]+)?$ ]]; then
  echo "Not a version: $VERSION" >&2
  exit 1
fi

cd "$(dirname "$0")/.."
for file in dist/core/core.min.css dist/core/core.min.js dist/core/alpine.min.js LICENSE; do
  test -s "$file" || { echo "Missing: $file (run the build first)" >&2; exit 1; }
done

OUT="$(mktemp -d)"
trap 'rm -rf "$OUT"' EXIT
git clone --quiet "$DIST_REPO" "$OUT"
if git -C "$OUT" rev-parse --quiet --verify "refs/tags/$VERSION" >/dev/null; then
  echo "Version $VERSION is already published" >&2
  exit 1
fi
git -C "$OUT" checkout --quiet -B main

# The contents of dist/ at the root of the package (old files are removed).
rsync -a --delete --exclude .git dist/ "$OUT/"
cp packaging/composer.json packaging/README.md packaging/README.fr.md LICENSE "$OUT/"

cd "$OUT"
git config user.name "Temibox CI"
git config user.email "temibox-ci@users.noreply.github.com"
git add -A
git commit --quiet --allow-empty -m "Release ${VERSION} (from ${SOURCE:0:8})"
git tag -a "$VERSION" -m "Temibox ${VERSION}"
# Both or nothing.
git push --atomic origin main "refs/tags/$VERSION"
echo "Published: $VERSION"
