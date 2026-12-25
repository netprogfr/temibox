# Publier une version

[English](releasing.md) · Français

Un tag de version publie la bibliothèque sur
[Packagist](https://packagist.org/packages/netprogfr/temibox) :

1. `.github/workflows/release.yml` construit la bibliothèque ;
2. `packaging/publish-dist.sh` copie `dist/` à la racine du dépôt
   [temibox-dist](https://gitlab.com/netprogfr/temibox-dist), avec
   `packaging/composer.json`, et lui donne le même tag ;
3. Packagist surveille temibox-dist et ajoute la version.

temibox-dist est nécessaire car Drupal attend `core/` et `components/` à la
racine de `web/libraries/temibox`.

## Publier

```shell
bun run build
# Vérifier les pages de test (docs/testing.fr.md), mettre à jour les journaux des modifications, livrer dist/.
git tag 0.3.7
git push origin main 0.3.7
```

La bibliothèque est en début de développement : les versions sont
0.MINEURE.CORRECTIF (MINEURE : nouveautés ou ruptures, CORRECTIF :
corrections). Les anciennes versions ont été renumérotées : 3.6.0 devient
0.3.6. Une version déjà publiée est refusée.

## Mise en place (une fois)

- temibox-dist > Settings > Repository > Deploy keys : une clé SSH publique,
  avec le droit d'écriture.
- GitHub, temibox > Settings > Secrets and variables > Actions : la clé privée
  dans le secret `DIST_DEPLOY_KEY`.

## Essayer le script

```shell
git clone --bare https://gitlab.com/netprogfr/temibox-dist.git /tmp/dist.git
DIST_REPO=/tmp/dist.git packaging/publish-dist.sh 9.9.9
```
