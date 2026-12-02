const { ActivityType, Events } = require("discord.js");
const { registry } = require("../../utils/tempChannelRegistry");
const { sweepTempChannels } = require("../../utils/sweep");

module.exports = {
    name: Events.ClientReady,
    once: true,
    async execute(client) {
        client.user.setActivity("channels | /help", {
            type: ActivityType.Watching,
        });
        console.log(`Logged in as ${client.user.tag}!`);
        await sweepTempChannels(client, registry);
    },
};
