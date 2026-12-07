// Load a JavaScript firmware module that exports setup(M5), loop(M5), or both.
// Accept a standalone .js or .mjs module, or a ZIP containing main.js.

export async function loadFirmwareFromText(src) {
  const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  let mod;
  try { mod = await import(/* @vite-ignore */ url); }
  finally { URL.revokeObjectURL(url); }
  if (!mod.setup && !mod.loop) throw new Error('Firmware must export setup(M5), loop(M5), or both.');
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
  if (!entry) throw new Error('The ZIP must contain a main.js module.');
  return loadFirmwareFromText(await entry.async('string'));
}

function ensureJSZip() {
  if (window.JSZip) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    s.onload = resolve;
    s.onerror = () => reject(new Error('Could not load JSZip.'));
    document.head.append(s);
  });
}
