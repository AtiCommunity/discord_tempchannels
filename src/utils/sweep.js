const UNKNOWN_CHANNEL = 10003;

/** Deletes registered channels that are empty (or already gone); run at startup. */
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
