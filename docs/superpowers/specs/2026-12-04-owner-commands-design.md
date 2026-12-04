# Owner slash commands (design)

## Intent
Let the owner of a temp voice channel manage it with slash commands, which also fills the bot profile "Commands" section. Requested and approved by Antoine: `/rename`, `/limit`, `/lock`, `/unlock`, `/transfer`, `/kick`.

## Goals / non-goals
- Goals: owner-only control of their own temp channel; ephemeral, guild-only replies; `/help` lists the new commands.
- Non-goals: persistence changes, admin override, dashboards.

## Approaches
1. One file per command + shared `ownedChannel` guard (chosen: matches existing `commands/<folder>/<name>.js` loader, small testable units).
2. Single `/channel <subcommand>` command (rejected: Antoine's list is flat, and top-level commands show better in the profile).

## Design
- `utils/ownedChannel.js`: resolves the caller's voice channel and checks it is registered and owned by the caller; returns `{channel}` or `{error}` (message).
- Commands in `src/commands/channel/`: rename (1-100 chars), limit (0-99, 0 = no limit), lock/unlock (`@everyone` Connect deny / reset), transfer (target must be a non-bot member in the channel), kick (target must be in the channel, not the owner; disconnects them).
- `utils/transferOwnership.js`: registry owner swap + overwrite handover (same rules as PR 11 owner hand-off) + rename to the new owner's display name (my call, consistent with the automatic hand-off).
- Depends on PR 11 (`ownerPermissions`); branch is stacked on it.
