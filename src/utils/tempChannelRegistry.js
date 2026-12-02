const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_FILE = path.join(__dirname, '..', '..', 'data', 'tempchannels.json');

/** Registre persistant des salons crees par le bot : id du salon -> id du proprietaire. */
class TempChannelRegistry {
  constructor(file = DEFAULT_FILE) {
    this.file = file;
    this.map = new Map();
    this.load();
  }

  load() {
    try {
      const data = JSON.parse(fs.readFileSync(this.file, 'utf8'));
      this.map = new Map(Object.entries(data));
    } catch {
      this.map = new Map();
    }
  }

  save() {
    try {
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      fs.writeFileSync(this.file, JSON.stringify(Object.fromEntries(this.map)));
    } catch (error) {
      console.error('Unable to persist temp channel registry.', error);
    }
  }

  add(channelId, ownerId) {
    this.map.set(channelId, ownerId);
    this.save();
  }

  setOwner(channelId, ownerId) {
    if (this.map.has(channelId)) this.add(channelId, ownerId);
  }

  remove(channelId) {
    if (this.map.delete(channelId)) this.save();
  }

  has(channelId) {
    return this.map.has(channelId);
  }

  getOwner(channelId) {
    return this.map.get(channelId);
  }

  ids() {
    return [...this.map.keys()];
  }
}

module.exports = { TempChannelRegistry, registry: new TempChannelRegistry() };
