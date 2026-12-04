const { Routes } = require('discord.js')

/** Registers the global application commands and reports the real outcome. */
async function registerCommands (rest, clientId, commands, logger = console) {
  if (!clientId) {
    logger.error('CLIENT_ID is missing: application commands were not registered.')
    return false
  }
  try {
    logger.log('Started refreshing application commands.')
    await rest.put(Routes.applicationCommands(clientId), { body: commands })
    logger.log('Successfully reloaded application commands.')
    return true
  } catch (error) {
    logger.error('Unable to register application commands.', error)
    return false
  }
}

module.exports = { registerCommands }
