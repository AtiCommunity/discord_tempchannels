const { SlashCommandBuilder } = require('discord.js')
const { defineOwnerCommand, getOtherMember } = require('../../utils/ownedChannel')

module.exports = defineOwnerCommand(
  new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Disconnect a member from your temporary channel.')
    .addUserOption((o) => o.setName('user').setDescription('Member to disconnect').setRequired(true)),
  async (interaction, channel) => {
    const { target, error } = getOtherMember(interaction, channel)
    if (error) return error
    await target.voice.disconnect()
    return `${target.displayName} was disconnected.`
  }
)
