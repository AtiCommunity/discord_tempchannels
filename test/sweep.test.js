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

test('supprime les salons enregistres vides et garde ceux occupes', async () => {
  const deleted = [];
  const mk = (id, size) => ({ id, members: { size }, delete: async () => deleted.push(id) });
  const r = reg();
  r.add('empty', 'u'); r.add('busy', 'u');
  await sweepTempChannels(fakeClient({ empty: mk('empty', 0), busy: mk('busy', 2) }), r);
  assert.deepStrictEqual(deleted, ['empty']);
  assert.strictEqual(r.has('empty'), false);
  assert.strictEqual(r.has('busy'), true);
});

test('retire du registre un salon qui n\'existe plus', async () => {
  const r = reg();
  r.add('gone', 'u');
  await sweepTempChannels(fakeClient({}), r);
  assert.strictEqual(r.has('gone'), false);
});

test('une erreur inattendue garde l\'entree et ne fait pas planter le nettoyage', async () => {
  const r = reg();
  r.add('x', 'u');
  const client = { channels: { fetch: async () => { throw new Error('reseau'); } } };
  await sweepTempChannels(client, r);
  assert.strictEqual(r.has('x'), true);
});
