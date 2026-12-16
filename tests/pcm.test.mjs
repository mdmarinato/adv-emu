import assert from 'node:assert/strict';
import test from 'node:test';
import { decodePCM } from '../src/hw/pcm.js';

test('UART playback preserves legacy and signed samples in order', () => {
  const out = new Float32Array(512);
  decodePCM(['80'.repeat(255) + 'ff', '0080ffff0000ff7f'.repeat(64)], out);
  assert.deepEqual([...out.slice(254,260)], [0, 127/128, -1, -1/32768, 0, 32767/32768]);
});
