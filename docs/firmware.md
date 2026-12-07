# Firmware modules for ADV-emu

Write a JavaScript module that exports `setup(M5)`, `loop(M5)` or both. The emulator calls `setup` when the module starts and `loop` once per browser animation frame while it runs.

```js
export function setup(M5) {
  M5.Display.setTextColor(0xffff);
  M5.Display.println('Hello, Cardputer');
}

export function loop(M5) {
  if (M5.BtnA.wasPressed()) M5.Serial.println('G0 pressed');
}
```

## Load a module

Paste the code into the editor and press **Run**, or use **Open file** to load a `.js`, `.mjs` or `.zip` file. Put a self-contained `main.js` at the root of a ZIP. For code split across files, bundle it into one module before loading. Open modules from trusted sources, since the browser executes their JavaScript. [Examples](../firmware/examples/)

## M5 API

| API | Supported behavior |
| --- | --- |
| `M5.Display` | Draw RGB565 text and shapes on the 240 × 135 LCD |
| `M5.Keyboard` | Query held and changed keys with `isKeyPressed`, `wasKeyPressed`, `wasKeyReleased` and `keysState` |
| `M5.BtnA` and `M5.BtnB` | Check G0 and SIDE with `isPressed` and `wasPressed` |
| `M5.Speaker` | Play tones or PCM with `tone`, `beep`, `playRaw`, `queuedSeconds`, `stop` and `setVolume` |
| `M5.Sd` | Read, write, list and remove text records in browser storage |
| `M5.Serial` | Write to the serial console with `print` and `println` |
| `M5.millis()` | Read milliseconds since the page initialized the M5 API |
| `M5.IR.send(code)` | Log a simulated infrared send to the serial console |

See the [M5 adapter](../src/api/m5.js) and the [key layout](../src/board/cardputer-adv.js) for implementation details.

## Stream PCM audio

`M5.Speaker.playRaw(samples, length, sampleRate, stereo)` queues signed 16-bit samples from an `Int16Array`. It defaults to the full array, 44,100 Hz and mono. For stereo, interleave the left and right samples and pass their combined count as `length`. Supported sample rates range from 8,000 to 96,000 Hz.

The function copies the samples and returns `true` when it queues the block. It returns `false` for invalid input or when the block would take the queue past 250 ms. Use `queuedSeconds()` to maintain a small buffer and retry an audio block after space becomes available. At 22,050 Hz, a 128-sample block lasts about 5.8 ms, so a single animation frame can queue several blocks.

`setVolume()` uses a 0–1 scale. `stop()` cancels audio immediately. The app also clears pending sounds when the user stops, resets or starts a module. [PCM synthesizer example](../firmware/examples/pcm_synth.js)

## Port logic from Arduino

Keep state in `loop(M5)` and adapt the display and input calls to the simulator API. Schedule actions with `M5.millis()`. `M5.delay()` logs a warning and returns immediately. Check hardware timing, audio levels and physical peripherals on a Cardputer ADV.
