export function setup(M5) {
  M5.Display.setTextSize(1);
  M5.Serial.println('Files: ' + (M5.Sd.list().join(', ') || '(empty)'));
  M5.Serial.println('S = write, R = read');
}

export function loop(M5) {
  const k = M5.Keyboard;
  if (k.wasKeyPressed('s')) {
    M5.Sd.write('/teste.txt', 'Hello at ' + M5.millis() + 'ms');
    M5.Serial.println('Saved test file.');
  }
  if (k.wasKeyPressed('r')) M5.Serial.println('Read: ' + M5.Sd.read('/teste.txt'));
}
