/**
 * Decide ce qu'il faut faire pour un changement d'etat vocal.
 * Fonction pure : ne depend ni de discord.js ni du reseau.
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
