const { ChannelType, Events } = require('discord.js')
const config = require('../../../config.json')
const { registry: defaultRegistry } = require('../../utils/tempChannelRegistry')
const { planVoiceUpdate } = require('../../utils/voicePlanner')
const { OWNER_OPTIONS, ownerPermissionOverwrite } = require('../../utils/ownerPermissions')

async function createTempChannel (guild, member, registry, cfg) {
  const category = guild.channels.cache.find(
    (channel) => channel.name === cfg.Category && channel.type === ChannelType.GuildCategory
  )
  const created = await guild.channels.create({
    name: member.displayName,
    type: ChannelType.GuildVoice,
    parent: category,
    permissionOverwrites: [ownerPermissionOverwrite(member.id)]
  })
  registry.add(created.id, member.id)
  try {
    await member.voice.setChannel(created)
  } catch (error) {
    // The member left voice (or the move failed): do not leave an orphan channel.
    console.error('Unable to move member to their temp channel.', error)
    await created.delete().catch(console.error)
    registry.remove(created.id)
  }
}

async function cleanupTempChannel (oldState, registry) {
  const channel = oldState.channel
  if (!channel) return
  if (channel.members.size === 0) {
    await channel.delete().catch(console.error)
    registry.remove(channel.id)
    return
  }
  if (registry.getOwner(channel.id) === oldState.member.id) {
    const nextOwner = channel.members.first()
    registry.setOwner(channel.id, nextOwner.id)
    // Hand the channel rights over: revoke the previous owner, grant the new one.
    await channel.permissionOverwrites.delete(oldState.member.id).catch(console.error)
    await channel.permissionOverwrites.edit(nextOwner.id, OWNER_OPTIONS).catch(console.error)
    await channel.setName(nextOwner.displayName).catch(console.error)
  }
}

async function handleVoiceStateUpdate (oldState, newState, registry = defaultRegistry, cfg = config) {
  const { guild } = newState
  const plan = planVoiceUpdate({
    oldChannelId: oldState.channelId,
    newChannelId: newState.channelId,
    isLobby: (id) => {
      const channel = guild.channels.cache.get(id)
      return Boolean(channel) && channel.name === cfg.Channel &&
        channel.parent && channel.parent.name === cfg.Category
    },
    isTemp: (id) => registry.has(id)
  })

  if (plan.create) await createTempChannel(guild, newState.member, registry, cfg)
  if (plan.cleanupChannelId) await cleanupTempChannel(oldState, registry)
}

module.exports = {
  name: Events.VoiceStateUpdate,
  async execute (oldState, newState) {
    try {
      await handleVoiceStateUpdate(oldState, newState)
    } catch (error) {
      console.error(error)
    }
  },
  handleVoiceStateUpdate
}
