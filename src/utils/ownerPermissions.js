const { PermissionFlagsBits } = require('discord.js')

/**
 * Rights of a temp channel owner, applied as a per-channel overwrite only:
 * ManageChannels lets them rename, delete and set the user limit of that channel.
 */
const OWNER_ALLOW = [
  PermissionFlagsBits.ViewChannel,
  PermissionFlagsBits.Connect,
  PermissionFlagsBits.ManageChannels
]

/** Same rights, in the option-object form used by permissionOverwrites.edit(). */
const OWNER_OPTIONS = { ViewChannel: true, Connect: true, ManageChannels: true }

function ownerPermissionOverwrite (memberId) {
  return { id: memberId, allow: OWNER_ALLOW }
}

module.exports = { OWNER_ALLOW, OWNER_OPTIONS, ownerPermissionOverwrite }
