const test = require('node:test')
const assert = require('node:assert')
const os = require('node:os')
const path = require('node:path')
const fs = require('node:fs')
const { TempChannelRegistry } = require('../src/utils/tempChannelRegistry')
const { getOwnedChannel } = require('../src/utils/ownedChannel')
const rename = require('../src/commands/channel/rename')
const limit = require('../src/commands/channel/limit')
const lock = require('../src/commands/channel/lock')
const unlock = require('../src/commands/channel/unlock')
const transfer = require('../src/commands/channel/transfer')
const kick = require('../src/commands/channel/kick')

const reg = () => new TempChannelRegistry(path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'oc-')), 'r.json'))

function setup ({ owner = 'owner', caller = 'owner', inChannel = true, temp = true, options = {} } = {}) {
  const registry = reg()
  const calls = []
  const members = new Map([['owner', { id: 'owner', displayName: 'Owner', user: { bot: false }, voice: { disconnect: async () => calls.push('disconnect owner') } }],
    ['u2', { id: 'u2', displayName: 'Bob', user: { bot: false }, voice: { disconnect: async () => calls.push(['disconnect', 'u2']) } }],
    ['bot', { id: 'bot', displayName: 'Bot', user: { bot: true }, voice: { disconnect: async () => undefined } }]])
  const channel = {
    id: 'c1',
    guild: { id: 'g1' },
    members,
    setName: async (n) => calls.push(['setName', n]),
    setUserLimit: async (n) => calls.push(['setUserLimit', n]),
    permissionOverwrites: {
      edit: async (id, o) => calls.push(['edit', id, o]),
      delete: async (id) => calls.push(['delete', id])
    }
  }
  if (temp) registry.add('c1', owner)
  const replies = []
  const interaction = {
    guild: { id: 'g1', roles: { everyone: { id: 'g1' } } },
    member: { id: caller, voice: { channel: inChannel ? channel : null } },
    options: {
      getString: (k) => options[k],
      getInteger: (k) => options[k],
      getMember: (k) => options[k]
    },
    reply: async (r) => replies.push(r)
  }
  return { registry, calls, replies, interaction, channel }
}

test('getOwnedChannel rejects callers outside voice, in other channels, or non-owners', () => {
  assert.ok(getOwnedChannel(setup({ inChannel: false }).interaction, setup().registry).error)
  const nonTemp = setup({ temp: false })
  assert.ok(getOwnedChannel(nonTemp.interaction, nonTemp.registry).error)
  const nonOwner = setup({ owner: 'u2' })
  assert.ok(getOwnedChannel(nonOwner.interaction, nonOwner.registry).error)
  const ok = setup()
  assert.strictEqual(getOwnedChannel(ok.interaction, ok.registry).channel.id, 'c1')
})

test('rename sets the channel name', async () => {
  const s = setup({ options: { name: 'Chill' } })
  await rename.run(s.interaction, s.registry)
  assert.deepStrictEqual(s.calls, [['setName', 'Chill']])
})

test('commands refuse non-owners without touching the channel', async () => {
  for (const cmd of [rename, limit, lock, unlock, transfer, kick]) {
    const s = setup({ owner: 'u2', options: { name: 'x', slots: 3, user: null } })
    await cmd.run(s.interaction, s.registry)
    assert.deepStrictEqual(s.calls, [])
    assert.strictEqual(s.replies.length, 1)
  }
})

test('limit sets the user limit', async () => {
  const s = setup({ options: { slots: 4 } })
  await limit.run(s.interaction, s.registry)
  assert.deepStrictEqual(s.calls, [['setUserLimit', 4]])
})

test('lock denies Connect to @everyone and unlock resets it', async () => {
  const a = setup()
  await lock.run(a.interaction, a.registry)
  assert.deepStrictEqual(a.calls, [['edit', 'g1', { Connect: false }]])
  const b = setup()
  await unlock.run(b.interaction, b.registry)
  assert.deepStrictEqual(b.calls, [['edit', 'g1', { Connect: null }]])
})

test('kick disconnects a member of the channel but not the owner nor outsiders', async () => {
  const s = setup()
  s.interaction.options.getMember = () => s.channel.members.get('u2')
  await kick.run(s.interaction, s.registry)
  assert.deepStrictEqual(s.calls, [['disconnect', 'u2']])

  const self = setup()
  self.interaction.options.getMember = () => self.channel.members.get('owner')
  await kick.run(self.interaction, self.registry)
  assert.deepStrictEqual(self.calls, [])

  const out = setup()
  out.interaction.options.getMember = () => ({ id: 'zzz', user: { bot: false } })
  await kick.run(out.interaction, out.registry)
  assert.deepStrictEqual(out.calls, [])
})

test('transfer hands ownership to a human member of the channel', async () => {
  const s = setup()
  s.interaction.options.getMember = () => s.channel.members.get('u2')
  await transfer.run(s.interaction, s.registry)
  assert.strictEqual(s.registry.getOwner('c1'), 'u2')
  assert.deepStrictEqual(s.calls[0], ['delete', 'owner'])
  assert.strictEqual(s.calls[1][0], 'edit')
  assert.strictEqual(s.calls[1][1], 'u2')
  assert.deepStrictEqual(s.calls[2], ['setName', 'Bob'])
})

test('transfer refuses bots, outsiders and yourself', async () => {
  for (const target of [(s) => s.channel.members.get('bot'), () => ({ id: 'zzz', user: { bot: false } }), (s) => s.channel.members.get('owner'), () => null]) {
    const s = setup()
    s.interaction.options.getMember = () => target(s)
    await transfer.run(s.interaction, s.registry)
    assert.strictEqual(s.registry.getOwner('c1'), 'owner')
    assert.deepStrictEqual(s.calls, [])
  }
})
