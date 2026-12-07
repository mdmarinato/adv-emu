# Firmware modules for ADV-EMU

Export `setup(M5)`, `loop(M5)` or both from a JavaScript module.

```js
export function setup(M5) {
  M5.Display.println('Hello');
}

export function loop(M5) {
  if (M5.BtnA.wasPressed()) M5.Serial.println('G0 pressed');
}
```

Paste the module into the editor or open a `.js` or `.mjs` file. To load it from a ZIP, include a self-contained `main.js`. Load modules you trust, because the browser executes their JavaScript.

| API | Operations |
| --- | --- |
| `M5.Display` | Text, RGB565 colors, lines, rectangles and circles on the 240 × 135 display |
| `M5.Keyboard` | `isKeyPressed`, `wasKeyPressed`, `wasKeyReleased` and `keysState` |
| `M5.BtnA` and `M5.BtnB` | `isPressed` and `wasPressed` for G0 and SIDE |
| `M5.Speaker` | `tone`, `beep`, `playRaw`, `queuedSeconds`, `stop` and `setVolume` |
| `M5.Sd` | `write`, `read`, `exists`, `remove` and `list` using browser storage |
| `M5.Serial` | `print` and `println` in the console |
| `M5.millis()` | Milliseconds since the page initialized the M5 API |

See the [example modules](../firmware/examples/), [API implementation](../src/api/m5.js) and [keyboard layout](../src/board/cardputer-adv.js).

## Stream PCM audio

`M5.Speaker.playRaw(samples, length, sampleRate, stereo)` queues signed 16-bit PCM from an `Int16Array`. The default length is the full array, the default sample rate is 44,100 Hz, and the default channel layout is mono. For stereo, interleave the left and right samples and pass their combined count as `length`. The sample rate must be between 8,000 and 96,000 Hz.

The function copies the samples before returning, so the caller can reuse the array. It returns `false` for invalid parameters or when the block would extend the queue past 250 ms. Keep the unqueued block for a later frame on a full queue. Use `queuedSeconds()` to maintain a small playback buffer. At 22,050 Hz, a 128-sample block lasts about 5.8 ms, so one animation frame can enqueue several blocks.

`setVolume()` uses the simulator's 0–1 scale for tones and PCM. `M5.Speaker.stop()` cancels pending sounds. The simulator also clears audio when stopping, resetting or starting a firmware module. See [the FM example](../firmware/examples/pcm_synth.js).

## Port Arduino logic

Keep state handling in `loop(M5)` and map the display and keyboard calls to the simulated API. Use `M5.millis()` to schedule work. `M5.delay()` logs a warning and returns immediately. Test file reads and writes with `M5.Sd`, then check the port on a Cardputer ADV with the official library.

## Proposed improvements

- Support ZIP archives containing multiple modules and relative imports.
- Model the IMU through DeviceMotion and add a peripheral for the GPIO header.
- Import and export simulated microSD contents.
