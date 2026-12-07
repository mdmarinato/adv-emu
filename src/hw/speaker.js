const PCM_START_LEAD = 0.02;
const MAX_PCM_QUEUE = 0.25;

export class Speaker {
  constructor() {
    this.ctx = null;
    this.output = null;
    this.vol = 0.2;
    this.sources = new Set();
    this.pcmEndTime = 0;
  }

  _ac() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.output = this.ctx.createGain();
      this.output.gain.value = this.vol;
      this.output.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  _connect(source) {
    source.connect(this.output);
    this.sources.add(source);
    source.onended = () => {
      source.disconnect();
      this.sources.delete(source);
    };
  }

  tone(freq, ms = 200) {
    const ac = this._ac();
    const oscillator = ac.createOscillator();
    oscillator.frequency.value = freq;
    this._connect(oscillator);
    oscillator.start();
    oscillator.stop(ac.currentTime + ms / 1000);
  }

  playRaw(samples, length = samples?.length, sampleRate = 44100, stereo = false) {
    const channels = stereo ? 2 : 1;
    if (!(samples instanceof Int16Array) || !Number.isInteger(length) ||
        length < channels || length > samples.length || length % channels !== 0 ||
        !Number.isInteger(sampleRate) || sampleRate < 8000 || sampleRate > 96000) {
      return false;
    }

    const frames = length / channels;
    const duration = frames / sampleRate;
    if (duration > MAX_PCM_QUEUE) return false;

    const ac = this._ac();
    const now = ac.currentTime;
    const start = this.pcmEndTime > now ? this.pcmEndTime : now + PCM_START_LEAD;
    const end = start + duration;
    if (end - now > MAX_PCM_QUEUE) return false;

    const buffer = ac.createBuffer(channels, frames, sampleRate);
    for (let channel = 0; channel < channels; channel++) {
      const output = buffer.getChannelData(channel);
      for (let frame = 0; frame < frames; frame++) {
        output[frame] = samples[frame * channels + channel] / 32768;
      }
    }

    const source = ac.createBufferSource();
    source.buffer = buffer;
    this._connect(source);
    source.start(start);
    this.pcmEndTime = end;
    return true;
  }

  queuedSeconds() {
    return Math.max(0, this.pcmEndTime - (this.ctx?.currentTime ?? 0));
  }

  stop() {
    for (const source of this.sources) source.stop();
    this.sources.clear();
    this.pcmEndTime = 0;
  }

  beep() { this.tone(2000, 80); }

  setVolume(v) {
    this.vol = Math.max(0, Math.min(1, v));
    if (this.output) this.output.gain.value = this.vol;
  }
}
