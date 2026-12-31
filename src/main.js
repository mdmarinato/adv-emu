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
import { bindBinaryRunner } from './ui/binary.js';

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
const touchKeypad = renderKeypad($('#touch-keypad'), keyboard, true);

const g0 = $('#btn-g0');
bindMomentary(g0, () => buttons.set('G0', true, 'board'), () => buttons.set('G0', false, 'board'));
const touchG0 = $('#touch-g0');
bindMomentary(touchG0, () => buttons.set('G0', true, 'touch'), () => buttons.set('G0', false, 'touch'));
$('#board-info').textContent = `${BOARD.mcu} · ${BOARD.display.width} × ${BOARD.display.height}`;

// ---- runner ----
let fw = null;
let running = false;
let loadRevision = 0;
const binary = bindBinaryRunner(display, stop);

function fail(e) { stop(); log('✖ ' + (e?.stack || e)); }
function stop() {
  loadRevision++;
  running = false;
  hw.speaker.stop();
}
function start() {
  if (!fw) return log('No firmware loaded.');
  stop();
  try {
    display.clear();
    fw.setup?.(M5);
    running = true;
    log('▶ Running');
  } catch (e) { fail(e); }
}

// Run the firmware loop and update inputs once per animation frame.
function frame() {
  if (running) {
    try { fw.loop?.(M5); } catch (e) { fail(e); }
  }
  if (binary.active()) {
    for (const key of keyboard.justPressedKeys()) binary.key(key);
    if (buttons.wasPressed('G0')) binary.pressG0();
  }
  keyboard.update();
  buttons.update();
  keypad.sync();
  touchKeypad.sync();
  g0.classList.toggle('on', buttons.isPressed('G0'));
  touchG0.classList.toggle('on', buttons.isPressed('G0'));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- UI ----
async function loadSource(text, name) {
  const revision = ++loadRevision;
  try {
    const module = await loadFirmwareFromText(text);
    if (revision !== loadRevision) return;
    fw = module;
    log(`Loaded: ${name}`);
    start();
  } catch (e) {
    if (revision === loadRevision) fail(e);
  }
}

$('#run').onclick = () => loadSource($('#code').value, 'editor');
$('#stop').onclick = () => { stop(); log('■ Stopped'); };
$('#touch-reset').onclick = $('#btn-reset').onclick = () => {
  if (binary.active()) binary.reset();
  else { stop(); display.clear(); if (fw) start(); }
};

$('#file').onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  cancelExample();
  e.target.value = '';
  const revision = ++loadRevision;
  try {
    const text = /\.zip$/i.test(f.name) ? null : await f.text();
    if (revision !== loadRevision) return;
    const module = text === null ? await loadFirmwareFromFile(f) : await loadFirmwareFromText(text);
    if (revision !== loadRevision) return;
    if (text !== null) $('#code').value = text;
    fw = module;
    log(`Loaded: ${f.name}`);
    start();
  } catch (err) {
    if (revision === loadRevision) fail(err);
  }
};

const EXAMPLES = ['hello.js', 'keyboard_test.js', 'buttons_test.js', 'sound_test.js', 'pcm_synth.js', 'storage_test.js'];
const sel = $('#examples');
for (const f of EXAMPLES) sel.append(new Option(f, f));
const editor = $('#code');
let exampleRevision = 0;
function cancelExample() {
  ++exampleRevision;
  $('#run').disabled = false;
  sel.selectedIndex = -1;
}
editor.addEventListener('input', () => {
  ++loadRevision;
  cancelExample();
});
async function openExample(name) {
  const revision = ++exampleRevision;
  ++loadRevision;
  $('#run').disabled = true;
  try {
    const response = await fetch(`firmware/examples/${name}`);
    if (!response.ok) throw Error(`HTTP ${response.status}`);
    const text = await response.text();
    if (revision === exampleRevision) editor.value = text;
  } catch (error) {
    if (revision !== exampleRevision) return;
    sel.selectedIndex = -1;
    log(`Could not open ${name}. ${error.message}. Editor unchanged.`);
  } finally {
    if (revision === exampleRevision) $('#run').disabled = false;
  }
}
sel.onchange = () => openExample(sel.value);
openExample(EXAMPLES[0]);
