/**
 * Decides what to do for a voice state change.
 * Pure function: depends on neither discord.js nor the network.
 */
function planVoiceUpdate({ oldChannelId, newChannelId, isLobby, isTemp }) {
  if (oldChannelId === newChannelId) {
    return { create: false, cleanupChannelId: null };
  }
  return {
    create: Boolean(newChannelId) && isLobby(newChannelId),
    cleanupChannelId: oldChannelId && isTemp(oldChannelId) ? oldChannelId : null,
  };
}

module.exports = { planVoiceUpdate };
