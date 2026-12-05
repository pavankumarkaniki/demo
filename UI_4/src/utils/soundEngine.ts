// Synthesized Web Audio sound engine for Module interactive experiences

const SOUND_MUTE_STORAGE_KEY = 'x2idoc-sound-muted-v1';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        this.muted = window.localStorage.getItem(SOUND_MUTE_STORAGE_KEY) === 'true';
      } catch {
        this.muted = false;
      }
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(SOUND_MUTE_STORAGE_KEY, String(muted));
      } catch {
        // ignore storage errors
      }
    }
    if (muted && this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.08,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const scheduleTone = () => {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    if (ctx.state === 'suspended') {
      ctx.resume().then(scheduleTone).catch(() => {});
    } else {
      scheduleTone();
    }
  }

  public playBeepBeep() {
    this.tone(880, 0.09, 'sine', 0.09, 0);
    this.tone(880, 0.09, 'sine', 0.09, 0.14);
  }

  public playScanSweep() {
    this.playBeepBeep();
    this.tone(320, 0.45, 'triangle', 0.05, 0.28, 760);
  }

  public playClick() {
    this.tone(540, 0.045, 'triangle', 0.06, 0, 380);
  }

  public playTabSwitch() {
    this.tone(620, 0.045, 'sine', 0.055, 0, 780);
  }

  public playQuizSelect() {
    this.tone(660, 0.075, 'sine', 0.11, 0);
    this.tone(932.33, 0.11, 'sine', 0.11, 0.055);
  }

  public playPointsEarned() {
    this.tone(880, 0.09, 'sine', 0.085, 0.04);
    this.tone(1174.66, 0.1, 'sine', 0.09, 0.12);
    this.tone(1567.98, 0.22, 'sine', 0.095, 0.2);
  }

  public playPowerConnect() {
    this.tone(220, 0.18, 'sawtooth', 0.04, 0, 440);
    this.tone(740, 0.08, 'sine', 0.08, 0.18);
    this.tone(988, 0.09, 'sine', 0.08, 0.29);
  }

  public playLeverPrime() {
    this.tone(180, 0.2, 'square', 0.035, 0, 290);
    this.tone(660, 0.08, 'sine', 0.08, 0.22);
    this.tone(880, 0.08, 'sine', 0.08, 0.33);
  }

  public playEngineStart() {
    this.tone(130, 0.35, 'sawtooth', 0.045, 0, 260);
    this.tone(523.25, 0.09, 'sine', 0.08, 0.12);
    this.tone(659.25, 0.09, 'sine', 0.08, 0.24);
    this.tone(783.99, 0.14, 'sine', 0.09, 0.36);
  }

  public playErrorBeepBeep() {
    this.tone(240, 0.13, 'square', 0.06, 0, 190);
    this.tone(210, 0.18, 'square', 0.06, 0.18, 160);
  }

  public playSuccessChime() {
    this.tone(523.25, 0.12, 'sine', 0.08, 0);
    this.tone(659.25, 0.12, 'sine', 0.08, 0.11);
    this.tone(783.99, 0.14, 'sine', 0.08, 0.22);
    this.tone(1046.5, 0.26, 'sine', 0.09, 0.34);
  }
}

export const soundEngine = new SoundEngine();
