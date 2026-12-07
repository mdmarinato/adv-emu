import assert from 'node:assert/strict';
import test from 'node:test';
import { Speaker } from '../src/hw/speaker.js';

function setup(t) {
  const scheduled = [];
  const ctx = {
    currentTime: 1,
    state: 'running',
    createGain: () => ({ gain: {}, connect() {} }),
    createBuffer(channels, frames, sampleRate) {
      const data = Array.from({ length: channels }, () => new Float32Array(frames));
      return { sampleRate, getChannelData: channel => data[channel] };
    },
    createBufferSource() {
      return {
        connect() {},
        disconnect() {},
        start(time) {
          this.startTime = time;
          scheduled.push(this);
        },
        stop() {
          this.stopped = true;
        },
      };
    },
  };
  t.mock.method(ctx, 'createBuffer');
  const oldWindow = globalThis.window;
  globalThis.window = { AudioContext: class { constructor() { return ctx; } } };
  t.after(() => {
    if (oldWindow === undefined) delete globalThis.window;
    else globalThis.window = oldWindow;
  });
  return { speaker: new Speaker(), ctx, scheduled };
}

test('copies reusable PCM blocks and schedules them contiguously', t => {
  const { speaker, scheduled } = setup(t);
  const block = Int16Array.of(-32768, 16384, 0, -16384);
  assert.equal(speaker.playRaw(block, 4, 22050, true), true);
  block.fill(4096);
  assert.equal(speaker.playRaw(block, 4, 22050, true), true);

  const [first, second] = scheduled;
  assert.deepEqual([...first.buffer.getChannelData(0)], [-1, 0]);
  assert.deepEqual([...first.buffer.getChannelData(1)], [0.5, -0.5]);
  assert.equal(second.startTime, first.startTime + 2 / 22050);
});

test('rejects invalid and excess audio, then resumes after the queue drains', t => {
  const { speaker, ctx, scheduled } = setup(t);
  const block = new Int16Array(2205);
  assert.equal(speaker.playRaw(block, 2206, 22050), false);
  assert.equal(speaker.playRaw(block, 2205, 22050, true), false);
  assert.equal(ctx.createBuffer.mock.callCount(), 0);
  assert.equal(speaker.playRaw(block, block.length, 22050), true);
  assert.equal(speaker.playRaw(block, block.length, 22050), true);
  assert.equal(speaker.playRaw(block, block.length, 22050), false);
  assert.equal(ctx.createBuffer.mock.callCount(), 2);

  ctx.currentTime = 2;
  assert.equal(speaker.queuedSeconds(), 0);
  assert.equal(speaker.playRaw(block, block.length, 22050), true);
  assert.ok(scheduled[2].startTime > ctx.currentTime);
  speaker.stop();
  assert.ok(scheduled.every(source => source.stopped));
  assert.equal(speaker.queuedSeconds(), 0);
});
