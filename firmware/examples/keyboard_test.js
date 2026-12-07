export function setup(M5) {
  M5.Display.setTextSize(2);
}

export function loop(M5) {
  const d = M5.Display, k = M5.Keyboard;
  const st = k.keysState();
  d.fillScreen(0);
  d.setTextColor(0x07e0, 0);
  d.setCursor(4, 4); d.println('Teclas:');
  d.setTextColor(0xffff, 0);
  d.setCursor(4, 40); d.println(st.keys.join(' ') || '-');
  d.setCursor(4, 90); d.println(`shift: ${st.shift}`);
  if (k.wasKeyPressed('enter')) M5.Serial.println('enter apertado');
}
