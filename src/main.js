import { BOARD } from './board/cardputer-adv.js';
import { Display } from './hw/display.js';
import { Keyboard } from './hw/keyboard.js';
import { Buttons } from './hw/buttons.js';
import { Speaker } from './hw/speaker.js';
import { Storage } from './hw/storage.js';
import { buildPeripherals } from './core/peripherals.js';
import './peripherals/index.js';
import { createM5 } from './api/m5.js';
import { loadFirmwareFromText, loadFirmwareFromFile } from './firmware/loader.js';
import { renderKeypad, bindMomentary } from './ui/keypad.js';

const $ = s => document.querySelector(s);
const logEl = $('#console');
function log(msg, newline = true) {
  logEl.textContent += msg + (newline ? '\n' : '');
  logEl.scrollTop = logEl.scrollHeight;
}

// ---- hardware ----
const display = new Display($('#screen'), BOARD.display.width, BOARD.display.height);
const keyboard = new Keyboard(); keyboard.bindDom();
const buttons = new Buttons(); buttons.bindDom();
const hw = {
  display, keyboard, buttons, log,
  speaker: new Speaker(),
  storage: new Storage(),
  extras: buildPeripherals({ log }),
};
const M5 = createM5(hw);
const keypad = renderKeypad($('#keypad'), keyboard);

bindMomentary($('#btn-g0'), () => buttons.set('G0', true), () => buttons.set('G0', false));
bindMomentary($('#btn-side'), () => buttons.set('SIDE', true), () => buttons.set('SIDE', false));
$('#board-info').textContent = `${BOARD.name} · ${BOARD.mcu} · ${BOARD.display.width}x${BOARD.display.height}`;

// ---- runner ----
let fw = null;
let running = false;

function fail(e) { running = false; log('✖ ' + (e?.stack || e)); }
function stop() { running = false; }
function start() {
  if (!fw) return log('Nenhum firmware carregado.');
  running = false;
  try {
    display.clear();
    fw.setup?.(M5);
    running = true;
    log('▶ rodando');
  } catch (e) { fail(e); }
}

// loop único do simulador: ~60 fps, roda loop() do firmware e atualiza entradas
function frame() {
  if (running) {
    try { fw.loop?.(M5); } catch (e) { fail(e); }
  }
  keyboard.update();
  buttons.update();
  keypad.sync();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- UI ----
async function loadSource(text, name) {
  try { fw = await loadFirmwareFromText(text); log(`carregado: ${name}`); start(); }
  catch (e) { fail(e); }
}

$('#run').onclick = () => loadSource($('#code').value, 'editor');
$('#stop').onclick = () => { stop(); log('■ parado'); };
$('#btn-reset').onclick = () => { stop(); display.clear(); if (fw) start(); };

$('#file').onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    if (/\.zip$/i.test(f.name)) {
      fw = await loadFirmwareFromFile(f);
    } else {
      const text = await f.text();
      $('#code').value = text;
      fw = await loadFirmwareFromText(text);
    }
    log(`carregado: ${f.name}`);
    start();
  } catch (err) { fail(err); }
  e.target.value = '';
};

const EXAMPLES = ['hello.js', 'keyboard_test.js', 'buttons_test.js', 'sound_test.js', 'storage_test.js'];
const sel = $('#examples');
for (const f of EXAMPLES) sel.append(new Option(f, f));
async function openExample(name) {
  const r = await fetch(`firmware/examples/${name}`);
  $('#code').value = await r.text();
}
sel.onchange = () => openExample(sel.value);
openExample(EXAMPLES[0]);
