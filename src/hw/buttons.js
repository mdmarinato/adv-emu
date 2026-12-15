// The Cardputer ADV user button is wired to GPIO0.
const MAP = { F1: 'G0' };

export class Buttons {
  constructor() { this.state = { G0: false }; this.prev = { G0: false }; }
  set(name, v) { this.state[name] = !!v; }
  update() { this.prev = { ...this.state }; }
  isPressed(n) { return !!this.state[n]; }
  wasPressed(n) { return this.state[n] && !this.prev[n]; }

  bindDom(target = window) {
    const inField = e => e.target?.closest?.('textarea,input,select');
    target.addEventListener('keydown', e => {
      if (inField(e) || !MAP[e.code]) return;
      e.preventDefault(); this.set(MAP[e.code], true);
    });
    target.addEventListener('keyup', e => {
      if (inField(e) || !MAP[e.code]) return;
      this.set(MAP[e.code], false);
    });
  }
}
