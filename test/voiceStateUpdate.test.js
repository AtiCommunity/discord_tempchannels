const test = require('node:test')
const { Collection, PermissionFlagsBits } = require('discord.js')
const assert = require('node:assert')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')
const { TempChannelRegistry } = require('../src/utils/tempChannelRegistry')
const { handleVoiceStateUpdate } = require('../src/events/voiceStateUpdate/voiceStateUpdate')

const reg = () => new TempChannelRegistry(path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'vs-')), 'r.json'))
const cfg = { Category: 'CAT', Channel: 'LOBBY' }

function world () {
  const log = { created: [], deleted: [], renamed: [], perms: [], opts: [] }
  const category = { id: 'cat', name: 'CAT', type: 4 }
  const lobby = { id: 'lobby', name: 'LOBBY', type: 2, parent: category, members: new Collection() }
  const channels = new Collection([['cat', category], ['lobby', lobby]])
  const guild = {
    channels: {
      cache: channels,
      create: async (opts) => {
        const ch = {
          id: `new${log.created.length}`,
          ...opts,
          members: new Collection(),
          delete: async () => log.deleted.push(`new${log.created.length - 1}`),
          setName: async (n) => log.renamed.push(n)
        }
        log.created.push(opts.name)
        log.opts.push(opts)
        channels.set(ch.id, ch)
        return ch
      }
    }
  }
  return { log, guild, lobby }
}
const permsMock = (log) => ({
  edit: async (id, p) => log.perms.push(['edit', id, p]),
  delete: async (id) => log.perms.push(['delete', id])
})
const member = (id, name, inVoice = true, failMove = false) => ({
  id,
  displayName: name,
  user: { displayName: `global-${name}` },
  voice: { channelId: inVoice ? 'lobby' : null, setChannel: async () => { if (failMove) throw new Error('not connected') } }
})

test('muting in the lobby creates no channel', async () => {
  const { guild, lobby, log } = world()
  const m = member('u1', 'Ann')
  await handleVoiceStateUpdate({ channel: lobby, channelId: 'lobby', guild, member: m }, { channel: lobby, channelId: 'lobby', guild, member: m }, reg(), cfg)
  assert.deepStrictEqual(log.created, [])
})

test('joining the lobby creates and registers a channel', async () => {
  const { guild, lobby, log } = world()
  const r = reg()
  const m = member('u1', 'Ann')
  await handleVoiceStateUpdate({ channel: null, channelId: null, guild, member: m }, { channel: lobby, channelId: 'lobby', guild, member: m }, r, cfg)
  assert.deepStrictEqual(log.created, ['Ann'])
  assert.strictEqual(r.getOwner('new0'), 'u1')
})

test('move failure: the created channel is deleted (no orphan)', async () => {
  const { guild, lobby, log } = world()
  const r = reg()
  const m = member('u1', 'Ann', true, true)
  await handleVoiceStateUpdate({ channel: null, channelId: null, guild, member: m }, { channel: lobby, channelId: 'lobby', guild, member: m }, r, cfg)
  assert.deepStrictEqual(log.deleted, ['new0'])
  assert.strictEqual(r.has('new0'), false)
})

test('an unregistered channel named like the member is never deleted', async () => {
  const { guild, log } = world()
  const stranger = { id: 'x', name: 'general', members: new Collection(), delete: async () => log.deleted.push('x') }
  const m = member('u1', 'general')
  await handleVoiceStateUpdate({ channel: stranger, channelId: 'x', guild, member: m }, { channel: null, channelId: null, guild, member: m }, reg(), cfg)
  assert.deepStrictEqual(log.deleted, [])
})

test('owner leaves, another stays: ownership transferred and channel renamed', async () => {
  const { guild, log } = world()
  const r = reg()
  r.add('t1', 'u1')
  const other = member('u2', 'Bob')
  const t1 = { id: 't1', name: 'Ann', members: new Collection([['u2', other]]), delete: async () => log.deleted.push('t1'), setName: async (n) => log.renamed.push(n), permissionOverwrites: permsMock(log) }
  const m = member('u1', 'Ann')
  await handleVoiceStateUpdate({ channel: t1, channelId: 't1', guild, member: m }, { channel: null, channelId: null, guild, member: m }, r, cfg)
  assert.deepStrictEqual(log.renamed, ['Bob'])
  assert.strictEqual(r.getOwner('t1'), 'u2')
})

test('last member leaves: channel deleted and removed from the registry', async () => {
  const { guild, log } = world()
  const r = reg()
  r.add('t1', 'u1')
  const t1 = { id: 't1', name: 'Ann', members: new Collection(), delete: async () => log.deleted.push('t1') }
  const m = member('u1', 'Ann')
  await handleVoiceStateUpdate({ channel: t1, channelId: 't1', guild, member: m }, { channel: null, channelId: null, guild, member: m }, r, cfg)
  assert.deepStrictEqual(log.deleted, ['t1'])
  assert.strictEqual(r.has('t1'), false)
})

test('created channel grants the owner ManageChannels on that channel only', async () => {
  const { guild, lobby, log } = world()
  const m = member('u1', 'Ann')
  await handleVoiceStateUpdate({ channel: null, channelId: null, guild, member: m }, { channel: lobby, channelId: 'lobby', guild, member: m }, reg(), cfg)
  const overwrites = log.opts[0].permissionOverwrites
  assert.strictEqual(overwrites.length, 1)
  assert.strictEqual(overwrites[0].id, 'u1')
  assert.ok(overwrites[0].allow.includes(PermissionFlagsBits.ManageChannels))
})

test('ownership transfer removes old owner rights and grants the new owner', async () => {
  const { guild, log } = world()
  const r = reg()
  r.add('t1', 'u1')
  const other = member('u2', 'Bob')
  const t1 = { id: 't1', name: 'Ann', members: new Collection([['u2', other]]), delete: async () => {}, setName: async () => {}, permissionOverwrites: permsMock(log) }
  const m = member('u1', 'Ann')
  await handleVoiceStateUpdate({ channel: t1, channelId: 't1', guild, member: m }, { channel: null, channelId: null, guild, member: m }, r, cfg)
  assert.deepStrictEqual(log.perms.map(([op, id]) => [op, id]), [['delete', 'u1'], ['edit', 'u2']])
})

test('a permission failure during transfer does not block the rename', async () => {
  const { guild, log } = world()
  const r = reg()
  r.add('t1', 'u1')
  const other = member('u2', 'Bob')
  const failing = { edit: async () => { throw new Error('Missing Permissions') }, delete: async () => { throw new Error('Missing Permissions') } }
  const t1 = { id: 't1', name: 'Ann', members: new Collection([['u2', other]]), delete: async () => {}, setName: async (n) => log.renamed.push(n), permissionOverwrites: failing }
  const m = member('u1', 'Ann')
  await handleVoiceStateUpdate({ channel: t1, channelId: 't1', guild, member: m }, { channel: null, channelId: null, guild, member: m }, r, cfg)
  assert.deepStrictEqual(log.renamed, ['Bob'])
  assert.strictEqual(r.getOwner('t1'), 'u2')
})
