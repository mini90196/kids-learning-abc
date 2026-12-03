// 原生 Web Audio API 可愛互動音效合成器（免外部音檔、零延遲）

class SoundEffects {
  private ctx: AudioContext | null = null;
  private enabled = true;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  unlock() {
    this.getContext();
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.2,
    delay = 0,
    endFreq?: number,
  ) {
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** 可愛木琴按鍵音 */
  playTap() {
    this.playTone(540, 0.09, 'triangle', 0.18, 0, 720);
  }

  /** 泡泡「啵！」破掉聲 */
  playBubblePop() {
    this.playTone(340, 0.08, 'sine', 0.24, 0, 960);
    this.playTone(880, 0.06, 'triangle', 0.14, 0.04, 1320);
  }

  /** 星星亮晶晶音效 */
  playStar() {
    this.playTone(880, 0.14, 'sine', 0.16, 0);
    this.playTone(1318.5, 0.2, 'sine', 0.14, 0.08);
  }

  /** 答對上升和弦 */
  playSuccess() {
    this.playTone(523.25, 0.14, 'triangle', 0.2, 0);      // C5
    this.playTone(659.25, 0.14, 'triangle', 0.2, 0.09);   // E5
    this.playTone(783.99, 0.16, 'triangle', 0.22, 0.18);  // G5
    this.playTone(1046.5, 0.28, 'sine', 0.22, 0.27);      // C6
  }

  /** 過關慶祝派對號角 */
  playCelebration() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.1, 0.2, 0.3, 0.44, 0.56];
    const durations = [0.12, 0.12, 0.12, 0.16, 0.12, 0.4];
    notes.forEach((n, i) => {
      this.playTone(n, durations[i], 'triangle', 0.22, delays[i]);
    });
  }

  /** 溫柔的再試一次提示音（不刺耳、無懲罰感） */
  playGentleOops() {
    this.playTone(330, 0.14, 'sine', 0.15, 0, 260);
    this.playTone(260, 0.16, 'sine', 0.12, 0.11, 290);
  }
}

export const sfx = new SoundEffects();
