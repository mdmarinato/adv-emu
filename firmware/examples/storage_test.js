export function setup(M5) {
  M5.Display.setTextSize(1);
  M5.Serial.println('arquivos: ' + (M5.Sd.list().join(', ') || '(vazio)'));
  M5.Serial.println('s = gravar, r = ler');
}

export function loop(M5) {
  const k = M5.Keyboard;
  if (k.wasKeyPressed('s')) {
    M5.Sd.write('/teste.txt', 'olá em ' + M5.millis() + 'ms');
    M5.Serial.println('gravado /teste.txt');
  }
  if (k.wasKeyPressed('r')) M5.Serial.println('lido: ' + M5.Sd.read('/teste.txt'));
}
