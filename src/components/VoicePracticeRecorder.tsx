import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Play, Volume2, Sparkles, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds, speakText } from '../services/soundEffects';
import {
  VOICE_EFFECTS,
  VoiceEffectId,
  playBlobWithVoiceEffect,
  PlaybackHandle,
} from '../services/voiceEffects';

interface VoicePracticeRecorderProps {
  promptLabel: string;
  guideSpeechText: string;
  expectedKeywords: string[];
  onBonusStars?: (stars: number) => void;
  accentTheme?: 'emerald' | 'amber' | 'sky';
}

export const VoicePracticeRecorder: React.FC<VoicePracticeRecorderProps> = ({
  promptLabel,
  guideSpeechText,
  expectedKeywords,
  onBonusStars,
  accentTheme = 'sky',
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlayingMyVoice, setIsPlayingMyVoice] = useState(false);
  const [isSpeechChallengeActive, setIsSpeechChallengeActive] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [voiceEffect, setVoiceEffect] = useState<VoiceEffectId>('normal');
  const [statusMessage, setStatusMessage] = useState<{ text: string; isSuccess?: boolean } | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const meterStreamRef = useRef<MediaStream | null>(null);
  const meterCtxRef = useRef<AudioContext | null>(null);
  const meterRafRef = useRef<number | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const playbackHandleRef = useRef<PlaybackHandle | null>(null);

  const stopMicMeter = () => {
    if (meterRafRef.current) {
      cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
    }
    if (meterStreamRef.current) {
      meterStreamRef.current.getTracks().forEach((t) => t.stop());
      meterStreamRef.current = null;
    }
    if (meterCtxRef.current && meterCtxRef.current.state !== 'closed') {
      meterCtxRef.current.close().catch(() => {});
      meterCtxRef.current = null;
    }
    setMicLevel(0);
  };

  const startMicMeter = (existingStream?: MediaStream) => {
    try {
      const setupFromStream = (stream: MediaStream, ownsStream: boolean) => {
        if (ownsStream) meterStreamRef.current = stream;
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        meterCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          const avg = data.length ? sum / data.length : 0;
          setMicLevel(Math.min(100, Math.round((avg / 90) * 100)));
          meterRafRef.current = requestAnimationFrame(tick);
        };
        tick();
      };

      if (existingStream) {
        setupFromStream(existingStream, false);
      } else if (navigator.mediaDevices?.getUserMedia) {
        navigator.mediaDevices
          .getUserMedia({ audio: true })
          .then((s) => setupFromStream(s, true))
          .catch(() => {});
      }
    } catch {
      // Optional meter
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      playbackHandleRef.current?.stop();
      stopMicMeter();
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (recordedUrl) {
        URL.revokeObjectURL(recordedUrl);
      }
    };
  }, [recordedUrl]);

  // Reset status/recording when switching lesson item
  useEffect(() => {
    setStatusMessage(null);
    setRecordSeconds(0);
    setIsPlayingMyVoice(false);
    playbackHandleRef.current?.stop();
    stopMicMeter();
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promptLabel]);

  const stopRecordingCleanly = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    stopMicMeter();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    setIsRecording(false);
  };

  const playRecordedWithEffect = async (url: string, effectToPlay: VoiceEffectId) => {
    playbackHandleRef.current?.stop();
    setIsPlayingMyVoice(true);
    try {
      const handle = await playBlobWithVoiceEffect(url, effectToPlay, () => {
        setIsPlayingMyVoice(false);
        playbackHandleRef.current = null;
      });
      playbackHandleRef.current = handle;
    } catch {
      setIsPlayingMyVoice(false);
    }
  };

  const handleToggleRecord = async () => {
    if (isRecording) {
      sounds.playPop();
      stopRecordingCleanly();
      return;
    }

    sounds.playPop();
    setStatusMessage(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setStatusMessage({
        text: 'Microphone recording is unavailable in this browser. Tap "Hear Guide" to practice!',
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      startMicMeter(stream);
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size > 0) {
          if (recordedUrl) URL.revokeObjectURL(recordedUrl);
          const url = URL.createObjectURL(blob);
          setRecordedUrl(url);
          const activePreset = VOICE_EFFECTS.find((v) => v.id === voiceEffect) || VOICE_EFFECTS[0];
          sounds.playChime();
          setStatusMessage({
            text: `Recorded! Tap "My Voice" or pick Chipmunk / Robot to hear ${activePreset.emoji} ${activePreset.label}!`,
            isSuccess: true,
          });
        }
      };

      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);

      let elapsed = 0;
      timerRef.current = window.setInterval(() => {
        elapsed += 1;
        setRecordSeconds(elapsed);
        if (elapsed >= 4) {
          stopRecordingCleanly();
        }
      }, 1000);
    } catch {
      setIsRecording(false);
      stopMicMeter();
      setStatusMessage({
        text: 'Please allow microphone access to record your voice & try funny pitch effects!',
      });
    }
  };

  const handlePlayMyVoice = () => {
    if (!recordedUrl) return;
    sounds.playTap();
    void playRecordedWithEffect(recordedUrl, voiceEffect);
  };

  const handleSelectEffect = (effectId: VoiceEffectId) => {
    sounds.playPop();
    setVoiceEffect(effectId);
    const preset = VOICE_EFFECTS.find((e) => e.id === effectId) || VOICE_EFFECTS[0];
    if (recordedUrl) {
      void playRecordedWithEffect(recordedUrl, effectId);
    } else {
      speakText(`${preset.label} voice ready!`, {
        pitch: preset.speechPitch,
        rate: preset.speechRate,
      });
    }
  };

  const handleHearGuide = () => {
    sounds.playPop();
    const preset = VOICE_EFFECTS.find((e) => e.id === voiceEffect) || VOICE_EFFECTS[0];
    speakText(guideSpeechText, {
      pitch: preset.speechPitch,
      rate: preset.speechRate,
    });
  };

  const handleVoiceChallenge = () => {
    sounds.playPop();
    const SpeechRec =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    const activePreset = VOICE_EFFECTS.find((v) => v.id === voiceEffect) || VOICE_EFFECTS[0];

    if (!SpeechRec) {
      sounds.playBoing();
      setStatusMessage({
        text: `Speech recognition isn't available in this browser. Tap "Record Me" to hear yourself in ${activePreset.emoji} ${activePreset.label} voice!`,
      });
      return;
    }

    try {
      // Also record microphone audio simultaneously so kids can immediately replay their answer in Chipmunk/Robot voice!
      let challengeRecorder: MediaRecorder | null = null;
      let challengeStream: MediaStream | null = null;
      const challengeChunks: BlobPart[] = [];

      if (navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
        navigator.mediaDevices
          .getUserMedia({ audio: true })
          .then((stream) => {
            challengeStream = stream;
            startMicMeter(stream);
            const rec = new MediaRecorder(stream);
            challengeRecorder = rec;
            rec.ondataavailable = (ev) => {
              if (ev.data && ev.data.size > 0) challengeChunks.push(ev.data);
            };
            rec.onstop = () => {
              const blob = new Blob(challengeChunks, { type: rec.mimeType || 'audio/webm' });
              if (blob.size > 0) {
                const url = URL.createObjectURL(blob);
                setRecordedUrl((prev) => {
                  if (prev) URL.revokeObjectURL(prev);
                  return url;
                });
                if (voiceEffect !== 'normal') {
                  window.setTimeout(() => {
                    void playRecordedWithEffect(url, voiceEffect);
                  }, 150);
                }
              }
              stream.getTracks().forEach((t) => t.stop());
            };
            rec.start();
          })
          .catch(() => {
            startMicMeter();
          });
      } else {
        startMicMeter();
      }

      const stopChallengeCapture = () => {
        if (challengeRecorder && challengeRecorder.state !== 'inactive') {
          try {
            challengeRecorder.stop();
          } catch {
            // ignore
          }
        } else if (challengeStream) {
          challengeStream.getTracks().forEach((t) => t.stop());
        }
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const recognition = new (SpeechRec as any)();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 4;

      setIsSpeechChallengeActive(true);
      setStatusMessage({ text: `Listening... Say "${promptLabel}" clearly!` });

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        setIsSpeechChallengeActive(false);
        stopMicMeter();
        stopChallengeCapture();
        const alternatives: string[] = [];
        for (let i = 0; i < event.results[0].length; i++) {
          alternatives.push((event.results[0][i].transcript || '').toLowerCase().trim());
        }
        const transcript = alternatives[0] || '';
        const normalizedTargets = expectedKeywords.map((k) => k.toLowerCase().trim()).filter(Boolean);
        const matched = alternatives.some((alt) =>
          normalizedTargets.some((t) => alt === t || alt.includes(t))
        );

        if (matched) {
          sounds.playGiggleChime();
          confetti({ particleCount: 45, spread: 70, origin: { y: 0.7 } });
          if (onBonusStars) onBonusStars(5);
          setStatusMessage({
            text: `Woohoo! You said "${transcript}"! +5 ⭐`,
            isSuccess: true,
          });
          speakText(`Super star! You said ${promptLabel} perfectly!`, {
            pitch: activePreset.speechPitch,
            rate: activePreset.speechRate,
          });
        } else {
          sounds.playBoing();
          setStatusMessage({
            text: `Heard "${transcript || '...'}" — try saying "${promptLabel}" clearly!`,
          });
          speakText(`Nice try! Say ${promptLabel} cleanly and try again!`, {
            pitch: activePreset.speechPitch,
            rate: activePreset.speechRate,
          });
        }
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onerror = (ev: any) => {
        setIsSpeechChallengeActive(false);
        stopMicMeter();
        stopChallengeCapture();
        sounds.playBoing();
        const reason =
          ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed'
            ? 'Please allow microphone permission in your browser and try again!'
            : `Didn't catch that clearly — tap "Hear Guide" and say "${promptLabel}" again!`;
        setStatusMessage({ text: reason });
      };

      recognition.onend = () => {
        setIsSpeechChallengeActive(false);
        stopMicMeter();
        stopChallengeCapture();
      };

      recognition.start();
    } catch {
      setIsSpeechChallengeActive(false);
      stopMicMeter();
    }
  };

  const themeBox =
    accentTheme === 'amber'
      ? 'from-amber-50 via-orange-50 to-yellow-50 border-amber-200'
      : accentTheme === 'emerald'
      ? 'from-emerald-50 via-teal-50 to-sky-50 border-emerald-200'
      : 'from-sky-50 via-indigo-50 to-purple-50 border-sky-200';

  const activeEffectMeta = VOICE_EFFECTS.find((e) => e.id === voiceEffect) || VOICE_EFFECTS[0];

  return (
    <div className={`w-full rounded-2xl bg-gradient-to-r ${themeBox} border-2 p-2.5 sm:p-3 space-y-2 shadow-xs`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] sm:text-xs font-black text-slate-800 flex items-center gap-1.5">
          <span>🎙️</span>
          <span>Voice Studio: Say &amp; Compare &quot;{promptLabel}&quot;</span>
        </span>
        {isRecording && (
          <span className="text-[10px] font-black text-rose-600 tabular-nums">
            REC {recordSeconds}s / 4s
          </span>
        )}
      </div>

      {/* Funny Pitch-Shifting Voice Effects Bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-600 px-0.5">
          <span>Funny Voice Filter · {activeEffectMeta.description}</span>
        </div>
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
          {VOICE_EFFECTS.map((fx) => {
            const active = voiceEffect === fx.id;
            return (
              <button
                key={fx.id}
                type="button"
                onClick={() => handleSelectEffect(fx.id)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-black border-b-2 transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${
                  active
                    ? fx.badgeClass + ' shadow-xs scale-[1.02]'
                    : 'bg-white/90 hover:bg-white text-slate-700 border-slate-200'
                }`}
                title={fx.description}
              >
                <span>{fx.emoji}</span>
                <span>{fx.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Recording / Listening Waveform Visualization */}
      {(isRecording || isPlayingMyVoice || isSpeechChallengeActive) && (
        <div className="flex items-center justify-center gap-1.5 h-7 bg-white/85 rounded-xl border border-indigo-200 px-3">
          {[0.55, 0.9, 1.0, 0.75, 0.6].map((mult, idx) => (
            <span
              key={idx}
              style={
                micLevel > 2
                  ? { height: `${Math.max(6, Math.round(6 + (micLevel / 100) * 16 * mult))}px` }
                  : undefined
              }
              className={`w-1.5 rounded-full transition-all duration-75 ${
                ['bg-rose-500', 'bg-amber-500', 'bg-emerald-500', 'bg-sky-500', 'bg-purple-500'][idx]
              } ${micLevel <= 2 ? `wave-bar-${(idx % 4) + 1}` : ''}`}
            />
          ))}
          <span className="text-[10px] font-black text-slate-600 ml-1">
            {isSpeechChallengeActive
              ? 'Listening to your voice...'
              : isRecording
              ? 'Recording your voice...'
              : `Playing ${activeEffectMeta.emoji} ${activeEffectMeta.label}!`}
          </span>
        </div>
      )}

      {/* Record / Compare / Say & Win Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        <button
          type="button"
          onClick={handleToggleRecord}
          className={`cartoon-btn-3d min-h-[40px] px-2.5 py-1.5 rounded-xl font-black text-[11px] flex items-center justify-center gap-1 border-b-2 cursor-pointer transition-all whitespace-nowrap ${
            isRecording
              ? 'bg-rose-500 text-white border-rose-700 animate-pulse'
              : 'bg-rose-100 hover:bg-rose-200 text-rose-900 border-rose-300'
          }`}
        >
          {isRecording ? <Square className="w-3.5 h-3.5 fill-white" /> : <Mic className="w-3.5 h-3.5" />}
          <span>{isRecording ? 'Stop' : 'Record Me'}</span>
        </button>

        <button
          type="button"
          onClick={handlePlayMyVoice}
          disabled={!recordedUrl}
          className={`cartoon-btn-3d min-h-[40px] px-2.5 py-1.5 rounded-xl font-black text-[11px] flex items-center justify-center gap-1 border-b-2 transition-all whitespace-nowrap ${
            recordedUrl
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-700 cursor-pointer'
              : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
          }`}
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>{isPlayingMyVoice ? `${activeEffectMeta.emoji} Playing` : `${activeEffectMeta.emoji} My Voice`}</span>
        </button>

        <button
          type="button"
          onClick={handleHearGuide}
          className="cartoon-btn-3d min-h-[40px] px-2.5 py-1.5 rounded-xl font-black text-[11px] bg-amber-100 hover:bg-amber-200 text-amber-950 border-b-2 border-amber-300 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Hear Guide</span>
        </button>

        <button
          type="button"
          onClick={handleVoiceChallenge}
          disabled={isSpeechChallengeActive}
          className="cartoon-btn-3d min-h-[40px] px-2.5 py-1.5 rounded-xl font-black text-[11px] bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white border-b-2 border-indigo-800 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
          <span>{isSpeechChallengeActive ? 'Listening...' : 'Say & Win ⭐'}</span>
        </button>
      </div>

      {statusMessage && (
        <div
          className={`rounded-xl px-2.5 py-1.5 text-[11px] font-black flex items-center justify-center gap-1.5 text-center border ${
            statusMessage.isSuccess
              ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
              : 'bg-white/90 text-slate-700 border-slate-200'
          }`}
        >
          {statusMessage.isSuccess && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
          <span>{statusMessage.text}</span>
        </div>
      )}
    </div>
  );
};
