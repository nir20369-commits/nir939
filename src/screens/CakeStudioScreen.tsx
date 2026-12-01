import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
  Download,
  Trash2,
  Copy,
  Layers,
  Star,
  Award,
  Check,
  Flame,
  Volume2,
  Plus
} from 'lucide-react';
import {
  CakeShape,
  CakeFlavor,
  FrostingPattern,
  CakeDecorationItem,
  SavedCake
} from '../types';
import { markActivityCompleted } from '../services/progressDatabase';
import { sounds, speakText } from '../services/soundEffects';
import { triggerCelebration } from '../components/ConfettiExplosion';
import { recordMissionProgress } from '../services/storage';

interface CakeStudioScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
}

const FLAVOR_COLORS: Record<CakeFlavor, { base: string; accent: string; label: string }> = {
  vanilla: { base: '#FFF1D6', accent: '#EAD3A6', label: 'Vanilla Cream' },
  chocolate: { base: '#5D4037', accent: '#3E2723', label: 'Choco Fudge' },
  strawberry: { base: '#FFB6C1', accent: '#FF80AB', label: 'Sweet Berry' },
  mint: { base: '#A7F3D0', accent: '#6EE7B7', label: 'Mint Breeze' },
  blueberry: { base: '#C7D2FE', accent: '#A5B4FC', label: 'Blueberry Mist' },
  lemon: { base: '#FEF08A', accent: '#FDE047', label: 'Lemon Zest' },
  red_velvet: { base: '#BE123C', accent: '#9F1239', label: 'Red Velvet' },
  rainbow: { base: '#FDE68A', accent: '#F472B6', label: 'Rainbow Confetti' },
};

const FROSTING_COLORS = [
  '#FFFFFF', '#FF80AB', '#60A5FA', '#34D399', '#FBBF24', '#A78BFA', '#F472B6', '#78350F'
];

const DECORATION_OPTIONS: { emoji: string; name: string; type: CakeDecorationItem['type'] }[] = [
  { emoji: '🍓', name: 'Strawberry', type: 'fruit' },
  { emoji: '🍒', name: 'Cherry', type: 'fruit' },
  { emoji: '🫐', name: 'Blueberry', type: 'fruit' },
  { emoji: '🕯️', name: 'Candle', type: 'candle' },
  { emoji: '🌸', name: 'Flower', type: 'flower' },
  { emoji: '🦋', name: 'Butterfly', type: 'topper' },
  { emoji: '⭐', name: 'Star Topper', type: 'topper' },
  { emoji: '💖', name: 'Candy Heart', type: 'candy' },
  { emoji: '🍬', name: 'Bonbon', type: 'candy' },
  { emoji: '🍭', name: 'Lollipop', type: 'candy' },
  { emoji: '👑', name: 'Princess Crown', type: 'topper' },
  { emoji: '🦄', name: 'Unicorn Horn', type: 'topper' },
  { emoji: '🦖', name: 'Cute Dino', type: 'topper' },
  { emoji: '🎈', name: 'Mini Balloon', type: 'topper' },
  { emoji: '🍦', name: 'Whipped Swirl', type: 'swirl' },
  { emoji: '🍫', name: 'Choco Bar', type: 'candy' },
];

const CAKE_STANDS = [
  { id: 'gold', name: 'Royal Gold', color: '#F59E0B' },
  { id: 'white', name: 'Porcelain White', color: '#F8FAFC' },
  { id: 'pink', name: 'Pastel Rose', color: '#F472B6' },
  { id: 'mint', name: 'Vintage Mint', color: '#34D399' },
];

const BACKGROUNDS = [
  { id: 'bakery', name: 'Cozy Bakery', bg: 'bg-[#FFF5F7]' },
  { id: 'polka', name: 'Party Dots', bg: 'bg-[#FDF4FF]' },
  { id: 'minty', name: 'Mint Garden', bg: 'bg-[#F0FDF4]' },
  { id: 'starry', name: 'Starry Sky', bg: 'bg-[#EFF6FF]' },
];

export const CakeStudioScreen: React.FC<CakeStudioScreenProps> = ({
  onBack,
  onStarEarned,
}) => {
  // Cake Configuration
  const [tierCount, setTierCount] = useState<number>(2); // 1, 2, or 3
  const [cakeShape, setCakeShape] = useState<CakeShape>('round');
  const [flavor, setFlavor] = useState<CakeFlavor>('strawberry');
  const [frostingColor, setFrostingColor] = useState<string>('#FFFFFF');
  const [frostingPattern, setFrostingPattern] = useState<FrostingPattern>('drip');
  const [cakeStand, setCakeStand] = useState<string>('gold');
  const [bgTheme, setBgTheme] = useState<string>('bakery');
  const [cakeMessage, setCakeMessage] = useState<string>('Happy Birthday!');

  // Placed Decorations
  const [decorations, setDecorations] = useState<CakeDecorationItem[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  // Undo / Redo history
  const [history, setHistory] = useState<CakeDecorationItem[][]>([]);
  const [redoList, setRedoList] = useState<CakeDecorationItem[][]>([]);

  // Saved Cakes Modal & Tab
  const [viewGallery, setViewGallery] = useState<boolean>(false);
  const [savedCakes, setSavedCakes] = useState<SavedCake[]>(() => {
    try {
      const stored = localStorage.getItem('kids_saved_cakes_v1');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Active Challenge Mode
  const [activeChallenge, setActiveChallenge] = useState<{
    id: string;
    title: string;
    description: string;
    targetTier: number;
    requiredTopper: string;
    completed: boolean;
  } | null>(null);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const draggingIdRef = useRef<string | null>(null);
  draggingIdRef.current = draggingId;

  // Window-level smooth pointer tracking to prevent sticking or dropped items
  useEffect(() => {
    const onWindowPointerMove = (e: PointerEvent) => {
      const targetId = draggingIdRef.current;
      if (!targetId || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const newX = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
      const newY = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
      setDecorations((prev) =>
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
    setSelectedItemId(id);
    setDraggingId(id);
    draggingIdRef.current = id;
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // Fallback
    }
  };

  const handlePointerMove = (e: React.PointerEvent, id?: string) => {
    const targetId = id || draggingIdRef.current;
    if (!targetId || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const newX = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    const newY = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
    setDecorations((prev) =>
      prev.map((item) => (item.id === targetId ? { ...item, x: newX, y: newY } : item))
    );
  };

  const handlePointerUp = () => {
    if (draggingIdRef.current) {
      setDraggingId(null);
      draggingIdRef.current = null;
    }
  };

  const pushHistory = (newDecors: CakeDecorationItem[]) => {
    setHistory((prev) => [...prev.slice(-15), decorations]);
    setRedoList([]);
    setDecorations(newDecors);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    sounds.playTap();
    const prev = history[history.length - 1];
    setRedoList((r) => [decorations, ...r]);
    setDecorations(prev);
    setHistory((h) => h.slice(0, -1));
  };

  const handleRedo = () => {
    if (redoList.length === 0) return;
    sounds.playTap();
    const next = redoList[0];
    setHistory((h) => [...h, decorations]);
    setDecorations(next);
    setRedoList((r) => r.slice(1));
  };

  const handleAddDecoration = (item: (typeof DECORATION_OPTIONS)[0]) => {
    sounds.playPop();
    const newItem: CakeDecorationItem = {
      id: `cake_item_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      type: item.type,
      emoji: item.emoji,
      name: item.name,
      x: 35 + Math.random() * 30, // center-ish
      y: 20 + Math.random() * 35,
      scale: 1,
      rotation: 0,
      zIndex: decorations.length + 1,
      isLit: item.type === 'candle' ? true : undefined,
    };
    pushHistory([...decorations, newItem]);
    setSelectedItemId(newItem.id);

    // Check challenge
    if (activeChallenge && item.name.includes(activeChallenge.requiredTopper) && !activeChallenge.completed) {
      activeChallenge.completed = true;
      sounds.playFanfare();
      markActivityCompleted(`cake_${tierCount}`, 'cake', `Decorated ${tierCount}-Tier Cake`);
    onStarEarned(10);
      speakText(`Awesome! Challenge completed: ${activeChallenge.title}!`);
    }
  };

  const selectedItem = decorations.find((d) => d.id === selectedItemId);

  const updateSelectedItem = (updater: (item: CakeDecorationItem) => CakeDecorationItem) => {
    if (!selectedItemId) return;
    const next = decorations.map((d) => (d.id === selectedItemId ? updater(d) : d));
    pushHistory(next);
  };

  const handleSaveCake = () => {
    sounds.playFanfare();
    const newSaved: SavedCake = {
      id: `cake_${Date.now()}`,
      name: cakeMessage || 'My Delicious Cake',
      date: new Date().toLocaleDateString(),
      tiers: tierCount,
      shape: cakeShape,
      flavor,
      frostingColor,
      cakeStand,
      background: bgTheme,
      message: cakeMessage,
      decorations,
    };
    const updated = [newSaved, ...savedCakes];
    setSavedCakes(updated);
    try {
      localStorage.setItem('kids_saved_cakes_v1', JSON.stringify(updated));
    } catch {}
    import('../firebase').then(({ auth }) => {
      if (auth.currentUser) {
        import('../services/firebaseSync').then(({ syncCakeToCloud }) => {
          void syncCakeToCloud(auth.currentUser!.uid, newSaved).catch(() => {});
        });
      }
    });
    recordMissionProgress('bake_cake', 1);
    onStarEarned(5);
    triggerCelebration({
      title: `Sweet Cake Masterpiece!`,
      subtitle: `Your gorgeous ${flavor} cake was saved to My Artwork!`,
      icon: '🎂',
      stars: 10,
    });
    speakText("Super yummy! Your cake was saved to your Sweet Gallery!");
    setViewGallery(true);
  };

  const handleLoadCake = (cake: SavedCake) => {
    sounds.playTap();
    setTierCount(cake.tiers);
    setCakeShape(cake.shape);
    setFlavor(cake.flavor);
    setFrostingColor(cake.frostingColor);
    setCakeStand(cake.cakeStand);
    setBgTheme(cake.background);
    setCakeMessage(cake.message);
    setDecorations(cake.decorations);
    setViewGallery(false);
  };

  const startChallenge = () => {
    sounds.playPop();
    setActiveChallenge({
      id: 'princess_cake',
      title: 'Strawberry Princess Tower',
      description: 'Make a 3-tier Strawberry cake and place a Princess Crown on top!',
      targetTier: 3,
      requiredTopper: 'Crown',
      completed: false,
    });
    setTierCount(3);
    setFlavor('strawberry');
    speakText("Challenge: Create a 3-tier Strawberry Princess Cake with a shiny crown!");
  };

  return (
    <div className="flex-1 w-full bg-[#FFF0F5] text-[#29354A] flex flex-col justify-between overflow-hidden select-none">
      {/* 1. Header (Pastel Pink & Mint Bakery Style) */}
      <div className="bg-gradient-to-r from-pink-400 via-rose-300 to-amber-200 px-3 py-2 border-b-4 border-pink-400 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              sounds.playPop();
              onBack();
            }}
            className="cartoon-btn-3d w-10 h-10 rounded-2xl bg-white border-2 border-pink-500 shadow-xs flex items-center justify-center font-bold text-slate-700 cursor-pointer"
            aria-label="Back"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl">🎂</span>
              <h1 className="text-base sm:text-lg font-black text-pink-950 tracking-tight">
                Cake Decoration Studio
              </h1>
            </div>
            <p className="text-[11px] font-bold text-pink-900/80">
              Sweet Bakery • Create, Bake & Decorate!
            </p>
          </div>
        </div>

        {/* Action Buttons: Challenge, Gallery & Save */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={startChallenge}
            className="cartoon-btn-3d px-2.5 py-1.5 rounded-xl bg-purple-500 hover:bg-purple-600 text-white text-xs font-black flex items-center gap-1 shadow-xs border border-purple-600 cursor-pointer"
            title="Baker Challenge"
          >
            <Award className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">Challenge</span>
          </button>
          <button
            onClick={() => {
              sounds.playTap();
              setViewGallery(true);
            }}
            className="cartoon-btn-3d px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-black flex items-center gap-1 shadow-xs border border-amber-500 cursor-pointer"
            title="Cake Gallery"
          >
            <span>Gallery ({savedCakes.length})</span>
          </button>
          <button
            onClick={handleSaveCake}
            className="cartoon-btn-3d px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black flex items-center gap-1 shadow-sm border border-emerald-600 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Save Cake</span>
          </button>
        </div>
      </div>

      {/* Challenge Alert Banner if active */}
      {activeChallenge && (
        <div className="bg-purple-100 border-b border-purple-300 px-3 py-1 flex items-center justify-between text-xs font-bold text-purple-950 shrink-0">
          <span className="flex items-center gap-1.5">
            <Award className="w-4 h-4 text-purple-700" />
            <span>{activeChallenge.description}</span>
          </span>
          {activeChallenge.completed ? (
            <span className="bg-emerald-500 text-white px-2 py-0.5 rounded-full text-[10px]">
              Completed ⭐
            </span>
          ) : (
            <span className="text-purple-600 text-[11px]">In Progress...</span>
          )}
        </div>
      )}

      {/* 2. Cake Workspace Canvas & Tools */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left / Center: Interactive Cake Display Stage */}
        <div
          ref={canvasRef}
          onPointerMove={(e) => handlePointerMove(e)}
          onPointerUp={handlePointerUp}
          className={`relative flex-1 flex flex-col items-center justify-center p-4 overflow-hidden touch-none select-none ${
            BACKGROUNDS.find((b) => b.id === bgTheme)?.bg || 'bg-[#FFF5F7]'
          }`}
        >
          {/* Previous & Next Cake Style Preset Bar */}
          <div className="w-full max-w-sm flex items-center justify-between mb-2 px-3 py-1 bg-white/90 rounded-2xl border-2 border-pink-200 shadow-sm z-10">
            <button
              onClick={() => {
                const flavors: CakeFlavor[] = ['strawberry', 'chocolate', 'vanilla', 'rainbow', 'mint'];
                const idx = flavors.indexOf(flavor);
                const prev = idx > 0 ? flavors[idx - 1] : flavors[flavors.length - 1];
                setFlavor(prev);
                sounds.playTap();
              }}
              className="px-2.5 py-1 bg-pink-100 hover:bg-pink-200 rounded-xl text-xs font-black text-pink-900 cursor-pointer"
            >
              ◀ Prev Style
            </button>
            <span className="text-xs font-black text-pink-950 uppercase tracking-wide">
              {flavor} Cake ({tierCount} {tierCount === 1 ? 'Tier' : 'Tiers'})
            </span>
            <button
              onClick={() => {
                const flavors: CakeFlavor[] = ['strawberry', 'chocolate', 'vanilla', 'rainbow', 'mint'];
                const idx = flavors.indexOf(flavor);
                const next = (idx + 1) % flavors.length;
                setFlavor(flavors[next]);
                sounds.playTap();
              }}
              className="px-2.5 py-1 bg-pink-100 hover:bg-pink-200 rounded-xl text-xs font-black text-pink-900 cursor-pointer"
            >
              Next Style ▶
            </button>
          </div>

          {/* Editable Cake Banner Message */}
          <div className="mb-2 z-10">
            <input
              type="text"
              value={cakeMessage}
              onChange={(e) => setCakeMessage(e.target.value)}
              maxLength={28}
              className="text-center font-black text-pink-900 bg-white/90 border-2 border-pink-300 px-4 py-1 rounded-2xl shadow-sm text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-pink-400"
              placeholder="Type cake message..."
            />
          </div>

          {/* Cake Assembly Visual Container */}
          <div className="relative flex flex-col items-center justify-end w-72 sm:w-80 h-72 sm:h-80 select-none pb-4">
            {/* Top Tier (Tier 3) */}
            {tierCount >= 3 && (
              <div
                className={`relative w-32 h-14 rounded-2xl border-4 border-pink-950/20 shadow-md transition-all flex items-center justify-center -mb-2 z-3 ${
                  cakeShape === 'heart' ? 'rounded-t-full' : ''
                }`}
                style={{ backgroundColor: FLAVOR_COLORS[flavor].base }}
              >
                {/* Frosting Glaze */}
                <div
                  className="absolute top-0 w-full h-4 rounded-t-xl"
                  style={{ backgroundColor: frostingColor }}
                />
              </div>
            )}

            {/* Middle Tier (Tier 2) */}
            {tierCount >= 2 && (
              <div
                className={`relative w-44 h-18 rounded-2xl border-4 border-pink-950/20 shadow-md transition-all flex items-center justify-center -mb-2 z-2 ${
                  cakeShape === 'heart' ? 'rounded-t-3xl' : ''
                }`}
                style={{ backgroundColor: FLAVOR_COLORS[flavor].base }}
              >
                <div
                  className="absolute top-0 w-full h-5 rounded-t-xl"
                  style={{ backgroundColor: frostingColor }}
                />
              </div>
            )}

            {/* Bottom Tier (Tier 1) */}
            <div
              className={`relative w-60 h-22 rounded-2xl border-4 border-pink-950/20 shadow-lg transition-all flex items-center justify-center z-1 ${
                cakeShape === 'heart' ? 'rounded-3xl' : ''
              }`}
              style={{ backgroundColor: FLAVOR_COLORS[flavor].base }}
            >
              <div
                className="absolute top-0 w-full h-6 rounded-t-xl"
                style={{ backgroundColor: frostingColor }}
              />
              <div
                className="absolute bottom-1 w-full flex justify-around text-xs opacity-75"
              >
                <span>✨</span>
                <span>✨</span>
                <span>✨</span>
              </div>
            </div>

            {/* Cake Stand Pedestal */}
            <div
              className="w-68 h-4 rounded-full border-2 border-black/10 shadow-md mt-1 z-0"
              style={{
                backgroundColor:
                  CAKE_STANDS.find((s) => s.id === cakeStand)?.color || '#F59E0B',
              }}
            />
            <div
              className="w-20 h-5 border-x-2 border-b-2 border-black/10 shadow-inner rounded-b-xl -mt-1 z-0"
              style={{
                backgroundColor:
                  CAKE_STANDS.find((s) => s.id === cakeStand)?.color || '#F59E0B',
              }}
            />

            {/* Placed Interactive Decorations */}
            {decorations.map((item) => {
              const isSelected = item.id === selectedItemId;
              return (
                <div
                  key={item.id}
                  onPointerDown={(e) => handlePointerDown(e, item.id)}
                  onPointerMove={(e) => handlePointerMove(e, item.id)}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className={`absolute cursor-grab active:cursor-grabbing transition-transform select-none touch-none ${
                    isSelected ? 'ring-3 ring-pink-500 rounded-full scale-110 z-30 shadow-lg' : 'hover:scale-105'
                  }`}
                  style={{
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    transform: `translate(-50%, -50%) rotate(${item.rotation}deg) scale(${item.scale})`,
                    zIndex: item.zIndex,
                  }}
                >
                  <span className="text-3xl filter drop-shadow-md">{item.emoji}</span>
                  {/* Candle flicker animation */}
                  {item.type === 'candle' && item.isLit && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-sm animate-pulse text-amber-500">
                      🔥
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Floating Transform Bar for selected decoration */}
          {selectedItem && (
            <div className="mt-2 bg-white/95 px-3 py-1.5 rounded-2xl border-2 border-pink-300 shadow-md flex items-center gap-2 z-20">
              <span className="text-xs font-bold text-pink-900">{selectedItem.name}</span>
              <button
                onClick={() =>
                  updateSelectedItem((item) => ({ ...item, scale: Math.min(2, item.scale + 0.2) }))
                }
                className="w-7 h-7 bg-pink-100 hover:bg-pink-200 rounded-lg text-xs font-black text-pink-900"
                title="Larger"
              >
                +
              </button>
              <button
                onClick={() =>
                  updateSelectedItem((item) => ({ ...item, scale: Math.max(0.5, item.scale - 0.2) }))
                }
                className="w-7 h-7 bg-pink-100 hover:bg-pink-200 rounded-lg text-xs font-black text-pink-900"
                title="Smaller"
              >
                -
              </button>
              <button
                onClick={() =>
                  updateSelectedItem((item) => ({ ...item, rotation: (item.rotation + 45) % 360 }))
                }
                className="w-7 h-7 bg-pink-100 hover:bg-pink-200 rounded-lg text-xs font-black text-pink-900"
                title="Rotate"
              >
                🔄
              </button>
              {selectedItem.type === 'candle' && (
                <button
                  onClick={() =>
                    updateSelectedItem((item) => ({ ...item, isLit: !item.isLit }))
                  }
                  className="px-2 py-1 bg-amber-100 hover:bg-amber-200 rounded-lg text-xs font-black text-amber-900 flex items-center gap-1"
                  title="Toggle Candle Flame"
                >
                  <Flame className="w-3.5 h-3.5 text-amber-600" />
                  <span>{selectedItem.isLit ? 'Blow' : 'Light'}</span>
                </button>
              )}
              <button
                onClick={() => {
                  sounds.playPop();
                  const dup: CakeDecorationItem = {
                    ...selectedItem,
                    id: `cake_item_${Date.now()}`,
                    x: selectedItem.x + 5,
                    y: selectedItem.y + 5,
                  };
                  pushHistory([...decorations, dup]);
                  setSelectedItemId(dup.id);
                }}
                className="w-7 h-7 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center justify-center text-slate-700"
                title="Duplicate"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  sounds.playPop();
                  pushHistory(decorations.filter((d) => d.id !== selectedItemId));
                  setSelectedItemId(null);
                }}
                className="w-7 h-7 bg-rose-100 hover:bg-rose-200 rounded-lg flex items-center justify-center text-rose-700"
                title="Remove"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right: Bakery Customization Drawer / Tools Panel */}
        <div className="w-full md:w-80 bg-white border-t-2 md:border-t-0 md:border-l-2 border-pink-200 flex flex-col justify-between overflow-hidden">
          {/* Scrollable Tool Categories */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3.5">
            {/* 1. Cake Tiers & Shape */}
            <div>
              <span className="text-xs font-black text-pink-900 uppercase tracking-wider block mb-1.5">
                1. Cake Layers & Shape
              </span>
              <div className="flex items-center gap-1.5 mb-2">
                {[1, 2, 3].map((tier) => (
                  <button
                    key={tier}
                    onClick={() => {
                      sounds.playTap();
                      setTierCount(tier);
                    }}
                    className={`flex-1 py-1 rounded-xl text-xs font-black transition-all ${
                      tierCount === tier
                        ? 'bg-pink-500 text-white shadow-xs'
                        : 'bg-pink-50 text-pink-900 hover:bg-pink-100'
                    }`}
                  >
                    {tier} {tier === 1 ? 'Tier' : 'Tiers'}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                {(['round', 'square', 'heart'] as CakeShape[]).map((shape) => (
                  <button
                    key={shape}
                    onClick={() => {
                      sounds.playTap();
                      setCakeShape(shape);
                    }}
                    className={`flex-1 py-1 rounded-xl text-xs font-black capitalize transition-all ${
                      cakeShape === shape
                        ? 'bg-pink-500 text-white shadow-xs'
                        : 'bg-pink-50 text-pink-900 hover:bg-pink-100'
                    }`}
                  >
                    {shape}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Flavors */}
            <div>
              <span className="text-xs font-black text-pink-900 uppercase tracking-wider block mb-1.5">
                2. Flavor & Color
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {(Object.keys(FLAVOR_COLORS) as CakeFlavor[]).map((flv) => {
                  const info = FLAVOR_COLORS[flv];
                  return (
                    <button
                      key={flv}
                      onClick={() => {
                        sounds.playTap();
                        setFlavor(flv);
                      }}
                      className={`p-1 rounded-xl border flex flex-col items-center text-[10px] font-bold cursor-pointer transition-transform ${
                        flavor === flv
                          ? 'border-pink-500 ring-2 ring-pink-400 scale-105'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full shadow-inner mb-0.5 border border-black/10"
                        style={{ backgroundColor: info.base }}
                      />
                      <span className="truncate w-full text-center">{info.label.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Frosting Colors */}
            <div>
              <span className="text-xs font-black text-pink-900 uppercase tracking-wider block mb-1.5">
                3. Icing & Frosting Glaze
              </span>
              <div className="flex items-center gap-2 overflow-x-auto p-1">
                {FROSTING_COLORS.map((clr) => (
                  <button
                    key={clr}
                    onClick={() => {
                      sounds.playTap();
                      setFrostingColor(clr);
                    }}
                    className={`w-7 h-7 rounded-full cursor-pointer transition-transform shrink-0 shadow-sm border border-slate-300 ${
                      frostingColor === clr ? 'scale-125 ring-2 ring-pink-600 ring-offset-1' : 'hover:scale-110'
                    }`}
                    style={{ backgroundColor: clr }}
                  />
                ))}
              </div>
            </div>

            {/* 4. Toppings & Decorations Drawer */}
            <div>
              <span className="text-xs font-black text-pink-900 uppercase tracking-wider block mb-1.5">
                4. Toppings & Candles (Tap to Add)
              </span>
              <div className="grid grid-cols-4 gap-2">
                {DECORATION_OPTIONS.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAddDecoration(item)}
                    className="p-1.5 rounded-xl bg-pink-50/70 hover:bg-pink-100 border border-pink-200 flex flex-col items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-xs"
                    title={item.name}
                  >
                    <span className="text-2xl">{item.emoji}</span>
                    <span className="text-[9px] font-extrabold text-pink-950 truncate w-full text-center mt-0.5">
                      {item.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* 5. Cake Stand & Background */}
            <div>
              <span className="text-xs font-black text-pink-900 uppercase tracking-wider block mb-1.5">
                5. Pedestal & Scene Theme
              </span>
              <div className="flex items-center gap-1.5 mb-1.5">
                {CAKE_STANDS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      sounds.playTap();
                      setCakeStand(s.id);
                    }}
                    className={`flex-1 py-1 rounded-xl text-[10px] font-bold ${
                      cakeStand === s.id ? 'bg-amber-400 text-amber-950 font-black' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {s.name.split(' ')[0]}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                {BACKGROUNDS.map((bg) => (
                  <button
                    key={bg.id}
                    onClick={() => {
                      sounds.playTap();
                      setBgTheme(bg.id);
                    }}
                    className={`flex-1 py-1 rounded-xl text-[10px] font-bold ${
                      bgTheme === bg.id ? 'bg-pink-400 text-white font-black' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {bg.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Undo / Redo / Reset Bar */}
          <div className="p-2 border-t border-pink-200 bg-pink-50/50 flex items-center justify-between gap-2 shrink-0">
            <button
              onClick={handleUndo}
              disabled={history.length === 0}
              className="px-3 py-1.5 rounded-xl bg-white disabled:opacity-40 border border-slate-300 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
            <button
              onClick={handleRedo}
              disabled={redoList.length === 0}
              className="px-3 py-1.5 rounded-xl bg-white disabled:opacity-40 border border-slate-300 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <span>Redo</span>
            </button>
            <button
              onClick={() => {
                sounds.playPop();
                pushHistory([]);
                setSelectedItemId(null);
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold text-rose-700 cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Gallery Modal */}
      {viewGallery && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl p-5 border-4 border-pink-400 shadow-2xl flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-black text-pink-950 flex items-center gap-2">
                <span>🎂</span>
                <span>My Sweet Cake Gallery</span>
              </h2>
              <button
                onClick={() => setViewGallery(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5">
              {savedCakes.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <p className="text-sm font-bold">No saved cakes yet!</p>
                  <p className="text-xs">Decorate a cake and tap "Save Cake" to see it here.</p>
                </div>
              ) : (
                savedCakes.map((cake) => (
                  <div
                    key={cake.id}
                    className="p-3 rounded-2xl bg-pink-50 border-2 border-pink-200 flex items-center justify-between gap-3"
                  >
                    <div>
                      <h4 className="text-sm font-black text-pink-950">{cake.name}</h4>
                      <p className="text-xs text-slate-500">
                        {cake.tiers} Tiers • {cake.flavor} • {cake.decorations.length} toppings
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleLoadCake(cake)}
                        className="px-3 py-1 bg-pink-500 text-white rounded-xl text-xs font-bold hover:bg-pink-600"
                      >
                        Re-open
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
