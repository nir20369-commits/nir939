import React, { useState } from 'react';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import confetti from 'canvas-confetti';
import partyTeddyLiveHero from '../assets/images/studio_party_teddy_live_1798357824940.jpg';
import {
  ChevronLeft,
  RotateCcw,
  Sparkles,
  Download,
  Trash2,
  Copy,
  Layers,
  Star,
  Award,
  Plus
} from 'lucide-react';
import { PartyThemeId, PartyDecorItem, SavedPartyScene } from '../types';
import { sounds, speakText } from '../services/soundEffects';
import { SpringModalOverlay, SpringModalPanel } from '../components/SpringMotion';

interface PartyDecorScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
}

const PARTY_THEMES: { id: PartyThemeId; name: string; emoji: string; bgGradient: string }[] = [
  { id: 'rainbow', name: 'Rainbow Fiesta', emoji: '🌈', bgGradient: 'from-amber-100 via-pink-100 to-sky-100' },
  { id: 'princess', name: 'Princess Ball', emoji: '👑', bgGradient: 'from-pink-200 via-purple-100 to-rose-100' },
  { id: 'dinosaur', name: 'Dino Adventure', emoji: '🦖', bgGradient: 'from-emerald-200 via-lime-100 to-amber-100' },
  { id: 'space', name: 'Space Galaxy', emoji: '🚀', bgGradient: 'from-indigo-950 via-slate-900 to-purple-950' },
  { id: 'underwater', name: 'Underwater Ocean', emoji: '🐠', bgGradient: 'from-cyan-200 via-teal-100 to-blue-200' },
  { id: 'jungle', name: 'Wild Jungle', emoji: '🦁', bgGradient: 'from-emerald-300 via-green-100 to-yellow-100' },
  { id: 'unicorn', name: 'Magic Unicorn', emoji: '🦄', bgGradient: 'from-fuchsia-200 via-pink-100 to-purple-200' },
  { id: 'farm', name: 'Farmyard Pals', emoji: '🐮', bgGradient: 'from-amber-200 via-orange-100 to-yellow-100' },
  { id: 'candy', name: 'Sweet Candy Land', emoji: '🍭', bgGradient: 'from-pink-200 via-rose-100 to-orange-100' },
  { id: 'garden', name: 'Enchanted Garden', emoji: '🌸', bgGradient: 'from-rose-100 via-emerald-100 to-teal-100' },
];

const PROPS_LIBRARY: { emoji: string; name: string; category: PartyDecorItem['category'] }[] = [
  // Balloons & Arches
  { emoji: '🎈', name: 'Helium Balloon', category: 'balloon' },
  { emoji: '🎀', name: 'Ribbon Bow', category: 'balloon' },
  { emoji: '🎊', name: 'Confetti Ball', category: 'balloon' },
  { emoji: '🎉', name: 'Party Popper', category: 'confetti' },
  // Banners & Lights
  { emoji: '🎏', name: 'Festive Streamer', category: 'banner' },
  { emoji: '🏮', name: 'Hanging Lantern', category: 'banner' },
  { emoji: '✨', name: 'Fairy Lights', category: 'banner' },
  { emoji: '⭐', name: 'Shining Star', category: 'banner' },
  // Party Props & Gifts
  { emoji: '🎁', name: 'Gift Box', category: 'prop' },
  { emoji: '🥳', name: 'Party Hat', category: 'prop' },
  { emoji: '🎂', name: 'Celebration Cake', category: 'treat' },
  { emoji: '🧁', name: 'Party Cupcake', category: 'treat' },
  { emoji: '🍭', name: 'Swirl Candy', category: 'treat' },
  { emoji: '🪅', name: 'Piñata', category: 'prop' },
  // Character Cutouts
  { emoji: '🦄', name: 'Magic Unicorn', category: 'character' },
  { emoji: '🦖', name: 'Party Dino', category: 'character' },
  { emoji: '🐻', name: 'Teddy Friend', category: 'character' },
  { emoji: '🐶', name: 'Puppy Guest', category: 'character' },
  { emoji: '👑', name: 'Royal Crown', category: 'prop' },
  { emoji: '🪑', name: 'Party Chair', category: 'prop' },
];

export const PartyDecorScreen: React.FC<PartyDecorScreenProps> = ({
  onBack,
  onStarEarned,
}) => {
  const [selectedTheme, setSelectedTheme] = useState<PartyThemeId>('rainbow');
  const [bannerText, setBannerText] = useState<string>('HAPPY BIRTHDAY! 🎈');
  const [items, setItems] = useState<PartyDecorItem[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [history, setHistory] = useState<PartyDecorItem[][]>([]);
  const [viewSaved, setViewSaved] = useState<boolean>(false);
  const [savedScenes, setSavedScenes] = useState<SavedPartyScene[]>(() => {
    try {
      const stored = localStorage.getItem('kids_saved_parties_v1');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const currentTheme = PARTY_THEMES.find((t) => t.id === selectedTheme) || PARTY_THEMES[0];
  const isDarkScene = selectedTheme === 'space';

  const pushHistory = (nextItems: PartyDecorItem[]) => {
    setHistory((prev) => [...prev.slice(-15), items]);
    setItems(nextItems);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    sounds.playTap();
    const prev = history[history.length - 1];
    setItems(prev);
    setHistory((h) => h.slice(0, -1));
  };

  const handleAddItem = (prop: (typeof PROPS_LIBRARY)[0]) => {
    sounds.playPop();
    const newItem: PartyDecorItem = {
      id: `party_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      category: prop.category,
      emoji: prop.emoji,
      name: prop.name,
      x: 20 + Math.random() * 60,
      y: 25 + Math.random() * 50,
      scale: 1,
      rotation: 0,
      zIndex: items.length + 1,
    };
    pushHistory([...items, newItem]);
    setSelectedItemId(newItem.id);
  };

  const selectedItem = items.find((i) => i.id === selectedItemId);

  const updateItem = (updater: (item: PartyDecorItem) => PartyDecorItem) => {
    if (!selectedItemId) return;
    pushHistory(items.map((i) => (i.id === selectedItemId ? updater(i) : i)));
  };

  const handleSaveScene = () => {
    sounds.playFanfare();
    const newScene: SavedPartyScene = {
      id: `party_scene_${Date.now()}`,
      title: bannerText || 'Party Celebration',
      date: new Date().toLocaleDateString(),
      themeId: selectedTheme,
      bannerText,
      items,
    };
    const updated = [newScene, ...savedScenes];
    setSavedScenes(updated);
    try {
      localStorage.setItem('kids_saved_parties_v1', JSON.stringify(updated));
    } catch {}
    onStarEarned(5);
    speakText("Shabash! Tumhara party room ready ho gaya aur save bhi ho gaya!");
    setViewSaved(true);
  };

  const handleMagicPartyBlast = () => {
    sounds.playFanfare();
    const curations = [
      { emoji: '🎈', name: 'Balloon', category: 'balloon' as const, x: 18, y: 34, scale: 1.3 },
      { emoji: '🎈', name: 'Balloon', category: 'balloon' as const, x: 82, y: 34, scale: 1.3 },
      { emoji: '✨', name: 'Fairy Lights', category: 'banner' as const, x: 50, y: 22, scale: 1.2 },
      { emoji: '🎂', name: 'Cake', category: 'treat' as const, x: 50, y: 74, scale: 1.45 },
      { emoji: '🎁', name: 'Gift', category: 'prop' as const, x: 28, y: 76, scale: 1.15 },
      { emoji: '🐻', name: 'Teddy', category: 'character' as const, x: 74, y: 72, scale: 1.35 },
    ];
    const generated: PartyDecorItem[] = curations.map((c, idx) => ({
      id: `magic_${Date.now()}_${idx}`,
      category: c.category,
      emoji: c.emoji,
      name: c.name,
      x: c.x,
      y: c.y,
      scale: c.scale,
      rotation: idx % 2 === 0 ? -4 : 4,
      zIndex: items.length + idx + 1,
    }));
    pushHistory([...items, ...generated]);
    confetti({ particleCount: 55, spread: 75, origin: { y: 0.6 } });
    onStarEarned(3);
    speakText("Wah! Magic Party taiyar ho gayi! Teen bonus stars mile!");
  };

  const handleLoadScene = (scene: SavedPartyScene) => {
    sounds.playTap();
    setSelectedTheme(scene.themeId);
    setBannerText(scene.bannerText);
    setItems(scene.items);
    setViewSaved(false);
  };

  return (
    <div className="flex-1 w-full bg-[#FFFBEB] text-[#29354A] flex flex-col justify-between overflow-hidden select-none">
      {/* 1. 3D Cartoon Hero Banner */}
      <div className="px-3 pt-2.5 pb-1.5 shrink-0 bg-[#FFFBEB]">
        <GameHeroBanner
          compact
          imageSrc={partyTeddyLiveHero}
          imageAlt="Joyful 3D caramel teddy bear wearing a party hat with cupcake and balloons"
          kicker="LIVE 8D PARTY STUDIO"
          title="Party Decor Studio"
          subtitle="Balloons, cake aur Magic Party button se apna dream birthday banao!"
          voiceGuide="Party Decor Studio mein swagat hai! Theme chuno, balloons aur cake lagao, ya Magic Party dabao!"
          borderClassName="border-purple-200"
          bgClassName="bg-gradient-to-br from-purple-200 via-pink-100 to-amber-100"
          rightSlot={
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  onBack();
                }}
                className="min-h-[44px] min-w-[44px] rounded-[16px] bg-white/92 hover:bg-white border-b-[3px] border-purple-300 shadow-md flex items-center justify-center font-bold text-purple-900 cursor-pointer shrink-0"
                aria-label="Back"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setViewSaved(true);
                }}
                className="min-h-[44px] px-3 rounded-[16px] bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs font-black flex items-center gap-1 shadow-md border-b-[3px] border-amber-600 cursor-pointer whitespace-nowrap"
              >
                <span className="hidden sm:inline">Saved</span>
                <span>({savedScenes.length})</span>
              </button>
              <button
                type="button"
                onClick={handleSaveScene}
                className="min-h-[44px] px-3 rounded-[16px] bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-black flex items-center gap-1 shadow-md border-b-[3px] border-emerald-700 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
            </div>
          }
        />
      </div>

      {/* 2. All 10 Theme Options Visible Together */}
      <div className="bg-white/95 border-b border-purple-200 px-3 py-2 flex flex-wrap items-center justify-center gap-1.5 shrink-0 shadow-xs">
        {PARTY_THEMES.map((theme) => (
          <button
            key={theme.id}
            type="button"
            onClick={() => {
              sounds.playTap();
              setSelectedTheme(theme.id);
            }}
            className={`ui-option-tile min-h-[38px] flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap cursor-pointer border-b-2 ${
              selectedTheme === theme.id
                ? 'ui-option-tile-active bg-gradient-to-b from-purple-400 to-violet-600 text-white border-violet-800 shadow-xs'
                : 'bg-purple-50 text-purple-900 border-purple-200 hover:bg-purple-100'
            }`}
          >
            <span className="ui-option-icon">{theme.emoji}</span>
            <span>{theme.name}</span>
          </button>
        ))}
      </div>

      {/* 3. Main Party Room Canvas */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left: Themed Room Stage */}
        <div
          className={`relative flex-1 flex flex-col items-center justify-between p-4 overflow-hidden bg-gradient-to-b ${currentTheme.bgGradient}`}
        >
          {/* Top Hanging Banner */}
          <div className="z-10 w-full max-w-md">
            <div className="relative bg-gradient-to-r from-amber-300 via-pink-400 to-purple-400 p-1 rounded-2xl shadow-lg border-2 border-white">
              <input
                type="text"
                value={bannerText}
                onChange={(e) => setBannerText(e.target.value)}
                maxLength={32}
                className="w-full text-center font-black text-white bg-black/30 py-1.5 rounded-xl text-sm sm:text-base tracking-wider focus:outline-none placeholder-white/80"
                placeholder="TYPE PARTY BANNER..."
              />
            </div>
          </div>

          {/* Room Background Elements (Floor & Wall line) */}
          <div className="absolute inset-x-0 bottom-0 h-1/4 bg-black/5 border-t border-black/10 pointer-events-none" />

          {/* Placed Items on Stage */}
          <div className="relative w-full h-full">
            {items.map((item) => {
              const isSelected = item.id === selectedItemId;
              return (
                <div
                  key={item.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    sounds.playTap();
                    setSelectedItemId(item.id);
                  }}
                  className={`absolute cursor-pointer select-none transition-transform ${
                    isSelected ? 'ring-2 ring-purple-500 rounded-full scale-115' : 'hover:scale-105'
                  }`}
                  style={{
                    left: `${item.x}%`,
                    top: `${item.y}%`,
                    transform: `translate(-50%, -50%) rotate(${item.rotation}deg) scale(${item.scale})`,
                    zIndex: item.zIndex,
                  }}
                >
                  <span className="text-4xl filter drop-shadow-md">{item.emoji}</span>
                </div>
              );
            })}
          </div>

          {/* Floating Transform Controls for Selected Prop */}
          {selectedItem && (
            <div className="z-20 bg-white/95 px-3 py-1.5 rounded-2xl border-2 border-purple-300 shadow-md flex items-center gap-2 mb-2">
              <span className="text-xs font-bold text-purple-900">{selectedItem.name}</span>
              <button
                onClick={() =>
                  updateItem((i) => ({ ...i, scale: Math.min(2.5, i.scale + 0.2) }))
                }
                className="w-7 h-7 bg-purple-100 rounded-lg text-xs font-black text-purple-900"
                title="Bigger"
              >
                +
              </button>
              <button
                onClick={() =>
                  updateItem((i) => ({ ...i, scale: Math.max(0.5, i.scale - 0.2) }))
                }
                className="w-7 h-7 bg-purple-100 rounded-lg text-xs font-black text-purple-900"
                title="Smaller"
              >
                -
              </button>
              <button
                onClick={() => updateItem((i) => ({ ...i, rotation: (i.rotation + 45) % 360 }))}
                className="w-7 h-7 bg-purple-100 rounded-lg text-xs font-black text-purple-900"
                title="Rotate"
              >
                🔄
              </button>
              <button
                onClick={() => {
                  sounds.playPop();
                  const dup: PartyDecorItem = {
                    ...selectedItem,
                    id: `party_${Date.now()}`,
                    x: selectedItem.x + 4,
                    y: selectedItem.y + 4,
                  };
                  pushHistory([...items, dup]);
                  setSelectedItemId(dup.id);
                }}
                className="w-7 h-7 bg-slate-100 rounded-lg flex items-center justify-center text-slate-700"
                title="Duplicate"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  sounds.playPop();
                  pushHistory(items.filter((i) => i.id !== selectedItemId));
                  setSelectedItemId(null);
                }}
                className="w-7 h-7 bg-rose-100 rounded-lg flex items-center justify-center text-rose-700"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right: Party Props Catalog Drawer */}
        <div className="w-full md:w-80 bg-white border-t-2 md:border-t-0 md:border-l-2 border-purple-200 flex flex-col justify-between overflow-hidden">
          <div className="p-3 border-b border-purple-200">
            <span className="text-xs font-black text-purple-950 uppercase tracking-wider">
              Party Props & Decor (Tap to Place)
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            <div className="grid grid-cols-4 gap-2">
              {PROPS_LIBRARY.map((prop, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAddItem(prop)}
                  className="p-2 rounded-xl bg-purple-50/70 hover:bg-purple-100 border border-purple-200 flex flex-col items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-xs"
                >
                  <span className="text-2xl">{prop.emoji}</span>
                  <span className="text-[9px] font-extrabold text-purple-950 truncate w-full text-center mt-0.5">
                    {prop.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Bottom Magic Party / Undo / Clear */}
          <div className="p-2 border-t border-purple-200 bg-purple-50 flex items-center justify-between gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleMagicPartyBlast}
              className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-pink-500 text-white text-xs font-black flex items-center gap-1 cursor-pointer shadow-xs whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Magic</span>
            </button>
            <button
              onClick={handleUndo}
              disabled={history.length === 0}
              className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-white disabled:opacity-40 border border-slate-300 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
            <button
              onClick={() => {
                sounds.playPop();
                pushHistory([]);
                setSelectedItemId(null);
              }}
              className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold text-rose-700 cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Saved Parties Modal */}
      <SpringModalOverlay isOpen={viewSaved} onBackdropClick={() => setViewSaved(false)}>
        <SpringModalPanel className="bg-white w-full max-w-lg rounded-3xl p-5 border-4 border-purple-400 shadow-2xl flex flex-col max-h-[85vh]">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-black text-purple-950 flex items-center gap-2">
              <span>🎉</span>
              <span>My Saved Party Rooms</span>
            </h2>
            <button
              onClick={() => setViewSaved(false)}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5">
            {savedScenes.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <p className="text-sm font-bold">No saved party rooms yet!</p>
                <p className="text-xs">Decorate a party and tap &quot;Save Party&quot; to view it here.</p>
              </div>
            ) : (
              savedScenes.map((scene) => (
                <div
                  key={scene.id}
                  className="p-3 rounded-2xl bg-purple-50 border-2 border-purple-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <h4 className="text-sm font-black text-purple-950">{scene.title}</h4>
                    <p className="text-xs text-slate-500">
                      Theme: {scene.themeId} • {scene.items.length} props placed
                    </p>
                  </div>
                  <button
                    onClick={() => handleLoadScene(scene)}
                    className="px-3 py-1 bg-purple-500 text-white rounded-xl text-xs font-bold hover:bg-purple-600 cursor-pointer"
                  >
                    Open
                  </button>
                </div>
              ))
            )}
          </div>
        </SpringModalPanel>
      </SpringModalOverlay>
      <AdMobBanner className="mt-2" />
    </div>
  );
};
