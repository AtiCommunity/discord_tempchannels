const test = require('node:test');
const assert = require('node:assert');
const { planVoiceUpdate } = require('../src/utils/voicePlanner');

const lobby = (id) => id === 'LOBBY';
const temps = new Set(['T1']);
const isTemp = (id) => temps.has(id);
const plan = (oldId, newId) =>
  planVoiceUpdate({ oldChannelId: oldId, newChannelId: newId, isLobby: lobby, isTemp });

test('ignore un changement d\'etat sans changement de salon (mute/deafen) dans le lobby', () => {
  assert.deepStrictEqual(plan('LOBBY', 'LOBBY'), { create: false, cleanupChannelId: null });
});

test('ignore un changement d\'etat sans changement de salon dans un salon temporaire', () => {
  assert.deepStrictEqual(plan('T1', 'T1'), { create: false, cleanupChannelId: null });
});

test('cree un salon quand on rejoint le lobby', () => {
  assert.deepStrictEqual(plan(null, 'LOBBY'), { create: true, cleanupChannelId: null });
});

test('nettoie le salon temporaire quitte', () => {
  assert.deepStrictEqual(plan('T1', null), { create: false, cleanupChannelId: 'T1' });
});

test('quitter un salon temporaire pour le lobby cree et nettoie', () => {
  assert.deepStrictEqual(plan('T1', 'LOBBY'), { create: true, cleanupChannelId: 'T1' });
});

test('ne nettoie jamais un salon non enregistre meme si le nom correspond', () => {
  assert.deepStrictEqual(plan('OTHER', null), { create: false, cleanupChannelId: null });
});
