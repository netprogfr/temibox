# Releasing

English · [Français](releasing.fr.md)

A version tag publishes the library on
[Packagist](https://packagist.org/packages/netprogfr/temibox):

1. `.github/workflows/release.yml` builds the library;
2. `packaging/publish-dist.sh` copies `dist/` to the root of the
   [temibox-dist](https://gitlab.com/netprogfr/temibox-dist) repository, with
   `packaging/composer.json`, and tags it with the same version;
3. Packagist watches temibox-dist and adds the version.

temibox-dist is needed because Drupal expects `core/` and `components/` at the
root of `web/libraries/temibox`.

## Publish a version

```shell
bun run build
# Check the test pages (docs/testing.md), update CHANGELOG.md, commit dist/.
git tag 0.3.7
git push origin main 0.3.7
```

The library is in early development: versions are 0.MINOR.PATCH (MINOR:
features or breaking changes, PATCH: fixes). The former versions were
renumbered: 3.6.0 is now 0.3.6. A version already published is
refused.

## Setup (once)

- temibox-dist > Settings > Repository > Deploy keys: a public SSH key, with
  write permissions.
- GitHub, temibox > Settings > Secrets and variables > Actions: the private key
  in the `DIST_DEPLOY_KEY` secret.

## Try the script

```shell
git clone --bare https://gitlab.com/netprogfr/temibox-dist.git /tmp/dist.git
DIST_REPO=/tmp/dist.git packaging/publish-dist.sh 9.9.9
```
