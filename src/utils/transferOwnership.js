const { OWNER_OPTIONS } = require('./ownerPermissions')

/** Hands a temp channel over: registry, permission overwrites, and channel name. */
async function transferOwnership (channel, previousOwnerId, nextOwner, registry) {
  registry.setOwner(channel.id, nextOwner.id)
  await channel.permissionOverwrites.delete(previousOwnerId)
  await channel.permissionOverwrites.edit(nextOwner.id, OWNER_OPTIONS)
  await channel.setName(nextOwner.displayName)
}

module.exports = { transferOwnership }
