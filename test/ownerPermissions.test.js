const test = require('node:test')
const assert = require('node:assert')
const { PermissionFlagsBits } = require('discord.js')
const { ownerPermissionOverwrite, OWNER_ALLOW } = require('../src/utils/ownerPermissions')

test('owner overwrite targets the member and allows ManageChannels', () => {
  const ow = ownerPermissionOverwrite('u1')
  assert.strictEqual(ow.id, 'u1')
  assert.ok(ow.allow.includes(PermissionFlagsBits.ManageChannels))
  assert.deepStrictEqual(ow.allow, OWNER_ALLOW)
})

test('owner overwrite grants nothing beyond the channel-scoped rights', () => {
  const ow = ownerPermissionOverwrite('u1')
  assert.ok(!ow.allow.includes(PermissionFlagsBits.Administrator))
  assert.ok(!ow.allow.includes(PermissionFlagsBits.ManageRoles))
  assert.strictEqual(ow.deny, undefined)
})
