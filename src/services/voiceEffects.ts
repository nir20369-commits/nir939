/**
 * Real-time & Playback Pitch-Shifting Voice Effects Engine (Web Audio API)
 * Supports: Normal, Chipmunk, Robot, Giant Dino/Monster, and Space Alien
 */

export type VoiceEffectId = 'normal' | 'chipmunk' | 'robot' | 'monster' | 'alien';

export interface VoiceEffectOption {
  id: VoiceEffectId;
  label: string;
  emoji: string;
  description: string;
  playbackRate: number;
  speechPitch: number;
  speechRate: number;
  badgeClass: string;
}

export const VOICE_EFFECTS: VoiceEffectOption[] = [
  {
    id: 'normal',
    label: 'Real Voice',
    emoji: '🎙️',
    description: 'Clear, natural voice',
    playbackRate: 1.0,
    speechPitch: 1.04,
    speechRate: 0.94,
    badgeClass: 'bg-sky-500 text-white border-sky-700',
  },
  {
    id: 'chipmunk',
    label: 'Chipmunk',
    emoji: '🐿️',
    description: 'Squeaky & fast pitch!',
    playbackRate: 1.62,
    speechPitch: 1.85,
    speechRate: 1.15,
    badgeClass: 'bg-amber-500 text-amber-950 border-amber-700',
  },
  {
    id: 'robot',
    label: 'Robot',
    emoji: '🤖',
    description: 'Metallic cyber voice!',
    playbackRate: 0.96,
    speechPitch: 0.65,
    speechRate: 0.88,
    badgeClass: 'bg-indigo-600 text-white border-indigo-800',
  },
  {
    id: 'monster',
    label: 'Giant Dino',
    emoji: '🦖',
    description: 'Deep booming roar!',
    playbackRate: 0.68,
    speechPitch: 0.55,
    speechRate: 0.78,
    badgeClass: 'bg-emerald-600 text-white border-emerald-800',
  },
  {
    id: 'alien',
    label: 'Space Alien',
    emoji: '👽',
    description: 'Wobbly cosmic echo!',
    playbackRate: 1.24,
    speechPitch: 1.45,
    speechRate: 0.96,
    badgeClass: 'bg-fuchsia-600 text-white border-fuchsia-800',
  },
];

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      sharedAudioCtx = new Ctx();
    }
  }
  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function makeSoftClipCurve(amount = 18): Float32Array<ArrayBuffer> {
  const samples = 2048;
  const buffer = new ArrayBuffer(samples * 4);
  const curve = new Float32Array(buffer);
  const deg = Math.PI / 180;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

export interface PlaybackHandle {
  stop: () => void;
  durationMs: number;
}

/**
 * Decodes a recorded microphone Blob and plays it through a real Web Audio DSP effect chain.
 */
export async function playBlobWithVoiceEffect(
  blobUrl: string,
  effectId: VoiceEffectId,
  onEnded?: () => void
): Promise<PlaybackHandle> {
  const ctx = getAudioContext();
  if (!ctx) {
    // HTML Audio fallback with playbackRate pitch shift
    const audio = new Audio(blobUrl);
    const preset = VOICE_EFFECTS.find((e) => e.id === effectId) || VOICE_EFFECTS[0];
    audio.playbackRate = preset.playbackRate;
    (audio as unknown as { preservesPitch?: boolean }).preservesPitch = false;
    audio.onended = () => onEnded?.();
    audio.onerror = () => onEnded?.();
    await audio.play().catch(() => onEnded?.());
    return {
      stop: () => {
        audio.pause();
        onEnded?.();
      },
      durationMs: 3000,
    };
  }

  const response = await fetch(blobUrl);
  const arrayBuffer = await response.arrayBuffer();
  const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));

  const preset = VOICE_EFFECTS.find((e) => e.id === effectId) || VOICE_EFFECTS[0];
  const source = ctx.createBufferSource();
  source.buffer = decoded;
  source.playbackRate.value = preset.playbackRate;

  const masterGain = ctx.createGain();
  masterGain.gain.value = 1.15;

  // Voice clarity compressor
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -20;
  compressor.knee.value = 24;
  compressor.ratio.value = 6;
  compressor.attack.value = 0.005;
  compressor.release.value = 0.15;

  const cleanupNodes: AudioNode[] = [source, masterGain, compressor];
  const stoppableOscs: OscillatorNode[] = [];

  if (effectId === 'chipmunk') {
    const highShelf = ctx.createBiquadFilter();
    highShelf.type = 'highshelf';
    highShelf.frequency.value = 1400;
    highShelf.gain.value = 6;

    const clarityBand = ctx.createBiquadFilter();
    clarityBand.type = 'peaking';
    clarityBand.frequency.value = 2600;
    clarityBand.Q.value = 1.1;
    clarityBand.gain.value = 5;

    source.connect(highShelf);
    highShelf.connect(clarityBand);
    clarityBand.connect(compressor);
    cleanupNodes.push(highShelf, clarityBand);
  } else if (effectId === 'robot') {
    // Classic Ring Modulation + Metallic Bandpass + Subtle Cyber Echo
    const ringGain = ctx.createGain();
    ringGain.gain.value = 0.0; // modulated around 0 by carrier

    const carrier = ctx.createOscillator();
    carrier.type = 'sawtooth';
    carrier.frequency.value = 62;

    const carrierDepth = ctx.createGain();
    carrierDepth.gain.value = 0.95;

    const bandPass = ctx.createBiquadFilter();
    bandPass.type = 'bandpass';
    bandPass.frequency.value = 1100;
    bandPass.Q.value = 1.4;

    const shaper = ctx.createWaveShaper();
    shaper.curve = makeSoftClipCurve(22);

    const delay = ctx.createDelay();
    delay.delayTime.value = 0.018;
    const delayGain = ctx.createGain();
    delayGain.gain.value = 0.4;

    carrier.connect(carrierDepth);
    carrierDepth.connect(ringGain.gain);
    source.connect(ringGain);
    ringGain.connect(bandPass);
    bandPass.connect(shaper);
    shaper.connect(compressor);
    shaper.connect(delay);
    delay.connect(delayGain);
    delayGain.connect(compressor);

    carrier.start();
    stoppableOscs.push(carrier);
    cleanupNodes.push(ringGain, carrierDepth, bandPass, shaper, delay, delayGain);
  } else if (effectId === 'monster') {
    const lowShelf = ctx.createBiquadFilter();
    lowShelf.type = 'lowshelf';
    lowShelf.frequency.value = 260;
    lowShelf.gain.value = 9;

    const lowPass = ctx.createBiquadFilter();
    lowPass.type = 'lowpass';
    lowPass.frequency.value = 2200;

    // Subtle sub-rumble delay for stadium monster presence
    const delay = ctx.createDelay();
    delay.delayTime.value = 0.055;
    const fb = ctx.createGain();
    fb.gain.value = 0.25;

    source.connect(lowShelf);
    lowShelf.connect(lowPass);
    lowPass.connect(compressor);
    lowPass.connect(delay);
    delay.connect(fb);
    fb.connect(compressor);
    cleanupNodes.push(lowShelf, lowPass, delay, fb);
  } else if (effectId === 'alien') {
    // Space wobble (LFO detune) + Cosmic Echo
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 9.5;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 340; // +/- cents wobble
    lfo.connect(lfoGain);
    lfoGain.connect(source.detune);

    const delay1 = ctx.createDelay();
    delay1.delayTime.value = 0.14;
    const echoGain = ctx.createGain();
    echoGain.gain.value = 0.38;

    source.connect(compressor);
    source.connect(delay1);
    delay1.connect(echoGain);
    echoGain.connect(compressor);

    lfo.start();
    stoppableOscs.push(lfo);
    cleanupNodes.push(lfoGain, delay1, echoGain);
  } else {
    // Normal Real Voice: crisp vocal presence EQ
    const vocalPresence = ctx.createBiquadFilter();
    vocalPresence.type = 'peaking';
    vocalPresence.frequency.value = 2400;
    vocalPresence.Q.value = 0.9;
    vocalPresence.gain.value = 3.5;

    source.connect(vocalPresence);
    vocalPresence.connect(compressor);
    cleanupNodes.push(vocalPresence);
  }

  compressor.connect(masterGain);
  masterGain.connect(ctx.destination);

  let stopped = false;
  const finish = () => {
    if (stopped) return;
    stopped = true;
    stoppableOscs.forEach((osc) => {
      try {
        osc.stop();
      } catch {
        // ignore
      }
    });
    cleanupNodes.forEach((node) => {
      try {
        node.disconnect();
      } catch {
        // ignore
      }
    });
    onEnded?.();
  };

  source.onended = finish;
  source.start(0);

  const effectiveDurationMs = Math.max(
    400,
    Math.round((decoded.duration / preset.playbackRate) * 1000) + 180
  );

  return {
    stop: () => {
      try {
        source.stop();
      } catch {
        // ignore
      }
      finish();
    },
    durationMs: effectiveDurationMs,
  };
}
