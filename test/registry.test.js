const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { TempChannelRegistry } = require('../src/utils/tempChannelRegistry');

const tmpFile = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'reg-')), 'sub', 'r.json');

test('adds, reads and removes a channel', () => {
  const reg = new TempChannelRegistry(tmpFile());
  reg.add('c1', 'u1');
  assert.strictEqual(reg.has('c1'), true);
  assert.strictEqual(reg.getOwner('c1'), 'u1');
  reg.remove('c1');
  assert.strictEqual(reg.has('c1'), false);
});

test('persists to disk and reloads', () => {
  const file = tmpFile();
  new TempChannelRegistry(file).add('c1', 'u1');
  const reloaded = new TempChannelRegistry(file);
  assert.strictEqual(reloaded.getOwner('c1'), 'u1');
});

test('a corrupted file yields an empty registry', () => {
  const file = tmpFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, '{pas du json');
  assert.deepStrictEqual(new TempChannelRegistry(file).ids(), []);
});

test('setOwner changes the owner', () => {
  const reg = new TempChannelRegistry(tmpFile());
  reg.add('c1', 'u1');
  reg.setOwner('c1', 'u2');
  assert.strictEqual(reg.getOwner('c1'), 'u2');
});
