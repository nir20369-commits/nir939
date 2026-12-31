
import { haptics } from '../utils/haptics';

export const LANG_LOCALE_MAP: Record<string, string> = {
  en: "en-US",
  hi: "hi-IN",
  gu: "gu-IN",
  bn: "bn-IN",
  mr: "mr-IN",
  ta: "ta-IN",
  te: "te-IN",
  kn: "kn-IN",
  ml: "ml-IN",
  pa: "pa-IN",
  ur: "ur-PK",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  zh: "zh-CN",
  ja: "ja-JP",
  pt: "pt-BR",
};

let currentAppSpeechLanguage = "en";
let globalSfxVolume = 0.85;
let globalSpeechVolume = 0.9;
let globalIsMuted = false;
let globalSpeechEnabled = true;
let globalSpeechPitch = 1.04;
let globalSpeechRate = 0.94;

if (typeof window !== 'undefined') {
  try {
    const rawSettings =
      localStorage.getItem('kids_game_settings_v2') ||
      localStorage.getItem('kids_coloring_settings_v1');
    if (rawSettings) {
      const parsed = JSON.parse(rawSettings);
      if (parsed.language) currentAppSpeechLanguage = parsed.language;
      if (typeof parsed.sfxVolume === 'number') globalSfxVolume = Math.max(0, Math.min(1, parsed.sfxVolume));
      if (typeof parsed.speechVolume === 'number') globalSpeechVolume = Math.max(0, Math.min(1, parsed.speechVolume));
      if (typeof parsed.isMuted === 'boolean') globalIsMuted = parsed.isMuted;
      if (typeof parsed.speechEnabled === 'boolean') globalSpeechEnabled = parsed.speechEnabled;
      if (typeof parsed.speechPitch === 'number') globalSpeechPitch = parsed.speechPitch;
      if (typeof parsed.speechRate === 'number') globalSpeechRate = parsed.speechRate;
    }
  } catch {
    // Ignore storage bootstrap errors
  }
}

export function setGlobalSpeechLanguage(lang: string) {
  currentAppSpeechLanguage = lang || "en";
}

export function setGlobalAudioSettings(cfg: {
  language?: string;
  sfxVolume?: number;
  speechVolume?: number;
  isMuted?: boolean;
  speechEnabled?: boolean;
  speechPitch?: number;
  speechRate?: number;
}) {
  if (cfg.language) currentAppSpeechLanguage = cfg.language;
  if (typeof cfg.sfxVolume === 'number') globalSfxVolume = Math.max(0, Math.min(1, cfg.sfxVolume));
  if (typeof cfg.speechVolume === 'number') globalSpeechVolume = Math.max(0, Math.min(1, cfg.speechVolume));
  if (typeof cfg.isMuted === 'boolean') globalIsMuted = cfg.isMuted;
  if (typeof cfg.speechEnabled === 'boolean') globalSpeechEnabled = cfg.speechEnabled;
  if (typeof cfg.speechPitch === 'number') globalSpeechPitch = Math.max(0.5, Math.min(2, cfg.speechPitch));
  if (typeof cfg.speechRate === 'number') globalSpeechRate = Math.max(0.5, Math.min(1.5, cfg.speechRate));
}

const AUDIO_ASSET_BASE =
  typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
    ? import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`
    : './';

export type RealAnimalSoundId =
  | 'lion'
  | 'dog'
  | 'cat'
  | 'duck'
  | 'frog'
  | 'elephant'
  | 'cow'
  | 'bird'
  | 'sheep'
  | 'rooster'
  | 'owl'
  | 'pig'
  | 'horse'
  | 'monkey'
  | 'tiger'
  | 'hen'
  | 'crow'
  | 'cuckoo'
  | 'goose'
  | 'bee';

export type RealSfxSoundId =
  | 'boing'
  | 'pop'
  | 'sparkle'
  | 'whistle'
  | 'laser'
  | 'cheer'
  | 'train'
  | 'drum'
  | 'guitar'
  | 'bell'
  | 'xylophone'
  | 'trumpet'
  | 'piano';

const REAL_ANIMAL_AUDIO_URLS: Record<RealAnimalSoundId, string> = {
  lion: `${AUDIO_ASSET_BASE}assets/audio/animals/lion.mp3`,
  dog: `${AUDIO_ASSET_BASE}assets/audio/animals/dog.mp3`,
  cat: `${AUDIO_ASSET_BASE}assets/audio/animals/cat.mp3`,
  duck: `${AUDIO_ASSET_BASE}assets/audio/animals/duck.mp3`,
  frog: `${AUDIO_ASSET_BASE}assets/audio/animals/frog.mp3`,
  elephant: `${AUDIO_ASSET_BASE}assets/audio/animals/elephant.mp3`,
  cow: `${AUDIO_ASSET_BASE}assets/audio/animals/cow.mp3`,
  bird: `${AUDIO_ASSET_BASE}assets/audio/animals/bird.mp3`,
  sheep: `${AUDIO_ASSET_BASE}assets/audio/animals/sheep.mp3`,
  rooster: `${AUDIO_ASSET_BASE}assets/audio/animals/rooster.mp3`,
  owl: `${AUDIO_ASSET_BASE}assets/audio/animals/owl.mp3`,
  pig: `${AUDIO_ASSET_BASE}assets/audio/animals/pig.mp3`,
  horse: `${AUDIO_ASSET_BASE}assets/audio/animals/horse.mp3`,
  monkey: `${AUDIO_ASSET_BASE}assets/audio/animals/monkey.mp3`,
  tiger: `${AUDIO_ASSET_BASE}assets/audio/animals/tiger.mp3`,
  hen: `${AUDIO_ASSET_BASE}assets/audio/animals/hen.mp3`,
  crow: `${AUDIO_ASSET_BASE}assets/audio/animals/crow.mp3`,
  cuckoo: `${AUDIO_ASSET_BASE}assets/audio/animals/cuckoo.mp3`,
  goose: `${AUDIO_ASSET_BASE}assets/audio/animals/goose.mp3`,
  bee: `${AUDIO_ASSET_BASE}assets/audio/animals/bee.mp3`,
};

const REAL_SFX_AUDIO_URLS: Record<RealSfxSoundId, string> = {
  boing: `${AUDIO_ASSET_BASE}assets/audio/sfx/boing.mp3`,
  pop: `${AUDIO_ASSET_BASE}assets/audio/sfx/pop.mp3`,
  sparkle: `${AUDIO_ASSET_BASE}assets/audio/sfx/sparkle.mp3`,
  whistle: `${AUDIO_ASSET_BASE}assets/audio/sfx/whistle.mp3`,
  laser: `${AUDIO_ASSET_BASE}assets/audio/sfx/laser.mp3`,
  cheer: `${AUDIO_ASSET_BASE}assets/audio/sfx/cheer.mp3`,
  train: `${AUDIO_ASSET_BASE}assets/audio/sfx/train.mp3`,
  drum: `${AUDIO_ASSET_BASE}assets/audio/sfx/drum.mp3`,
  guitar: `${AUDIO_ASSET_BASE}assets/audio/sfx/guitar.mp3`,
  bell: `${AUDIO_ASSET_BASE}assets/audio/sfx/bell.mp3`,
  xylophone: `${AUDIO_ASSET_BASE}assets/audio/sfx/xylophone.mp3`,
  trumpet: `${AUDIO_ASSET_BASE}assets/audio/sfx/trumpet.mp3`,
  piano: `${AUDIO_ASSET_BASE}assets/audio/sfx/piano.mp3`,
};

/**
 * Audio Synthesizer, Real Sample Player & Speech Service
 * Plays real recorded animal, bird, cartoon & instrument MP3s with instant Web Audio buffering
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicOscillators: OscillatorNode[] = [];
  private musicGain: GainNode | null = null;
  private isMusicPlaying = false;
  private musicTimer: number | null = null;
  private currentMusicVolume = 0.3;
  private lastSparkTapMs = 0;
  private sampleBufferCache = new Map<string, AudioBuffer>();
  private sampleLoading = new Map<string, Promise<AudioBuffer | null>>();
  private activeSampleSource: AudioBufferSourceNode | null = null;
  private activeHtmlAudio: HTMLAudioElement | null = null;

  private getEffVol(base = 0.5): number {
    if (globalIsMuted || globalSfxVolume <= 0.01) return 0;
    return Math.min(1, base * globalSfxVolume * 1.2);
  }

  private async loadSampleBuffer(url: string): Promise<AudioBuffer | null> {
    const cached = this.sampleBufferCache.get(url);
    if (cached) return cached;
    const inflight = this.sampleLoading.get(url);
    if (inflight) return inflight;
    if (typeof window === 'undefined') return null;

    const promise = (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const ctx = this.getContext();
        if (!ctx) return null;
        const decoded = await ctx.decodeAudioData(arr.slice(0));
        this.sampleBufferCache.set(url, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.sampleLoading.delete(url);
      }
    })();

    this.sampleLoading.set(url, promise);
    return promise;
  }

  stopActiveRealSound() {
    if (this.activeSampleSource) {
      try {
        this.activeSampleSource.stop();
        this.activeSampleSource.disconnect();
      } catch {
        // Ignore already stopped source
      }
      this.activeSampleSource = null;
    }
    if (this.activeHtmlAudio) {
      try {
        this.activeHtmlAudio.pause();
        this.activeHtmlAudio.currentTime = 0;
      } catch {
        // Ignore audio pause error
      }
      this.activeHtmlAudio = null;
    }
  }

  preloadRealSounds(kind: 'all' | 'animals' | 'sfx' = 'all') {
    if (typeof window === 'undefined') return;
    if (kind === 'all' || kind === 'animals') {
      Object.values(REAL_ANIMAL_AUDIO_URLS).forEach((url) => {
        void this.loadSampleBuffer(url);
      });
    }
    if (kind === 'all' || kind === 'sfx') {
      Object.values(REAL_SFX_AUDIO_URLS).forEach((url) => {
        void this.loadSampleBuffer(url);
      });
    }
  }

  private playRealAudioUrl(
    url: string,
    volume = 0.9,
    interruptPrevious = true,
    onFallback?: () => void
  ) {
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;

    if (interruptPrevious) {
      this.stopActiveRealSound();
    }

    const playBuffer = (ctx: AudioContext, buf: AudioBuffer) => {
      try {
        const src = ctx.createBufferSource();
        const gain = ctx.createGain();
        src.buffer = buf;
        gain.gain.value = Math.min(1, eff * 1.15);
        src.connect(gain);
        gain.connect(ctx.destination);
        if (interruptPrevious) {
          this.activeSampleSource = src;
        }
        src.onended = () => {
          if (this.activeSampleSource === src) {
            this.activeSampleSource = null;
          }
        };
        src.start(0);
      } catch {
        onFallback?.();
      }
    };

    const cached = this.sampleBufferCache.get(url);
    const ctx = this.getContext();
    if (cached && ctx) {
      playBuffer(ctx, cached);
      return;
    }

    // Play immediately with HTMLAudioElement while warming Web Audio buffer cache for zero-lag replays
    try {
      const audio = new Audio(url);
      audio.volume = Math.min(1, eff);
      audio.preload = 'auto';
      if (interruptPrevious) {
        this.activeHtmlAudio = audio;
      }
      audio.play().catch(() => {
        this.loadSampleBuffer(url)
          .then((buf) => {
            const c = this.getContext();
            if (buf && c) {
              playBuffer(c, buf);
            } else {
              onFallback?.();
            }
          })
          .catch(() => onFallback?.());
      });
      audio.addEventListener('ended', () => {
        if (this.activeHtmlAudio === audio) {
          this.activeHtmlAudio = null;
        }
      });
      // Warm decoded buffer in background for next tap
      void this.loadSampleBuffer(url);
    } catch {
      onFallback?.();
    }
  }

  playRealSfx(id: RealSfxSoundId, volume = 0.85) {
    haptics.snap();
    const url = REAL_SFX_AUDIO_URLS[id];
    if (!url) return;
    this.playRealAudioUrl(url, volume, false);
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Cheerful bubbly pop sound (for buttons, balloons, taps)
   */
  playPop(volume = 0.5) {
    haptics.tap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(eff * 0.7, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.11);
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Delightful bouncy audio feedback for child menu button interactions
   */
  playBouncyMenuTap(volume = 0.52) {
    haptics.tap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Primary bouncy pop with spring overtone
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(380, now);
      osc1.frequency.exponentialRampToValueAtTime(740, now + 0.045);
      osc1.frequency.exponentialRampToValueAtTime(460, now + 0.11);

      gain1.gain.setValueAtTime(eff * 0.55, now);
      gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.13);

      // Cute playful harmonic shimmer
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(880, now + 0.015);
      osc2.frequency.exponentialRampToValueAtTime(1174.66, now + 0.07);

      gain2.gain.setValueAtTime(eff * 0.22, now + 0.015);
      gain2.gain.exponentialRampToValueAtTime(0.005, now + 0.11);

      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);

      osc1.start(now);
      osc1.stop(now + 0.14);
      osc2.start(now + 0.015);
      osc2.stop(now + 0.12);
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Sparkly cartoon chime sound for buttons, milestones and rewards
   */
  playCartoonChime(volume = 0.55) {
    haptics.snap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const chimeTones = [659.25, 880.0, 1174.66]; // E5, A5, D6
      chimeTones.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.045);

        const startTime = now + idx * 0.045;
        gain.gain.setValueAtTime(eff * 0.35, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.28);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.3);
      });
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Sparkling bell chime (for correct answers, star earned)
   */
  playChime(volume = 0.6) {
    haptics.snap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const freqs = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.06);

        const startTime = ctx.currentTime + idx * 0.06;
        gain.gain.setValueAtTime(eff * 0.4, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.36);
      });
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Joyful victory fanfare (for completed puzzle, puzzle stage win)
   */
  playFanfare(volume = 0.6) {
    haptics.celebration();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const notes = [
        { f: 523.25, t: 0.0, d: 0.15 },
        { f: 659.25, t: 0.12, d: 0.15 },
        { f: 783.99, t: 0.24, d: 0.15 },
        { f: 1046.5, t: 0.36, d: 0.4 },
        { f: 1318.51, t: 0.48, d: 0.6 }
      ];

      notes.forEach(n => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.f, ctx.currentTime + n.t);

        const start = ctx.currentTime + n.t;
        gain.gain.setValueAtTime(eff * 0.5, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + n.d);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + n.d + 0.02);
      });
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Marimba tap sound (for menu navigation & letter selection)
   */
  playTap(volume = 0.4) {
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(160, ctx.currentTime + 0.07);

      gain.gain.setValueAtTime(eff * 0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Tactile magnetic snap-to-grid click + sparkle chime for sticker placement
   */
  playSnapToGrid(volume = 0.55) {
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Crisp magnetic click transient
      const clickOsc = ctx.createOscillator();
      const clickGain = ctx.createGain();
      clickOsc.type = 'triangle';
      clickOsc.frequency.setValueAtTime(680, now);
      clickOsc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
      clickGain.gain.setValueAtTime(eff * 0.65, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      clickOsc.connect(clickGain);
      clickGain.connect(ctx.destination);
      clickOsc.start(now);
      clickOsc.stop(now + 0.06);

      // Soft sparkle harmonic ping (B5 -> E6)
      const pingOsc = ctx.createOscillator();
      const pingGain = ctx.createGain();
      pingOsc.type = 'sine';
      pingOsc.frequency.setValueAtTime(987.77, now + 0.015);
      pingOsc.frequency.exponentialRampToValueAtTime(1318.5, now + 0.11);
      pingGain.gain.setValueAtTime(eff * 0.32, now + 0.015);
      pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      pingOsc.connect(pingGain);
      pingGain.connect(ctx.destination);
      pingOsc.start(now + 0.015);
      pingOsc.stop(now + 0.19);
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Delightful bouncy ascending glockenspiel/chime with sparkle overtone for sticker tap & drop
   */
  playBouncyStickerChime(pitchMultiplier = 1, volume = 0.58) {
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const p = Math.max(0.7, Math.min(1.6, pitchMultiplier));

      // Quick springy pop attack
      const popOsc = ctx.createOscillator();
      const popGain = ctx.createGain();
      popOsc.type = 'sine';
      popOsc.frequency.setValueAtTime(280 * p, now);
      popOsc.frequency.exponentialRampToValueAtTime(640 * p, now + 0.055);
      popGain.gain.setValueAtTime(eff * 0.42, now);
      popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      popOsc.connect(popGain);
      popGain.connect(ctx.destination);
      popOsc.start(now);
      popOsc.stop(now + 0.085);

      // Ascending cheerful bouncy chime triad (C6 - E6 - G6)
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + 0.02 + idx * 0.045;
        osc.type = idx === notes.length - 1 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq * p, start);
        osc.frequency.exponentialRampToValueAtTime(freq * p * 1.03, start + 0.06);
        osc.frequency.exponentialRampToValueAtTime(freq * p, start + 0.14);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(eff * (idx === notes.length - 1 ? 0.3 : 0.26), start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28 + idx * 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.35 + idx * 0.04);
      });
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Bloop / cartoon wobble sound (for card flip or drag)
   */
  playBloop(volume = 0.45) {
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(540, ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(eff * 0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.13);
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Cute animal quack / squeak (for ducklings & animals)
   */
  playQuack(volume = 0.5) {
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(380, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.18);

      gain.gain.setValueAtTime(eff * 0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.21);
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Soft boing / friendly retry sound
   */
  playBoing(volume = 0.4) {
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(320, ctx.currentTime + 0.1);
      osc.frequency.linearRampToValueAtTime(200, ctx.currentTime + 0.22);

      gain.gain.setValueAtTime(eff * 0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Warm marimba / piano note for Animal Piano & Music Band
   */
  playMusicalNote(freq: number, waveType: OscillatorType = 'triangle', volume = 0.55) {
    haptics.tap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = waveType;
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(eff * 0.55, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

      const gain2 = ctx.createGain();
      gain2.gain.setValueAtTime(eff * 0.14, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc1.connect(gain);
      osc2.connect(gain2);
      gain.connect(ctx.destination);
      gain2.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.55);
      osc2.stop(now + 0.28);
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Real recorded animal & bird vocalizations (studio MP3s with silent Web Audio fallback)
   */
  playAnimalSynth(animal: RealAnimalSoundId) {
    haptics.snap();
    const eff = this.getEffVol(0.9);
    if (eff <= 0) return;

    const realUrl = REAL_ANIMAL_AUDIO_URLS[animal];
    if (realUrl) {
      this.playRealAudioUrl(realUrl, 0.92, true, () => this.playAnimalSynthFallback(animal));
      return;
    }
    this.playAnimalSynthFallback(animal);
  }

  private playAnimalSynthFallback(animal: RealAnimalSoundId) {
    const eff = this.getEffVol(0.75);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const createNoiseBuffer = (dur: number) => {
        const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        return buf;
      };

      if (animal === 'lion') {
        // Deep throaty glottal growl + subharmonic + filtered breath roar
        const sub = ctx.createOscillator();
        const fund = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const formant = ctx.createBiquadFilter();
        const bodyGain = ctx.createGain();

        sub.type = 'triangle';
        sub.frequency.setValueAtTime(68, now);
        sub.frequency.exponentialRampToValueAtTime(48, now + 0.72);

        fund.type = 'sawtooth';
        fund.frequency.setValueAtTime(145, now);
        fund.frequency.linearRampToValueAtTime(170, now + 0.14);
        fund.frequency.exponentialRampToValueAtTime(86, now + 0.72);

        lfo.type = 'sine';
        lfo.frequency.value = 26;
        lfoGain.gain.value = 18;
        lfo.connect(lfoGain);
        lfoGain.connect(fund.frequency);

        formant.type = 'lowpass';
        formant.frequency.setValueAtTime(640, now);
        formant.frequency.exponentialRampToValueAtTime(290, now + 0.72);
        formant.Q.value = 2.4;

        bodyGain.gain.setValueAtTime(0.001, now);
        bodyGain.gain.linearRampToValueAtTime(eff * 0.65, now + 0.08);
        bodyGain.gain.exponentialRampToValueAtTime(0.004, now + 0.75);

        sub.connect(formant);
        fund.connect(formant);
        formant.connect(bodyGain);
        bodyGain.connect(ctx.destination);

        // Breath noise layer for realistic lion snarl texture
        const noise = ctx.createBufferSource();
        noise.buffer = createNoiseBuffer(0.75);
        const nFilter = ctx.createBiquadFilter();
        nFilter.type = 'bandpass';
        nFilter.frequency.setValueAtTime(520, now);
        nFilter.Q.value = 1.6;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.001, now);
        nGain.gain.linearRampToValueAtTime(eff * 0.42, now + 0.1);
        nGain.gain.exponentialRampToValueAtTime(0.003, now + 0.74);
        noise.connect(nFilter);
        nFilter.connect(nGain);
        nGain.connect(ctx.destination);

        lfo.start(now);
        sub.start(now);
        fund.start(now);
        noise.start(now);
        lfo.stop(now + 0.78);
        sub.stop(now + 0.78);
        fund.stop(now + 0.78);
        noise.stop(now + 0.76);
        return;
      }

      if (animal === 'cow') {
        // Warm vocal-tract formant Moo (Mmmmm-oooooo-uh)
        const fund = ctx.createOscillator();
        const harm = ctx.createOscillator();
        const vib = ctx.createOscillator();
        const vibGain = ctx.createGain();
        const formant = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        fund.type = 'sawtooth';
        fund.frequency.setValueAtTime(118, now);
        fund.frequency.linearRampToValueAtTime(152, now + 0.24);
        fund.frequency.linearRampToValueAtTime(132, now + 0.78);

        harm.type = 'triangle';
        harm.frequency.setValueAtTime(236, now);
        harm.frequency.linearRampToValueAtTime(304, now + 0.24);
        harm.frequency.linearRampToValueAtTime(264, now + 0.78);

        vib.type = 'sine';
        vib.frequency.value = 5.5;
        vibGain.gain.value = 3.5;
        vib.connect(vibGain);
        vibGain.connect(fund.frequency);

        // Nasal 'M' -> open 'OO' vowel formant sweep
        formant.type = 'lowpass';
        formant.frequency.setValueAtTime(280, now);
        formant.frequency.linearRampToValueAtTime(620, now + 0.26);
        formant.frequency.linearRampToValueAtTime(380, now + 0.8);
        formant.Q.value = 3.2;

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(eff * 0.55, now + 0.14);
        gain.gain.setValueAtTime(eff * 0.52, now + 0.55);
        gain.gain.exponentialRampToValueAtTime(0.003, now + 0.86);

        fund.connect(formant);
        harm.connect(formant);
        formant.connect(gain);
        gain.connect(ctx.destination);

        vib.start(now);
        fund.start(now);
        harm.start(now);
        vib.stop(now + 0.88);
        fund.stop(now + 0.88);
        harm.stop(now + 0.88);
        return;
      }

      if (animal === 'duck') {
        // Double nasal bill-formant "Quack-Quack!"
        [0, 0.21].forEach((offset) => {
          const osc = ctx.createOscillator();
          const nasal = ctx.createBiquadFilter();
          const f2 = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          const t0 = now + offset;

          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(360, t0);
          osc.frequency.exponentialRampToValueAtTime(275, t0 + 0.15);

          nasal.type = 'bandpass';
          nasal.frequency.setValueAtTime(1150, t0);
          nasal.frequency.exponentialRampToValueAtTime(760, t0 + 0.15);
          nasal.Q.value = 3.6;

          f2.type = 'lowpass';
          f2.frequency.value = 2100;

          gain.gain.setValueAtTime(0.001, t0);
          gain.gain.linearRampToValueAtTime(eff * 0.65, t0 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.003, t0 + 0.16);

          osc.connect(nasal);
          nasal.connect(f2);
          f2.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.17);
        });
        return;
      }

      if (animal === 'dog') {
        // Punchy two-bark chest resonance "Woof! Woof!"
        [0, 0.2].forEach((offset, idx) => {
          const t0 = now + offset;
          const osc = ctx.createOscillator();
          const sub = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();

          const base = idx === 0 ? 310 : 340;
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(base, t0);
          osc.frequency.exponentialRampToValueAtTime(135, t0 + 0.12);

          sub.type = 'triangle';
          sub.frequency.setValueAtTime(base * 0.5, t0);
          sub.frequency.exponentialRampToValueAtTime(95, t0 + 0.12);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(1100, t0);
          filter.frequency.exponentialRampToValueAtTime(320, t0 + 0.12);
          filter.Q.value = 2.5;

          gain.gain.setValueAtTime(0.001, t0);
          gain.gain.linearRampToValueAtTime(eff * 0.72, t0 + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.004, t0 + 0.135);

          osc.connect(filter);
          sub.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          sub.start(t0);
          osc.stop(t0 + 0.145);
          sub.stop(t0 + 0.145);
        });
        return;
      }

      if (animal === 'cat') {
        // Expressive "Mee-owww" glide with smooth vowel formant
        const osc = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const formant = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(480, now);
        osc.frequency.linearRampToValueAtTime(790, now + 0.15);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.52);

        osc2.type = 'sawtooth';
        osc2.frequency.setValueAtTime(960, now);
        osc2.frequency.linearRampToValueAtTime(1580, now + 0.15);
        osc2.frequency.exponentialRampToValueAtTime(840, now + 0.52);

        formant.type = 'bandpass';
        formant.frequency.setValueAtTime(950, now);
        formant.frequency.linearRampToValueAtTime(1650, now + 0.18);
        formant.frequency.linearRampToValueAtTime(880, now + 0.52);
        formant.Q.value = 1.8;

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(eff * 0.58, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.003, now + 0.54);

        osc.connect(formant);
        osc2.connect(formant);
        formant.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc2.start(now);
        osc.stop(now + 0.56);
        osc2.stop(now + 0.56);
        return;
      }

      if (animal === 'frog') {
        // Double "Rib-bit!" resonant throat croak
        [0, 0.14].forEach((offset, idx) => {
          const t0 = now + offset;
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          const dur = idx === 0 ? 0.08 : 0.14;

          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(140, t0);
          osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 280 : 390, t0 + dur);

          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(480, t0);
          filter.frequency.exponentialRampToValueAtTime(920, t0 + dur);
          filter.Q.value = 4.2;

          gain.gain.setValueAtTime(0.001, t0);
          gain.gain.linearRampToValueAtTime(eff * 0.65, t0 + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.003, t0 + dur + 0.02);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + dur + 0.03);
        });
        return;
      }

      if (animal === 'elephant') {
        // Brassy trunk trumpet with air rush + vibrato
        const osc = ctx.createOscillator();
        const vib = ctx.createOscillator();
        const vibGain = ctx.createGain();
        const brass = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.18);
        osc.frequency.linearRampToValueAtTime(520, now + 0.45);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.65);

        vib.type = 'sine';
        vib.frequency.value = 18;
        vibGain.gain.value = 14;
        vib.connect(vibGain);
        vibGain.connect(osc.frequency);

        brass.type = 'bandpass';
        brass.frequency.setValueAtTime(950, now);
        brass.frequency.linearRampToValueAtTime(1500, now + 0.2);
        brass.Q.value = 2.0;

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(eff * 0.68, now + 0.07);
        gain.gain.exponentialRampToValueAtTime(0.003, now + 0.66);

        osc.connect(brass);
        brass.connect(gain);
        gain.connect(ctx.destination);

        vib.start(now);
        osc.start(now);
        vib.stop(now + 0.68);
        osc.stop(now + 0.68);
        return;
      }

      if (animal === 'sheep') {
        // Warm vibrato bleat "Baa-aaa!"
        const fund = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const formant = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        fund.type = 'sawtooth';
        fund.frequency.setValueAtTime(220, now);
        fund.frequency.linearRampToValueAtTime(265, now + 0.12);
        fund.frequency.linearRampToValueAtTime(205, now + 0.62);

        lfo.type = 'sine';
        lfo.frequency.value = 24;
        lfoGain.gain.value = 22;
        lfo.connect(lfoGain);
        lfoGain.connect(fund.frequency);

        formant.type = 'bandpass';
        formant.frequency.setValueAtTime(880, now);
        formant.frequency.linearRampToValueAtTime(1120, now + 0.2);
        formant.Q.value = 2.6;

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(eff * 0.58, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.003, now + 0.65);

        fund.connect(formant);
        formant.connect(gain);
        gain.connect(ctx.destination);

        lfo.start(now);
        fund.start(now);
        lfo.stop(now + 0.67);
        fund.stop(now + 0.67);
        return;
      }

      if (animal === 'rooster') {
        // Cheerful 4-syllable "Cock-a-doodle-dooo!"
        const notes = [
          { f0: 520, f1: 680, t: 0, d: 0.1 },
          { f0: 660, f1: 580, t: 0.12, d: 0.08 },
          { f0: 740, f1: 920, t: 0.22, d: 0.12 },
          { f0: 880, f1: 610, t: 0.36, d: 0.38 },
        ];
        notes.forEach((n) => {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(n.f0, now + n.t);
          osc.frequency.linearRampToValueAtTime(n.f1, now + n.t + n.d);

          filter.type = 'bandpass';
          filter.frequency.value = 1450;
          filter.Q.value = 1.9;

          gain.gain.setValueAtTime(0.001, now + n.t);
          gain.gain.linearRampToValueAtTime(eff * 0.52, now + n.t + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.003, now + n.t + n.d);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + n.t);
          osc.stop(now + n.t + n.d + 0.02);
        });
        return;
      }

      if (animal === 'owl') {
        // Soft resonant double "Hoo... Hoooo!"
        [
          { t: 0, d: 0.2, f0: 440, f1: 390 },
          { t: 0.28, d: 0.44, f0: 460, f1: 350 },
        ].forEach((n) => {
          const osc = ctx.createOscillator();
          const over = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(n.f0, now + n.t);
          osc.frequency.exponentialRampToValueAtTime(n.f1, now + n.t + n.d);

          over.type = 'triangle';
          over.frequency.setValueAtTime(n.f0 * 2, now + n.t);
          over.frequency.exponentialRampToValueAtTime(n.f1 * 2, now + n.t + n.d);

          const overGain = ctx.createGain();
          overGain.gain.value = 0.14;

          gain.gain.setValueAtTime(0.001, now + n.t);
          gain.gain.linearRampToValueAtTime(eff * 0.55, now + n.t + 0.06);
          gain.gain.exponentialRampToValueAtTime(0.003, now + n.t + n.d);

          osc.connect(gain);
          over.connect(overGain);
          overGain.connect(gain);
          gain.connect(ctx.destination);

          osc.start(now + n.t);
          over.start(now + n.t);
          osc.stop(now + n.t + n.d + 0.02);
          over.stop(now + n.t + n.d + 0.02);
        });
        return;
      }

      if (animal === 'pig') {
        // Snappy double nasal "Oink! Oink!"
        [0, 0.2].forEach((offset) => {
          const t0 = now + offset;
          const osc = ctx.createOscillator();
          const lfo = ctx.createOscillator();
          const lfoGain = ctx.createGain();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();

          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(115, t0);
          osc.frequency.exponentialRampToValueAtTime(250, t0 + 0.11);
          osc.frequency.exponentialRampToValueAtTime(140, t0 + 0.16);

          lfo.type = 'sine';
          lfo.frequency.value = 34;
          lfoGain.gain.value = 24;
          lfo.connect(lfoGain);
          lfoGain.connect(osc.frequency);

          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(640, t0);
          filter.Q.value = 2.8;

          gain.gain.setValueAtTime(0.001, t0);
          gain.gain.linearRampToValueAtTime(eff * 0.62, t0 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.003, t0 + 0.165);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);

          lfo.start(t0);
          osc.start(t0);
          lfo.stop(t0 + 0.18);
          osc.stop(t0 + 0.18);
        });
        return;
      }

      if (animal === 'horse') {
        // Expressive neigh / whinny descending vibrato
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.linearRampToValueAtTime(860, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.72);

        lfo.type = 'sine';
        lfo.frequency.value = 17;
        lfoGain.gain.value = 45;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1250, now);
        filter.frequency.exponentialRampToValueAtTime(650, now + 0.72);
        filter.Q.value = 2.2;

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(eff * 0.56, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.003, now + 0.74);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        lfo.start(now);
        osc.start(now);
        lfo.stop(now + 0.76);
        osc.stop(now + 0.76);
        return;
      }

      if (animal === 'monkey') {
        // Playful "Ooh-ooh-aah-aah!" chirps
        [
          { t: 0, f0: 540, f1: 860 },
          { t: 0.15, f0: 580, f1: 920 },
          { t: 0.32, f0: 760, f1: 1120 },
          { t: 0.48, f0: 780, f1: 1180 },
        ].forEach((n) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(n.f0, now + n.t);
          osc.frequency.exponentialRampToValueAtTime(n.f1, now + n.t + 0.11);

          gain.gain.setValueAtTime(0.001, now + n.t);
          gain.gain.linearRampToValueAtTime(eff * 0.52, now + n.t + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.003, now + n.t + 0.125);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + n.t);
          osc.stop(now + n.t + 0.13);
        });
        return;
      }

      // Bird: melodious songbird chirps
      [0, 0.14, 0.28].forEach((offset, idx) => {
        const bOsc = ctx.createOscillator();
        const bGain = ctx.createGain();
        const fStart = idx === 1 ? 1480 : 1280;
        bOsc.type = 'sine';
        bOsc.frequency.setValueAtTime(fStart, now + offset);
        bOsc.frequency.exponentialRampToValueAtTime(fStart * 1.55, now + offset + 0.055);
        bOsc.frequency.exponentialRampToValueAtTime(fStart * 1.12, now + offset + 0.11);
        bGain.gain.setValueAtTime(0.001, now + offset);
        bGain.gain.linearRampToValueAtTime(eff * 0.42, now + offset + 0.015);
        bGain.gain.exponentialRampToValueAtTime(0.003, now + offset + 0.12);
        bOsc.connect(bGain);
        bGain.connect(ctx.destination);
        bOsc.start(now + offset);
        bOsc.stop(now + offset + 0.125);
      });
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Soundboard Musical Instruments & Cartoon Effects (Real MP3 samples with synth fallback)
   */
  playDrum(volume = 0.85) {
    haptics.snap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    this.playRealAudioUrl(REAL_SFX_AUDIO_URLS.drum, volume, false, () => {
      try {
        const ctx = this.getContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
        gain.gain.setValueAtTime(eff * 0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.23);
      } catch {
        // Ignored
      }
    });
  }

  playGuitar(volume = 0.85) {
    haptics.tap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    this.playRealAudioUrl(REAL_SFX_AUDIO_URLS.guitar, volume, false, () => {
      try {
        const ctx = this.getContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        [329.63, 440.0, 523.25].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + i * 0.04);
          gain.gain.setValueAtTime(eff * 0.35, now + i * 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.04);
          osc.stop(now + 0.46);
        });
      } catch {
        // Ignored
      }
    });
  }

  playBell(volume = 0.85) {
    haptics.snap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    this.playRealAudioUrl(REAL_SFX_AUDIO_URLS.bell, volume, false, () => {
      try {
        const ctx = this.getContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        [880, 1320, 1760].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(eff * (0.45 / (idx + 1)), now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.56);
        });
      } catch {
        // Ignored
      }
    });
  }

  playXylophone(volume = 0.85) {
    haptics.tap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    this.playRealAudioUrl(REAL_SFX_AUDIO_URLS.xylophone, volume, false, () => {
      try {
        const ctx = this.getContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        [523.25, 587.33, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + idx * 0.055);
          gain.gain.setValueAtTime(eff * 0.4, now + idx * 0.055);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.055);
          osc.stop(now + idx * 0.055 + 0.3);
        });
      } catch {
        // Ignored
      }
    });
  }

  playTrumpet(volume = 0.85) {
    haptics.snap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    this.playRealAudioUrl(REAL_SFX_AUDIO_URLS.trumpet, volume, false, () => {
      try {
        const ctx = this.getContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        [
          { f: 440, t: 0, d: 0.14 },
          { f: 554.37, t: 0.14, d: 0.14 },
          { f: 659.25, t: 0.28, d: 0.32 }
        ].forEach((n) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(n.f, now + n.t);
          gain.gain.setValueAtTime(eff * 0.24, now + n.t);
          gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + n.t);
          osc.stop(now + n.t + n.d + 0.02);
        });
      } catch {
        // Ignored
      }
    });
  }

  playCartoonLaser(volume = 0.8) {
    haptics.tap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    this.playRealAudioUrl(REAL_SFX_AUDIO_URLS.laser, volume, false, () => {
      try {
        const ctx = this.getContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.24);
        gain.gain.setValueAtTime(eff * 0.28, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.26);
      } catch {
        // Ignored
      }
    });
  }

  playWhistle(volume = 0.82) {
    haptics.tap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    this.playRealAudioUrl(REAL_SFX_AUDIO_URLS.whistle, volume, false, () => {
      try {
        const ctx = this.getContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.linearRampToValueAtTime(1320, now + 0.16);
        osc.frequency.linearRampToValueAtTime(840, now + 0.32);
        gain.gain.setValueAtTime(eff * 0.36, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
      } catch {
        // Ignored
      }
    });
  }

  /**
   * Real recorded wooden steam train whistle (with synth fallback)
   */
  playTrainWhistle(volume = 0.88) {
    haptics.celebration();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    this.playRealAudioUrl(REAL_SFX_AUDIO_URLS.train, volume, false, () => {
      try {
        const ctx = this.getContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const blasts = [
          { t: 0.0, d: 0.28, pitchLift: 1.0 },
          { t: 0.36, d: 0.56, pitchLift: 1.03 },
        ];
        const chord = [587.33, 739.99, 880.0];
        blasts.forEach((blast) => {
          const t0 = now + blast.t;
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(1950, t0);
          filter.frequency.exponentialRampToValueAtTime(1350, t0 + blast.d);
          const masterGain = ctx.createGain();
          masterGain.gain.setValueAtTime(0.001, t0);
          masterGain.gain.linearRampToValueAtTime(eff * 0.42, t0 + 0.04);
          masterGain.gain.exponentialRampToValueAtTime(0.001, t0 + blast.d);
          filter.connect(masterGain);
          masterGain.connect(ctx.destination);
          chord.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            osc.type = idx === 0 ? 'triangle' : 'sawtooth';
            osc.frequency.setValueAtTime(freq * blast.pitchLift, t0);
            osc.connect(filter);
            osc.start(t0);
            osc.stop(t0 + blast.d + 0.03);
          });
        });
      } catch {
        // Audio error suppressed
      }
    });
  }

  /**
   * Extra lively sparkle + cheer chord fanfare for completing Daily Missions
   */
  playMissionCompleteCheer(volume = 0.65) {
    haptics.celebration();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const fanfare = [
        { f: 523.25, t: 0.0, d: 0.14 },
        { f: 659.25, t: 0.09, d: 0.14 },
        { f: 783.99, t: 0.18, d: 0.14 },
        { f: 1046.5, t: 0.27, d: 0.22 },
        { f: 987.77, t: 0.39, d: 0.12 },
        { f: 1046.5, t: 0.5, d: 0.45 },
        { f: 1318.51, t: 0.5, d: 0.45 },
        { f: 1567.98, t: 0.5, d: 0.45 },
      ];
      fanfare.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.f, now + n.t);
        gain.gain.setValueAtTime(eff * 0.36, now + n.t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.03);
      });
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Bubbly crystal pop for tapping interactive floating stars in celebration overlay
   */
  playStarPopBurst(pitchMultiplier = 1, volume = 0.55) {
    haptics.snap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const popOsc = ctx.createOscillator();
      const popGain = ctx.createGain();
      popOsc.type = 'sine';
      popOsc.frequency.setValueAtTime(480 * pitchMultiplier, now);
      popOsc.frequency.exponentialRampToValueAtTime(1120 * pitchMultiplier, now + 0.09);
      popGain.gain.setValueAtTime(eff * 0.55, now);
      popGain.gain.exponentialRampToValueAtTime(0.005, now + 0.11);
      popOsc.connect(popGain);
      popGain.connect(ctx.destination);
      popOsc.start(now);
      popOsc.stop(now + 0.12);

      const chimeOsc = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chimeOsc.type = 'triangle';
      chimeOsc.frequency.setValueAtTime(1318.5 * pitchMultiplier, now + 0.04);
      chimeGain.gain.setValueAtTime(eff * 0.32, now + 0.04);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      chimeOsc.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chimeOsc.start(now + 0.04);
      chimeOsc.stop(now + 0.3);
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Springy cartoon boing with wobbly pitch bend (for stickers & puzzle bounces)
   */
  playCartoonBoing(volume = 0.55) {
    haptics.tap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(270, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.25);
      gain.gain.setValueAtTime(eff * 0.55, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.29);
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Funny rubber-ducky squeak (for playful sticker drops)
   */
  playFunnySqueak(volume = 0.52) {
    haptics.tap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [0, 0.1].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const base = idx === 0 ? 720 : 880;
        osc.frequency.setValueAtTime(base, now + offset);
        osc.frequency.exponentialRampToValueAtTime(base * 1.65, now + offset + 0.045);
        osc.frequency.exponentialRampToValueAtTime(base * 0.9, now + offset + 0.085);
        gain.gain.setValueAtTime(eff * 0.42, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.005, now + offset + 0.09);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.095);
      });
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Playful ascending giggle chime (for matching pairs & joyful moments)
   */
  playGiggleChime(volume = 0.58) {
    haptics.snap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [587.33, 739.99, 880, 1174.66].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.055);
        gain.gain.setValueAtTime(eff * 0.42, now + idx * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.002, now + idx * 0.055 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.24);
      });
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Sparkling soap-bubble pop with pitch scaling for Balloon Pop & Bubble Counting
   */
  playBubblePop(count = 1, volume = 0.58) {
    haptics.snap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const pitchMult = Math.min(1.85, 0.92 + (count % 10) * 0.075);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340 * pitchMult, now);
      osc.frequency.exponentialRampToValueAtTime(1180 * pitchMult, now + 0.065);
      gain.gain.setValueAtTime(eff * 0.6, now);
      gain.gain.exponentialRampToValueAtTime(0.003, now + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Soft rubbery cartoon bounce sound when balloons or bubbles collide
   */
  playBalloonBounce(volume = 0.22) {
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(390, now + 0.055);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.095);
      gain.gain.setValueAtTime(eff * 0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.002, now + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Juicy cartoon pop + ascending marimba counting chime (with golden sparkle chord)
   */
  playBalloonPopCartoon(count = 1, isGolden = false, volume = 0.62) {
    haptics.snap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5, 1174.66, 1318.51];
      const noteFreq = scale[(Math.max(1, count) - 1) % scale.length];

      // 1. Crisp rubber pop transient
      const popOsc = ctx.createOscillator();
      const popGain = ctx.createGain();
      popOsc.type = 'sine';
      popOsc.frequency.setValueAtTime(320, now);
      popOsc.frequency.exponentialRampToValueAtTime(1100, now + 0.05);
      popGain.gain.setValueAtTime(eff * 0.55, now);
      popGain.gain.exponentialRampToValueAtTime(0.003, now + 0.075);
      popOsc.connect(popGain);
      popGain.connect(ctx.destination);
      popOsc.start(now);
      popOsc.stop(now + 0.08);

      // 2. Ascending marimba counting note
      const chimeOsc = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chimeOsc.type = 'triangle';
      chimeOsc.frequency.setValueAtTime(noteFreq, now + 0.02);
      chimeGain.gain.setValueAtTime(eff * 0.48, now + 0.02);
      chimeGain.gain.exponentialRampToValueAtTime(0.002, now + 0.24);
      chimeOsc.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chimeOsc.start(now + 0.02);
      chimeOsc.stop(now + 0.25);

      // 3. Extra sparkle arpeggio for Golden Star Balloons
      if (isGolden) {
        [1046.5, 1318.51, 1567.98].forEach((f, idx) => {
          const gOsc = ctx.createOscillator();
          const gGain = ctx.createGain();
          gOsc.type = 'sine';
          const t0 = now + 0.04 + idx * 0.045;
          gOsc.frequency.setValueAtTime(f, t0);
          gGain.gain.setValueAtTime(eff * 0.36, t0);
          gGain.gain.exponentialRampToValueAtTime(0.002, t0 + 0.22);
          gOsc.connect(gGain);
          gGain.connect(ctx.destination);
          gOsc.start(t0);
          gOsc.stop(t0 + 0.23);
        });
      }
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Satisfying crisp snap + sparkle chord when snapping a jigsaw puzzle piece
   */
  playPuzzleSnapCheer(volume = 0.6) {
    haptics.snap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [659.25, 987.77, 1318.51].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);
        gain.gain.setValueAtTime(eff * 0.42, now + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.002, now + idx * 0.04 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 0.26);
      });
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Rotates playfully among cartoon sound effects whenever placing/tapping stickers
   */
  playRandomCartoonStickerSfx() {
    const pick = Math.floor(Math.random() * 4);
    if (pick === 0) this.playCartoonBoing();
    else if (pick === 1) this.playFunnySqueak();
    else if (pick === 2) this.playStarPopBurst(1.15);
    else this.playGiggleChime();
  }

  /**
   * Background Music Generator:
   * Generates a gentle, peaceful, cheerful music-box style lullaby loop
   */
  startBackgroundMusic(volume = 0.2) {
    this.currentMusicVolume = Math.max(0, Math.min(1, volume));
    if (this.isMusicPlaying) return;
    const ctx = this.getContext();
    if (!ctx) return;

    this.isMusicPlaying = true;
    const notes = [
      261.63, 329.63, 392.00, 523.25, // C E G C
      349.23, 440.00, 523.25, 659.25, // F A C E
      392.00, 493.88, 587.33, 783.99, // G B D G
      329.63, 392.00, 523.25, 659.25  // E G C E
    ];
    let noteIdx = 0;

    const playNextNote = () => {
      if (!this.isMusicPlaying || !this.ctx) return;
      try {
        const curCtx = this.ctx;
        if (
          curCtx.state === 'running' &&
          !globalIsMuted &&
          this.currentMusicVolume > 0.005 &&
          (typeof document === 'undefined' || !document.hidden)
        ) {
          const osc = curCtx.createOscillator();
          const gain = curCtx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(notes[noteIdx % notes.length], curCtx.currentTime);

          gain.gain.setValueAtTime(this.currentMusicVolume * 0.14, curCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, curCtx.currentTime + 0.55);

          osc.connect(gain);
          gain.connect(curCtx.destination);

          osc.start();
          osc.stop(curCtx.currentTime + 0.6);
          noteIdx++;
        }
        this.musicTimer = window.setTimeout(playNextNote, 420);
      } catch {
        // Audio error suppressed
      }
    };

    playNextNote();
  }

  setMusicVolume(volume: number) {
    this.currentMusicVolume = Math.max(0, Math.min(1, volume));
  }

  playMusicPreview(volume?: number) {
    const vol = Math.max(0, Math.min(1, volume ?? this.currentMusicVolume));
    if (vol <= 0.005) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.09);
        gain.gain.setValueAtTime(Math.max(0.01, vol * 0.18), now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.5);
      });
    } catch {
      // Audio error suppressed
    }
  }

  stopBackgroundMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  /**
   * Keeps Web Audio, background music loop, and speech synthesis alive & in sync
   * after mobile device rotations, fullscreen toggles, or tab/app resume events.
   */
  resumeAfterRotation(cfg?: {
    language?: string;
    sfxVolume?: number;
    speechVolume?: number;
    musicVolume?: number;
    isMuted?: boolean;
    speechEnabled?: boolean;
    speechPitch?: number;
    speechRate?: number;
  }) {
    if (cfg) {
      setGlobalAudioSettings(cfg);
      if (typeof cfg.musicVolume === 'number') {
        this.currentMusicVolume = Math.max(0, Math.min(1, cfg.musicVolume));
      }
    } else if (typeof window !== 'undefined') {
      try {
        const rawSettings =
          localStorage.getItem('kids_game_settings_v2') ||
          localStorage.getItem('kids_coloring_settings_v1');
        if (rawSettings) {
          const parsed = JSON.parse(rawSettings);
          setGlobalAudioSettings({
            language: parsed.language,
            sfxVolume: parsed.sfxVolume,
            speechVolume: parsed.speechVolume,
            isMuted: parsed.isMuted,
            speechEnabled: parsed.speechEnabled,
            speechPitch: parsed.speechPitch,
            speechRate: parsed.speechRate,
          });
          if (typeof parsed.musicVolume === 'number') {
            this.currentMusicVolume = Math.max(0, Math.min(1, parsed.musicVolume));
          }
        }
      } catch {
        // Ignore storage read errors
      }
    }

    try {
      if (this.ctx && this.ctx.state !== 'running' && !globalIsMuted) {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore AudioContext resume errors
    }

    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
      }
    } catch {
      // Ignore speechSynthesis resume errors
    }

    if (!globalIsMuted && this.currentMusicVolume > 0.005) {
      if (!this.isMusicPlaying || !this.musicTimer) {
        this.isMusicPlaying = false;
        this.startBackgroundMusic(this.currentMusicVolume);
      }
    }
  }

  isMusicActive(): boolean {
    return this.isMusicPlaying;
  }

  /**
   * Playful melodic pop + sparkle chime for tapping 3D cartoon cards on HomeScreen.
   * Cycles through a happy pentatonic scale so sequential taps play a cute tune.
   */
  playMagicCardTap(variantIndex = 0, volume = 0.54) {
    haptics.snap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const base = pentatonic[Math.abs(variantIndex) % pentatonic.length];

      // Bouncy bubble pop fundamental
      const popOsc = ctx.createOscillator();
      const popGain = ctx.createGain();
      popOsc.type = 'sine';
      popOsc.frequency.setValueAtTime(base * 0.65, now);
      popOsc.frequency.exponentialRampToValueAtTime(base * 1.15, now + 0.055);
      popOsc.frequency.exponentialRampToValueAtTime(base, now + 0.14);
      popGain.gain.setValueAtTime(0.001, now);
      popGain.gain.linearRampToValueAtTime(eff * 0.45, now + 0.012);
      popGain.gain.exponentialRampToValueAtTime(0.002, now + 0.17);
      popOsc.connect(popGain);
      popGain.connect(ctx.destination);
      popOsc.start(now);
      popOsc.stop(now + 0.18);

      // Sparkling twin fairy bell overtones
      [1.5, 2.0].forEach((mult, idx) => {
        const starOsc = ctx.createOscillator();
        const starGain = ctx.createGain();
        const t0 = now + 0.025 + idx * 0.04;
        starOsc.type = 'triangle';
        starOsc.frequency.setValueAtTime(base * mult, t0);
        starGain.gain.setValueAtTime(0.001, t0);
        starGain.gain.linearRampToValueAtTime(eff * (idx === 0 ? 0.24 : 0.18), t0 + 0.012);
        starGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28);
        starOsc.connect(starGain);
        starGain.connect(ctx.destination);
        starOsc.start(t0);
        starOsc.stop(t0 + 0.3);
      });
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Playful, unmistakable theme-matched cartoon sound effect when kids tap a Home learning card.
   */
  playCardThemeSfx(cardId: string, variantIndex = 0, volume = 0.62) {
    haptics.snap();
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;

    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const playTone = (
        freq: number,
        startOffset: number,
        dur: number,
        type: OscillatorType,
        gainScale: number,
        endFreq?: number
      ) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t0 = now + startOffset;
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t0);
        if (endFreq !== undefined) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + dur);
        }
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(eff * gainScale, t0 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
      };

      switch (cardId) {
        case 'coloring':
        case 'my_artwork':
          // Bubbly paint splash pop + sparkling rainbow ascent
          playTone(320, 0, 0.09, 'sine', 0.45, 760);
          [587.33, 739.99, 880, 1174.66].forEach((f, i) => playTone(f, 0.05 + i * 0.045, 0.22, 'triangle', 0.26));
          break;
        case 'abc':
        case 'word_builder':
        case 'barakhadi':
          // Crisp wooden toy xylophone 4-note melody
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            playTone(f, i * 0.05, 0.2, 'triangle', 0.36);
            playTone(f * 2, i * 0.05, 0.12, 'sine', 0.12);
          });
          break;
        case 'numbers':
        case 'clock_game':
          // Playful counting bell chime ding-ding-ding
          [698.46, 880, 1396.91].forEach((f, i) => playTone(f, i * 0.075, 0.28, 'sine', 0.32));
          break;
        case 'balloon_counting':
          // Snappy double cartoon bubble pop + sparkle
          playTone(280, 0, 0.075, 'sine', 0.5, 920);
          playTone(420, 0.09, 0.075, 'sine', 0.48, 1240);
          playTone(1567.98, 0.15, 0.18, 'triangle', 0.2);
          break;
        case 'pattern_train':
          // Cheerful toy train choo-choo whistle chord
          [0, 0.14].forEach((offset) => {
            playTone(587.33, offset, 0.12, 'triangle', 0.28);
            playTone(739.99, offset, 0.12, 'sine', 0.22);
          });
          playTone(880, 0.28, 0.18, 'triangle', 0.24, 1046.5);
          break;
        case 'jigsaw':
        case 'shapes':
        case 'memory':
          // Crisp tactile block snap + joyful chime
          playTone(620, 0, 0.05, 'triangle', 0.48, 260);
          [783.99, 1046.5, 1318.51].forEach((f, i) => playTone(f, 0.04 + i * 0.045, 0.22, 'sine', 0.26));
          break;
        case 'animal_sound_quiz':
        case 'matching':
        case 'pet_buddy':
          // Cute bouncy cartoon boing + friendly chirp
          playTone(260, 0, 0.12, 'sine', 0.46, 620);
          playTone(620, 0.11, 0.12, 'sine', 0.36, 460);
          playTone(1046.5, 0.18, 0.14, 'triangle', 0.25, 1318.5);
          break;
        case 'music_piano':
        case 'soundboard':
        case 'voice_studio':
          // Bright musical piano major-9 sparkle arpeggio
          [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((f, i) => playTone(f, i * 0.04, 0.32, 'triangle', 0.28));
          break;
        case 'stories_poems':
        case 'kid_story_maker':
        case 'magical_sticker_book':
        case 'sticker_designer':
        case 'party_decor':
          // Magical fairy wand harp glissando
          [659.25, 783.99, 987.77, 1318.51, 1567.98].forEach((f, i) => playTone(f, i * 0.045, 0.3, 'sine', 0.26));
          break;
        case 'space_dino':
        case 'science_lab':
          // Playful rocket sparkle whoosh + star ping
          playTone(240, 0, 0.18, 'triangle', 0.32, 960);
          playTone(1174.66, 0.16, 0.24, 'sine', 0.28);
          playTone(1760, 0.21, 0.22, 'sine', 0.18);
          break;
        case 'minigames':
        case 'quiz_mode':
          // Upbeat arcade power-up double coin ping
          playTone(987.77, 0, 0.1, 'square', 0.11);
          playTone(1318.51, 0.075, 0.24, 'triangle', 0.34);
          break;
        case 'trophy_room':
        case 'daily_rewards':
        case 'daily_missions':
        case 'sticker_album':
        case 'sticker_store':
          // Sparkling golden treasure chest chime
          [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => playTone(f, i * 0.05, 0.28, 'sine', 0.28));
          break;
        default:
          this.playMagicCardTap(variantIndex, volume);
      }
    } catch {
      this.playMagicCardTap(variantIndex, volume);
    }
  }

  /**
   * Subtle, debounced fairy sparkle micro-chime fired on general option taps app-wide.
   */
  playMagicSparkTap(volume = 0.22) {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastSparkTapMs < 110) return;
    this.lastSparkTapMs = nowMs;

    const eff = this.getEffVol(volume);
    if (eff <= 0) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const freqs = [1046.5, 1318.51, 1567.98, 1760.0];
      const f = freqs[Math.floor(Math.random() * freqs.length)];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.12, now + 0.065);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(eff * 0.42, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch {
      // Audio error suppressed
    }
  }

  /**
   * Plays a unique synthesized sparkle chime tailored to the kid's equipped Magician Wand!
   */
  playWandWinChime(wandId: string = 'starlight', volume = 0.62) {
    const eff = this.getEffVol(volume);
    if (eff <= 0) return;

    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const scheduleTone = (
        freq: number,
        startOffset: number,
        duration: number,
        wave: OscillatorType,
        gainScale: number,
        glideTo?: number
      ) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = wave;
        const start = now + startOffset;
        osc.frequency.setValueAtTime(freq, start);
        if (glideTo) {
          osc.frequency.exponentialRampToValueAtTime(glideTo, start + duration);
        }
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(eff * gainScale, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.02);
      };

      switch (wandId) {
        case 'rainbow_prism': {
          // Bright 7-note rainbow marimba sparkle bounce
          const notes = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 1046.5];
          notes.forEach((f, idx) => {
            scheduleTone(f, idx * 0.055, 0.2, 'triangle', 0.36);
            scheduleTone(f * 2, idx * 0.055 + 0.01, 0.14, 'sine', 0.16);
          });
          break;
        }
        case 'comet_sapphire': {
          // Fast icy sky-blue crystal glide + sapphire twin chimes
          scheduleTone(659.25, 0, 0.18, 'sine', 0.24, 1318.51);
          const crystalNotes = [987.77, 1174.66, 1479.98, 1975.53];
          crystalNotes.forEach((f, idx) => {
            scheduleTone(f, 0.09 + idx * 0.065, 0.26, 'sine', 0.3);
          });
          break;
        }
        case 'cosmic_nebula': {
          // Dreamy shimmering cosmic synth arpeggio
          const spaceNotes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
          spaceNotes.forEach((f, idx) => {
            scheduleTone(f, idx * 0.075, 0.34, 'triangle', 0.26);
            scheduleTone(f * 1.006, idx * 0.075 + 0.015, 0.34, 'sine', 0.2);
          });
          break;
        }
        case 'royal_aurora': {
          // Grand royal bell-brass fanfare + crystalline crown tail
          const royalNotes = [523.25, 659.25, 783.99, 1046.5, 1567.98, 2093.0];
          royalNotes.forEach((f, idx) => {
            const isFinal = idx === royalNotes.length - 1;
            scheduleTone(
              f,
              idx * 0.07,
              isFinal ? 0.52 : 0.22,
              idx < 3 ? 'triangle' : 'sine',
              isFinal ? 0.36 : 0.28
            );
          });
          scheduleTone(1046.5, 0.36, 0.45, 'triangle', 0.22);
          break;
        }
        case 'starlight':
        default: {
          // Warm golden harp glissando + shimmering C6/G6 fairy bells
          const goldNotes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
          goldNotes.forEach((f, idx) => {
            scheduleTone(f, idx * 0.06, 0.28, 'sine', 0.32);
          });
          scheduleTone(2093.0, 0.38, 0.36, 'sine', 0.18);
          break;
        }
      }
    } catch {
      // Audio error suppressed
    }
  }
}

export const sounds = new SoundEngine();

export type VoiceCharacterRole =
  | 'narrator'
  | 'child'
  | 'lion'
  | 'mouse'
  | 'crow'
  | 'rabbit'
  | 'tortoise'
  | 'woodcutter'
  | 'spirit'
  | 'ants'
  | 'grasshopper'
  | 'moon'
  | 'fox'
  | 'elephant'
  | 'owl'
  | 'dolphin'
  | 'sparrow'
  | 'squirrel'
  | 'chorus';

export interface VoiceCharacterProfile {
  label: string;
  emoji: string;
  pitch: number;
  rate: number;
  voicePref: 'female' | 'male';
}

export const VOICE_CHARACTER_PROFILES: Record<VoiceCharacterRole, VoiceCharacterProfile> = {
  narrator: { label: 'Storyteller', emoji: '🎙️', pitch: 1.02, rate: 0.92, voicePref: 'female' },
  child: { label: 'Twinkle', emoji: '👧', pitch: 1.24, rate: 0.98, voicePref: 'female' },
  lion: { label: 'Leo Lion', emoji: '🦁', pitch: 0.72, rate: 0.84, voicePref: 'male' },
  mouse: { label: 'Pip Mouse', emoji: '🐭', pitch: 1.42, rate: 1.04, voicePref: 'female' },
  crow: { label: 'Clever Crow', emoji: '🐦‍⬛', pitch: 1.22, rate: 0.98, voicePref: 'male' },
  rabbit: { label: 'Speedy Hare', emoji: '🐇', pitch: 1.20, rate: 1.05, voicePref: 'male' },
  tortoise: { label: 'Steady Tortoise', emoji: '🐢', pitch: 0.80, rate: 0.78, voicePref: 'male' },
  woodcutter: { label: 'Woodcutter', emoji: '🪓', pitch: 0.82, rate: 0.88, voicePref: 'male' },
  spirit: { label: 'River Spirit', emoji: '✨', pitch: 1.18, rate: 0.86, voicePref: 'female' },
  ants: { label: 'Busy Ants', emoji: '🐜', pitch: 1.30, rate: 1.02, voicePref: 'female' },
  grasshopper: { label: 'Hoppy', emoji: '🦗', pitch: 1.12, rate: 0.98, voicePref: 'male' },
  moon: { label: 'Uncle Moon', emoji: '🌙', pitch: 0.90, rate: 0.85, voicePref: 'female' },
  fox: { label: 'Foxy', emoji: '🦊', pitch: 1.18, rate: 0.98, voicePref: 'male' },
  elephant: { label: 'Baby Appu', emoji: '🐘', pitch: 0.78, rate: 0.86, voicePref: 'male' },
  owl: { label: 'Wise Owl', emoji: '🦉', pitch: 0.92, rate: 0.88, voicePref: 'male' },
  dolphin: { label: 'Splash Dolphin', emoji: '🐬', pitch: 1.26, rate: 1.0, voicePref: 'female' },
  sparrow: { label: 'Chirp Sparrow', emoji: '🐦', pitch: 1.34, rate: 1.02, voicePref: 'female' },
  squirrel: { label: 'Fluffy Squirrel', emoji: '🐿️', pitch: 1.28, rate: 1.04, voicePref: 'male' },
  chorus: { label: 'Sing-Along', emoji: '🎵', pitch: 1.16, rate: 0.95, voicePref: 'female' },
};

// Speech state tracking & callbacks
type SpeechListener = (speaking: boolean, text: string) => void;
const speechListeners: Set<SpeechListener> = new Set();
let currentSpeakingText = '';
let isSpeakingActive = false;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let speechSessionCounter = 0;
let lastSpeechTriggeredMs = 0;
let activeKaraokeTimers: ReturnType<typeof setTimeout>[] = [];

export function shouldSkipAutoWelcome(windowMs = 3400): boolean {
  if (typeof Date === 'undefined') return false;
  return Date.now() - lastSpeechTriggeredMs < windowMs;
}

function clearKaraokeTimers() {
  if (activeKaraokeTimers.length > 0) {
    activeKaraokeTimers.forEach((id) => clearTimeout(id));
    activeKaraokeTimers = [];
  }
}

export interface WordSpan {
  word: string;
  start: number;
  end: number;
  index: number;
}

export function tokenizeSpeechWords(text: string): WordSpan[] {
  const spans: WordSpan[] = [];
  const regex = /\S+/g;
  let match: RegExpExecArray | null;
  let idx = 0;
  while ((match = regex.exec(text)) !== null) {
    spans.push({
      word: match[0],
      start: match.index,
      end: match.index + match[0].length,
      index: idx++,
    });
  }
  return spans;
}

// Initialize voices and handle dynamic loading
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const updateVoices = () => {
    try {
      cachedVoices = window.speechSynthesis.getVoices();
    } catch {
      // Ignored
    }
  };
  updateVoices();
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = updateVoices;
  }

  // Global user interaction audio unlocker
  const unlockAudio = () => {
    try {
      if (window.speechSynthesis && window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    } catch {
      // Ignored
    }
    window.removeEventListener('pointerdown', unlockAudio);
    window.removeEventListener('keydown', unlockAudio);
  };
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('keydown', unlockAudio, { passive: true });
}

export function subscribeSpeechStatus(listener: SpeechListener): () => void {
  speechListeners.add(listener);
  // Send initial state
  listener(isSpeakingActive, currentSpeakingText);
  return () => {
    speechListeners.delete(listener);
  };
}

function notifySpeechStatus(speaking: boolean, text = '') {
  isSpeakingActive = speaking;
  currentSpeakingText = text;
  speechListeners.forEach((fn) => {
    try {
      fn(speaking, text);
    } catch {
      // Listener error suppressed
    }
  });
}

/**
 * Child-friendly speech synthesis with high clarity and complete sentences
 */
export function speakText(
  text: string,
  options?: {
    lang?: string;
    pitch?: number;
    rate?: number;
    volume?: number;
    enabled?: boolean;
    voiceRole?: VoiceCharacterRole;
    onStart?: () => void;
    onWordBoundary?: (wordIndex: number) => void;
    onEnd?: () => void;
  }
) {
  if (options?.enabled === false) return;
  if (globalIsMuted || (!globalSpeechEnabled && options?.enabled !== true)) return;
  const resolvedVolume = options?.volume ?? Math.max(0, Math.min(1, globalSpeechVolume));
  if (resolvedVolume <= 0.01) return;
  if (!text || text.trim().length === 0) return;

  const sessionId = ++speechSessionCounter;
  lastSpeechTriggeredMs = Date.now();
  clearKaraokeTimers();
  const wordSpans = tokenizeSpeechWords(text);

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    // Web Speech not supported: trigger pleasant pop sound + gentle karaoke sweep fallback
    sounds.playTap();
    options?.onStart?.();
    if (wordSpans.length > 0 && options?.onWordBoundary) {
      wordSpans.forEach((_w, idx) => {
        const t = globalThis.setTimeout(() => {
          if (sessionId === speechSessionCounter) options.onWordBoundary?.(idx);
        }, idx * 280);
        activeKaraokeTimers.push(t);
      });
    }
    const endTimer = globalThis.setTimeout(() => {
      if (sessionId === speechSessionCounter) options?.onEnd?.();
    }, Math.max(400, wordSpans.length * 290));
    activeKaraokeTimers.push(endTimer);
    return;
  }

  try {
    // Unfreeze speech synthesis if paused (common Chrome browser quirk)
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.cancel(); // Stop any pending or previous utterance

    const utterance = new SpeechSynthesisUtterance(text);
    activeUtterance = utterance; // Prevent garbage collection mid-speech

    const profile = options?.voiceRole ? VOICE_CHARACTER_PROFILES[options.voiceRole] : undefined;

    utterance.lang = options?.lang || LANG_LOCALE_MAP[currentAppSpeechLanguage] || 'en-US';
    utterance.pitch = options?.pitch ?? profile?.pitch ?? globalSpeechPitch;
    utterance.rate = options?.rate ?? profile?.rate ?? globalSpeechRate;
    utterance.volume = resolvedVolume;

    // Rank voices to pick the most natural voice matching language + optional character gender preference
    const voices = cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices();
    const langPrefix = utterance.lang.slice(0, 2).toLowerCase();
    const maleHints = ['madhur', 'hemant', 'daniel', 'david', 'alex', 'mark', 'rishi', 'thomas', 'pablo', 'jorge', 'male', 'man', 'boy'];
    const femaleHints = ['swara', 'neerja', 'lekha', 'kalpana', 'samantha', 'ava', 'aria', 'jenny', 'siri', 'karen', 'victoria', 'zira', 'paulina', 'amelie', 'female', 'woman', 'girl'];

    const scoreVoice = (v: SpeechSynthesisVoice): number => {
      const name = v.name.toLowerCase();
      const lang = v.lang.toLowerCase();
      if (!lang.startsWith(langPrefix)) return -100;
      let score = 0;
      if (lang === utterance.lang.toLowerCase()) score += 25;
      if (name.includes('natural') || name.includes('neural')) score += 60;
      if (name.includes('online')) score += 35;
      if (name.includes('google')) score += 45;
      if (
        femaleHints.some((h) => name.includes(h)) ||
        maleHints.some((h) => name.includes(h)) ||
        name.includes('hindi') ||
        name.includes('हिन्दी')
      ) {
        score += 35;
      }
      if (profile?.voicePref === 'male') {
        if (maleHints.some((h) => name.includes(h))) score += 55;
        if (femaleHints.some((h) => name.includes(h))) score -= 20;
      } else if (profile?.voicePref === 'female') {
        if (femaleHints.some((h) => name.includes(h))) score += 55;
        if (maleHints.some((h) => name.includes(h))) score -= 20;
      }
      if (!v.localService) score += 10;
      if (name.includes('espeak') || name.includes('compact')) score -= 50;
      return score;
    };

    const sortedVoices = [...voices]
      .filter((v) => v.lang.toLowerCase().startsWith(langPrefix))
      .sort((a, b) => scoreVoice(b) - scoreVoice(a));

    if (sortedVoices[0]) {
      utterance.voice = sortedVoices[0];
    }

    let receivedNativeBoundary = false;

    const scheduleFallbackKaraoke = () => {
      if (!options?.onWordBoundary || wordSpans.length === 0) return;
      clearKaraokeTimers();
      // Estimate word timing proportional to word length + punctuation pause scaled by speech rate
      const rateScale = Math.max(0.55, utterance.rate || 0.92);
      const msPerChar = 66 / rateScale;
      let elapsed = 40;
      wordSpans.forEach((span, idx) => {
        const timer = globalThis.setTimeout(() => {
          if (sessionId !== speechSessionCounter || receivedNativeBoundary) return;
          options.onWordBoundary?.(idx);
        }, Math.round(elapsed));
        activeKaraokeTimers.push(timer);

        const cleanLen = Math.max(2, span.word.length);
        const hasPause = /[,.;:!?।]$/.test(span.word) ? 170 / rateScale : 0;
        elapsed += cleanLen * msPerChar + 85 / rateScale + hasPause;
      });
    };

    utterance.onstart = () => {
      if (sessionId !== speechSessionCounter) return;
      notifySpeechStatus(true, text);
      options?.onStart?.();
      if (wordSpans.length > 0) {
        options?.onWordBoundary?.(0);
      }
      scheduleFallbackKaraoke();
    };

    utterance.onboundary = (event: SpeechSynthesisEvent) => {
      if (sessionId !== speechSessionCounter) return;
      if (event.name && event.name !== 'word') return;
      if (!options?.onWordBoundary || wordSpans.length === 0) return;
      receivedNativeBoundary = true;
      clearKaraokeTimers();

      const charIdx = event.charIndex ?? 0;
      let matchedIdx = 0;
      for (let i = 0; i < wordSpans.length; i++) {
        if (charIdx >= wordSpans[i].start) {
          matchedIdx = i;
        } else {
          break;
        }
      }
      options.onWordBoundary(matchedIdx);
    };

    utterance.onend = () => {
      if (sessionId !== speechSessionCounter) return;
      clearKaraokeTimers();
      notifySpeechStatus(false, '');
      activeUtterance = null;
      if (options?.onEnd) options.onEnd();
    };

    utterance.onerror = () => {
      if (sessionId !== speechSessionCounter) return;
      clearKaraokeTimers();
      notifySpeechStatus(false, '');
      activeUtterance = null;
      if (options?.onEnd) options.onEnd();
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    clearKaraokeTimers();
    notifySpeechStatus(false, '');
    activeUtterance = null;
  }
}

export function stopSpeaking() {
  speechSessionCounter++;
  clearKaraokeTimers();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      notifySpeechStatus(false, '');
      activeUtterance = null;
    } catch {
      // Ignored
    }
  }
}

const CHEER_PREFIXES = [
  'Woohoo! Super Star!',
  'Hooray! Amazing job!',
  'Yippee! Way to go, champion!',
  'Bravo! Fantastic work!',
];

export function speakMissionCheer(missionTitle: string, starsEarned: number) {
  const cheer = CHEER_PREFIXES[Math.floor(Math.random() * CHEER_PREFIXES.length)];
  speakText(`${cheer} You completed ${missionTitle} and won ${starsEarned} sparkling stars!`);
}

const COUNT_WORDS = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty',
];

/**
 * Warm, real-sounding voice counting pronunciation for Balloon Pop & Bubble Counting
 */
export function speakKidCount(count: number, suffix?: string) {
  const word = COUNT_WORDS[count] || String(count);
  const phrase = suffix ? `${word}! ${suffix}` : `${word}!`;
  speakText(phrase, { pitch: 1.08, rate: 0.96 });
}

const SCREEN_WELCOME_PROMPTS: Record<string, { toddler: string; explorer: string }> = {
  home: {
    toddler: 'Namaste dost! Koi bhi sundar picture dabao aur khelo!',
    explorer: 'Welcome back! Chalo kuch naya seekhein—tap any 3D card below!',
  },
  abc: {
    toddler: 'A B C phonics! Akshar dabao aur saath bolo!',
    explorer: 'A to Z Phonics Studio! Tap letters to listen, trace, and spell words!',
  },
  numbers: {
    toddler: '1 2 3 ginti! Number dabao aur saath gino!',
    explorer: '1 to 100 Counting Lab! Count objects, trace numbers, and solve puzzles!',
  },
  barakhadi: {
    toddler: 'Hindi Barakhadi! Ka kha ga dabao aur bolo!',
    explorer: 'Hindi Barakhadi! Swar aur vyanjan suno aur aasani se padho!',
  },
  coloring: {
    toddler: 'Rang bharo! Apna favourite color chuno aur picture par tap karo!',
    explorer: 'Creative Coloring Book! Pick colors, stickers, or draw your own masterpiece!',
  },
  stories_poems: {
    toddler: 'Kahani aur kavita! Sunne ke liye play button dabao!',
    explorer: 'Stories and Poems! Tap Listen to enjoy expressive voices and karaoke words!',
  },
  kid_story_maker: {
    toddler: 'Apni kahani banao! Stickers lagao aur awaaz record karo!',
    explorer: 'Kid Story Maker! Create your own picture storybook with your voice!',
  },
  jigsaw: {
    toddler: 'Puzzle time! Tukde khinch kar sahi jagah lagao!',
    explorer: 'Jigsaw Puzzle! Drag and snap the pieces to complete the 3D picture!',
  },
  shapes: {
    toddler: 'Shapes aur Colors! Circle, star aur rang seekho!',
    explorer: 'Shapes and Colors Lab! Trace shapes, mix colors, and find the match!',
  },
  matching: {
    toddler: 'Jodi milao! Ek picture dabao aur uska partner dhundho!',
    explorer: 'Matching Games! Connect animals, shadows, numbers, and baby pairs!',
  },
  memory: {
    toddler: 'Cards palto! Do ek jaise cartoon card dhundho!',
    explorer: 'Memory Flip Cards! Flip two cards and remember where the pairs hide!',
  },
  word_builder: {
    toddler: 'Shabd banao! Sahi letter dabao aur word pura karo!',
    explorer: 'Word Builder! Tap letter blocks in order to spell colorful words!',
  },
  pattern_train: {
    toddler: 'Train chalao! Agla dibba kaun sa hoga, chuno!',
    explorer: 'Pattern Train! Complete the colorful sequence to launch the train!',
  },
  clock_game: {
    toddler: 'Ghadi dekho! Time seekho aur star jeeto!',
    explorer: 'Clock and Time Hero! Move the hands or match the right time!',
  },
  balloon_counting: {
    toddler: 'Gubbare phodo! Pop karo aur saath gino!',
    explorer: 'Balloon and Bubble Pop! Pop bubbles in order and count to win stars!',
  },
  quiz_mode: {
    toddler: 'Suno aur sahi picture dabao!',
    explorer: 'Voice Quiz Challenge! Listen carefully and tap the right answer!',
  },
  minigames: {
    toddler: 'Mini games arcade! Khelne ke liye game chuno!',
    explorer: 'Mini Games Arcade! Pop balloons, count fruits, and sort healthy habits!',
  },
  magical_sticker_book: {
    toddler: 'Magic Sticker Book! Stickers khinch kar scene sajao!',
    explorer: 'Magical Sticker Book! Drag, resize, and animate cute stickers!',
  },
  music_piano: {
    toddler: 'Piano bajao! Rang-birange keys dabao!',
    explorer: 'Animal Piano Band! Play cheerful tunes with funny animal sounds!',
  },
  soundboard: {
    toddler: 'Awaazein suno! Kisi bhi card par tap karo!',
    explorer: 'Soundboard Studio! Tap animals, cartoons, and instruments for fun combos!',
  },
  voice_studio: {
    toddler: 'Mic dabao aur apni mazedar awaaz record karo!',
    explorer: 'Voice Recording Studio! Record your voice and try chipmunk or robot filters!',
  },
  voice_animal_guess: {
    toddler: 'Animal ki awaaz nikalo—roar ya meow bolo!',
    explorer: 'Voice Animal Guess! Hear the animal and roar or meow into the mic!',
  },
  animal_sound_quiz: {
    toddler: 'Awaaz suno aur sahi cartoon animal par tap karo!',
    explorer: 'Animal Sound Quiz! Listen closely to the animal noise and tap the matching cartoon animal!',
  },
  space_dino: {
    toddler: 'Space aur Dinosaurs! Planets aur dino dekho!',
    explorer: 'Space and Dino Explorer! Discover planets, rockets, and mighty dinosaurs!',
  },
  science_lab: {
    toddler: 'Nature Lab! Paudhe aur science ke jaadu dekho!',
    explorer: 'Nature and Science Lab! Grow plants and explore fun experiments!',
  },
  sticker_designer: {
    toddler: 'Apna naya sticker banao!',
    explorer: 'Custom Sticker Studio! Mix characters, frames, and colors to design stickers!',
  },
  my_artwork: {
    toddler: 'Dekho tumhari banayi sundar paintings!',
    explorer: 'My Art Gallery! View, share, or re-edit all your saved drawings!',
  },
  rewards: {
    toddler: 'Tumhare golden stars aur trophies!',
    explorer: 'Rewards and Trophies! Check your stars, medals, and Pet Buddy!',
  },
  pet_buddy: {
    toddler: 'Apne cute pet buddy ko khana khilao aur kapde pehnao!',
    explorer: 'My Pet Buddy! Spend stars to feed yummy treats and dress up your friend!',
  },
  trophy_room: {
    toddler: 'Trophy Room! Tumhare saare badges yahan hain!',
    explorer: 'Trophy Room! Look at all the golden badges you unlocked!',
  },
  daily_rewards: {
    toddler: 'Roz aao aur free star gift lo!',
    explorer: 'Daily Streak Rewards! Claim today gift to keep your streak glowing!',
  },
  sticker_album: {
    toddler: 'Sticker Album! Apne saare stickers dekho!',
    explorer: 'Sticker Album! Browse all your collected sticker packs!',
  },
  sticker_store: {
    toddler: 'Sticker Store! Stars se naye stickers khareedo!',
    explorer: 'Sticker Store! Spend your golden stars to unlock new sticker packs!',
  },
  daily_missions: {
    toddler: 'Aaj ke easy missions pure karo aur stars jeeto!',
    explorer: 'Daily Missions! Complete fun goals to earn bonus stars!',
  },
  progress: {
    toddler: 'Dekho tumne kitna seekha hai!',
    explorer: 'Learning Progress! See how many letters, numbers, and pictures you mastered!',
  },
  party_decor: {
    toddler: 'Party banao! Balloons, cake aur stickers se apna room sajao!',
    explorer: 'Party Decor Studio! Choose a party theme, add balloons, cake, and decorate your room!',
  },
};

export function speakScreenWelcome(screen: string, ageGroup: 'toddler' | 'preschool' | 'grade' = 'preschool') {
  const entry = SCREEN_WELCOME_PROMPTS[screen];
  if (!entry) return;
  const isYoungest = ageGroup === 'toddler';
  const prompt = isYoungest ? entry.toddler : entry.explorer;
  speakText(prompt, {
    rate: isYoungest ? 0.88 : 0.98,
    pitch: isYoungest ? 1.1 : 1.05,
  });
}

