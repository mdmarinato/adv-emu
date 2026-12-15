import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import test from 'node:test';
import { setup, loop } from '../firmware/examples/hello.js';

test('all bundled examples export a firmware entry point', async () => {
  const folder = new URL('../firmware/examples/', import.meta.url);
  const examples = (await readdir(folder)).filter(name => name.endsWith('.js'));
  assert.ok(examples.length >= 6);
  for (const name of examples) {
    const mod = await import(new URL(name, folder));
    assert.ok(typeof mod.setup === 'function' || typeof mod.loop === 'function', name);
  }
});

test('the first example prints the greeting and elapsed time', () => {
  const lines = [];
  const M5 = {
    millis: () => 123,
    Display: {
      setTextColor() {}, setTextSize() {}, setCursor() {},
      println: text => lines.push(text),
      print: text => lines.push(text.trim()),
    },
  };
  setup(M5);
  loop(M5);
  assert.deepEqual(lines, ['ADV-emu ok', 'millis: 123']);
});
