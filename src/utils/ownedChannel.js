const { InteractionContextType, MessageFlags } = require('discord.js')
const { registry: defaultRegistry } = require('./tempChannelRegistry')

/** Resolves the temp channel the caller is in and owns, or explains why not. */
function getOwnedChannel (interaction, registry = defaultRegistry) {
  const channel = interaction.member && interaction.member.voice && interaction.member.voice.channel
  if (!channel || !registry.has(channel.id)) {
    return { error: 'Join your temporary channel first.' }
  }
  if (registry.getOwner(channel.id) !== interaction.member.id) {
    return { error: 'Only the owner of this channel can do that.' }
  }
  return { channel }
}

/**
 * Builds an owner-only command: `handle(interaction, channel, registry)` returns
 * the reply text. Guild-only, ephemeral replies.
 */
function defineOwnerCommand (data, handle) {
  data.setContexts(InteractionContextType.Guild)
  const run = async (interaction, registry = defaultRegistry) => {
    const { channel, error } = getOwnedChannel(interaction, registry)
    const content = error || await handle(interaction, channel, registry)
    await interaction.reply({ content, flags: MessageFlags.Ephemeral })
  }
  return { data, run, execute: (interaction) => run(interaction) }
}

/** Target must be another human currently in the channel. */
function getOtherMember (interaction, channel) {
  const target = interaction.options.getMember('user')
  if (!target || !channel.members.has(target.id)) return { error: 'That member is not in your channel.' }
  if (target.id === interaction.member.id) return { error: 'Pick someone other than yourself.' }
  if (target.user.bot) return { error: 'Pick a human member.' }
  return { target }
}

module.exports = { getOwnedChannel, defineOwnerCommand, getOtherMember }
