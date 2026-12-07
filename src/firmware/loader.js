// Carrega firmware em JS. Formato: export function setup(M5) {} e export function loop(M5) {}
// Aceita .js (um arquivo) ou .zip com main.js dentro (um arquivo só, por ora).

export async function loadFirmwareFromText(src) {
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  let mod;
  try { mod = await import(/* @vite-ignore */ url); }
  finally { URL.revokeObjectURL(url); }
  if (!mod.setup && !mod.loop) throw new Error('o firmware precisa exportar setup(M5) e/ou loop(M5)');
  return mod;
}

export async function loadFirmwareFromFile(file) {
  if (/\.zip$/i.test(file.name)) return loadFirmwareFromZip(file);
  return loadFirmwareFromText(await file.text());
}

async function loadFirmwareFromZip(file) {
  await ensureJSZip();
  const zip = await window.JSZip.loadAsync(file);
  const entry = zip.file(/(^|\/)main\.js$/i)[0];
  if (!entry) throw new Error('o zip precisa ter um main.js (com setup/loop)');
  return loadFirmwareFromText(await entry.async('string'));
}

function ensureJSZip() {
  if (window.JSZip) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    s.onload = resolve;
    s.onerror = () => reject(new Error('falha ao carregar JSZip'));
    document.head.append(s);
  });
}
