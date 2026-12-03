import type { LearningItem, SubjectType } from '../data/types';
import { sfx } from './sfx';

const ENCOURAGE_ZH = ['太棒了！', '好厲害喔！', '答對了！', '你真聰明！', '耶！成功了！'];
const ENCOURAGE_EN = ['Awesome!', 'Great job!', 'Yay! You did it!', 'Super star!', 'Wonderful!'];

// 內建 26 個美式英語字母音檔（去頭尾靜音、音量一致化、絕無 "capital" 前綴）
const BUILTIN_ABC_AUDIO = 'abcdefghijklmnopqrstuvwxyz'.split('').map((ch) => `/audio/abc/${ch}.m4a`);

// 內建 37 個教育部注音真人音檔清單，避免啟動前初次點擊還要等待 manifest fetch
const BUILTIN_BOPOMOFO_AUDIO = [
  '/audio/bopomofo/b.m4a',
  '/audio/bopomofo/p.m4a',
  '/audio/bopomofo/m.m4a',
  '/audio/bopomofo/f.m4a',
  '/audio/bopomofo/d.m4a',
  '/audio/bopomofo/t.m4a',
  '/audio/bopomofo/n.m4a',
  '/audio/bopomofo/l.m4a',
  '/audio/bopomofo/g.m4a',
  '/audio/bopomofo/k.m4a',
  '/audio/bopomofo/h.m4a',
  '/audio/bopomofo/j.m4a',
  '/audio/bopomofo/q.m4a',
  '/audio/bopomofo/x.m4a',
  '/audio/bopomofo/zh.m4a',
  '/audio/bopomofo/ch.m4a',
  '/audio/bopomofo/sh.m4a',
  '/audio/bopomofo/r.m4a',
  '/audio/bopomofo/z.m4a',
  '/audio/bopomofo/c.m4a',
  '/audio/bopomofo/s.m4a',
  '/audio/bopomofo/i.m4a',
  '/audio/bopomofo/u.m4a',
  '/audio/bopomofo/v.m4a',
  '/audio/bopomofo/a.m4a',
  '/audio/bopomofo/o.m4a',
  '/audio/bopomofo/e.m4a',
  '/audio/bopomofo/eh.m4a',
  '/audio/bopomofo/ai.m4a',
  '/audio/bopomofo/ei.m4a',
  '/audio/bopomofo/ao.m4a',
  '/audio/bopomofo/ou.m4a',
  '/audio/bopomofo/an.m4a',
  '/audio/bopomofo/en.m4a',
  '/audio/bopomofo/ang.m4a',
  '/audio/bopomofo/eng.m4a',
  '/audio/bopomofo/er.m4a',
];

// 排除 macOS 內建搞笑／特效語音，避免瀏覽器自動選到 Albert、Boing、Zarvox 等怪聲
const NOVELTY_EN_VOICES = new Set([
  'albert',
  'bad news',
  'bahh',
  'bells',
  'boing',
  'bubbles',
  'cellos',
  'fred',
  'good news',
  'jester',
  'junior',
  'kathy',
  'organ',
  'ralph',
  'superstar',
  'trinoids',
  'whisper',
  'wobble',
  'zarvox',
]);

const PREFERRED_EN_VOICE_NAMES = [
  'samantha',
  'ava',
  'allison',
  'nicky',
  'google us english',
  'microsoft aria',
  'microsoft jenny',
  'alex',
  'karen',
];

class AudioManager {
  private soundEnabled = true;
  private speechRate = 0.85;
  private availableStaticFiles = new Set<string>([...BUILTIN_ABC_AUDIO, ...BUILTIN_BOPOMOFO_AUDIO]);
  private audioCtx: AudioContext | null = null;
  private bufferCache = new Map<string, AudioBuffer>();
  private loadingBuffers = new Map<string, Promise<AudioBuffer | null>>();
  private currentSource: AudioBufferSourceNode | null = null;
  private fallbackAudio: HTMLAudioElement | null = null;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private voices: SpeechSynthesisVoice[] = [];
  private unlocked = false;
  private playToken = 0;

  constructor() {
    if (typeof window !== 'undefined') {
      this.loadVoices();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = () => {
          this.loadVoices();
        };
      }
      void this.loadAudioManifest();
    }
  }

  private async loadAudioManifest() {
    try {
      const res = await fetch('/audio/manifest.json');
      if (!res.ok) return;
      const data = (await res.json()) as { files?: string[] };
      if (Array.isArray(data.files)) {
        data.files.forEach((f) => this.availableStaticFiles.add(f));
      }
    } catch {
      // Manifest optional; built-in lists & Web Speech API still work
    }
  }

  private loadVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.voices = window.speechSynthesis.getVoices();
  }

  setSettings(options: { soundEnabled?: boolean; speechRate?: number }) {
    if (options.soundEnabled !== undefined) {
      this.soundEnabled = options.soundEnabled;
      sfx.setEnabled(options.soundEnabled);
      if (!options.soundEnabled) {
        this.stopAll();
      }
    }
    if (options.speechRate !== undefined) {
      this.speechRate = Math.min(1.2, Math.max(0.6, options.speechRate));
    }
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  /** iOS / 行動裝置必須於第一次點擊時解鎖音訊上下文 */
  unlock() {
    if (this.unlocked) {
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }
      return;
    }
    this.unlocked = true;
    sfx.unlock();
    this.getAudioContext();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.loadVoices();
      try {
        const silent = new SpeechSynthesisUtterance('');
        silent.volume = 0;
        window.speechSynthesis.speak(silent);
      } catch {
        // ignore
      }
    }
  }

  stopAll() {
    this.playToken++;
    if (this.currentSource) {
      try {
        this.currentSource.onended = null;
        this.currentSource.stop();
        this.currentSource.disconnect();
      } catch {
        // already stopped
      }
      this.currentSource = null;
    }
    if (this.fallbackAudio) {
      this.fallbackAudio.onended = null;
      this.fallbackAudio.onerror = null;
      this.fallbackAudio.pause();
      this.fallbackAudio.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.activeUtterance = null;
  }

  private isNoveltyVoice(voice: SpeechSynthesisVoice): boolean {
    const lower = voice.name.toLowerCase();
    for (const bad of NOVELTY_EN_VOICES) {
      if (lower === bad || lower.startsWith(`${bad} (`) || lower.startsWith(`${bad} `)) {
        return true;
      }
    }
    return false;
  }

  private pickVoice(lang: 'en-US' | 'zh-TW'): SpeechSynthesisVoice | null {
    if (!this.voices.length) {
      this.loadVoices();
    }
    if (!this.voices.length) return null;

    if (lang === 'zh-TW') {
      const exactTw = this.voices.find((v) => v.lang.toLowerCase() === 'zh-tw' || v.lang.toLowerCase() === 'zh_tw');
      if (exactTw) return exactTw;
      const traditional = this.voices.find(
        (v) => v.lang.toLowerCase().includes('tw') || v.name.includes('Taiwan') || v.name.includes('Meijia'),
      );
      if (traditional) return traditional;
      return this.voices.find((v) => v.lang.toLowerCase().startsWith('zh')) ?? null;
    }

    const enUsVoices = this.voices.filter(
      (v) => (v.lang.toLowerCase() === 'en-us' || v.lang.toLowerCase() === 'en_us') && !this.isNoveltyVoice(v),
    );
    for (const preferred of PREFERRED_EN_VOICE_NAMES) {
      const match = enUsVoices.find((v) => v.name.toLowerCase().includes(preferred));
      if (match) return match;
    }
    if (enUsVoices.length > 0) return enUsVoices[0];

    const anyCleanEn = this.voices.find(
      (v) => v.lang.toLowerCase().startsWith('en') && !this.isNoveltyVoice(v),
    );
    return anyCleanEn ?? this.voices.find((v) => v.lang.toLowerCase().startsWith('en')) ?? null;
  }

  private async loadAudioBuffer(url: string, ctx: AudioContext): Promise<AudioBuffer | null> {
    const cached = this.bufferCache.get(url);
    if (cached) return cached;

    const existing = this.loadingBuffers.get(url);
    if (existing) return existing;

    const promise = (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) return null;
        const arrayBuf = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arrayBuf.slice(0));
        this.bufferCache.set(url, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.loadingBuffers.delete(url);
      }
    })();

    this.loadingBuffers.set(url, promise);
    return promise;
  }

  private playWithFallbackElement(url: string, token: number): Promise<boolean> {
    return new Promise((resolve) => {
      if (token !== this.playToken) {
        resolve(false);
        return;
      }

      if (!this.fallbackAudio) {
        this.fallbackAudio = new Audio();
      }
      const audio = this.fallbackAudio;
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.src = url;
      audio.currentTime = 0;

      const cleanup = () => {
        audio.onended = null;
        audio.onerror = null;
      };

      audio.onended = () => {
        cleanup();
        resolve(true);
      };
      audio.onerror = () => {
        cleanup();
        this.availableStaticFiles.delete(url);
        resolve(false);
      };

      audio.play().catch(() => {
        cleanup();
        resolve(false);
      });
    });
  }

  private async playStaticAudioInternal(url: string, token: number): Promise<boolean> {
    if (!this.availableStaticFiles.has(url) || token !== this.playToken) {
      return false;
    }

    // 優先使用 Web Audio API 解碼播放：無瀏覽器 <audio> 數量上限、零延遲、不會漏播或跳回系統語音
    const ctx = this.getAudioContext();
    if (ctx) {
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          // fallback below
        }
      }
      const buffer = await this.loadAudioBuffer(url, ctx);
      if (token !== this.playToken) {
        return true;
      }
      if (buffer) {
        return new Promise((resolve) => {
          try {
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            source.connect(ctx.destination);
            this.currentSource = source;

            source.onended = () => {
              if (this.currentSource === source) {
                this.currentSource = null;
              }
              source.disconnect();
              resolve(true);
            };
            source.start(0);
          } catch {
            resolve(false);
          }
        });
      }
    }

    return this.playWithFallbackElement(url, token);
  }

  private speakTextInternal(
    text: string,
    lang: 'en-US' | 'zh-TW',
    token: number,
    options?: { rate?: number; pitch?: number },
  ): Promise<void> {
    if (!this.soundEnabled || token !== this.playToken || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = options?.rate ?? this.speechRate;
      // 英文維持自然音高 1.0，避免拉高造成失真；中文微升 1.06 較親切
      utterance.pitch = options?.pitch ?? (lang === 'en-US' ? 1.0 : 1.06);
      utterance.volume = 1;

      const voice = this.pickVoice(lang);
      if (voice) {
        utterance.voice = voice;
      }

      this.activeUtterance = utterance;
      utterance.onend = () => {
        if (this.activeUtterance === utterance) this.activeUtterance = null;
        resolve();
      };
      utterance.onerror = () => {
        if (this.activeUtterance === utterance) this.activeUtterance = null;
        resolve();
      };

      window.speechSynthesis.speak(utterance);
    });
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  async speakText(text: string, lang: 'en-US' | 'zh-TW', options?: { rate?: number; pitch?: number }): Promise<void> {
    if (!this.soundEnabled) return;
    this.unlock();
    this.stopAll();
    const token = this.playToken;
    await this.speakTextInternal(text, lang, token, options);
  }

  /** 播放一串靜態音檔（例如首頁點選 ABC 或 ㄅㄆㄇ 樂園時播放 A→B→C 或 ㄅ→ㄆ→ㄇ） */
  async playAudioSequence(urls: string[], gapMs = 110): Promise<void> {
    if (!this.soundEnabled) return;
    this.unlock();
    this.stopAll();
    const token = this.playToken;

    for (let i = 0; i < urls.length; i++) {
      if (token !== this.playToken) return;
      await this.playStaticAudioInternal(urls[i], token);
      if (i < urls.length - 1 && token === this.playToken) {
        await this.delay(gapMs);
      }
    }
  }

  /** 朗讀單一字母或注音符號（皆優先播放靜態 .m4a 音檔） */
  async speakItem(item: LearningItem): Promise<void> {
    if (!this.soundEnabled) return;
    this.unlock();
    this.stopAll();
    const token = this.playToken;

    if (item.audioUrl) {
      const played = await this.playStaticAudioInternal(item.audioUrl, token);
      if (played) return;
    }

    if (token !== this.playToken) return;
    const itemRate = item.subject === 'bopomofo' ? Math.max(0.7, this.speechRate - 0.05) : this.speechRate;
    const fallbackText = item.subject === 'abc' ? item.speechText.toLowerCase() : item.speechText;
    await this.speakTextInternal(fallbackText, item.lang, token, {
      rate: itemRate,
      pitch: item.lang === 'en-US' ? 1.0 : 1.08,
    });
  }

  /** 朗讀代表單字／詞彙（先播靜態字母／注音音檔，再唸代表單字） */
  async speakWord(item: LearningItem): Promise<void> {
    if (!this.soundEnabled) return;
    this.unlock();
    this.stopAll();
    const token = this.playToken;

    if (item.wordAudioUrl) {
      const played = await this.playStaticAudioInternal(item.wordAudioUrl, token);
      if (played) return;
    }

    if (item.subject === 'abc') {
      if (item.audioUrl && this.availableStaticFiles.has(item.audioUrl)) {
        await this.playStaticAudioInternal(item.audioUrl, token);
        if (token !== this.playToken) return;
        await this.delay(140);
        if (token !== this.playToken) return;
        await this.speakTextInternal(item.word, 'en-US', token, {
          rate: this.speechRate,
          pitch: 1.0,
        });
      } else {
        await this.speakTextInternal(`${item.speechText.toLowerCase()}, ${item.word}`, 'en-US', token, {
          rate: this.speechRate,
          pitch: 1.0,
        });
      }
      return;
    }

    // ㄅㄆㄇ：先播放標準真人注音，停頓 140ms 再朗讀生活詞彙
    if (item.audioUrl && this.availableStaticFiles.has(item.audioUrl)) {
      await this.playStaticAudioInternal(item.audioUrl, token);
      if (token !== this.playToken) return;
      await this.delay(140);
      if (token !== this.playToken) return;
      await this.speakTextInternal(item.wordSpeechText ?? item.word, 'zh-TW', token, {
        rate: this.speechRate,
        pitch: 1.06,
      });
    } else {
      await this.speakTextInternal(item.wordSpeechText ?? `${item.speechText}，${item.word}`, 'zh-TW', token, {
        rate: this.speechRate,
        pitch: 1.06,
      });
    }
  }

  /** 遊戲出題語音（ABC 與 ㄅㄆㄇ 皆以「旁白 + 靜態音檔」呈現清晰標準發音） */
  async speakGamePrompt(item: LearningItem, mode: 'find' | 'bubble'): Promise<void> {
    if (!this.soundEnabled) return;
    this.unlock();
    this.stopAll();
    const token = this.playToken;

    if (item.subject === 'abc') {
      if (item.audioUrl && this.availableStaticFiles.has(item.audioUrl)) {
        const lead = mode === 'find' ? 'Find the letter' : 'Pop the bubble';
        await this.speakTextInternal(lead, 'en-US', token, {
          rate: Math.min(1.0, this.speechRate + 0.05),
          pitch: 1.0,
        });
        if (token !== this.playToken) return;
        await this.delay(90);
        if (token !== this.playToken) return;
        await this.playStaticAudioInternal(item.audioUrl, token);
      } else {
        const letter = item.speechText.toLowerCase();
        const phrase = mode === 'find' ? `Find the letter ${letter}!` : `Pop the ${letter} bubbles!`;
        await this.speakTextInternal(phrase, 'en-US', token, { rate: this.speechRate, pitch: 1.0 });
      }
      return;
    }

    if (item.audioUrl && this.availableStaticFiles.has(item.audioUrl)) {
      const lead = mode === 'find' ? '請問哪一個是' : '一起來戳泡泡';
      await this.speakTextInternal(lead, 'zh-TW', token, {
        rate: Math.min(1.05, this.speechRate + 0.08),
        pitch: 1.06,
      });
      if (token !== this.playToken) return;
      await this.delay(100);
      if (token !== this.playToken) return;
      await this.playStaticAudioInternal(item.audioUrl, token);
    } else {
      const phrase = mode === 'find' ? `請問哪一個是，${item.speechText}？` : `一起來戳，${item.speechText}，的泡泡吧！`;
      await this.speakTextInternal(phrase, 'zh-TW', token, { rate: this.speechRate, pitch: 1.06 });
    }
  }

  /** 正向鼓勵語音 */
  async speakEncourage(subject: SubjectType): Promise<void> {
    if (!this.soundEnabled) return;
    this.unlock();
    this.stopAll();
    const token = this.playToken;

    if (subject === 'abc') {
      const msg = ENCOURAGE_EN[Math.floor(Math.random() * ENCOURAGE_EN.length)];
      await this.speakTextInternal(msg, 'en-US', token, { rate: 0.95, pitch: 1.05 });
    } else {
      const msg = ENCOURAGE_ZH[Math.floor(Math.random() * ENCOURAGE_ZH.length)];
      await this.speakTextInternal(msg, 'zh-TW', token, { rate: 0.95, pitch: 1.1 });
    }
  }

  /** 溫柔的機會教育提示（優先以靜態音檔唸出所點符號） */
  async speakGentleHint(clickedItem: LearningItem): Promise<void> {
    if (!this.soundEnabled) return;
    this.unlock();
    this.stopAll();
    const token = this.playToken;

    if (clickedItem.subject === 'abc') {
      if (clickedItem.audioUrl && this.availableStaticFiles.has(clickedItem.audioUrl)) {
        await this.playStaticAudioInternal(clickedItem.audioUrl, token);
        if (token !== this.playToken) return;
        await this.delay(110);
        if (token !== this.playToken) return;
        await this.speakTextInternal('Try again!', 'en-US', token, { rate: this.speechRate + 0.05, pitch: 1.0 });
      } else {
        await this.speakTextInternal(`That is ${clickedItem.speechText.toLowerCase()}. Try again!`, 'en-US', token, {
          rate: this.speechRate,
          pitch: 1.0,
        });
      }
      return;
    }

    if (clickedItem.audioUrl && this.availableStaticFiles.has(clickedItem.audioUrl)) {
      await this.playStaticAudioInternal(clickedItem.audioUrl, token);
      if (token !== this.playToken) return;
      await this.delay(120);
      if (token !== this.playToken) return;
      await this.speakTextInternal('再找找看喔！', 'zh-TW', token, { rate: this.speechRate + 0.05, pitch: 1.08 });
    } else {
      await this.speakTextInternal(`這個是${clickedItem.speechText}喔，再找找看！`, 'zh-TW', token, {
        rate: this.speechRate,
        pitch: 1.06,
      });
    }
  }
}

export const audioManager = new AudioManager();
