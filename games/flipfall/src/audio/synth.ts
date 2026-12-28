import { ControllerBase } from "../core";

type WaveType = OscillatorType;

interface Blip {
  freq: number;
  seconds: number;
  type: WaveType;
  volume: number;
  slideTo?: number;
}

// Tiny procedural synth, no audio files (same approach as Bloom).
export class SynthAudio extends ControllerBase {
  private context: AudioContext | null = null;
  private timers: number[] = [];
  muted = false;

  // Must be called from a user gesture at least once.
  ensure(): void {
    if (!this.context) {
      const Constructor =
        window.AudioContext ??
        (window as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (Constructor) this.context = new Constructor();
    }
    if (this.context?.state === "suspended") void this.context.resume();
  }

  flip(): void {
    this.blip({ freq: 520, seconds: 0.09, type: "sine", volume: 0.1, slideTo: 880 });
  }

  orb(streak: number): void {
    const steps = Math.min(streak, 12);
    this.blip({ freq: 660 + steps * 55, seconds: 0.12, type: "triangle", volume: 0.14 });
  }

  closeCall(): void {
    this.blip({ freq: 1180, seconds: 0.08, type: "square", volume: 0.05, slideTo: 1560 });
  }

  die(): void {
    this.blip({ freq: 300, seconds: 0.35, type: "sawtooth", volume: 0.14, slideTo: 60 });
  }

  newBest(): void {
    [523, 659, 784, 1047].forEach((freq, index) => {
      const timer = window.setTimeout(() => {
        this.blip({ freq, seconds: 0.16, type: "triangle", volume: 0.14 });
      }, index * 85);
      this.timers.push(timer);
    });
  }

  click(): void {
    this.blip({ freq: 740, seconds: 0.06, type: "triangle", volume: 0.08 });
  }

  override destroy(): void {
    for (const timer of this.timers.splice(0)) window.clearTimeout(timer);
    void this.context?.close();
    this.context = null;
    super.destroy();
  }

  private blip({ freq, seconds, type, volume, slideTo }: Blip): void {
    if (this.muted || !this.context) return;
    const start = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, start);
    if (slideTo) {
      oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    }
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.02);
  }
}

export function buzz(milliseconds: number): void {
  navigator.vibrate?.(milliseconds);
}
