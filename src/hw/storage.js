// microSD simulado: arquivos em localStorage (chave com prefixo).
// Não é FAT real; serve pra testar leitura/escrita de config e logs.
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
