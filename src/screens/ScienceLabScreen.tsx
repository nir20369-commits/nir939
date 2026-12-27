import React, { useState, useEffect } from 'react';
import { Volume2, Sun, Droplets, Sparkles, Flame, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sounds, speakText } from '../services/soundEffects';
import { recordMissionProgress } from '../services/storage';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import scienceLabHeroPromax from '../assets/images/live_science_bear_lab_8d_1798358838723.jpg';
import { triggerStarFlight } from '../components/StarRewardOverlay';

interface ScienceLabScreenProps {
  onBack: () => void;
  onStarEarned: (amount: number) => void;
}

type LabTab = 'grow' | 'float' | 'eco';

interface PlantVariety {
  id: string;
  name: string;
  flowerEmoji: string;
  color: string;
  fact: string;
}

const PLANT_VARIETIES: PlantVariety[] = [
  { id: 'sunflower', name: 'Sunny Sunflower', flowerEmoji: '🌻', color: '#FACC15', fact: 'Sunflowers turn their faces toward the warm sun!' },
  { id: 'tulip', name: 'Rainbow Tulip', flowerEmoji: '🌷', color: '#FB7185', fact: 'Tulips grow from cozy bulbs hidden underground!' },
  { id: 'strawberry', name: 'Berry Bush', flowerEmoji: '🍓', color: '#EF4444', fact: 'Bees help strawberry blossoms turn into sweet fruit!' },
  { id: 'hibiscus', name: 'Tropical Blossom', flowerEmoji: '🌺', color: '#EC4899', fact: 'Healthy green leaves use sunlight and water to make food!' },
];

interface FloatItem {
  id: string;
  name: string;
  emoji: string;
  floats: boolean;
  fact: string;
}

const FLOAT_ITEMS: FloatItem[] = [
  { id: 'duck', name: 'Rubber Duck', emoji: '🦆', floats: true, fact: 'The rubber duck is filled with light air, so it floats on top!' },
  { id: 'rock', name: 'River Rock', emoji: '🪨', floats: false, fact: 'A rock is heavy and tightly packed, so it sinks to the bottom!' },
  { id: 'boat', name: 'Toy Sailboat', emoji: '⛵', floats: true, fact: 'Boats push water aside and hold air inside, helping them float!' },
  { id: 'key', name: 'Metal Key', emoji: '🔑', floats: false, fact: 'Solid metal is denser than water, so the key sinks right down!' },
  { id: 'apple', name: 'Crisp Apple', emoji: '🍎', floats: true, fact: 'Apples have tiny air pockets inside, which makes them float!' },
  { id: 'coin', name: 'Gold Coin', emoji: '🪙', floats: false, fact: 'Heavy metal coins sink quickly down to the tank floor!' },
  { id: 'wood', name: 'Wood Block', emoji: '🪵', floats: true, fact: 'Wood is lighter than water, so logs and blocks float!' },
  { id: 'sponge', name: 'Bath Sponge', emoji: '🧽', floats: true, fact: 'Dry sponges are full of airy holes that keep them floating!' },
];

type EcoBin = 'healthy' | 'recycle' | 'compost';

interface EcoItem {
  id: string;
  name: string;
  emoji: string;
  bin: EcoBin;
  tip: string;
}

const ECO_ITEMS: EcoItem[] = [
  { id: 'apple', name: 'Fresh Apple', emoji: '🍎', bin: 'healthy', tip: 'Apples give your body vitamins and crisp energy!' },
  { id: 'bottle', name: 'Water Bottle', emoji: '🧴', bin: 'recycle', tip: 'Clean plastic bottles can be recycled into new things!' },
  { id: 'banana', name: 'Banana Peel', emoji: '🍌', bin: 'compost', tip: 'Fruit peels turn into rich compost soil for gardens!' },
  { id: 'broccoli', name: 'Green Broccoli', emoji: '🥦', bin: 'healthy', tip: 'Broccoli helps keep your bones and tummy super strong!' },
  { id: 'paper', name: 'Old Newspaper', emoji: '📰', bin: 'recycle', tip: 'Recycling paper helps save tall trees in the forest!' },
  { id: 'leaves', name: 'Garden Leaves', emoji: '🍂', bin: 'compost', tip: 'Fallen leaves become cozy earth food in the compost bin!' },
  { id: 'carrot', name: 'Crunchy Carrot', emoji: '🥕', bin: 'healthy', tip: 'Carrots help keep your eyes bright and healthy!' },
  { id: 'can', name: 'Tin Can', emoji: '🥫', bin: 'recycle', tip: 'Metal cans can be melted and reused again and again!' },
];

export const ScienceLabScreen: React.FC<ScienceLabScreenProps> = ({
  onStarEarned,
}) => {
  const [activeTab, setActiveTab] = useState<LabTab>('grow');

  // --- Tab 1: Grow a Plant State ---
  const [plantIdx, setPlantIdx] = useState(0);
  const [sunLevel, setSunLevel] = useState(0);
  const [waterLevel, setWaterLevel] = useState(0);
  const [soilLevel, setSoilLevel] = useState(0);
  const [bloomClaimed, setBloomClaimed] = useState(false);

  const currentPlant = PLANT_VARIETIES[plantIdx];
  const totalGrowth = sunLevel + waterLevel + soilLevel; // max 6 (2 each)
  const growthStage = totalGrowth === 0 ? 0 : totalGrowth <= 2 ? 1 : totalGrowth <= 4 ? 2 : 3;

  useEffect(() => {
    if (growthStage === 3 && !bloomClaimed) {
      setBloomClaimed(true);
      sounds.playFanfare();
      confetti({ particleCount: 55, spread: 70, origin: { y: 0.6 } });
      speakText(`Wah! Tumhara ${currentPlant.name} khil gaya! ${currentPlant.fact}`);
      onStarEarned(5);
      triggerStarFlight({ amount: 5 });
      recordMissionProgress('puzzles', 1);
    }
  }, [growthStage, bloomClaimed, currentPlant, onStarEarned]);

  const handleFeedPlant = (type: 'sun' | 'water' | 'soil') => {
    if (growthStage === 3) {
      sounds.playPop();
      speakText(currentPlant.fact);
      return;
    }
    sounds.playStarPopBurst();
    if (type === 'sun') {
      setSunLevel((v) => Math.min(2, v + 1));
      speakText('Garrm dhoop se pattiyon ko energy milti hai!');
    } else if (type === 'water') {
      setWaterLevel((v) => Math.min(2, v + 1));
      speakText('Thanda paani jadon ko majboot banata hai!');
    } else {
      setSoilLevel((v) => Math.min(2, v + 1));
      speakText('Acchi mitti paudhe ko taakat deti hai!');
    }
  };

  const handleMagicGrow = () => {
    sounds.playFanfare();
    setSunLevel(2);
    setWaterLevel(2);
    setSoilLevel(2);
    speakText(`Magic Grow! Dekho ${currentPlant.name} kitna sundar khil gaya!`);
  };

  const handleNewSeed = () => {
    sounds.playPop();
    setPlantIdx((prev) => (prev + 1) % PLANT_VARIETIES.length);
    setSunLevel(0);
    setWaterLevel(0);
    setSoilLevel(0);
    setBloomClaimed(false);
    speakText('Chalo ek naya beej ugayein!');
  };

  // --- Tab 2: Sink or Float State ---
  const [floatIdx, setFloatIdx] = useState(0);
  const [floatGuess, setFloatGuess] = useState<boolean | null>(null);
  const [floatStreak, setFloatStreak] = useState(0);

  const currentFloatItem = FLOAT_ITEMS[floatIdx];

  const handleFloatPredict = (predictFloats: boolean) => {
    if (floatGuess !== null) return;
    setFloatGuess(predictFloats);
    const isCorrect = predictFloats === currentFloatItem.floats;
    if (isCorrect) {
      const nextStreak = floatStreak + 1;
      setFloatStreak(nextStreak);
      const reward = nextStreak >= 3 ? 5 : 3;
      sounds.playFanfare();
      confetti({ particleCount: 35, spread: 55, origin: { y: 0.65 } });
      speakText(`Shabash! Bilkul sahi! ${currentFloatItem.fact}`);
      onStarEarned(reward);
      triggerStarFlight({ amount: reward });
      recordMissionProgress('puzzles', 1);
    } else {
      setFloatStreak(0);
      sounds.playBloop();
      speakText(`Koi baat nahi! Suno: ${currentFloatItem.fact}`);
    }
  };

  const handleNextFloat = () => {
    sounds.playPop();
    setFloatIdx((prev) => (prev + 1) % FLOAT_ITEMS.length);
    setFloatGuess(null);
  };

  // --- Tab 3: Eco & Healthy Sort State ---
  const [ecoIdx, setEcoIdx] = useState(0);
  const [ecoResult, setEcoResult] = useState<'correct' | 'wrong' | null>(null);
  const [ecoPickedBin, setEcoPickedBin] = useState<EcoBin | null>(null);
  const [ecoStreak, setEcoStreak] = useState(0);

  const currentEcoItem = ECO_ITEMS[ecoIdx];

  const handleEcoPick = (bin: EcoBin) => {
    if (ecoResult === 'correct') return;
    setEcoPickedBin(bin);
    if (bin === currentEcoItem.bin) {
      setEcoResult('correct');
      const nextStreak = ecoStreak + 1;
      setEcoStreak(nextStreak);
      const reward = nextStreak >= 3 ? 5 : 3;
      sounds.playFanfare();
      confetti({ particleCount: 36, spread: 60, origin: { y: 0.65 } });
      speakText(`Shabash! Sahi bin chuna! ${currentEcoItem.tip}`);
      onStarEarned(reward);
      triggerStarFlight({ amount: reward });
      recordMissionProgress('puzzles', 1);
    } else {
      setEcoResult('wrong');
      setEcoStreak(0);
      sounds.playBoing();
      speakText(`Arre nahi! ${currentEcoItem.name} ke liye doosra bin try karo!`);
    }
  };

  const handleNextEco = () => {
    sounds.playPop();
    setEcoIdx((prev) => (prev + 1) % ECO_ITEMS.length);
    setEcoResult(null);
    setEcoPickedBin(null);
  };

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-b from-emerald-50 via-teal-50/70 to-sky-50 p-3 sm:p-5 overflow-y-auto pb-8">
      <div className="max-w-6xl w-full mx-auto flex flex-col gap-3">
      <GameHeroBanner
        imageSrc={scienceLabHeroPromax}
        imageAlt="3D smiling baby polar bear with colorful goggles watching a rainbow flower sprout in a treehouse lab"
        kicker="LIVE 8D SCIENCE LAB"
        title="Nature & Science Lab"
        subtitle="Paudhe ugao, float-sink test karo aur Earth ko green banao!"
        voiceGuide="Nature and Science Lab mein swagat hai! Paudhon ko paani do aur mast science games khelo!"
        borderClassName="border-[#B6E2C4]"
        compact
        rightSlot={
          (floatStreak > 0 || ecoStreak > 0) ? (
            <span className="inline-flex items-center gap-1 px-3 py-2 rounded-2xl bg-amber-300/95 text-amber-950 text-xs font-black tabular-nums whitespace-nowrap shadow-sm">
              <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-600" />
              {Math.max(floatStreak, ecoStreak)}
            </span>
          ) : undefined
        }
      />

      {/* 3 Science Lab Tabs */}
      <div className="bg-white/90 p-1.5 rounded-2xl border-2 border-emerald-200 grid grid-cols-3 gap-1.5 shadow-sm">
        <button
          onClick={() => {
            sounds.playPop();
            setActiveTab('grow');
          }}
          className={`py-2 px-1 rounded-xl font-black text-xs transition-all cursor-pointer ${
            activeTab === 'grow'
              ? 'bg-emerald-500 text-white shadow-sm'
              : 'text-slate-600 hover:bg-emerald-50'
          }`}
        >
          🌱 Grow Plant
        </button>
        <button
          onClick={() => {
            sounds.playPop();
            setActiveTab('float');
          }}
          className={`py-2 px-1 rounded-xl font-black text-xs transition-all cursor-pointer ${
            activeTab === 'float'
              ? 'bg-sky-500 text-white shadow-sm'
              : 'text-slate-600 hover:bg-sky-50'
          }`}
        >
          💧 Sink/Float
        </button>
        <button
          onClick={() => {
            sounds.playPop();
            setActiveTab('eco');
          }}
          className={`py-2 px-1 rounded-xl font-black text-xs transition-all cursor-pointer ${
            activeTab === 'eco'
              ? 'bg-teal-500 text-white shadow-sm'
              : 'text-slate-600 hover:bg-teal-50'
          }`}
        >
          ♻️ Eco Sort
        </button>
      </div>

      {/* TAB 1: GROW A PLANT */}
      {activeTab === 'grow' && (
        <div className="space-y-3">
          {/* Interactive SVG Garden Stage */}
          <div className="bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100 rounded-3xl p-4 border-4 border-emerald-300 shadow-lg flex flex-col items-center relative overflow-hidden">
            <img
              src={scienceLabHeroPromax}
              alt="Sunny magical treehouse science garden backdrop"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none"
            />
            {/* Sun in sky */}
            <div
              className={`absolute top-3 right-4 transition-transform duration-500 ${
                sunLevel > 0 ? 'scale-110' : 'scale-90 opacity-60'
              }`}
            >
              <span className="text-4xl">☀️</span>
            </div>

            <span className="relative z-10 text-xs font-black text-emerald-900 bg-white/95 px-3 py-1 rounded-full border border-emerald-200 mb-2">
              {currentPlant.name} • Stage {growthStage + 1} / 4
            </span>

            {/* Visual Plant Pot Canvas */}
            <div className="h-44 flex flex-col items-center justify-end relative">
              {growthStage === 0 && (
                <div className="mb-2 text-center animate-bounce">
                  <span className="text-4xl">🌰</span>
                  <p className="text-[11px] font-black text-amber-900 bg-white/80 px-2 py-0.5 rounded-full mt-1">
                    Sleepy Seed
                  </p>
                </div>
              )}
              {growthStage === 1 && (
                <div className="mb-1 text-center animate-in zoom-in duration-300">
                  <span className="text-5xl">🌱</span>
                  <p className="text-[11px] font-black text-emerald-900 bg-white/80 px-2 py-0.5 rounded-full mt-1">
                    Tiny Sprout!
                  </p>
                </div>
              )}
              {growthStage === 2 && (
                <div className="mb-1 text-center animate-in zoom-in duration-300">
                  <span className="text-6xl">🌿</span>
                  <p className="text-[11px] font-black text-emerald-900 bg-white/80 px-2 py-0.5 rounded-full mt-1">
                    Growing Leaves!
                  </p>
                </div>
              )}
              {growthStage === 3 && (
                <div className="mb-1 text-center animate-in zoom-in duration-300">
                  <span className="text-7xl drop-shadow">{currentPlant.flowerEmoji}</span>
                  <p className="text-xs font-black text-rose-800 bg-white/90 px-3 py-0.5 rounded-full mt-1 border border-rose-200">
                    Full Bloom! +5 ⭐
                  </p>
                </div>
              )}

              {/* Cute Terracotta Pot */}
              <div className="w-28 h-4 bg-amber-900 rounded-t-full border-2 border-amber-950/30" />
              <div className="w-24 h-12 bg-gradient-to-b from-orange-500 to-orange-700 rounded-b-2xl border-2 border-orange-800 flex items-center justify-center shadow-md">
                <span className="text-xs font-black text-orange-100">🪴 POT</span>
              </div>
            </div>

            {/* Growth Need Bars */}
            <div className="grid grid-cols-3 gap-2 w-full mt-3">
              <div className="bg-white/90 rounded-2xl p-2 text-center border border-amber-200">
                <span className="text-[11px] font-black text-amber-800 block">☀️ Sun</span>
                <span className="text-xs font-black text-amber-600">{sunLevel}/2</span>
              </div>
              <div className="bg-white/90 rounded-2xl p-2 text-center border border-sky-200">
                <span className="text-[11px] font-black text-sky-800 block">💧 Water</span>
                <span className="text-xs font-black text-sky-600">{waterLevel}/2</span>
              </div>
              <div className="bg-white/90 rounded-2xl p-2 text-center border border-emerald-200">
                <span className="text-[11px] font-black text-emerald-800 block">🪴 Soil</span>
                <span className="text-xs font-black text-emerald-600">{soilLevel}/2</span>
              </div>
            </div>
          </div>

          {/* Care Buttons */}
          {growthStage < 3 ? (
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleFeedPlant('sun')}
                  disabled={sunLevel >= 2}
                  className={`cartoon-btn-3d py-3 px-2 rounded-2xl font-black text-xs border-b-4 flex flex-col items-center gap-1 cursor-pointer ${
                    sunLevel >= 2
                      ? 'bg-slate-200 text-slate-400 border-slate-300'
                      : 'bg-amber-400 hover:bg-amber-500 text-amber-950 border-amber-600'
                  }`}
                >
                  <Sun className="w-5 h-5" />
                  <span>Give Sun</span>
                </button>
                <button
                  onClick={() => handleFeedPlant('water')}
                  disabled={waterLevel >= 2}
                  className={`cartoon-btn-3d py-3 px-2 rounded-2xl font-black text-xs border-b-4 flex flex-col items-center gap-1 cursor-pointer ${
                    waterLevel >= 2
                      ? 'bg-slate-200 text-slate-400 border-slate-300'
                      : 'bg-sky-500 hover:bg-sky-600 text-white border-sky-700'
                  }`}
                >
                  <Droplets className="w-5 h-5" />
                  <span>Pour Water</span>
                </button>
                <button
                  onClick={() => handleFeedPlant('soil')}
                  disabled={soilLevel >= 2}
                  className={`cartoon-btn-3d py-3 px-2 rounded-2xl font-black text-xs border-b-4 flex flex-col items-center gap-1 cursor-pointer ${
                    soilLevel >= 2
                      ? 'bg-slate-200 text-slate-400 border-slate-300'
                      : 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-700'
                  }`}
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Add Soil</span>
                </button>
              </div>
              <button
                type="button"
                onClick={handleMagicGrow}
                className="cartoon-btn-3d w-full py-2.5 rounded-2xl bg-gradient-to-r from-fuchsia-500 to-amber-500 text-white font-black text-xs border-b-4 border-fuchsia-700 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Magic Grow!</span>
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-4 border-2 border-emerald-300 text-center space-y-3 shadow-sm">
              <p className="text-sm font-black text-emerald-900">
                {currentPlant.flowerEmoji} {currentPlant.fact}
              </p>
              <button
                onClick={handleNewSeed}
                className="cartoon-btn-3d w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-sm border-b-4 border-emerald-700 flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Plant Another Seed!</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SINK OR FLOAT */}
      {activeTab === 'float' && (
        <div className="space-y-3">
          <div className="bg-white rounded-3xl p-4 border-4 border-sky-300 shadow-lg flex flex-col items-center gap-3">
            <span className="text-xs font-black text-sky-800 bg-sky-50 px-3 py-1 rounded-full border border-sky-200">
              Experiment {floatIdx + 1} / {FLOAT_ITEMS.length}
            </span>

            <h2 className="text-lg font-black text-slate-800 text-center">
              Does a <span className="text-sky-600">{currentFloatItem.name}</span> Float or Sink?
            </h2>

            {/* Animated Water Tank */}
            <div className="w-full h-44 rounded-3xl border-4 border-sky-400 bg-gradient-to-b from-sky-100 via-sky-200 to-blue-400 relative overflow-hidden flex items-center justify-center">
              {/* Water line */}
              <div className="absolute top-12 left-0 right-0 h-1 bg-white/70" />
              <span className="absolute top-2 left-3 text-[10px] font-black text-sky-700 uppercase">
                Surface (Floats)
              </span>
              <span className="absolute bottom-2 left-3 text-[10px] font-black text-white uppercase">
                Tank Floor (Sinks)
              </span>

              {/* Tested Item Position */}
              <div
                className={`transition-all duration-700 flex flex-col items-center ${
                  floatGuess === null
                    ? '-translate-y-8'
                    : currentFloatItem.floats
                      ? '-translate-y-7 animate-bounce'
                      : 'translate-y-12'
                }`}
              >
                <span className="text-6xl drop-shadow-md">{currentFloatItem.emoji}</span>
              </div>
            </div>

            {floatGuess === null ? (
              <div className="grid grid-cols-2 gap-3 w-full">
                <button
                  onClick={() => handleFloatPredict(true)}
                  className="cartoon-btn-3d py-3.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-black text-sm border-b-4 border-sky-700 cursor-pointer"
                >
                  🛟 It Floats!
                </button>
                <button
                  onClick={() => handleFloatPredict(false)}
                  className="cartoon-btn-3d py-3.5 rounded-2xl bg-indigo-500 hover:bg-indigo-600 text-white font-black text-sm border-b-4 border-indigo-700 cursor-pointer"
                >
                  ⚓ It Sinks!
                </button>
              </div>
            ) : (
              <div className="w-full space-y-2 text-center">
                <div
                  className={`p-3 rounded-2xl border-2 text-xs font-black ${
                    floatGuess === currentFloatItem.floats
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-amber-50 border-amber-300 text-amber-900'
                  }`}
                >
                  {floatGuess === currentFloatItem.floats ? '🎉 Spot On! +3 ⭐ — ' : '💡 Science Fact: '}
                  {currentFloatItem.fact}
                </div>
                <button
                  onClick={handleNextFloat}
                  className="cartoon-btn-3d w-full py-3 rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 text-white font-black text-sm border-b-4 border-sky-700 cursor-pointer"
                >
                  Next Experiment ➡️
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ECO & HEALTHY SORT */}
      {activeTab === 'eco' && (
        <div className="space-y-3">
          <div className="bg-white rounded-3xl p-4 border-4 border-teal-300 shadow-lg flex flex-col items-center gap-3 text-center">
            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-black text-teal-800 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
                Item {ecoIdx + 1} / {ECO_ITEMS.length}
              </span>
              <button
                onClick={() => speakText(`Where does ${currentEcoItem.name} belong? Healthy food, Recycle, or Compost?`)}
                className="px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-black flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Hear</span>
              </button>
            </div>

            <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-teal-50 to-emerald-100 border-3 border-teal-200 flex items-center justify-center shadow-inner">
              <span className="text-6xl">{currentEcoItem.emoji}</span>
            </div>
            <h2 className="text-xl font-black text-slate-800">{currentEcoItem.name}</h2>
            <p className="text-xs font-bold text-slate-500">
              Tap the right planet-friendly bin below!
            </p>

            <div className="grid grid-cols-3 gap-2 w-full">
              <button
                onClick={() => handleEcoPick('healthy')}
                className={`cartoon-btn-3d p-3 rounded-2xl border-2 border-b-4 font-black text-xs flex flex-col items-center gap-1 cursor-pointer ${
                  ecoPickedBin === 'healthy' && ecoResult === 'correct'
                    ? 'bg-emerald-500 text-white border-emerald-700'
                    : ecoPickedBin === 'healthy' && ecoResult === 'wrong'
                      ? 'bg-rose-100 text-rose-800 border-rose-300'
                      : 'bg-emerald-50 text-emerald-900 border-emerald-300'
                }`}
              >
                <span className="text-2xl">🥗</span>
                <span>Healthy Food</span>
              </button>

              <button
                onClick={() => handleEcoPick('recycle')}
                className={`cartoon-btn-3d p-3 rounded-2xl border-2 border-b-4 font-black text-xs flex flex-col items-center gap-1 cursor-pointer ${
                  ecoPickedBin === 'recycle' && ecoResult === 'correct'
                    ? 'bg-sky-500 text-white border-sky-700'
                    : ecoPickedBin === 'recycle' && ecoResult === 'wrong'
                      ? 'bg-rose-100 text-rose-800 border-rose-300'
                      : 'bg-sky-50 text-sky-900 border-sky-300'
                }`}
              >
                <span className="text-2xl">♻️</span>
                <span>Recycle</span>
              </button>

              <button
                onClick={() => handleEcoPick('compost')}
                className={`cartoon-btn-3d p-3 rounded-2xl border-2 border-b-4 font-black text-xs flex flex-col items-center gap-1 cursor-pointer ${
                  ecoPickedBin === 'compost' && ecoResult === 'correct'
                    ? 'bg-amber-500 text-white border-amber-700'
                    : ecoPickedBin === 'compost' && ecoResult === 'wrong'
                      ? 'bg-rose-100 text-rose-800 border-rose-300'
                      : 'bg-amber-50 text-amber-900 border-amber-300'
                }`}
              >
                <span className="text-2xl">🌿</span>
                <span>Compost</span>
              </button>
            </div>

            {ecoResult === 'correct' && (
              <div className="w-full space-y-2">
                <div className="p-2.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-xs font-black text-emerald-900">
                  🌟 {currentEcoItem.tip}
                </div>
                <button
                  onClick={handleNextEco}
                  className="cartoon-btn-3d w-full py-3 rounded-2xl bg-teal-500 hover:bg-teal-600 text-white font-black text-sm border-b-4 border-teal-700 cursor-pointer"
                >
                  Sort Next Item ➡️
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Next Experiment & Lab Switcher */}
      <div className="bg-white/95 rounded-2xl p-2.5 border-2 border-emerald-200 shadow-xs flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            sounds.playTap();
            const labs: LabTab[] = ['grow', 'float', 'eco'];
            const idx = labs.indexOf(activeTab);
            setActiveTab(labs[(idx - 1 + labs.length) % labs.length]);
          }}
          className="cartoon-btn-3d min-h-[44px] px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-950 text-xs font-black border-b-2 border-emerald-300 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Prev Lab</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (activeTab === 'grow') handleNewSeed();
            else if (activeTab === 'float') handleNextFloat();
            else handleNextEco();
          }}
          className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-black border-b-2 border-teal-700 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span>
            {activeTab === 'grow'
              ? 'Next Seed'
              : activeTab === 'float'
              ? 'Next Experiment'
              : 'Next Eco Item'}
          </span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => {
            sounds.playPop();
            const labs: LabTab[] = ['grow', 'float', 'eco'];
            const idx = labs.indexOf(activeTab);
            setActiveTab(labs[(idx + 1) % labs.length]);
          }}
          className="cartoon-btn-3d min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs font-black border-b-2 border-amber-600 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span>Next Lab</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
      <AdMobBanner className="mt-2" />
      </div>
    </div>
  );
};
