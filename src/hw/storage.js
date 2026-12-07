// Simulate microSD reads and writes with prefixed localStorage keys.
const PREFIX = 'adv-sd:';

export class Storage {
  write(path, data) {
    try { localStorage.setItem(PREFIX + path, String(data)); return true; }
    catch (e) { return false; }
  }
  read(path) { return localStorage.getItem(PREFIX + path); }
  exists(path) { return localStorage.getItem(PREFIX + path) !== null; }
  remove(path) { localStorage.removeItem(PREFIX + path); }
  list() {
    return Object.keys(localStorage).filter(k => k.startsWith(PREFIX)).map(k => k.slice(PREFIX.length));
  }
}
