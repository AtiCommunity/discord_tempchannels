const { SlashCommandBuilder } = require('discord.js')
const { defineOwnerCommand } = require('../../utils/ownedChannel')

module.exports = defineOwnerCommand(
  new SlashCommandBuilder().setName('lock').setDescription('Prevent new members from joining your temporary channel.'),
  async (interaction, channel) => {
    await channel.permissionOverwrites.edit(channel.guild.id, { Connect: false })
    return 'Channel locked. Members already inside can stay.'
  }
)
