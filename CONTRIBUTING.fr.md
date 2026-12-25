# Contribuer

[English](CONTRIBUTING.md) · Français

Les tickets et les demandes de fusion sont les bienvenus, en anglais.

```shell
git clone https://github.com/netprogfr/temibox.git
cd temibox
bun install
bun run dev     # pages de test
bun run build   # dist/
```

## Un composant

`src/temibox/components/<nom>/` :

- `<nom>.css` : les styles, dans la couche `components`. Le commentaire en tête
  documente le balisage et les variantes ;
- `<nom>.ts` : importe le CSS, et contient le script s'il y en a un.

Ajoutez ensuite sa [page de test](docs/testing.fr.md).

## Règles

- Léger et découpé : un site ne charge que ce qu'il utilise. Ce qui est
  facultatif va dans une extension, pas dans le cœur.
- Accessible : clavier, focus, contraste, réduction des animations, couleurs
  forcées.
- Fonctionne en thème clair et sombre, et sur petit écran.
- Les messages de commit commencent par ADD, UP, FIX ou REMOVE.
- `dist/` est versionné : à livrer avec les sources.
