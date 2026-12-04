const { SlashCommandBuilder } = require('discord.js')
const { defineOwnerCommand } = require('../../utils/ownedChannel')

module.exports = defineOwnerCommand(
  new SlashCommandBuilder().setName('unlock').setDescription('Let members join your temporary channel again.'),
  async (interaction, channel) => {
    await channel.permissionOverwrites.edit(channel.guild.id, { Connect: null })
    return 'Channel unlocked.'
  }
)
