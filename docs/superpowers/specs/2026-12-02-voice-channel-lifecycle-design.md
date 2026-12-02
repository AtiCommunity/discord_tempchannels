# Cycle de vie des salons temporaires : design court

## Intention
Corriger les bugs 1 à 3 de la revue : le bot identifie les salons par leur nom, réagit à
tous les changements d'état vocal (mute, deafen...), et laisse des salons orphelins.

## Objectifs
- Le bot ne supprime ou ne renomme que les salons qu'il a créés (registre d'identifiants).
- Seuls les vrais changements de salon déclenchent une action.
- Aucun salon orphelin : échec du déplacement => suppression ; nettoyage des salons vides au démarrage.

## Non-objectifs
Config par serveur, permissions du créateur, anti-spam, refonte de `/setup` et de `main.js`.

## Approches considérées
1. Corriger sur place avec des garde-fous (sans registre) : reste fragile, le nom reste la clé.
2. **Registre persistant (id salon -> id propriétaire) + planificateur pur testable (choisi).**
3. Base SQLite : trop lourd pour ce besoin.

## Design (mes choix, à corriger si besoin)
- `src/utils/tempChannelRegistry.js` : Map persistée en JSON (`data/tempchannels.json`, ignoré par git).
- `src/utils/voicePlanner.js` : fonction pure `planVoiceUpdate` => `{ create, cleanupChannelId }`.
- `src/utils/sweep.js` : `sweepTempChannels` supprime les salons enregistrés vides ou disparus.
- Le salon d'accueil reste trouvé par nom dans la catégorie configurée (hors périmètre).
- Si le propriétaire part et que d'autres restent : propriété transférée + renommage.
