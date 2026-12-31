import assert from 'node:assert/strict';
import test from 'node:test';
import { createM5 } from '../src/api/m5.js';
import { Buttons } from '../src/hw/buttons.js';
import { Keyboard } from '../src/hw/keyboard.js';
import { BOARD } from '../src/board/cardputer-adv.js';
import * as buttonsDemo from '../firmware/examples/buttons_test.js';
import * as soundDemo from '../firmware/examples/sound_test.js';

test('F1 drives G0 and F2 stays available to the host', () => {
  const target = new EventTarget();
  const buttons = new Buttons();
  buttons.bindDom(target);
  function send(type, code) {
    return target.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code }));
  }
  assert.deepEqual(BOARD.buttons, ['G0']);
  assert.equal(send('keydown', 'F2'), true);
  assert.equal(buttons.isPressed('G0'), false);
  assert.equal(send('keydown', 'F1'), false);
  assert.equal(buttons.wasPressed('G0'), true);
  buttons.update();
  assert.equal(buttons.wasPressed('G0'), false);
  assert.equal(buttons.isPressed('G0'), true);
  send('keyup', 'F1');
  assert.equal(buttons.isPressed('G0'), false);
});

test('button and sound demos use G0 and Space through the board adapter', () => {
  const buttons = new Buttons(), keyboard = new Keyboard();
  const lines = [], sounds = [];
  const M5 = createM5({
    buttons, keyboard, log: text => lines.push(text),
    display: { setTextSize() {}, setCursor() {}, fillScreen() {}, println: text => lines.push(text) },
    speaker: { beep: () => sounds.push('beep'), tone: hz => sounds.push(hz) },
  });
  assert.equal('BtnB' in M5, false);
  buttonsDemo.setup(M5);
  soundDemo.setup(M5);
  buttons.set('G0', true);
  buttonsDemo.loop(M5);
  soundDemo.loop(M5);
  buttons.update();
  keyboard.press('space');
  soundDemo.loop(M5);
  assert.ok(lines.includes('G0:   ON'));
  assert.ok(lines.includes('G0 pressed'));
  assert.deepEqual(sounds, ['beep', 880]);
});

test('G0 releases when focus moves to an editor or window loses focus', () => {
  const handlers = new Map();
  const host = { addEventListener: (type, fn) => handlers.set(type, fn) };
  const buttons = new Buttons();
  buttons.bindDom(host);
  const send = (type, inField = false) => handlers.get(type)?.({
    code: 'F1', target: { closest: () => inField }, preventDefault() {},
  });
  send('keydown');
  send('keyup', true);
  assert.equal(buttons.isPressed('G0'), false);
  send('keydown');
  send('blur');
  assert.equal(buttons.isPressed('G0'), false);
});

test('fast key and G0 taps retain their edge until the next frame', () => {
  const keyboard = new Keyboard(), buttons = new Buttons();
  keyboard.press('a'); keyboard.release('a');
  buttons.set('G0', true); buttons.set('G0', false);
  assert.equal(keyboard.isPressed('a'), false);
  assert.equal(keyboard.wasPressed('a'), true);
  assert.equal(keyboard.wasReleased('a'), true);
  assert.deepEqual(keyboard.justPressedKeys(), ['a']);
  assert.equal(buttons.wasPressed('G0'), true);
  keyboard.update(); buttons.update();
  assert.equal(keyboard.wasPressed('a'), false);
  assert.equal(keyboard.wasReleased('a'), false);
  assert.equal(buttons.wasPressed('G0'), false);
});

test('releasing one G0 input preserves the other held input', () => {
  const buttons = new Buttons();
  buttons.set('G0', true, 'pointer');
  buttons.set('G0', true, 'F1');
  buttons.set('G0', false, 'F1');
  assert.equal(buttons.isPressed('G0'), true);
  buttons.set('G0', false, 'pointer');
  assert.equal(buttons.isPressed('G0'), false);
});
