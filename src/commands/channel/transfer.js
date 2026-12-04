const { SlashCommandBuilder } = require('discord.js')
const { defineOwnerCommand, getOtherMember } = require('../../utils/ownedChannel')
const { transferOwnership } = require('../../utils/transferOwnership')

module.exports = defineOwnerCommand(
  new SlashCommandBuilder()
    .setName('transfer')
    .setDescription('Give your temporary channel to another member inside it.')
    .addUserOption((o) => o.setName('user').setDescription('New owner').setRequired(true)),
  async (interaction, channel, registry) => {
    const { target, error } = getOtherMember(interaction, channel)
    if (error) return error
    await transferOwnership(channel, interaction.member.id, target, registry)
    return `${target.displayName} is now the owner of this channel.`
  }
)
