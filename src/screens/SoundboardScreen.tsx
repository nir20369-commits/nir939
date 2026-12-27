import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Volume2, Sparkles, Wand2, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { recordMissionProgress } from '../services/storage';
import { triggerStarFlight } from '../components/StarRewardOverlay';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { FloatingBackButton } from '../components/FloatingBackButton';
import { triggerCelebration } from '../components/ConfettiExplosion';
import { SoundWaveVisualizer } from '../components/SoundWaveVisualizer';
import { SoundPreviewModal, SoundPreviewItem } from '../components/SoundPreviewModal';
import { BOUNCY_CARD_SPRING, BOUNCY_TAP_SPRING } from '../components/SpringMotion';
import soundParrotLiveHero from '../assets/images/studio_sound_parrot_live_1798357822653.jpg';

interface SoundboardScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
}

type SoundCategory = 'animals' | 'birds' | 'cartoon' | 'instruments';

interface SoundPad {
  id: string;
  category: SoundCategory;
  name: string;
  emoji: string;
  callout: string;
  gradient: string;
  border: string;
  play: () => void;
}

const SOUND_PADS: SoundPad[] = [
  // Real Recorded Animals (12 pads)
  { id: 'lion', category: 'animals', name: 'Lion', emoji: '🦁', callout: 'Roar! Lion!', gradient: 'from-amber-400 to-orange-500', border: 'border-orange-700', play: () => sounds.playAnimalSynth('lion') },
  { id: 'tiger', category: 'animals', name: 'Tiger', emoji: '🐯', callout: 'Roar! Tiger!', gradient: 'from-orange-400 to-red-500', border: 'border-red-700', play: () => sounds.playAnimalSynth('tiger') },
  { id: 'dog', category: 'animals', name: 'Dog', emoji: '🐶', callout: 'Woof woof! Dog!', gradient: 'from-sky-400 to-blue-500', border: 'border-blue-700', play: () => sounds.playAnimalSynth('dog') },
  { id: 'cat', category: 'animals', name: 'Cat', emoji: '🐱', callout: 'Meow! Cat!', gradient: 'from-pink-400 to-rose-500', border: 'border-rose-700', play: () => sounds.playAnimalSynth('cat') },
  { id: 'cow', category: 'animals', name: 'Cow', emoji: '🐮', callout: 'Moo! Cow!', gradient: 'from-emerald-400 to-teal-500', border: 'border-teal-700', play: () => sounds.playAnimalSynth('cow') },
  { id: 'elephant', category: 'animals', name: 'Elephant', emoji: '🐘', callout: 'Elephant!', gradient: 'from-indigo-400 to-purple-500', border: 'border-purple-700', play: () => sounds.playAnimalSynth('elephant') },
  { id: 'horse', category: 'animals', name: 'Horse', emoji: '🐴', callout: 'Neigh! Horse!', gradient: 'from-amber-500 to-yellow-600', border: 'border-amber-800', play: () => sounds.playAnimalSynth('horse') },
  { id: 'sheep', category: 'animals', name: 'Sheep', emoji: '🐑', callout: 'Baa! Sheep!', gradient: 'from-slate-400 to-slate-500', border: 'border-slate-700', play: () => sounds.playAnimalSynth('sheep') },
  { id: 'pig', category: 'animals', name: 'Pig', emoji: '🐷', callout: 'Oink oink! Pig!', gradient: 'from-rose-400 to-pink-500', border: 'border-pink-700', play: () => sounds.playAnimalSynth('pig') },
  { id: 'monkey', category: 'animals', name: 'Monkey', emoji: '🐵', callout: 'Monkey!', gradient: 'from-yellow-500 to-amber-600', border: 'border-amber-800', play: () => sounds.playAnimalSynth('monkey') },
  { id: 'frog', category: 'animals', name: 'Frog', emoji: '🐸', callout: 'Ribbit! Frog!', gradient: 'from-lime-400 to-green-500', border: 'border-green-700', play: () => sounds.playAnimalSynth('frog') },
  { id: 'bee', category: 'animals', name: 'Honeybee', emoji: '🐝', callout: 'Buzz! Honeybee!', gradient: 'from-yellow-400 to-orange-400', border: 'border-orange-700', play: () => sounds.playAnimalSynth('bee') },

  // Real Recorded Birds (8 pads)
  { id: 'bird', category: 'birds', name: 'Songbird', emoji: '🐦', callout: 'Tweet tweet! Bird!', gradient: 'from-cyan-400 to-sky-500', border: 'border-sky-700', play: () => sounds.playAnimalSynth('bird') },
  { id: 'rooster', category: 'birds', name: 'Rooster', emoji: '🐓', callout: 'Cock-a-doodle-doo! Rooster!', gradient: 'from-red-400 to-orange-500', border: 'border-red-700', play: () => sounds.playAnimalSynth('rooster') },
  { id: 'owl', category: 'birds', name: 'Owl', emoji: '🦉', callout: 'Hoo hoo! Owl!', gradient: 'from-purple-400 to-indigo-600', border: 'border-indigo-800', play: () => sounds.playAnimalSynth('owl') },
  { id: 'duck', category: 'birds', name: 'Duck', emoji: '🦆', callout: 'Quack quack! Duck!', gradient: 'from-yellow-400 to-amber-500', border: 'border-amber-700', play: () => sounds.playAnimalSynth('duck') },
  { id: 'hen', category: 'birds', name: 'Hen', emoji: '🐔', callout: 'Cluck cluck! Hen!', gradient: 'from-orange-300 to-amber-500', border: 'border-amber-700', play: () => sounds.playAnimalSynth('hen') },
  { id: 'crow', category: 'birds', name: 'Crow', emoji: '🐦‍⬛', callout: 'Caw caw! Crow!', gradient: 'from-slate-500 to-slate-700', border: 'border-slate-900', play: () => sounds.playAnimalSynth('crow') },
  { id: 'cuckoo', category: 'birds', name: 'Cuckoo', emoji: '🕊️', callout: 'Cuckoo bird!', gradient: 'from-emerald-400 to-cyan-500', border: 'border-cyan-700', play: () => sounds.playAnimalSynth('cuckoo') },
  { id: 'goose', category: 'birds', name: 'Goose', emoji: '🪿', callout: 'Honk honk! Goose!', gradient: 'from-sky-400 to-indigo-500', border: 'border-indigo-700', play: () => sounds.playAnimalSynth('goose') },

  // Real Recorded Cartoon & Fun SFX
  { id: 'boing', category: 'cartoon', name: 'Boing!', emoji: '🦘', callout: 'Boing!', gradient: 'from-fuchsia-400 to-pink-500', border: 'border-pink-700', play: () => sounds.playRealSfx('boing') },
  { id: 'pop', category: 'cartoon', name: 'Balloon Pop', emoji: '🎈', callout: 'Pop!', gradient: 'from-rose-400 to-red-500', border: 'border-red-700', play: () => sounds.playRealSfx('pop') },
  { id: 'sparkle', category: 'cartoon', name: 'Wind Chimes', emoji: '🪄', callout: 'Sparkle magic!', gradient: 'from-violet-400 to-purple-600', border: 'border-purple-800', play: () => sounds.playRealSfx('sparkle') },
  { id: 'whistle', category: 'cartoon', name: 'Slide Whistle', emoji: '🥳', callout: 'Wheee!', gradient: 'from-amber-400 to-yellow-500', border: 'border-amber-700', play: () => sounds.playRealSfx('whistle') },
  { id: 'laser', category: 'cartoon', name: 'Space Zap', emoji: '🛸', callout: 'Zoom!', gradient: 'from-cyan-400 to-blue-600', border: 'border-blue-800', play: () => sounds.playRealSfx('laser') },
  { id: 'train', category: 'cartoon', name: 'Train Whistle', emoji: '🚂', callout: 'Choo choo!', gradient: 'from-sky-500 to-indigo-600', border: 'border-indigo-800', play: () => sounds.playRealSfx('train') },
  { id: 'cheer', category: 'cartoon', name: 'Big Cheer', emoji: '🎉', callout: 'Hooray!', gradient: 'from-emerald-400 to-green-600', border: 'border-green-800', play: () => sounds.playRealSfx('cheer') },

  // Real Recorded Musical Instruments
  { id: 'piano', category: 'instruments', name: 'Piano', emoji: '🎹', callout: 'Sweet piano!', gradient: 'from-purple-400 to-indigo-500', border: 'border-indigo-700', play: () => sounds.playRealSfx('piano') },
  { id: 'drum', category: 'instruments', name: 'Drum Beat', emoji: '🥁', callout: 'Boom boom drum!', gradient: 'from-orange-400 to-red-500', border: 'border-red-700', play: () => sounds.playRealSfx('drum') },
  { id: 'guitar', category: 'instruments', name: 'Guitar', emoji: '🎸', callout: 'Acoustic guitar!', gradient: 'from-amber-400 to-orange-500', border: 'border-orange-700', play: () => sounds.playRealSfx('guitar') },
  { id: 'bell', category: 'instruments', name: 'Jingle Bells', emoji: '🔔', callout: 'Jingle bells!', gradient: 'from-yellow-400 to-amber-500', border: 'border-amber-700', play: () => sounds.playRealSfx('bell') },
  { id: 'xylophone', category: 'instruments', name: 'Xylophone', emoji: '🌈', callout: 'Rainbow xylophone!', gradient: 'from-teal-400 to-emerald-500', border: 'border-emerald-700', play: () => sounds.playRealSfx('xylophone') },
  { id: 'trumpet', category: 'instruments', name: 'Trumpet', emoji: '🎺', callout: 'Ta daa trumpet!', gradient: 'from-pink-400 to-rose-500', border: 'border-rose-700', play: () => sounds.playRealSfx('trumpet') },
];

const SOUND_CATEGORIES: SoundCategory[] = ['animals', 'birds', 'cartoon', 'instruments'];

export const SoundboardScreen: React.FC<SoundboardScreenProps> = ({
  onBack,
  onStarEarned,
}) => {
  const [activeCategory, setActiveCategory] = useState<SoundCategory>('animals');
  const [activePadId, setActivePadId] = useState<string | null>(null);
  const [tapCount, setTapCount] = useState(0);
  const [voiceCallouts, setVoiceCallouts] = useState(true);
  const [previewPadId, setPreviewPadId] = useState<string | null>(null);

  useEffect(() => {
    sounds.preloadRealSounds('all');
    return () => {
      sounds.stopActiveRealSound();
    };
  }, []);

  const visiblePads = SOUND_PADS.filter((p) => p.category === activeCategory);

  const previewItems = useMemo<SoundPreviewItem[]>(() => {
    const labelMap: Record<SoundCategory, string> = {
      animals: 'Real Animal Sound',
      birds: 'Real Bird Call',
      cartoon: 'Cartoon Sound FX',
      instruments: 'Musical Instrument',
    };
    return SOUND_PADS.map((pad) => ({
      id: pad.id,
      title: pad.name,
      categoryLabel: labelMap[pad.category],
      emoji: pad.emoji,
      soundWord: pad.callout,
      funFact: `Tap the big button to listen to the real ${pad.name.toLowerCase()} sound!`,
      gradient: pad.gradient,
      playSound: pad.play,
      speechText: pad.callout,
    }));
  }, []);

  const previewInitialIndex = useMemo(() => {
    if (!previewPadId) return 0;
    const found = previewItems.findIndex((item) => item.id === previewPadId);
    return found >= 0 ? found : 0;
  }, [previewPadId, previewItems]);

  const handlePadTap = (pad: SoundPad, e: React.MouseEvent<HTMLButtonElement>) => {
    const sourceEl = e.currentTarget;
    setActivePadId(pad.id);
    pad.play();
    if (voiceCallouts) {
      speakText(pad.callout);
    }

    const nextCount = tapCount + 1;
    setTapCount(nextCount);
    recordMissionProgress('play_music', 1);

    if (nextCount % 8 === 0) {
      sounds.playFanfare();
      onStarEarned(3);
      triggerStarFlight({
        amount: 3,
        sourceElement: sourceEl,
        label: 'DJ Star!',
      });
      triggerCelebration({
        title: 'DJ Star Bonus!',
        subtitle: `Wah! Tumne ${nextCount} mast sounds bajaye!`,
        icon: '🔊',
        stars: 3,
      });
      speakText(`Wah DJ star! Tumne ${nextCount} sounds bajaye! Teen bonus stars mile!`);
    }

    setTimeout(() => {
      setActivePadId((curr) => (curr === pad.id ? null : curr));
    }, 350);
  };

  const handleSurpriseMix = (e: React.MouseEvent<HTMLButtonElement>) => {
    const sourceEl = e.currentTarget;
    const picks = [...visiblePads].sort(() => Math.random() - 0.5).slice(0, 3);
    picks.forEach((pad, idx) => {
      setTimeout(() => {
        setActivePadId(pad.id);
        pad.play();
        if (idx === picks.length - 1) {
          setTimeout(() => setActivePadId(null), 350);
        }
      }, idx * 420);
    });
    const nextCount = tapCount + 3;
    setTapCount(nextCount);
    onStarEarned(1);
    triggerStarFlight({ amount: 1, sourceElement: sourceEl, label: 'DJ Mix!' });
    speakText('DJ Party Combo! Wah!');
  };

  return (
    <div className="relative flex-1 w-full bg-gradient-to-br from-[#DCF2FF] via-[#EAF4FF] to-[#EFE8FF] text-[#263650] flex flex-col overflow-y-auto select-none">
      {/* Full-Screen Floating Back Button + Voice Toggle */}
      <FloatingBackButton
        onBack={onBack}
        label="Home"
        rightSlot={
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.9 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playPop();
              setVoiceCallouts((v) => !v);
            }}
            className={`min-h-[44px] px-3.5 rounded-full text-xs font-black border-2 shadow-md cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              voiceCallouts
                ? 'bg-emerald-400 text-emerald-950 border-emerald-200'
                : 'bg-white text-slate-700 border-sky-200'
            }`}
          >
            <Volume2 className="w-4 h-4 shrink-0" />
            <span>{voiceCallouts ? 'Hinglish ON' : 'SFX Only'}</span>
          </motion.button>
        }
      />

      <div className="relative z-10 max-w-5xl w-full mx-auto px-3 sm:px-5 pt-16 sm:pt-20 pb-5 flex-1 flex flex-col gap-3">
        {/* 3D Cartoon Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={BOUNCY_CARD_SPRING}
        >
          <GameHeroBanner
            compact
            imageSrc={soundParrotLiveHero}
            imageAlt="3D happy blue and yellow songbird tapping glowing rainbow sound pads"
            kicker="LIVE 8D SOUND STAGE"
            title="Toddler Soundboard"
            subtitle={`${tapCount} bajaye · ${8 - (tapCount % 8)} aur taps par +3 DJ Bonus Stars!`}
            voiceGuide="Toddler Soundboard mein swagat hai! Kisi bhi glowing button ko dabao aur mast awaazein suno!"
            borderClassName="border-sky-200"
            bgClassName="bg-gradient-to-br from-sky-100 to-indigo-200"
          />
        </motion.div>

        {/* Live Bonus Star Progress Meter */}
        <div className="bg-white rounded-2xl border-2 border-sky-200 px-3.5 py-2 flex items-center gap-3 shadow-xs">
          <span className="text-xs font-black text-sky-900 whitespace-nowrap">
            ⭐ Next +3 Bonus: {tapCount % 8}/8
          </span>
          <div className="flex-1 h-3 rounded-full bg-sky-100 overflow-hidden border border-sky-200">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-orange-400 to-pink-500 transition-all duration-200"
              style={{ width: `${((tapCount % 8) / 8) * 100}%` }}
            />
          </div>
        </div>

        {/* Interactive Sound Wave Visualizer + Sound Preview Modal Trigger (Frosted 8D Panel) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...BOUNCY_CARD_SPRING, delay: 0.04 }}
          className="ks-home-section-glass rounded-[28px] p-2.5 sm:p-3 flex flex-col sm:flex-row items-stretch gap-2"
        >
          <div className="flex-1 min-w-0">
            <SoundWaveVisualizer
              isActive={activePadId !== null}
              intensity={activePadId ? 90 : 30}
              label={activePadId ? `Playing ${activePadId.toUpperCase()}!` : 'Tap any sound pad below!'}
              colorScheme="rainbow"
            />
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.92 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={() => {
              sounds.playPop();
              setPreviewPadId(activePadId || visiblePads[0]?.id || 'lion');
            }}
            className="min-h-[48px] px-4 rounded-2xl bg-gradient-to-b from-purple-500 to-indigo-600 text-white font-black text-xs sm:text-sm border-b-4 border-indigo-800 shadow-md flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Eye className="w-4 h-4" />
            <span>Sound Preview</span>
          </motion.button>
        </motion.div>

        {/* 4 Category Selector Tabs (Frosted 8D Dock) */}
        <div className="ks-home-section-glass rounded-[24px] p-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: 'animals' as SoundCategory, label: '🐾 Animals' },
            { id: 'birds' as SoundCategory, label: '🦜 Birds' },
            { id: 'cartoon' as SoundCategory, label: '🤪 Cartoon' },
            { id: 'instruments' as SoundCategory, label: '🎼 Music' },
          ].map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <motion.button
                key={tab.id}
                type="button"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.92 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playPop();
                  setActiveCategory(tab.id);
                }}
                className={`min-h-[46px] py-2 px-2 rounded-2xl font-black text-xs sm:text-sm cursor-pointer transition-colors border-2 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white border-white/80 shadow-[0_4px_0_rgba(67,56,202,0.7)]'
                    : 'bg-white/75 text-slate-700 border-white/95 hover:bg-white shadow-xs'
                }`}
              >
                {tab.label}
              </motion.button>
            );
          })}
        </div>

        {/* Soundboard Pads Grid (Frosted 8D Glass Tray) */}
        <motion.div
          key={activeCategory}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={BOUNCY_CARD_SPRING}
          className="ks-home-section-glass rounded-[30px] p-3 sm:p-4 flex-1 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 content-start"
        >
          {visiblePads.map((pad) => {
            const isPlaying = activePadId === pad.id;
            return (
              <motion.div
                key={pad.id}
                whileHover={{ y: -4, scale: 1.03, rotate: 0.8 }}
                whileTap={{ scale: 0.88, rotate: -1.5 }}
                animate={isPlaying ? { scale: 1.06, y: -3 } : { scale: 1, y: 0 }}
                transition={BOUNCY_TAP_SPRING}
                className="relative"
              >
                <button
                  type="button"
                  onClick={(e) => handlePadTap(pad, e)}
                  className={`w-full relative min-h-[112px] rounded-[26px] bg-gradient-to-br ${pad.gradient} border-2 border-white/60 border-b-[6px] ${pad.border} text-white p-3 flex flex-col items-center justify-center gap-1.5 shadow-[0_12px_22px_-12px_rgba(30,41,59,0.45)] cursor-pointer overflow-hidden ${
                    isPlaying ? 'ring-4 ring-yellow-300 brightness-105' : ''
                  }`}
                >
                  {/* Specular glass highlight */}
                  <span className="pointer-events-none absolute inset-x-1 top-1 h-1/3 rounded-t-[20px] bg-gradient-to-b from-white/40 to-transparent" />
                  <span className={`relative z-10 text-4xl drop-shadow-sm transition-transform duration-200 ${isPlaying ? 'scale-125 -rotate-6' : ''}`}>
                    {pad.emoji}
                  </span>
                  <span className="relative z-10 text-sm sm:text-base font-black tracking-tight drop-shadow-xs">
                    {pad.name}
                  </span>
                  {isPlaying && (
                    <span className="absolute top-2 left-2.5 z-20 text-[10px] font-black bg-white/95 text-slate-800 px-2 py-0.5 rounded-full shadow-xs">
                      🎵 Playing
                    </span>
                  )}
                </button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.12 }}
                  whileTap={{ scale: 0.88 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={(e) => {
                    e.stopPropagation();
                    sounds.playPop();
                    setPreviewPadId(pad.id);
                  }}
                  aria-label={`Preview ${pad.name} sound`}
                  title={`Open ${pad.name} sound preview`}
                  className="absolute top-2 right-2 z-20 w-7 h-7 rounded-full bg-white/90 hover:bg-white text-indigo-700 shadow-sm flex items-center justify-center cursor-pointer border border-white"
                >
                  <Eye className="w-3.5 h-3.5" />
                </motion.button>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Bottom Surprise Mix & Next Sound Pack (Frosted 8D Dock) */}
        <div className="ks-home-section-glass rounded-[28px] p-2.5 sm:p-3 space-y-2 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.015, y: -1 }}
            whileTap={{ scale: 0.96 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={handleSurpriseMix}
            className="w-full min-h-[50px] py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 text-white font-black text-sm border-2 border-white/60 border-b-4 border-b-orange-700 shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <Wand2 className="w-4 h-4" />
            <span>Surprise Sound Combo! (+1 ⭐)</span>
            <Sparkles className="w-4 h-4" />
          </motion.button>

          <div className="flex items-center justify-between gap-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playTap();
                const idx = SOUND_CATEGORIES.indexOf(activeCategory);
                setActiveCategory(SOUND_CATEGORIES[(idx - 1 + SOUND_CATEGORIES.length) % SOUND_CATEGORIES.length]);
              }}
              className="min-h-[46px] flex-1 px-3 py-2 rounded-2xl bg-white/85 hover:bg-white text-slate-800 text-xs font-black border-2 border-white border-b-slate-300 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shadow-xs"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span>Prev Sounds</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playPop();
                const idx = SOUND_CATEGORIES.indexOf(activeCategory);
                setActiveCategory(SOUND_CATEGORIES[(idx + 1) % SOUND_CATEGORIES.length]);
              }}
              className="min-h-[46px] flex-1 px-3 py-2 rounded-2xl bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white text-xs font-black border-b-3 border-indigo-800 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shadow-sm"
            >
              <span>Next Sounds</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </motion.button>
          </div>
        </div>

        <AdMobBanner className="mt-1" />
      </div>

      <SoundPreviewModal
        isOpen={previewPadId !== null}
        items={previewItems}
        initialIndex={previewInitialIndex}
        onClose={() => setPreviewPadId(null)}
        headerTitle="Real Sound Preview"
      />
    </div>
  );
};
