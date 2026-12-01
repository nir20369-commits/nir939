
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

export function setGlobalSpeechLanguage(lang: string) {
  currentAppSpeechLanguage = lang;
}

/**
 * Audio Synthesizer & Speech Service
 * High-performance, zero-latency Web Audio sound engine + Web Speech Synthesis
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicOscillators: OscillatorNode[] = [];
  private musicGain: GainNode | null = null;
  private isMusicPlaying = false;
  private musicTimer: number | null = null;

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
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(volume * 0.7, ctx.currentTime);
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
   * Sparkling bell chime (for correct answers, star earned)
   */
  playChime(volume = 0.6) {
    haptics.snap();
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
        gain.gain.setValueAtTime(volume * 0.4, startTime);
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
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      // Arpeggio C, E, G, C, high G, high C with triumphant sustain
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
        gain.gain.setValueAtTime(volume * 0.5, start);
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
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(160, ctx.currentTime + 0.07);

      gain.gain.setValueAtTime(volume * 0.5, ctx.currentTime);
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
   * Bloop / cartoon wobble sound (for card flip or drag)
   */
  playBloop(volume = 0.45) {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(540, ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(volume * 0.4, ctx.currentTime);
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
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(380, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.18);

      gain.gain.setValueAtTime(volume * 0.25, ctx.currentTime);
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
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(320, ctx.currentTime + 0.1);
      osc.frequency.linearRampToValueAtTime(200, ctx.currentTime + 0.22);

      gain.gain.setValueAtTime(volume * 0.4, ctx.currentTime);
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
   * Background Music Generator:
   * Generates a gentle, peaceful, cheerful music-box style lullaby loop
   */
  startBackgroundMusic(volume = 0.2) {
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
        const osc = curCtx.createOscillator();
        const gain = curCtx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[noteIdx % notes.length], curCtx.currentTime);

        gain.gain.setValueAtTime(volume * 0.12, curCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, curCtx.currentTime + 0.55);

        osc.connect(gain);
        gain.connect(curCtx.destination);

        osc.start();
        osc.stop(curCtx.currentTime + 0.6);
        noteIdx++;

        this.musicTimer = window.setTimeout(playNextNote, 400);
      } catch {
        // Audio error suppressed
      }
    };

    playNextNote();
  }

  stopBackgroundMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  isMusicActive(): boolean {
    return this.isMusicPlaying;
  }
}

export const sounds = new SoundEngine();

// Speech state tracking & callbacks
type SpeechListener = (speaking: boolean, text: string) => void;
const speechListeners: Set<SpeechListener> = new Set();
let currentSpeakingText = '';
let isSpeakingActive = false;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];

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
    onEnd?: () => void;
  }
) {
  if (options?.enabled === false) return;
  if (!text || text.trim().length === 0) return;

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    // Web Speech not supported: trigger pleasant pop sound fallback
    sounds.playTap();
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

    utterance.lang = options?.lang || LANG_LOCALE_MAP[currentAppSpeechLanguage] || 'en-US';
    utterance.pitch = options?.pitch ?? 1.2; // Cheerful friendly pitch
    utterance.rate = options?.rate ?? 0.86; // Clear, measured pace for young children
    utterance.volume = options?.volume ?? 1.0;

    // Select the best available kid-friendly English voice
    const voices = cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices();
    const friendlyVoice = voices.find(
      (v) =>
        v.lang.startsWith(utterance.lang.slice(0, 2)) &&
        (v.name.includes('Natural') ||
          v.name.includes('Samantha') ||
          v.name.includes('Victoria') ||
          v.name.includes('Google US English') ||
          v.name.includes('Female') ||
          v.name.includes('Zira'))
    ) || voices.find((v) => v.lang.startsWith(utterance.lang.slice(0, 2)));

    if (friendlyVoice) {
      utterance.voice = friendlyVoice;
    }

    utterance.onstart = () => {
      notifySpeechStatus(true, text);
    };

    utterance.onend = () => {
      notifySpeechStatus(false, '');
      activeUtterance = null;
      if (options?.onEnd) options.onEnd();
    };

    utterance.onerror = () => {
      notifySpeechStatus(false, '');
      activeUtterance = null;
      if (options?.onEnd) options.onEnd();
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    notifySpeechStatus(false, '');
    activeUtterance = null;
  }
}

export function stopSpeaking() {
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

