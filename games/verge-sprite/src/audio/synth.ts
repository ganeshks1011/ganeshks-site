// Procedural WebAudio. No assets. The context is created on the
// first user gesture so iOS unlock rules are respected. v2 adds a
// rolling filtered-noise loop whose gain and bandpass track ball
// speed, a turn thock and a graze scrape; ceilings stay low so
// longer play does not grate.

import type { TurnTier } from "../core";

const ROLL_MAX_GAIN = 0.045;

export class Synth {
  private context: AudioContext | null = null;
  private muted = false;
  private rollGain: GainNode | null = null;
  private rollFilter: BiquadFilterNode | null = null;
  private lastRollSpeed = -1;

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) this.setRolling(0);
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

  private noiseBuffer(): AudioBuffer | null {
    if (!this.context) return null;
    const length = this.context.sampleRate;
    const buffer = this.context.createBuffer(
      1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      // Pinkish noise: rolling stone, not static.
      const white = Math.random() * 2 - 1;
      last = last * 0.72 + white * 0.28;
      data[i] = last * 1.6;
    }
    return buffer;
  }

  // Rolling loop. Speed 0 (ready, paused, over) fades it out.
  // Bandpass sweeps about 400-900Hz across the speed range.
  setRolling(speedTilesPerSecond: number): void {
    if (!this.context) return;
    if (Math.abs(speedTilesPerSecond - this.lastRollSpeed) < 0.05) {
      return;
    }
    this.lastRollSpeed = speedTilesPerSecond;
    if (!this.rollGain || !this.rollFilter) {
      const buffer = this.noiseBuffer();
      if (!buffer) return;
      const source = this.context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      this.rollFilter = this.context.createBiquadFilter();
      this.rollFilter.type = "bandpass";
      this.rollFilter.Q.value = 0.9;
      this.rollGain = this.context.createGain();
      this.rollGain.gain.value = 0;
      source.connect(this.rollFilter)
        .connect(this.rollGain)
        .connect(this.context.destination);
      source.start();
    }
    const now = this.context.currentTime;
    const active = !this.muted && speedTilesPerSecond > 0.1;
    const gain = active
      ? Math.min(ROLL_MAX_GAIN, 0.012 + speedTilesPerSecond * 0.008)
      : 0;
    const frequency = 400
      + Math.min(1, speedTilesPerSecond / 4.5) * 500;
    this.rollGain.gain.setTargetAtTime(gain, now, 0.08);
    this.rollFilter.frequency.setTargetAtTime(frequency, now, 0.08);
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

  private noiseBurst(
    frequency: number,
    seconds: number,
    gainValue: number,
    type: BiquadFilterType = "bandpass",
  ): void {
    if (this.muted || !this.context) return;
    const buffer = this.noiseBuffer();
    if (!buffer) return;
    const now = this.context.currentTime;
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = 1.1;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    source.connect(filter).connect(gain)
      .connect(this.context.destination);
    source.start(now, Math.random() * 0.5);
    source.stop(now + seconds + 0.02);
  }

  // Turn thock: a soft stone knock. A Perfect adds one quiet
  // chime; no pitch ladder, tiers are felt not announced.
  turn(tier: TurnTier): void {
    this.noiseBurst(320, 0.07, 0.1, "lowpass");
    this.tone(190, 0.08, "sine", 0.07, 140);
    if (tier === "perfect") this.tone(880, 0.16, "sine", 0.05, 1174);
  }

  // Fast skid turn: tyre screech, band-passed noise sweeping
  // down as the rear catches. Mute-safe via noiseBurst.
  skid(): void {
    this.noiseBurst(1800, 0.32, 0.06, "bandpass");
    this.tone(1250, 0.28, "sawtooth", 0.018, 620);
  }

  graze(): void {
    this.noiseBurst(2400, 0.09, 0.025, "highpass");
  }

  star(corner: boolean): void {
    this.tone(corner ? 1318 : 1046, 0.14, "sine", 0.06,
      corner ? 1760 : 1318);
    if (corner) {
      window.setTimeout(
        () => this.tone(1760, 0.18, "sine", 0.05), 70);
    }
  }

  portal(): void {
    this.tone(420, 0.28, "sine", 0.1, 1240);
  }

  fall(): void {
    this.setRolling(0);
    this.tone(520, 0.45, "sawtooth", 0.05, 90);
  }

  finish(): void {
    this.setRolling(0);
    this.tone(523, 0.16, "triangle", 0.1);
    window.setTimeout(() => this.tone(659, 0.16, "triangle", 0.1), 110);
    window.setTimeout(() => this.tone(784, 0.24, "triangle", 0.11), 220);
  }
}
