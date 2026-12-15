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
