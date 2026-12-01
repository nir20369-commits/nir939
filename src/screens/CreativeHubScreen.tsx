import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronLeft,
  Sparkles,
  RotateCcw,
  Star,
  CheckCircle2,
  Trophy,
  Palette,
  Layers,
  Heart,
  Volume2
} from 'lucide-react';
import { CreativeStudioId } from '../types';
import { sounds, speakText } from '../services/soundEffects';
import { recordMissionProgress } from '../services/storage';
import { triggerCelebration } from '../components/ConfettiExplosion';

interface CreativeHubScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
}

interface StudioItem {
  id: CreativeStudioId;
  name: string;
  tagline: string;
  icon: string;
  color: string;
  badge: string;
  canvasItems: { emoji: string; name: string }[];
  baseShapeEmoji: string;
}

const STUDIOS: StudioItem[] = [
  {
    id: 'cupcake',
    name: 'Cupcake Decorator',
    tagline: 'Swirl frosting, sprinkles & cherries!',
    icon: '🧁',
    color: 'from-pink-400 to-rose-400',
    badge: 'Sweet Treats',
    baseShapeEmoji: '🧁',
    canvasItems: [
      { emoji: '🍓', name: 'Strawberry' },
      { emoji: '🍒', name: 'Cherry' },
      { emoji: '🫐', name: 'Blueberry' },
      { emoji: '✨', name: 'Sprinkles' },
      { emoji: '🕯️', name: 'Candle' },
      { emoji: '🍫', name: 'Choco Chip' },
    ],
  },
  {
    id: 'donut',
    name: 'Donut Designer',
    tagline: 'Dip glazes, drizzle icing & toppings!',
    icon: '🍩',
    color: 'from-amber-400 to-orange-400',
    badge: 'Sweet Treats',
    baseShapeEmoji: '🍩',
    canvasItems: [
      { emoji: '🍫', name: 'Choco Drizzle' },
      { emoji: '🍓', name: 'Berry Glaze' },
      { emoji: '✨', name: 'Star Sprinkles' },
      { emoji: '🍬', name: 'Gummy Bear' },
      { emoji: '💖', name: 'Candy Heart' },
    ],
  },
  {
    id: 'cookie',
    name: 'Cookie Decorator',
    tagline: 'Royal icing & gingerbread buttons!',
    icon: '🍪',
    color: 'from-yellow-400 to-amber-500',
    badge: 'Bakery',
    baseShapeEmoji: '🍪',
    canvasItems: [
      { emoji: '🍬', name: 'Gumdrop' },
      { emoji: '🎀', name: 'Sugar Bow' },
      { emoji: '⭐', name: 'Sugar Star' },
      { emoji: '🍫', name: 'Choco Buttons' },
    ],
  },
  {
    id: 'birthday_card',
    name: 'Birthday Card Maker',
    tagline: 'Create pop-up greeting cards!',
    icon: '💌',
    color: 'from-purple-400 to-indigo-400',
    badge: 'Crafts',
    baseShapeEmoji: '📜',
    canvasItems: [
      { emoji: '🎂', name: 'Cake Stamp' },
      { emoji: '🎈', name: 'Balloons' },
      { emoji: '🎉', name: 'Popper' },
      { emoji: '🎁', name: 'Present' },
      { emoji: '💖', name: 'Love Stamp' },
    ],
  },
  {
    id: 'gift_box',
    name: 'Gift Box Designer',
    tagline: 'Pick wrapping paper & shiny bows!',
    icon: '🎁',
    color: 'from-red-400 to-pink-500',
    badge: 'Crafts',
    baseShapeEmoji: '📦',
    canvasItems: [
      { emoji: '🎀', name: 'Satin Bow' },
      { emoji: '🏷️', name: 'Gift Tag' },
      { emoji: '⭐', name: 'Gold Star' },
      { emoji: '🌸', name: 'Ribbon Blossom' },
    ],
  },
  {
    id: 'room_decor',
    name: 'Room Decoration',
    tagline: 'Arrange your dream bedroom & toys!',
    icon: '🛋️',
    color: 'from-teal-400 to-emerald-500',
    badge: 'Design',
    baseShapeEmoji: '🛏️',
    canvasItems: [
      { emoji: '🧸', name: 'Teddy Bear' },
      { emoji: '🖼️', name: 'Wall Art' },
      { emoji: '🪴', name: 'House Plant' },
      { emoji: '💡', name: 'Cute Lamp' },
      { emoji: '🚀', name: 'Rocket Toy' },
    ],
  },
  {
    id: 'dress_up',
    name: 'Dress-Up Studio',
    tagline: 'Capes, crowns, outfits & magic wands!',
    icon: '👗',
    color: 'from-pink-400 to-purple-500',
    badge: 'Fashion',
    baseShapeEmoji: '🧍',
    canvasItems: [
      { emoji: '👑', name: 'Royal Crown' },
      { emoji: '🪄', name: 'Magic Wand' },
      { emoji: '👓', name: 'Cool Glasses' },
      { emoji: '🧣', name: 'Cozy Scarf' },
      { emoji: '🦸', name: 'Super Cape' },
    ],
  },
  {
    id: 'sticker_maker',
    name: 'Sticker Maker',
    tagline: 'Design sparkling holographic stickers!',
    icon: '⭐',
    color: 'from-cyan-400 to-blue-500',
    badge: 'Art',
    baseShapeEmoji: '✨',
    canvasItems: [
      { emoji: '🦄', name: 'Unicorn Stamp' },
      { emoji: '🐱', name: 'Cat Stamp' },
      { emoji: '🌈', name: 'Rainbow Stamp' },
      { emoji: '💎', name: 'Glitter Gem' },
    ],
  },
  {
    id: 'flower_garden',
    name: 'Flower Garden',
    tagline: 'Plant blooms, invite bees & butterflies!',
    icon: '🌸',
    color: 'from-emerald-400 to-green-500',
    badge: 'Nature',
    baseShapeEmoji: '🪴',
    canvasItems: [
      { emoji: '🌻', name: 'Sunflower' },
      { emoji: '🌷', name: 'Tulip' },
      { emoji: '🦋', name: 'Butterfly' },
      { emoji: '🐝', name: 'Bumblebee' },
      { emoji: '🐞', name: 'Ladybug' },
      { emoji: '💧', name: 'Water Drop' },
    ],
  },
  {
    id: 'aquarium',
    name: 'Aquarium Designer',
    tagline: 'Build an ocean paradise with corals!',
    icon: '🐠',
    color: 'from-sky-400 to-cyan-500',
    badge: 'Nature',
    baseShapeEmoji: '🫧',
    canvasItems: [
      { emoji: '🐠', name: 'Clownfish' },
      { emoji: '🐢', name: 'Sea Turtle' },
      { emoji: '🪸', name: 'Coral' },
      { emoji: '🐙', name: 'Baby Octopus' },
      { emoji: '🫧', name: 'Bubbles' },
    ],
  },
  {
    id: 'sand_art',
    name: 'Sand Art Studio',
    tagline: 'Pour rainbow sand in glass bottles!',
    icon: '🏺',
    color: 'from-amber-400 to-yellow-600',
    badge: 'Crafts',
    baseShapeEmoji: '🏺',
    canvasItems: [
      { emoji: '🟡', name: 'Yellow Sand' },
      { emoji: '🔴', name: 'Red Sand' },
      { emoji: '🔵', name: 'Blue Sand' },
      { emoji: '🟢', name: 'Green Sand' },
      { emoji: '🟣', name: 'Purple Sand' },
    ],
  },
  {
    id: 'mosaic',
    name: 'Mosaic Art Studio',
    tagline: 'Fit colored tiles into shiny shapes!',
    icon: '🧩',
    color: 'from-violet-400 to-purple-600',
    badge: 'Art',
    baseShapeEmoji: '💠',
    canvasItems: [
      { emoji: '🔷', name: 'Cyan Tile' },
      { emoji: '🔶', name: 'Orange Tile' },
      { emoji: '🔺', name: 'Red Triangle' },
      { emoji: '🟩', name: 'Green Square' },
    ],
  },
  {
    id: 'glow_doodle',
    name: 'Drawing & Doodle',
    tagline: 'Glow pens, neon lights & fireworks!',
    icon: '🪄',
    color: 'from-fuchsia-500 to-rose-500',
    badge: 'Art',
    baseShapeEmoji: '🎨',
    canvasItems: [
      { emoji: '💫', name: 'Glow Star' },
      { emoji: '✨', name: 'Sparkle Neon' },
      { emoji: '🎇', name: 'Firework' },
      { emoji: '⚡', name: 'Neon Bolt' },
    ],
  },
  {
    id: 'mandala',
    name: 'Mandala Coloring',
    tagline: 'Relaxing kaleidoscopic radial art!',
    icon: '🏵️',
    color: 'from-indigo-400 to-violet-500',
    badge: 'Relaxing',
    baseShapeEmoji: '🏵️',
    canvasItems: [
      { emoji: '💮', name: 'Petal' },
      { emoji: '☸️', name: 'Sun Ring' },
      { emoji: '💎', name: 'Jewel Center' },
      { emoji: '🪷', name: 'Lotus Tip' },
    ],
  },
  {
    id: 'scrapbook',
    name: 'Digital Scrapbook',
    tagline: 'Save happy memory collages & badges!',
    icon: '📖',
    color: 'from-rose-400 to-pink-500',
    badge: 'Memories',
    baseShapeEmoji: '📒',
    canvasItems: [
      { emoji: '📸', name: 'Photo Frame' },
      { emoji: '🔖', name: 'Cute Tape' },
      { emoji: '⭐', name: 'Gold Badge' },
      { emoji: '💖', name: 'Sticker Note' },
    ],
  },
];

export const CreativeHubScreen: React.FC<CreativeHubScreenProps> = ({
  onBack,
  onStarEarned,
}) => {
  const [activeStudio, setActiveStudio] = useState<StudioItem | null>(null);
  const [placedItems, setPlacedItems] = useState<{ id: string; emoji: string; x: number; y: number }[]>([]);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const draggingIdRef = useRef<string | null>(null);
  draggingIdRef.current = draggingId;
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Smooth window-level pointer tracking for sticker movement with zero sticking
  useEffect(() => {
    const onWindowPointerMove = (e: PointerEvent) => {
      const targetId = draggingIdRef.current;
      if (!targetId || !stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      const newX = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
      const newY = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
      setPlacedItems((prev) =>
        prev.map((item) => (item.id === targetId ? { ...item, x: newX, y: newY } : item))
      );
    };

    const onWindowPointerUp = () => {
      if (draggingIdRef.current) {
        setDraggingId(null);
        draggingIdRef.current = null;
      }
    };

    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('pointerup', onWindowPointerUp);
    window.addEventListener('pointercancel', onWindowPointerUp);

    return () => {
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerUp);
      window.removeEventListener('pointercancel', onWindowPointerUp);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    sounds.playTap();
    setSelectedId(id);
    setDraggingId(id);
    draggingIdRef.current = id;
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // fallback
    }
  };

  const handlePointerMove = (e: React.PointerEvent, id?: string) => {
    const targetId = id || draggingIdRef.current;
    if (!targetId || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const newX = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    const newY = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
    setPlacedItems((prev) =>
      prev.map((item) => (item.id === targetId ? { ...item, x: newX, y: newY } : item))
    );
  };

  const handlePointerUp = () => {
    setDraggingId(null);
    draggingIdRef.current = null;
  };

  const handleOpenStudio = (studio: StudioItem) => {
    sounds.playTap();
    setActiveStudio(studio);
    setPlacedItems([]);
    speakText(`Welcome to ${studio.name}! ${studio.tagline}`);
  };

  const handlePlaceItem = (emoji: string) => {
    sounds.playPop();
    const newItem = {
      id: `item_${Date.now()}_${Math.random()}`,
      emoji,
      x: 30 + Math.random() * 40,
      y: 30 + Math.random() * 40,
    };
    setPlacedItems((prev) => [...prev, newItem]);
  };

  const handleCompleteCraft = () => {
    sounds.playFanfare();
    recordMissionProgress('craft_studio', 1);
    onStarEarned(5);
    triggerCelebration({
      title: 'Craft Masterpiece!',
      subtitle: `Marvelous ${activeStudio?.name || 'creation'}! Saved to your memories!`,
      icon: activeStudio?.icon || '🎨',
      stars: 8,
    });
    speakText("Marvelous creation! You made a real masterpiece!");
    setActiveStudio(null);
  };

  return (
    <div className="flex-1 w-full bg-[#FFF9F2] text-[#29354A] flex flex-col justify-between overflow-hidden select-none">
      {/* 1. Header */}
      <div className="bg-gradient-to-r from-orange-400 via-pink-400 to-purple-400 px-3 py-2 border-b-4 border-orange-400 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sounds.playPop();
              if (activeStudio) {
                setActiveStudio(null);
              } else {
                onBack();
              }
            }}
            className="cartoon-btn-3d w-10 h-10 rounded-2xl bg-white border-2 border-orange-500 shadow-xs flex items-center justify-center font-bold text-slate-700 cursor-pointer"
            aria-label="Back"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl">{activeStudio ? activeStudio.icon : '🎨'}</span>
              <h1 className="text-base sm:text-lg font-black text-white tracking-tight">
                {activeStudio ? activeStudio.name : '15 Creative Studios'}
              </h1>
            </div>
            <p className="text-[11px] font-bold text-white/90">
              {activeStudio ? activeStudio.tagline : 'Explore all craft & designer activities!'}
            </p>
          </div>
        </div>

        {activeStudio && (
          <button
            onClick={handleCompleteCraft}
            className="cartoon-btn-3d px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black flex items-center gap-1 shadow-sm border border-emerald-600 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Finish & Save</span>
          </button>
        )}
      </div>

      {/* 2. Studio Hub Grid (When no studio is open) */}
      {!activeStudio && (
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="text-center mb-3">
            <h2 className="text-base sm:text-lg font-black text-[#29354A]">
              Choose Your Creative Workshop!
            </h2>
            <p className="text-xs font-bold text-slate-500">
              15 exciting hands-on maker activities for your imagination
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 max-w-4xl mx-auto pb-4">
            {STUDIOS.map((studio) => (
              <button
                key={studio.id}
                onClick={() => handleOpenStudio(studio)}
                className="cartoon-btn-3d group p-3 rounded-3xl bg-white border-3 border-amber-200 shadow-sm hover:border-amber-400 flex flex-col items-center text-center cursor-pointer transition-all hover:scale-102"
              >
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${studio.color} flex items-center justify-center text-3xl shadow-sm mb-2 group-hover:scale-110 transition-transform`}
                >
                  {studio.icon}
                </div>
                <span className="text-xs font-black text-slate-800 leading-tight">
                  {studio.name}
                </span>
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full mt-1 border border-amber-200">
                  {studio.badge}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. Open Studio Interactive Workshop */}
      {activeStudio && (
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Main Stage */}
          <div className="relative flex-1 bg-white p-4 flex flex-col items-center justify-center overflow-hidden">
            {/* Previous & Next Studio Navigation Bar */}
            <div className="w-full max-w-sm flex items-center justify-between mb-2 px-3 py-1 bg-amber-50 rounded-2xl border-2 border-amber-200 shadow-xs">
              <button
                onClick={() => {
                  const idx = STUDIOS.findIndex((s) => s.id === activeStudio.id);
                  const prev = idx > 0 ? STUDIOS[idx - 1] : STUDIOS[STUDIOS.length - 1];
                  setActiveStudio(prev);
                  setPlacedItems([]);
                  sounds.playTap();
                }}
                className="px-2.5 py-1 bg-white hover:bg-amber-100 rounded-xl text-xs font-black text-slate-700 border border-amber-300 cursor-pointer"
              >
                ◀ Prev Studio
              </button>
              <span className="text-xs font-black text-amber-900">
                {activeStudio.name}
              </span>
              <button
                onClick={() => {
                  const idx = STUDIOS.findIndex((s) => s.id === activeStudio.id);
                  const next = (idx + 1) % STUDIOS.length;
                  setActiveStudio(STUDIOS[next]);
                  setPlacedItems([]);
                  sounds.playTap();
                }}
                className="px-2.5 py-1 bg-white hover:bg-amber-100 rounded-xl text-xs font-black text-slate-700 border border-amber-300 cursor-pointer"
              >
                Next Studio ▶
              </button>
            </div>

            {/* Center Canvas Base Display */}
            <div
              ref={stageRef}
              onPointerMove={(e) => handlePointerMove(e)}
              onPointerUp={handlePointerUp}
              className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-3xl bg-amber-50/60 border-3 border-dashed border-amber-300 flex items-center justify-center shadow-inner select-none overflow-hidden touch-none"
            >
              <span className="text-8xl opacity-80 filter drop-shadow-md select-none pointer-events-none">
                {activeStudio.baseShapeEmoji}
              </span>

              {/* Placed Props with real dragging */}
              {placedItems.map((item) => {
                const isSel = item.id === selectedId;
                return (
                  <div
                    key={item.id}
                    onPointerDown={(e) => handlePointerDown(e, item.id)}
                    onPointerMove={(e) => handlePointerMove(e, item.id)}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className={`absolute cursor-grab active:cursor-grabbing select-none touch-none transition-transform ${
                      isSel ? 'ring-3 ring-pink-500 rounded-full scale-125 z-20 shadow-md' : 'hover:scale-110'
                    }`}
                    style={{
                      left: `${item.x}%`,
                      top: `${item.y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  >
                    <span className="text-4xl filter drop-shadow-md">{item.emoji}</span>
                  </div>
                );
              })}
            </div>

            <p className="text-xs font-bold text-slate-500 mt-2">
              Drag stickers anywhere on your {activeStudio.name}!
            </p>
          </div>

          {/* Right/Bottom Tray */}
          <div className="w-full md:w-80 bg-slate-50 border-t-2 md:border-t-0 md:border-l-2 border-amber-200 p-3 flex flex-col justify-between shrink-0">
            <div>
              <span className="text-xs font-black text-slate-800 uppercase tracking-wider block mb-2">
                Craft Materials & Elements
              </span>
              <div className="grid grid-cols-3 gap-2">
                {activeStudio.canvasItems.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handlePlaceItem(item.emoji)}
                    className="p-2.5 rounded-2xl bg-white hover:bg-amber-100 border-2 border-amber-200 flex flex-col items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-xs"
                  >
                    <span className="text-3xl">{item.emoji}</span>
                    <span className="text-[10px] font-bold text-slate-700 mt-1 truncate w-full text-center">
                      {item.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <button
                onClick={() => {
                  sounds.playPop();
                  setPlacedItems([]);
                }}
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700"
              >
                Clear
              </button>
              <button
                onClick={handleCompleteCraft}
                className="flex-1 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-black shadow-sm"
              >
                Complete Craft ⭐
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
