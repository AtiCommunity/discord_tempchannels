const test = require('node:test');
const { Collection } = require('discord.js');
const assert = require('node:assert');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');
const { TempChannelRegistry } = require('../src/utils/tempChannelRegistry');
const { handleVoiceStateUpdate } = require('../src/events/voiceStateUpdate/voiceStateUpdate');

const reg = () => new TempChannelRegistry(path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'vs-')), 'r.json'));
const cfg = { Category: 'CAT', Channel: 'LOBBY' };

function world() {
  const log = { created: [], deleted: [], renamed: [] };
  const category = { id: 'cat', name: 'CAT', type: 4 };
  const lobby = { id: 'lobby', name: 'LOBBY', type: 2, parent: category, members: new Collection() };
  const channels = new Collection([['cat', category], ['lobby', lobby]]);
  const guild = {
    channels: {
      cache: channels,
      create: async (opts) => {
        const ch = {
          id: `new${log.created.length}`, ...opts,
          members: new Collection(),
          delete: async () => log.deleted.push(`new${log.created.length - 1}`),
          setName: async (n) => log.renamed.push(n),
        };
        log.created.push(opts.name);
        channels.set(ch.id, ch);
        return ch;
      },
    },
  };
  return { log, guild, lobby };
}
const member = (id, name, inVoice = true, failMove = false) => ({
  id, user: { displayName: name },
  voice: { channelId: inVoice ? 'lobby' : null, setChannel: async () => { if (failMove) throw new Error('not connected'); } },
});

test('mute dans le lobby ne cree aucun salon', async () => {
  const { guild, lobby, log } = world();
  const m = member('u1', 'Ann');
  await handleVoiceStateUpdate({ channel: lobby, channelId: 'lobby', guild, member: m }, { channel: lobby, channelId: 'lobby', guild, member: m }, reg(), cfg);
  assert.deepStrictEqual(log.created, []);
});

test('rejoindre le lobby cree et enregistre un salon', async () => {
  const { guild, lobby, log } = world();
  const r = reg();
  const m = member('u1', 'Ann');
  await handleVoiceStateUpdate({ channel: null, channelId: null, guild, member: m }, { channel: lobby, channelId: 'lobby', guild, member: m }, r, cfg);
  assert.deepStrictEqual(log.created, ['Ann']);
  assert.strictEqual(r.getOwner('new0'), 'u1');
});

test('echec du deplacement : le salon cree est supprime (pas d\'orphelin)', async () => {
  const { guild, lobby, log } = world();
  const r = reg();
  const m = member('u1', 'Ann', true, true);
  await handleVoiceStateUpdate({ channel: null, channelId: null, guild, member: m }, { channel: lobby, channelId: 'lobby', guild, member: m }, r, cfg);
  assert.deepStrictEqual(log.deleted, ['new0']);
  assert.strictEqual(r.has('new0'), false);
});

test('un salon non enregistre portant le nom du membre n\'est jamais supprime', async () => {
  const { guild, log } = world();
  const stranger = { id: 'x', name: 'general', members: new Collection(), delete: async () => log.deleted.push('x') };
  const m = member('u1', 'general');
  await handleVoiceStateUpdate({ channel: stranger, channelId: 'x', guild, member: m }, { channel: null, channelId: null, guild, member: m }, reg(), cfg);
  assert.deepStrictEqual(log.deleted, []);
});

test('le proprietaire part, un autre reste : propriete transferee et salon renomme', async () => {
  const { guild, log } = world();
  const r = reg();
  r.add('t1', 'u1');
  const other = member('u2', 'Bob');
  const t1 = { id: 't1', name: 'Ann', members: new Collection([['u2', other]]), delete: async () => log.deleted.push('t1'), setName: async (n) => log.renamed.push(n) };
  const m = member('u1', 'Ann');
  await handleVoiceStateUpdate({ channel: t1, channelId: 't1', guild, member: m }, { channel: null, channelId: null, guild, member: m }, r, cfg);
  assert.deepStrictEqual(log.renamed, ['Bob']);
  assert.strictEqual(r.getOwner('t1'), 'u2');
});

test('le dernier membre part : salon supprime et retire du registre', async () => {
  const { guild, log } = world();
  const r = reg();
  r.add('t1', 'u1');
  const t1 = { id: 't1', name: 'Ann', members: new Collection(), delete: async () => log.deleted.push('t1') };
  const m = member('u1', 'Ann');
  await handleVoiceStateUpdate({ channel: t1, channelId: 't1', guild, member: m }, { channel: null, channelId: null, guild, member: m }, r, cfg);
  assert.deepStrictEqual(log.deleted, ['t1']);
  assert.strictEqual(r.has('t1'), false);
});
