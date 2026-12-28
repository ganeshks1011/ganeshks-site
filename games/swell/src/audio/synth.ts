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

  pop(): void {
    this.tone(320, 0.28, "sawtooth", 0.12, 55);
    this.tone(90, 0.32, "sine", 0.16, 40);
  }
}
