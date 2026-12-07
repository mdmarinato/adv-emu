// The M5 object exposes the simulated peripherals to firmware.
// Check the official M5Cardputer or M5Unified API when porting C++ code.
export function createM5(hw) {
  const t0 = performance.now();
  const kb = hw.keyboard, bt = hw.buttons;
  let warnedDelay = false;

  const M5 = {
    Display: hw.display,
    Keyboard: {
      isKeyPressed: k => kb.isPressed(k),
      wasKeyPressed: k => kb.wasPressed(k),
      wasKeyReleased: k => kb.wasReleased(k),
      keysState: () => ({
        keys: kb.pressedKeys(),
        word: kb.pressedKeys().filter(k => k.length === 1),
        shift: kb.isShift(),
      }),
    },
    BtnA: { isPressed: () => bt.isPressed('G0'), wasPressed: () => bt.wasPressed('G0') },
    BtnB: { isPressed: () => bt.isPressed('SIDE'), wasPressed: () => bt.wasPressed('SIDE') },
    Speaker: hw.speaker,
    Sd: hw.storage,
    Serial: {
      println: (...a) => hw.log(a.join(' ')),
      print: (...a) => hw.log(a.join(' '), false),
    },
    millis: () => Math.floor(performance.now() - t0),
    delay: ms => {
      if (!warnedDelay) { hw.log(`[Warning] Use millis() for timing. delay(${ms}) returns immediately.`); warnedDelay = true; }
    },
    ...hw.extras,
  };
  M5.M5Cardputer = M5;
  return M5;
}
