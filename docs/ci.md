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

Aucune étiquette n'existe encore : le manifeste part de `0.0.0`. La Pull Request d'automatisation (#10) porte `Release-As: 1.0.0` en dernière ligne de sa description et du dernier de ses commits ; une fois fusionnée dans `main`, release-please lit ce pied dans le corps du commit et propose exactement 1.0.0. C'est ponctuel : **rien n'est écrit dans la configuration** (pas de `release-as`), donc rien à retirer et aucun risque de rester bloqué sur 1.0.0. Après la fusion de la Pull Request « release » (étiquette `v1.0.0`), la version suit les commits : `fix:` donne 1.0.x, `feat:` 1.x.0, `feat!:` une version majeure.

Fusionner la Pull Request d'automatisation en « squash » en gardant la description comme message du commit, ou en fusion simple : dans les deux cas le pied arrive dans l'historique de `main`. Vérifier que la Pull Request « release » annonce bien 1.0.0 avant de la fusionner.

Pour imposer une version : `Release-As: X.Y.Z` en dernière ligne de la description d'une Pull Request fusionnée en « squash ».

## Réglages à faire dans GitHub (par le propriétaire du dépôt)

- Settings > Actions > General > « Allow GitHub Actions to create and approve pull requests » : nécessaire à release-please.
- Règle de protection de `main` : exiger les vérifications `tests` et `megalinter`.

## Mettre à jour les actions

Les actions sont épinglées par empreinte de commit, avec la version en commentaire (zizmor l'exige). Pour en changer : `git ls-remote https://github.com/<dépôt>.git refs/tags/<version>`, puis remplacer l'empreinte et le commentaire.
