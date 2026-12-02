const test = require('node:test');
const assert = require('node:assert');
const { planVoiceUpdate } = require('../src/utils/voicePlanner');

const lobby = (id) => id === 'LOBBY';
const temps = new Set(['T1']);
const isTemp = (id) => temps.has(id);
const plan = (oldId, newId) =>
  planVoiceUpdate({ oldChannelId: oldId, newChannelId: newId, isLobby: lobby, isTemp });

test('ignores a state change without a channel change (mute/deafen) in the lobby', () => {
  assert.deepStrictEqual(plan('LOBBY', 'LOBBY'), { create: false, cleanupChannelId: null });
});

test('ignores a state change without a channel change in a temp channel', () => {
  assert.deepStrictEqual(plan('T1', 'T1'), { create: false, cleanupChannelId: null });
});

test('creates a channel when joining the lobby', () => {
  assert.deepStrictEqual(plan(null, 'LOBBY'), { create: true, cleanupChannelId: null });
});

test('cleans up the temp channel that was left', () => {
  assert.deepStrictEqual(plan('T1', null), { create: false, cleanupChannelId: 'T1' });
});

test('moving from a temp channel to the lobby creates and cleans up', () => {
  assert.deepStrictEqual(plan('T1', 'LOBBY'), { create: true, cleanupChannelId: 'T1' });
});

test('never cleans up an unregistered channel even if the name matches', () => {
  assert.deepStrictEqual(plan('OTHER', null), { create: false, cleanupChannelId: null });
});
