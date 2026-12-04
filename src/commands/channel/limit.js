const { SlashCommandBuilder } = require('discord.js')
const { defineOwnerCommand } = require('../../utils/ownedChannel')

module.exports = defineOwnerCommand(
  new SlashCommandBuilder()
    .setName('limit')
    .setDescription('Set the user limit of your temporary channel.')
    .addIntegerOption((o) => o.setName('slots').setDescription('Number of places (0 = no limit)').setRequired(true).setMinValue(0).setMaxValue(99)),
  async (interaction, channel) => {
    const slots = interaction.options.getInteger('slots')
    await channel.setUserLimit(slots)
    return slots === 0 ? 'User limit removed.' : `User limit set to **${slots}**.`
  }
)
