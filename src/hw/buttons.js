// The Cardputer ADV user button is wired to GPIO0.
const MAP = { F1: 'G0' };

export class Buttons {
  constructor() { this.down = new Map(); this.pressed = new Set(); }
  set(name, v, input = name) {
    if (v) {
      if (!this.down.has(name)) {
        this.down.set(name, new Set());
        this.pressed.add(name);
      }
      this.down.get(name).add(input);
    } else {
      const inputs = this.down.get(name);
      if (inputs?.delete(input) && inputs.size === 0) this.down.delete(name);
    }
  }
  update() { this.pressed.clear(); }
  isPressed(n) { return this.down.has(n); }
  wasPressed(n) { return this.pressed.has(n); }

  bindDom(target = window) {
    const inField = e => e.target?.closest?.('textarea,input,select');
    target.addEventListener('keydown', e => {
      if (inField(e) || !MAP[e.code]) return;
      e.preventDefault(); this.set(MAP[e.code], true, e.code);
    });
    target.addEventListener('keyup', e => {
      if (!MAP[e.code]) return;
      this.set(MAP[e.code], false, e.code);
    });
    target.addEventListener('blur', () => {
      this.down.clear();
      this.pressed.clear();
    });
  }
}
