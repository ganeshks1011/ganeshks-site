// Procedural WebAudio. No assets. The context is created on the
// first user gesture so iOS unlock rules are respected; every
// sound is a short oscillator envelope.

export class Synth {
  private context: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  unlock(): void {
    if (!this.context) {
      const AudioCtor = window.AudioContext
        ?? (window as unknown as {
          webkitAudioContext?: typeof AudioContext;
        }).webkitAudioContext;
      if (AudioCtor) this.context = new AudioCtor();
    }
    if (this.context?.state === "suspended") {
      void this.context.resume();
    }
  }

  private tone(
    frequency: number,
    seconds: number,
    type: OscillatorType,
    gainValue: number,
    slideTo?: number,
  ): void {
    if (this.muted || !this.context) return;
    const now = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (slideTo) {
      oscillator.frequency.exponentialRampToValueAtTime(
        slideTo, now + seconds);
    }
    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start(now);
    oscillator.stop(now + seconds + 0.02);
  }

  turn(multiplier: number, perfect: boolean): void {
    const base = 320 + multiplier * 45;
    this.tone(base, 0.09, "triangle", 0.12, base * 1.35);
    if (perfect) this.tone(base * 2, 0.14, "sine", 0.1);
  }

  spark(): void {
    this.tone(1180, 0.12, "sine", 0.09, 1560);
  }

  portal(): void {
    this.tone(420, 0.28, "sine", 0.12, 1240);
  }

  fall(): void {
    this.tone(520, 0.45, "sawtooth", 0.06, 90);
  }

  finish(): void {
    this.tone(523, 0.16, "triangle", 0.12);
    window.setTimeout(() => this.tone(659, 0.16, "triangle", 0.12), 110);
    window.setTimeout(() => this.tone(784, 0.24, "triangle", 0.13), 220);
  }
}
