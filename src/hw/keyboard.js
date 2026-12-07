// Teclado de 56 teclas. Estado por nome de tecla (ver KEY_LAYOUT).
// Mapeia por e.code (posição física), então AZERTY/QWERTY dão a mesma tecla de posição.
const CODE_MAP = {
  Backspace: 'del', Enter: 'enter', NumpadEnter: 'enter', Space: 'space', Tab: 'tab',
  ShiftLeft: 'shift', ShiftRight: 'shift', ControlLeft: 'ctrl', ControlRight: 'ctrl',
  AltLeft: 'alt', AltRight: 'alt', MetaLeft: 'opt', MetaRight: 'opt', Escape: 'fn',
  Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']',
  Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/',
};

export function codeToKey(code) {
  if (CODE_MAP[code]) return CODE_MAP[code];
  const m = /^Key([A-Z])$/.exec(code) || /^Digit(\d)$/.exec(code);
  return m ? m[1].toLowerCase() : null;
}

export class Keyboard {
  constructor() { this.down = new Set(); this.prev = new Set(); }

  press(name) { this.down.add(name); }
  release(name) { this.down.delete(name); }

  // chamado UMA vez por frame, depois do loop() do firmware
  update() { this.prev = new Set(this.down); }

  isPressed(name) { return this.down.has(name); }
  wasPressed(name) { return this.down.has(name) && !this.prev.has(name); }
  wasReleased(name) { return !this.down.has(name) && this.prev.has(name); }
  pressedKeys() { return [...this.down]; }
  isShift() { return this.down.has('shift'); }

  bindDom(target = window) {
    const inField = e => e.target?.closest?.('textarea,input,select');
    target.addEventListener('keydown', e => {
      if (inField(e)) return;
      const k = codeToKey(e.code); if (!k) return;
      e.preventDefault(); this.press(k);
    });
    target.addEventListener('keyup', e => {
      if (inField(e)) return;
      const k = codeToKey(e.code); if (!k) return;
      e.preventDefault(); this.release(k);
    });
    target.addEventListener('blur', () => this.down.clear());
  }
}
