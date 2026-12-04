const test = require('node:test')
const assert = require('node:assert')
const { registerCommands } = require('../src/utils/registerCommands')

test('awaits the REST call and returns once commands are registered', async () => {
  let done = false
  const rest = { put: async (route, opts) => { await null; done = true; assert.deepStrictEqual(opts.body, [{ name: 'help' }]) } }
  await registerCommands(rest, 'app-id', [{ name: 'help' }], { log: () => undefined, error: () => undefined })
  assert.strictEqual(done, true)
})

test('logs the error and does not throw when registration fails', async () => {
  const errors = []
  const rest = { put: async () => { throw new Error('boom') } }
  const ok = await registerCommands(rest, 'app-id', [], { log: () => undefined, error: (...a) => errors.push(a) })
  assert.strictEqual(ok, false)
  assert.strictEqual(errors.length, 1)
})

test('refuses to register without a CLIENT_ID', async () => {
  const errors = []
  const ok = await registerCommands({ put: async () => assert.fail('must not call') }, undefined, [], { log: () => undefined, error: (...a) => errors.push(a) })
  assert.strictEqual(ok, false)
  assert.strictEqual(errors.length, 1)
})
