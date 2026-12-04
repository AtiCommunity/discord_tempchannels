# TempChannels

Bot Discord (discord.js 14, Node 22, CommonJS) qui crée des salons vocaux temporaires et les supprime quand ils sont vides.

## Git

- Dépôt : `AtiCommunity/discord_tempchannels`.
- Ne pas développer sur `main`. Une branche par sujet : `feat/…`, `fix/…`, `docs/…`, `chore/…`, `ci/…`, `test/…`, `refactor/…`, en minuscules avec des tirets.
- Commits et titres de Pull Request au format Conventional Commits (`feat(voice): …`, `fix(ci): …`) : release-please en déduit la version.
- Après chaque fusion, supprimer les branches devenues inutiles (distantes et locales).

## Règles

- Communiquer en français.
- Ne jamais écrire le jeton du bot ni un identifiant d'accès dans un fichier versionné, un journal ou la conversation : ils passent par `.env` (voir `.env.example`).
- Développement piloté par les tests (`node --test`).
- Vérifications automatiques et versions : `docs/ci.md`.

## Commandes

- `npm test` : essais (`node --test test/*.test.js`).
- `npm run lint` : ESLint (logique seulement ; le formatage est vérifié par MegaLinter).
- `npm start` / `npm run dev` : lancer le bot (exige `.env`).
- `docker compose up -d --build` : lancer en conteneur.
