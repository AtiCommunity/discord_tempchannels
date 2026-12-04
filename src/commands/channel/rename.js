const { SlashCommandBuilder } = require('discord.js')
const { defineOwnerCommand } = require('../../utils/ownedChannel')

module.exports = defineOwnerCommand(
  new SlashCommandBuilder()
    .setName('rename')
    .setDescription('Rename your temporary channel.')
    .addStringOption((o) => o.setName('name').setDescription('New channel name').setRequired(true).setMinLength(1).setMaxLength(100)),
  async (interaction, channel) => {
    const name = interaction.options.getString('name')
    await channel.setName(name)
    return `Channel renamed to **${name}**.`
  }
)
