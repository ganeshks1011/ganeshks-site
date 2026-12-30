// Procedural Japanese garden music (WebAudio, no recorded track):
// koto-like plucks on a yo pentatonic scale + breathy shakuhachi-like
// long tones. Starts only after a user gesture; pauses when hidden.
const KOTO = [293.66, 329.63, 392, 440, 493.88, 587.33, 659.25, 783.99, 880];
const KOTO_PHRASE = [4,5,7,5,4,2,4,-1,3,4,5,4,2,1,2,-1,4,5,8,7,5,4,5,-1,2,1,0,1,2,-1,-1,-1];
export const PLUCK_SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319];

// Older Safari only exposes the prefixed constructor.
declare global {
  interface Window { webkitAudioContext?: typeof AudioContext }
}

export class ProceduralMusic {
  on = true;
  started = false;
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private nextAt = 0;

  constructor() {
    try { this.on = localStorage.getItem("bloom-music") !== "off"; } catch { /* private mode */ }
  }
  private ctx(): AudioContext {
    if (!this.context) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      this.context = new Ctor!();
    }
    // iOS reports "interrupted" after calls/Siri, not "suspended";
    // resume from either on the next gesture-driven call.
    if (this.context.state !== "running" && this.context.state !== "closed") {
      void this.context.resume().catch(() => { /* stays silent */ });
    }
    return this.context;
  }
  pluck(frequency = 660): void {
    try {
      const ac = this.ctx();
      const osc = ac.createOscillator(), gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(.12, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .35);
      osc.connect(gain).connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + .36);
    } catch { /* audio unavailable: game stays silent, never crashes */ }
  }
  private graph(): GainNode {
    const ac = this.ctx();
    if (this.master) return this.master;
    this.master = ac.createGain();
    this.master.gain.value = .16;
    const verb = ac.createConvolver();
    const len = ac.sampleRate * 1.8;
    const buffer = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    verb.buffer = buffer;
    const wet = ac.createGain();
    wet.gain.value = .35;
    this.master.connect(ac.destination);
    this.master.connect(verb);
    verb.connect(wet);
    wet.connect(ac.destination);
    return this.master;
  }
  private kotoNote(frequency: number, at: number, volume: number): void {
    const ac = this.ctx();
    const osc = ac.createOscillator(), osc2 = ac.createOscillator();
    const gain = ac.createGain(), filter = ac.createBiquadFilter();
    osc.type = "triangle"; osc.frequency.value = frequency;
    osc2.type = "sine"; osc2.frequency.value = frequency * 2;
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(3200, at);
    filter.frequency.exponentialRampToValueAtTime(700, at + .5);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + .008);
    gain.gain.exponentialRampToValueAtTime(.0001, at + 1.15);
    const gain2 = ac.createGain();
    gain2.gain.value = .28;
    osc.connect(filter); osc2.connect(gain2); gain2.connect(filter);
    filter.connect(gain); gain.connect(this.graph());
    osc.start(at); osc2.start(at); osc.stop(at + 1.2); osc2.stop(at + 1.2);
  }
  private shakuhachiNote(frequency: number, at: number): void {
    const ac = this.ctx();
    const osc = ac.createOscillator(), gain = ac.createGain(), filter = ac.createBiquadFilter();
    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency * .985, at);
    osc.frequency.linearRampToValueAtTime(frequency, at + .5);
    const vibrato = ac.createOscillator(), vibratoGain = ac.createGain();
    vibrato.frequency.value = 4.6;
    vibratoGain.gain.value = frequency * .006;
    vibrato.connect(vibratoGain); vibratoGain.connect(osc.frequency);
    filter.type = "bandpass"; filter.frequency.value = frequency * 2; filter.Q.value = .7;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(.16, at + .55);
    gain.gain.setValueAtTime(.16, at + 1.7);
    gain.gain.linearRampToValueAtTime(0, at + 2.6);
    osc.connect(filter); filter.connect(gain); gain.connect(this.graph());
    osc.start(at); vibrato.start(at); osc.stop(at + 2.7); vibrato.stop(at + 2.7);
  }
  private schedule = (): void => {
    if (!this.on || document.hidden || !this.context) return;
    const ac = this.context;
    while (this.nextAt < ac.currentTime + .45) {
      const at = Math.max(this.nextAt, ac.currentTime + .03);
      const index = KOTO_PHRASE[this.step % KOTO_PHRASE.length];
      if (index >= 0) this.kotoNote(KOTO[index], at, .5);
      if (this.step % 16 === 0) this.shakuhachiNote(KOTO[0] / 2 * (this.step % 32 === 0 ? 1 : 1.5), at);
      if (this.step % 8 === 4) this.kotoNote(KOTO[0] / 2, at, .34);
      this.step++;
      this.nextAt = at + .42;
    }
  };
  start(): void {
    if (!this.on || document.hidden) return;
    try {
      this.graph();
      const ac = this.ctx();
      if (!this.started) { this.started = true; this.nextAt = ac.currentTime + .08; }
      if (!this.timer) this.timer = window.setInterval(this.schedule, 180);
      this.schedule();
    } catch { /* silent */ }
  }
  stop(): void {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    if (this.context?.state === "running") {
      void this.context.suspend().catch(() => { /* already silent */ });
    }
  }
  setOn(on: boolean): void {
    this.on = on;
    try { localStorage.setItem("bloom-music", on ? "on" : "off"); } catch { /* ignore */ }
    if (on) this.start(); else this.stop();
  }
}
