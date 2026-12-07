export function setup(M5) {
  M5.Display.setTextSize(2);
  M5.Display.setCursor(10, 50);
  M5.Display.println('Space = tone');
}

export function loop(M5) {
  const k = M5.Keyboard;
  if (k.wasKeyPressed('space')) M5.Speaker.tone(880, 150);
  if (M5.BtnB.wasPressed()) M5.Speaker.beep();
}
