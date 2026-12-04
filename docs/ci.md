# Automatisations GitHub

## Vérifications de chaque Pull Request vers `main` (`.github/workflows/ci.yml`)

| Vérification | Contenu |
|---|---|
| `tests` | `npm run lint` (ESLint) puis `npm test` |
| `megalinter` | MegaLinter, saveur javascript, configuré par `.mega-linter.yml` ; bloquant, sans correction automatique |

La CI n'appelle jamais Discord et n'utilise aucun secret (jeton automatique de GitHub seulement). Les rapports de MegaLinter sont gardés 7 jours en artefacts.

En local : `npm run lint`, `npm test`.

## Versions et notes (`.github/workflows/release.yml`, release-please)

À chaque fusion dans `main`, release-please met à jour une Pull Request « release » : prochaine version, notes ajoutées à `CHANGELOG.md`, versions de `package.json` et de `config.json` (`Version`). **L'étiquette `vX.Y.Z` et la Release GitHub n'existent qu'une fois cette Pull Request fusionnée, par vous.**

La version se déduit des commits (Conventional Commits) : `fix:` donne un correctif, `feat:` une version mineure, `feat!:` ou un pied `BREAKING CHANGE:` une version majeure. Les types `test`, `chore`, `ci` et `style` n'apparaissent pas dans les notes. 
### Première release : 1.0.0

Aucune étiquette n'existe encore : le manifeste part de `0.0.0` et `release-please-config.json` contient `"release-as": "1.0.0"`, pour que la première Pull Request « release » propose exactement 1.0.0. **Après la fusion de cette Pull Request (et la création de `v1.0.0`), retirer `release-as` de la configuration** (Pull Request `chore(release): …`) : tant qu'il y reste, release-please proposerait 1.0.0 à chaque fois au lieu d'incrémenter. Ensuite, la version suit les commits depuis `v1.0.0` : `fix:` donne 1.0.x, `feat:` 1.x.0, `feat!:` une version majeure.

Pour imposer une version : `Release-As: X.Y.Z` en dernière ligne de la description d'une Pull Request fusionnée en « squash ».

## Réglages à faire dans GitHub (par le propriétaire du dépôt)

- Settings > Actions > General > « Allow GitHub Actions to create and approve pull requests » : nécessaire à release-please.
- Règle de protection de `main` : exiger les vérifications `tests` et `megalinter`.

## Mettre à jour les actions

Les actions sont épinglées par empreinte de commit, avec la version en commentaire (zizmor l'exige). Pour en changer : `git ls-remote https://github.com/<dépôt>.git refs/tags/<version>`, puis remplacer l'empreinte et le commentaire.
