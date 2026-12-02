const test = require('node:test');
const assert = require('node:assert');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');
const { TempChannelRegistry } = require('../src/utils/tempChannelRegistry');
const { sweepTempChannels } = require('../src/utils/sweep');

const reg = () => new TempChannelRegistry(path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'sw-')), 'r.json'));

const fakeClient = (channels) => ({
  channels: {
    fetch: async (id) => {
      if (!(id in channels)) {
        const err = new Error('Unknown Channel');
        err.code = 10003;
        throw err;
      }
      return channels[id];
    },
  },
});

test('deletes empty registered channels and keeps busy ones', async () => {
  const deleted = [];
  const mk = (id, size) => ({ id, members: { size }, delete: async () => deleted.push(id) });
  const r = reg();
  r.add('empty', 'u'); r.add('busy', 'u');
  await sweepTempChannels(fakeClient({ empty: mk('empty', 0), busy: mk('busy', 2) }), r);
  assert.deepStrictEqual(deleted, ['empty']);
  assert.strictEqual(r.has('empty'), false);
  assert.strictEqual(r.has('busy'), true);
});

test('removes from the registry a channel that no longer exists', async () => {
  const r = reg();
  r.add('gone', 'u');
  await sweepTempChannels(fakeClient({}), r);
  assert.strictEqual(r.has('gone'), false);
});

test('an unexpected error keeps the entry and does not crash the sweep', async () => {
  const r = reg();
  r.add('x', 'u');
  const client = { channels: { fetch: async () => { throw new Error('network'); } } };
  await sweepTempChannels(client, r);
  assert.strictEqual(r.has('x'), true);
});
