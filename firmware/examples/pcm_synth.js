const SAMPLE_RATE = 22050;
const BLOCK_SIZE = 128;
const BUFFER_TARGET = 0.05;
const TAU = 2 * Math.PI;
const NOTES = { a: 60, s: 62, d: 64, f: 65, g: 67, h: 69, j: 71, k: 72 };
const KEYS = Object.keys(NOTES);
const block = new Int16Array(BLOCK_SIZE);

let phase = 0;
let amplitude = 0;
let frequency = 0;

export function setup(M5) {
  phase = 0;
  amplitude = 0;
  frequency = 0;
  M5.Display.println('PCM FM synth');
  M5.Display.println('Play A S D F G H J K');
}

export function loop(M5) {
  const key = KEYS.find(key => M5.Keyboard.isKeyPressed(key));
  if (key) frequency = 440 * 2 ** ((NOTES[key] - 69) / 12);
  const step = TAU * frequency / SAMPLE_RATE;
  const target = key ? 0.3 : 0;

  while (M5.Speaker.queuedSeconds() < BUFFER_TARGET) {
    for (let i = 0; i < block.length; i++) {
      amplitude += (target - amplitude) * 0.005;
      block[i] = Math.sin(phase + 2 * Math.sin(phase * 2)) * amplitude * 32767;
      phase = (phase + step) % TAU;
    }
    if (!M5.Speaker.playRaw(block, block.length, SAMPLE_RATE)) break;
  }
}
