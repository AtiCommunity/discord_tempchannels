const UNKNOWN_CHANNEL = 10003;

/** Supprime les salons enregistres vides (ou deja disparus) ; a lancer au demarrage. */
async function sweepTempChannels(client, registry) {
  for (const id of registry.ids()) {
    try {
      const channel = await client.channels.fetch(id);
      if (!channel || channel.members.size === 0) {
        if (channel) await channel.delete('TempChannels: empty channel cleanup');
        registry.remove(id);
      }
    } catch (error) {
      if (error.code === UNKNOWN_CHANNEL) registry.remove(id);
      else console.error(`Sweep failed for channel ${id}.`, error);
    }
  }
}

module.exports = { sweepTempChannels };
