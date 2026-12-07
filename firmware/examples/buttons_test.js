export function setup(M5) {
  M5.Display.setTextSize(2);
}

export function loop(M5) {
  const d = M5.Display;
  d.fillScreen(0);
  d.setCursor(4, 20); d.println(`G0:   ${M5.BtnA.isPressed() ? 'ON' : 'off'}`);
  d.setCursor(4, 60); d.println(`SIDE: ${M5.BtnB.isPressed() ? 'ON' : 'off'}`);
  if (M5.BtnA.wasPressed()) M5.Serial.println('G0 apertado');
}
