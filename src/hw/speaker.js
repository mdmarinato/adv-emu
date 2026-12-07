// Alto-falante via WebAudio. Chamadas não bloqueiam (como tone() não-bloqueante).
export class Speaker {
  constructor() { this.ctx = null; this.vol = 0.2; }
  _ac() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone(freq, ms = 200) {
    const ac = this._ac();
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = freq; g.gain.value = this.vol;
    o.connect(g).connect(ac.destination);
    o.start(); o.stop(ac.currentTime + ms / 1000);
  }
  beep() { this.tone(2000, 80); }
  setVolume(v) { this.vol = Math.max(0, Math.min(1, v)); }
}
