export function setup(M5) {
  M5.Display.setTextSize(2);
  M5.Display.setCursor(10, 30);
  M5.Display.println('Space = tone');
  M5.Display.setCursor(10, 70);
  M5.Display.println('G0 = beep');
}

export function loop(M5) {
  const k = M5.Keyboard;
  if (k.wasKeyPressed('space')) M5.Speaker.tone(880, 150);
  if (M5.BtnA.wasPressed()) M5.Speaker.beep();
}
