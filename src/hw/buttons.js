// Side buttons G0 and SIDE map to F1 and F2 on the host keyboard.
const MAP = { F1: 'G0', F2: 'SIDE' };

export class Buttons {
  constructor() { this.state = { G0: false, SIDE: false }; this.prev = { G0: false, SIDE: false }; }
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
