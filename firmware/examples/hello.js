// Use the Arduino-style setup() and loop() lifecycle.
export function setup(M5) {
  const d = M5.Display;
  d.setTextColor(0xffff, 0);
  d.setTextSize(2);
  d.setCursor(10, 10);
  d.println('ADV-EMU ok');
}

export function loop(M5) {
  const d = M5.Display;
  d.setCursor(10, 60);
  d.print(`millis: ${M5.millis()}      `);
}
