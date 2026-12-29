// Procedural WebAudio SFX, same tones as the original game.
// Mute is in-memory only, as before (never persisted).
export class Synth {
  private ctx: AudioContext | null = null;
  muted = false;

  ensure(): void {
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ??
        (window as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtor) return;
      try {
        this.ctx = new AudioCtor();
      } catch {
        this.ctx = null;
        return;
      }
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    return this.muted;
  }

  private tone(
    freq: number,
    seconds: number,
    type: OscillatorType,
    volume: number,
    slideTo?: number,
  ): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + seconds);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  gateTick(streak: number): void {
    this.tone(520 + Math.min(streak, 12) * 30, 0.07, "triangle", 0.05);
  }

  gemPing(tier: number): void {
    this.tone(660 + tier * 110, 0.14, "sine", 0.09, 990 + tier * 140);
  }

  grazePing(razor: boolean): void {
    this.tone(razor ? 1560 : 1180, razor ? 0.22 : 0.14, "sine", 0.1);
  }

  private breath(seconds: number, fromHz: number, toHz: number): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * seconds, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(fromHz, now);
    filter.frequency.exponentialRampToValueAtTime(toHz, now + seconds);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + seconds * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start(now);
  }

  inhale(): void {
    this.breath(0.42, 480, 1250);
  }

  exhale(): void {
    this.breath(0.36, 1050, 420);
    this.tone(840, 0.09, "sine", 0.025, 1240);
  }

  pop(): void {
    this.tone(320, 0.28, "sawtooth", 0.12, 55);
    this.tone(90, 0.32, "sine", 0.16, 40);
  }
}
