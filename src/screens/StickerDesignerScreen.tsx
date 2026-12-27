import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import stickerUnicornLiveHero from '../assets/images/studio_sticker_unicorn_live_1798357823177.jpg';
import {
  ArrowLeft,
  Sparkles,
  Dices,
  Save,
  Trash2,
  Palette,
  BookOpen,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import { CustomStickerDef } from '../types';
import {
  getCustomStickers,
  saveCustomSticker,
  deleteCustomSticker,
} from '../services/storage';
import { sounds, speakText } from '../services/soundEffects';
import { triggerCelebration } from '../components/ConfettiExplosion';

interface StickerDesignerScreenProps {
  onBack: () => void;
  onStarEarned: (amount: number) => void;
  onOpenAlbum?: () => void;
  onOpenColoring?: () => void;
}

const CHARACTER_BASES = [
  { id: 'lion', emoji: '🦁', name: 'Lion' },
  { id: 'panda', emoji: '🐼', name: 'Panda' },
  { id: 'unicorn', emoji: '🦄', name: 'Unicorn' },
  { id: 'trex', emoji: '🦖', name: 'Dino' },
  { id: 'puppy', emoji: '🐶', name: 'Puppy' },
  { id: 'kitty', emoji: '🐱', name: 'Kitty' },
  { id: 'frog', emoji: '🐸', name: 'Froggy' },
  { id: 'fox', emoji: '🦊', name: 'Fox' },
  { id: 'bunny', emoji: '🐰', name: 'Bunny' },
  { id: 'dolphin', emoji: '🐬', name: 'Dolphin' },
  { id: 'rocket', emoji: '🚀', name: 'Rocket' },
  { id: 'alien', emoji: '👾', name: 'Alien' },
  { id: 'fairy', emoji: '🧚', name: 'Fairy' },
  { id: 'octopus', emoji: '🐙', name: 'Octopus' },
];

const ACCESSORIES = [
  { id: 'none', emoji: '', label: 'None', defaultPos: 'top' as const },
  { id: 'crown', emoji: '👑', label: 'Crown', defaultPos: 'top' as const },
  { id: 'wizard', emoji: '🧙', label: 'Wizard', defaultPos: 'top' as const },
  { id: 'tophat', emoji: '🎩', label: 'Top Hat', defaultPos: 'top' as const },
  { id: 'bow', emoji: '🎀', label: 'Bow', defaultPos: 'top' as const },
  { id: 'glasses', emoji: '🕶️', label: 'Shades', defaultPos: 'face' as const },
  { id: 'headphones', emoji: '🎧', label: 'DJ', defaultPos: 'top' as const },
  { id: 'wand', emoji: '🪄', label: 'Wand', defaultPos: 'side' as const },
  { id: 'wings', emoji: '🦋', label: 'Wings', defaultPos: 'side' as const },
  { id: 'halo', emoji: '😇', label: 'Halo', defaultPos: 'top' as const },
];

const SIDE_CHARMS = ['', '⭐', '💖', '✨', '🌈', '🔥', '🍀', '💎'];

const FRAME_SHAPES: { id: CustomStickerDef['frameShape']; label: string; emoji: string }[] = [
  { id: 'circle', label: 'Bubble', emoji: '⚪' },
  { id: 'star', label: 'Star', emoji: '⭐' },
  { id: 'heart', label: 'Heart', emoji: '💖' },
  { id: 'cloud', label: 'Cloud', emoji: '☁️' },
  { id: 'badge', label: 'Shield', emoji: '🛡️' },
];

const BACKDROP_COLORS = [
  { bg: '#FEF3C7', border: '#F59E0B', name: 'Sunny Gold' },
  { bg: '#FCE7F3', border: '#EC4899', name: 'Bubblegum' },
  { bg: '#DBEAFE', border: '#3B82F6', name: 'Sky Blue' },
  { bg: '#D1FAE5', border: '#10B981', name: 'Mint' },
  { bg: '#EDE9FE', border: '#8B5CF6', name: 'Magic Purple' },
  { bg: '#FFEDD5', border: '#F97316', name: 'Tangerine' },
  { bg: '#CFFAFE', border: '#06B6D4', name: 'Aqua' },
  { bg: '#FFE4E6', border: '#F43F5E', name: 'Berry' },
];

function renderStickerToDataUrl(params: {
  baseEmoji: string;
  accessoryEmoji: string;
  accessoryPos: 'top' | 'face' | 'side';
  secondaryEmoji: string;
  frameShape: CustomStickerDef['frameShape'];
  bgColor: string;
  borderColor: string;
}): string {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    ctx.clearRect(0, 0, 256, 256);

    // Draw outer sticker white die-cut backing + colored badge
    ctx.save();
    ctx.translate(128, 128);
    ctx.beginPath();
    if (params.frameShape === 'circle') {
      ctx.arc(0, 0, 108, 0, Math.PI * 2);
    } else if (params.frameShape === 'badge') {
      ctx.moveTo(-88, -86);
      ctx.lineTo(88, -86);
      ctx.quadraticCurveTo(96, 12, 0, 108);
      ctx.quadraticCurveTo(-96, 12, -88, -86);
      ctx.closePath();
    } else if (params.frameShape === 'star') {
      const spikes = 10;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? 112 : 90;
        const a = (i * Math.PI) / spikes - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
    } else if (params.frameShape === 'heart') {
      ctx.moveTo(0, 96);
      ctx.bezierCurveTo(-120, 24, -108, -96, 0, -42);
      ctx.bezierCurveTo(108, -96, 120, 24, 0, 96);
      ctx.closePath();
    } else {
      // Cloud scalloped shape
      const puffs = 8;
      for (let i = 0; i < puffs; i++) {
        const a = (i / puffs) * Math.PI * 2;
        ctx.arc(Math.cos(a) * 62, Math.sin(a) * 58, 48, 0, Math.PI * 2);
      }
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    ctx.fillStyle = params.bgColor;
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = params.borderColor;
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Base Character
    ctx.font = '106px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.fillText(params.baseEmoji, 128, 142);

    // Accessory Layer
    if (params.accessoryEmoji) {
      ctx.font = '58px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      if (params.accessoryPos === 'top') {
        ctx.fillText(params.accessoryEmoji, 128, 68);
      } else if (params.accessoryPos === 'face') {
        ctx.fillText(params.accessoryEmoji, 128, 130);
      } else {
        ctx.fillText(params.accessoryEmoji, 192, 138);
      }
    }

    // Side Charm
    if (params.secondaryEmoji) {
      ctx.font = '44px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.fillText(params.secondaryEmoji, 64, 72);
    }

    return canvas.toDataURL('image/png');
  } catch {
    return '';
  }
}

export const StickerDesignerScreen: React.FC<StickerDesignerScreenProps> = ({
  onBack,
  onStarEarned,
  onOpenAlbum,
  onOpenColoring,
}) => {
  const [baseId, setBaseId] = useState<string>('lion');
  const [accessoryId, setAccessoryId] = useState<string>('crown');
  const [accessoryPos, setAccessoryPos] = useState<'top' | 'face' | 'side'>('top');
  const [secondaryEmoji, setSecondaryEmoji] = useState<string>('✨');
  const [frameShape, setFrameShape] = useState<CustomStickerDef['frameShape']>('circle');
  const [colorIdx, setColorIdx] = useState<number>(0);
  const [customName, setCustomName] = useState<string>('Super Lion');
  const [savedStickers, setSavedStickers] = useState<CustomStickerDef[]>(() => getCustomStickers());
  const [bounceKey, setBounceKey] = useState<number>(0);
  const [justSavedMsg, setJustSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setSavedStickers(getCustomStickers());
    window.addEventListener('kids-custom-stickers-updated', sync);
    return () => window.removeEventListener('kids-custom-stickers-updated', sync);
  }, []);

  const activeBase = CHARACTER_BASES.find((b) => b.id === baseId) || CHARACTER_BASES[0];
  const activeAcc = ACCESSORIES.find((a) => a.id === accessoryId) || ACCESSORIES[0];
  const activeColor = BACKDROP_COLORS[colorIdx] || BACKDROP_COLORS[0];

  const triggerPreviewBounce = () => {
    setBounceKey((k) => k + 1);
  };

  const handleRandomize = () => {
    sounds.playCartoonBoing();
    const randBase = CHARACTER_BASES[Math.floor(Math.random() * CHARACTER_BASES.length)];
    const randAcc = ACCESSORIES[1 + Math.floor(Math.random() * (ACCESSORIES.length - 1))];
    const randCharm = SIDE_CHARMS[Math.floor(Math.random() * SIDE_CHARMS.length)];
    const randFrame = FRAME_SHAPES[Math.floor(Math.random() * FRAME_SHAPES.length)];
    const randColorIdx = Math.floor(Math.random() * BACKDROP_COLORS.length);

    setBaseId(randBase.id);
    setAccessoryId(randAcc.id);
    setAccessoryPos(randAcc.defaultPos);
    setSecondaryEmoji(randCharm);
    setFrameShape(randFrame.id);
    setColorIdx(randColorIdx);
    setCustomName(`${randAcc.label} ${randBase.name}`);
    triggerPreviewBounce();
    speakText(`Ta-da! Naya sticker ready hai: ${randAcc.label} ${randBase.name}!`);
  };

  const handleSaveSticker = () => {
    const dataUrl = renderStickerToDataUrl({
      baseEmoji: activeBase.emoji,
      accessoryEmoji: activeAcc.emoji,
      accessoryPos,
      secondaryEmoji,
      frameShape,
      bgColor: activeColor.bg,
      borderColor: activeColor.border,
    });

    const newSticker: CustomStickerDef = {
      id: `custom_${Date.now()}`,
      name: (customName.trim() || `${activeAcc.label} ${activeBase.name}`).slice(0, 24),
      baseEmoji: activeBase.emoji,
      accessoryEmoji: activeAcc.emoji,
      secondaryEmoji,
      frameShape,
      bgColor: activeColor.bg,
      borderColor: activeColor.border,
      dataUrl,
      createdAt: Date.now(),
    };

    const updated = saveCustomSticker(newSticker);
    setSavedStickers(updated);
    sounds.playMissionCompleteCheer();
    onStarEarned(5);
    setJustSavedMsg(`Wah! "${newSticker.name}" save ho gaya! Album & Coloring Book mein ready! +5 ⭐`);
    triggerCelebration({
      title: 'Custom Sticker Ready!',
      subtitle: `"${newSticker.name}" ab Sticker Album aur Coloring Book mein milega!`,
      icon: activeBase.emoji,
      stars: 5,
    });
    speakText(`Shabash! Tumhara ${newSticker.name} sticker save ho gaya!`);
    window.setTimeout(() => setJustSavedMsg(null), 4000);
  };

  const handleDeleteCustom = (id: string) => {
    sounds.playFunnySqueak();
    setSavedStickers(deleteCustomSticker(id));
  };

  const shapeRadiusClass =
    frameShape === 'circle'
      ? 'rounded-full'
      : frameShape === 'badge'
      ? 'rounded-t-2xl rounded-b-[48px]'
      : frameShape === 'cloud'
      ? 'rounded-[38px]'
      : 'rounded-3xl';

  return (
    <div className="flex-1 w-full ui-8d-canvas text-[#263650] p-3 sm:p-5 flex flex-col overflow-y-auto select-none">
      <div className="max-w-6xl w-full mx-auto flex flex-col gap-3">
      {/* 3D Cartoon Hero Banner */}
      <GameHeroBanner
        compact
        imageSrc={stickerUnicornLiveHero}
        imageAlt="3D pastel unicorn waving a glowing star wand surrounded by jewel stickers"
        kicker="LIVE 8D STICKER MAKER"
        title="Custom Sticker Designer"
        subtitle="Character chuno, hat lagao, aur apna magical sticker banao!"
        voiceGuide="Custom Sticker Designer mein swagat hai! Character aur sparkly frame chuno aur Save dabao!"
        borderClassName="border-fuchsia-200"
        bgClassName="bg-gradient-to-br from-fuchsia-100 to-pink-200"
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                onBack();
              }}
              className="min-h-[44px] px-3 rounded-[16px] bg-white/92 hover:bg-white text-fuchsia-950 flex items-center gap-1 cursor-pointer border-b-[3px] border-fuchsia-300 shadow-md text-xs font-black shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Album</span>
            </button>
            <button
              type="button"
              onClick={handleRandomize}
              className="min-h-[44px] px-3.5 rounded-[16px] bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs flex items-center gap-1.5 border-b-[3px] border-amber-600 shadow-md cursor-pointer shrink-0"
            >
              <Dices className="w-4 h-4" />
              <span>Mix!</span>
            </button>
          </div>
        }
      />

      {/* Live Sticker Stage + Naming & Save */}
      <div className="bg-white rounded-3xl p-4 border-3 border-fuchsia-200 shadow-sm flex flex-col sm:flex-row items-center gap-4">
        {/* Die-Cut Sticker Preview */}
        <motion.div
          key={bounceKey}
          initial={{ scale: 0.72, rotate: -8 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 16 }}
          onClick={() => {
            sounds.playRandomCartoonStickerSfx();
            triggerPreviewBounce();
          }}
          style={{
            backgroundColor: activeColor.bg,
            borderColor: activeColor.border,
          }}
          className={`relative w-36 h-36 sm:w-40 sm:h-40 shrink-0 ${shapeRadiusClass} border-4 shadow-[0_6px_0_rgba(0,0,0,0.08)] ring-4 ring-white flex items-center justify-center cursor-pointer`}
        >
          {frameShape === 'star' && (
            <span className="absolute -top-2 -right-2 text-2xl">⭐</span>
          )}
          {frameShape === 'heart' && (
            <span className="absolute -top-2 -right-2 text-2xl">💖</span>
          )}
          {secondaryEmoji && (
            <span className="absolute top-3 left-3 text-2xl drop-shadow-xs">
              {secondaryEmoji}
            </span>
          )}
          <span className="text-6xl sm:text-7xl leading-none drop-shadow-sm translate-y-1">
            {activeBase.emoji}
          </span>
          {activeAcc.emoji && (
            <span
              className={`absolute text-3xl sm:text-4xl drop-shadow-sm transition-all ${
                accessoryPos === 'top'
                  ? 'top-1.5 left-1/2 -translate-x-1/2'
                  : accessoryPos === 'face'
                  ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
                  : 'bottom-4 right-2'
              }`}
            >
              {activeAcc.emoji}
            </span>
          )}
        </motion.div>

        {/* Controls next to preview */}
        <div className="flex-1 w-full space-y-2.5">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
              Name Your Sticker
            </label>
            <input
              type="text"
              value={customName}
              maxLength={24}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="e.g. Royal Space Lion"
              className="w-full px-3 py-2 rounded-2xl border-2 border-fuchsia-200 bg-fuchsia-50/40 font-black text-sm text-slate-800 focus:outline-none focus:border-fuchsia-500"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-black text-slate-500 mr-1">Accessory Spot:</span>
            {(['top', 'face', 'side'] as const).map((pos) => (
              <button
                key={pos}
                onClick={() => {
                  sounds.playPop();
                  setAccessoryPos(pos);
                  triggerPreviewBounce();
                }}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-black cursor-pointer border ${
                  accessoryPos === pos
                    ? 'bg-fuchsia-600 text-white border-fuchsia-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {pos === 'top' ? 'Hat / Top' : pos === 'face' ? 'Face' : 'Side'}
              </button>
            ))}
          </div>

          <button
            onClick={handleSaveSticker}
            className="cartoon-btn-3d w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black text-xs sm:text-sm border-b-3 border-emerald-800 shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Sticker &amp; Earn +5 ⭐</span>
          </button>
        </div>
      </div>

      {justSavedMsg && (
        <div className="bg-emerald-100 border-2 border-emerald-400 text-emerald-950 rounded-2xl px-3.5 py-2.5 text-xs font-black flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{justSavedMsg}</span>
        </div>
      )}

      {/* 1. Pick Character Base */}
      <div className="bg-white rounded-3xl p-3 border-2 border-amber-200 space-y-2">
        <div className="text-xs font-black text-slate-800 flex items-center gap-1.5">
          <span>1️⃣</span> Choose Cartoon Character
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {CHARACTER_BASES.map((b) => (
            <button
              key={b.id}
              onClick={() => {
                sounds.playFunnySqueak();
                setBaseId(b.id);
                setCustomName(`${activeAcc.id !== 'none' ? activeAcc.label + ' ' : ''}${b.name}`);
                triggerPreviewBounce();
              }}
              className={`min-h-[44px] rounded-2xl border-2 flex flex-col items-center justify-center py-1 transition-transform cursor-pointer ${
                baseId === b.id
                  ? 'bg-amber-100 border-amber-500 scale-105 shadow-xs'
                  : 'bg-slate-50 border-slate-200 hover:bg-amber-50'
              }`}
              title={b.name}
            >
              <span className="text-2xl leading-none">{b.emoji}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Pick Accessory */}
      <div className="bg-white rounded-3xl p-3 border-2 border-pink-200 space-y-2">
        <div className="text-xs font-black text-slate-800 flex items-center gap-1.5">
          <span>2️⃣</span> Add Cartoon Accessory
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {ACCESSORIES.map((acc) => (
            <button
              key={acc.id}
              onClick={() => {
                sounds.playCartoonBoing();
                setAccessoryId(acc.id);
                setAccessoryPos(acc.defaultPos);
                setCustomName(`${acc.id !== 'none' ? acc.label + ' ' : ''}${activeBase.name}`);
                triggerPreviewBounce();
              }}
              className={`min-h-[46px] rounded-2xl border-2 flex flex-col items-center justify-center p-1 cursor-pointer transition-transform ${
                accessoryId === acc.id
                  ? 'bg-pink-100 border-pink-500 scale-105 shadow-xs'
                  : 'bg-slate-50 border-slate-200 hover:bg-pink-50'
              }`}
            >
              <span className="text-xl leading-none">{acc.emoji || '🚫'}</span>
              <span className="text-[9px] font-black text-slate-700 mt-0.5 truncate max-w-full">
                {acc.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Side Sparkle + Badge Shape + Colors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-white rounded-3xl p-3 border-2 border-sky-200 space-y-2">
          <div className="text-xs font-black text-slate-800">3️⃣ Frame &amp; Charm</div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {FRAME_SHAPES.map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  sounds.playPop();
                  setFrameShape(f.id);
                  triggerPreviewBounce();
                }}
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-black cursor-pointer ${
                  frameShape === f.id
                    ? 'bg-sky-500 text-white border-sky-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {f.emoji} {f.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            {SIDE_CHARMS.map((charm, idx) => (
              <button
                key={idx}
                onClick={() => {
                  sounds.playGiggleChime();
                  setSecondaryEmoji(charm);
                  triggerPreviewBounce();
                }}
                className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center text-lg cursor-pointer ${
                  secondaryEmoji === charm
                    ? 'bg-sky-100 border-sky-500 scale-105'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                {charm || '∅'}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-3 border-2 border-purple-200 space-y-2">
          <div className="text-xs font-black text-slate-800">4️⃣ Sticker Background Color</div>
          <div className="grid grid-cols-4 gap-2">
            {BACKDROP_COLORS.map((col, idx) => (
              <button
                key={col.name}
                onClick={() => {
                  sounds.playPop();
                  setColorIdx(idx);
                  triggerPreviewBounce();
                }}
                style={{ backgroundColor: col.bg, borderColor: col.border }}
                className={`h-10 rounded-2xl border-3 transition-transform cursor-pointer ${
                  colorIdx === idx ? 'scale-105 ring-2 ring-purple-600' : ''
                }`}
                title={col.name}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Saved Custom Stickers Tray */}
      <div className="bg-white rounded-3xl p-3.5 border-2 border-emerald-200 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="text-xs sm:text-sm font-black text-emerald-950 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>My Custom Stickers ({savedStickers.length})</span>
          </h2>
          <div className="flex items-center gap-1.5">
            {onOpenAlbum && (
              <button
                onClick={() => {
                  sounds.playPop();
                  onOpenAlbum();
                }}
                className="px-2.5 py-1 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 font-black text-[11px] flex items-center gap-1 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Use in Album</span>
              </button>
            )}
            {onOpenColoring && (
              <button
                onClick={() => {
                  sounds.playPop();
                  onOpenColoring();
                }}
                className="px-2.5 py-1 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 font-black text-[11px] flex items-center gap-1 cursor-pointer"
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Coloring Book</span>
              </button>
            )}
          </div>
        </div>

        {savedStickers.length === 0 ? (
          <div className="text-center py-4 text-xs font-bold text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            Tap &quot;Save Sticker&quot; above to add your own creations to your album and coloring pages!
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {savedStickers.map((stk) => (
              <div
                key={stk.id}
                className="relative bg-emerald-50/50 rounded-2xl p-2 border-2 border-emerald-200 flex flex-col items-center text-center gap-1"
              >
                <button
                  onClick={() => handleDeleteCustom(stk.id)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-xs cursor-pointer"
                  aria-label={`Delete ${stk.name}`}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
                {stk.dataUrl ? (
                  <img
                    src={stk.dataUrl}
                    alt={stk.name}
                    className="w-14 h-14 object-contain drop-shadow-xs"
                  />
                ) : (
                  <div
                    style={{ backgroundColor: stk.bgColor, borderColor: stk.borderColor }}
                    className="w-12 h-12 rounded-full border-2 flex items-center justify-center text-2xl relative"
                  >
                    <span>{stk.baseEmoji}</span>
                    {stk.accessoryEmoji && (
                      <span className="absolute -top-1.5 text-sm">{stk.accessoryEmoji}</span>
                    )}
                  </div>
                )}
                <span className="text-[10px] font-black text-slate-800 truncate max-w-full">
                  {stk.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Next Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-fuchsia-200 shrink-0">
        <button
          type="button"
          onClick={handleRandomize}
          className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-fuchsia-500 hover:bg-fuchsia-600 text-white text-xs font-black border-b-2 border-fuchsia-700 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span>Mix Next Sticker 🎲</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>

        {onOpenAlbum && (
          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              onOpenAlbum();
            }}
            className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs font-black border-b-2 border-amber-600 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>Next: Sticker Album</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        )}

        {onOpenColoring && (
          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              onOpenColoring();
            }}
            className="cartoon-btn-3d min-h-[44px] flex-1 px-3 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black border-b-2 border-emerald-700 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>Coloring Book</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        )}
      </div>
      <AdMobBanner className="mt-2" />
      </div>
    </div>
  );
};
