# Temp channel lifecycle: short design

## Intent
Fix three bugs found in the review: the bot identifies channels by name, reacts to every
voice state change (mute, deafen), and leaves orphan channels behind.

## Goals
- Only rename or delete channels the bot created (registry of channel ids).
- Only real channel changes trigger an action.
- No orphan channels: failed move deletes the new channel; empty channels are swept on startup.

## Non-goals
Per-guild config, creator permissions, anti-spam, `/setup` and `main.js` rework.

## Approaches considered
1. Patch in place with guards, no registry: still fragile, the name stays the key.
2. **Persistent registry (channel id to owner id) plus a pure, testable planner (chosen).**
3. SQLite database: too heavy for this need.

## Design (my calls, open to correction)
- `src/utils/tempChannelRegistry.js`: Map persisted as JSON (`data/temp-channels.json`, git-ignored).
- `src/utils/voicePlanner.js`: pure function `planVoiceUpdate` returning `{ create, cleanupChannelId }`.
- `src/utils/sweep.js`: `sweepTempChannels` deletes registered channels that are empty or gone.
- The lobby channel is still found by name inside the configured category (out of scope).
- If the owner leaves while others stay: ownership moves to a remaining member and the channel is renamed.
