import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Download,
  Eye,
  Check,
  Copy,
  Store,
  Smartphone,
  Image as ImageIcon,
  ShieldCheck,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import {
  BOUNCY_CARD_SPRING,
  BOUNCY_TAP_SPRING,
  SpringModalOverlay,
  SpringModalPanel,
} from '../components/SpringMotion';
import { sounds } from '../services/soundEffects';

interface PlayStoreKitScreenProps {
  onBack: () => void;
}

interface PromoAsset {
  id: string;
  group: 'store_art' | 'screenshots';
  label: string;
  tagline: string;
  spec: string;
  badge: string;
  filename: string;
  url: string;
  aspectClass: string;
}

const ASSET_BASE =
  typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
    ? import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`
    : './';

const PROMO_ASSETS: PromoAsset[] = [
  {
    id: 'icon',
    group: 'store_art',
    label: 'App Icon (Full-Bleed Square)',
    tagline: 'Rainbow lion artist mascot with paintbrush, star & A block',
    spec: '512 × 512 PNG',
    badge: 'Play Store Icon',
    filename: 'kids_studio_app_icon_512x512.png',
    url: `${ASSET_BASE}assets/playstore/app_icon_512x512.png`,
    aspectClass: 'aspect-square',
  },
  {
    id: 'feature',
    group: 'store_art',
    label: 'Feature Graphic Banner',
    tagline: 'Matching icon + headline + 3 real angled app screens',
    spec: '1024 × 500 PNG',
    badge: 'Top Store Banner',
    filename: 'kids_studio_feature_graphic_1024x500.png',
    url: `${ASSET_BASE}assets/playstore/feature_graphic_1024x500.png`,
    aspectClass: 'aspect-[1024/500]',
  },
  {
    id: 'shot1',
    group: 'screenshots',
    label: '1 · Magical Kids Studio Home',
    tagline: '35+ Learning Worlds, Ages 2–8 Profiles & Wands',
    spec: '1080 × 1920 PNG',
    badge: 'Real Capture 1/8',
    filename: 'playstore_1_home_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_1_home_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'shot2',
    group: 'screenshots',
    label: '2 · 265 Unique HD Coloring Pages',
    tagline: 'Zero Duplicates, 8 Categories, Magic Fill & Stickers',
    spec: '1080 × 1920 PNG',
    badge: 'Real Capture 2/8',
    filename: 'playstore_2_coloring_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_2_coloring_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'shot3',
    group: 'screenshots',
    label: '3 · ABC Phonics & Tracing',
    tagline: 'A–Z HD Cartoons, Spelling, Voice Quiz & Sound Preview',
    spec: '1080 × 1920 PNG',
    badge: 'Real Capture 3/8',
    filename: 'playstore_3_abc_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_3_abc_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'shot4',
    group: 'screenshots',
    label: '4 · Numbers 1–100 Studio',
    tagline: 'Count Aloud, Fruit Bubbles, Tracing & Voice FX',
    spec: '1080 × 1920 PNG',
    badge: 'Real Capture 4/8',
    filename: 'playstore_4_numbers_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_4_numbers_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'shot5',
    group: 'screenshots',
    label: '5 · Hindi Barakhadi Studio',
    tagline: 'Swar, Vyanjan, Hindi/Mix/English Voice & Play All 12',
    spec: '1080 × 1920 PNG',
    badge: 'Real Capture 5/8',
    filename: 'playstore_5_barakhadi_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_5_barakhadi_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'shot6',
    group: 'screenshots',
    label: '6 · Real Animal & Bird Sounds',
    tagline: 'Recorded Real Audio, Live Wave & Easy/Challenge Quiz',
    spec: '1080 × 1920 PNG',
    badge: 'Real Capture 6/8',
    filename: 'playstore_6_sounds_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_6_sounds_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'shot7',
    group: 'screenshots',
    label: '7 · Rainbow Piano Band',
    tagline: 'Play-Along Songs, Piano/Bell/Synth & Melody Recorder',
    spec: '1080 × 1920 PNG',
    badge: 'Real Capture 7/8',
    filename: 'playstore_7_piano_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_7_piano_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'shot8',
    group: 'screenshots',
    label: '8 · Pet Buddy & Star Certificates',
    tagline: 'Daily Streaks, Stickers, Trophies & Printable Awards',
    spec: '1080 × 1920 PNG',
    badge: 'Real Capture 8/8',
    filename: 'playstore_8_rewards_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_8_rewards_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
];

const SHORT_DESC =
  '265 unique HD coloring pages, ABC phonics, 1–100 numbers, Hindi Barakhadi, real animal sounds, piano & pet rewards!';

const FULL_DESC = `Kids Studio is an all-in-one joyful learning & coloring playroom crafted for ages 2–8!

KEY FEATURES:
• 265 Unique HD AI Coloring Pages — Zero duplicates across 8 exciting themes (Animals, Vehicles, Ocean, Fantasy, Sweets, Space, Garden & Farm) plus Magic Fill, Stickers & HD PNG export.
• ABC Phonics & Tracing Studio — All 26 A–Z HD cartoons with guided letter tracing, spelling, voice quiz & interactive Sound Preview.
• Numbers 1–100 Counting Lab — Learn words, count stars, pop fruit bubbles & trace digits.
• Hindi Barakhadi Studio — Complete Swar & Vyanjan with Hindi, Mix & English voices.
• Real Animal & Bird Sounds — Authentic recorded audio with live sound wave visualizer & guessing quiz.
• Rainbow Piano Band — Play Twinkle Star, switch Piano/Bell/Synth & record custom melodies.
• Pet Buddy, Stickers & Printable Star Certificates — Reward progress with streaks, trophies, customizable magic wands & sparkle chimes!
• Child-Safe & Offline Ready — Parent Gate protected controls with customizable audio and screen-time tools.`;

export const PlayStoreKitScreen: React.FC<PlayStoreKitScreenProps> = ({ onBack }) => {
  const [filter, setFilter] = useState<'all' | 'store_art' | 'screenshots'>('all');
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const visibleAssets =
    filter === 'all'
      ? PROMO_ASSETS
      : PROMO_ASSETS.filter((a) => a.group === filter);

  const triggerDownload = (asset: PromoAsset) => {
    const link = document.createElement('a');
    link.href = asset.url;
    link.download = asset.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadOne = (asset: PromoAsset) => {
    sounds.playCartoonChime();
    triggerDownload(asset);
    setDownloadedId(asset.id);
    window.setTimeout(() => setDownloadedId((c) => (c === asset.id ? null : c)), 1600);
  };

  const handleDownloadAll = () => {
    if (downloadingAll) return;
    setDownloadingAll(true);
    sounds.playFanfare();
    PROMO_ASSETS.forEach((asset, idx) => {
      window.setTimeout(() => {
        triggerDownload(asset);
        if (idx === PROMO_ASSETS.length - 1) {
          setDownloadingAll(false);
        }
      }, idx * 320);
    });
  };

  const handleCopyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      sounds.playPop();
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1600);
    } catch {
      sounds.playPop();
    }
  };

  const activePreview = previewIdx !== null ? PROMO_ASSETS[previewIdx] : null;

  return (
    <div className="flex-1 w-full max-w-6xl mx-auto px-3.5 py-4 sm:px-6 sm:py-6 flex flex-col gap-5 select-none">
      {/* Studio Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={BOUNCY_CARD_SPRING}
        className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-indigo-700 via-violet-600 to-fuchsia-600 p-5 sm:p-7 text-white shadow-xl border-2 border-white/40"
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  onBack();
                }}
                className="min-h-[34px] px-3 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer border border-white/35"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Parent Dashboard</span>
              </button>
              <span className="px-2.5 py-1 rounded-full bg-amber-300 text-amber-950 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Play Store Verified Specs
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <Store className="w-7 h-7 text-amber-300 shrink-0" />
              <h1 className="font-['Fredoka','Nunito',sans-serif] text-2xl sm:text-3xl font-bold tracking-tight">
                Play Store Promotion Kit
              </h1>
            </div>

            <p className="text-xs sm:text-sm font-semibold text-white/90 leading-relaxed">
              Upload-ready high-resolution graphics featuring real screenshots captured straight from the live running app—complete with app icon, feature banner, all 8 phone screenshots, and ready-to-paste store copy.
            </p>

            {/* Launch-Readiness Preview Badges */}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="px-2.5 py-1 rounded-xl bg-white/18 border border-white/30 text-[11px] font-extrabold">
                ✓ Icon 512×512
              </span>
              <span className="px-2.5 py-1 rounded-xl bg-white/18 border border-white/30 text-[11px] font-extrabold">
                ✓ Banner 1024×500
              </span>
              <span className="px-2.5 py-1 rounded-xl bg-white/18 border border-white/30 text-[11px] font-extrabold">
                ✓ 8 Real Shots 1080×1920
              </span>
              <span className="px-2.5 py-1 rounded-xl bg-emerald-400/30 border border-emerald-200/50 text-[11px] font-extrabold">
                ✓ 265 Unique Coloring Pages
              </span>
            </div>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.94 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={handleDownloadAll}
            disabled={downloadingAll}
            className="min-h-[50px] px-6 rounded-2xl bg-amber-300 hover:bg-amber-200 text-amber-950 font-black text-sm border-b-4 border-amber-600 shadow-lg flex items-center justify-center gap-2 cursor-pointer shrink-0 disabled:opacity-70"
          >
            <Download className="w-5 h-5" />
            <span>{downloadingAll ? 'Downloading 10 PNGs...' : 'Download All 10 PNGs'}</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-white p-1.5 rounded-2xl border-2 border-indigo-100 shadow-xs gap-1">
          {[
            { id: 'all' as const, label: 'All Assets (10)', icon: Sparkles },
            { id: 'store_art' as const, label: 'Store Art (2)', icon: ImageIcon },
            { id: 'screenshots' as const, label: 'Real Phone Shots (8)', icon: Smartphone },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  sounds.playPop();
                  setFilter(tab.id);
                }}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-xs font-bold text-slate-500">
          Tap any graphic to inspect full resolution
        </span>
      </div>

      {/* Store Art Highlight Row (when visible) */}
      {(filter === 'all' || filter === 'store_art') && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
          {PROMO_ASSETS.filter((a) => a.group === 'store_art').map((asset) => {
            const fullIdx = PROMO_ASSETS.findIndex((x) => x.id === asset.id);
            return (
              <motion.div
                key={asset.id}
                whileHover={{ y: -3 }}
                transition={BOUNCY_TAP_SPRING}
                className={`bg-white rounded-3xl border-2 border-indigo-100 shadow-sm p-3.5 flex flex-col justify-between gap-3 ${
                  asset.id === 'feature' ? 'sm:col-span-2' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    sounds.playPop();
                    setPreviewIdx(fullIdx);
                  }}
                  className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 cursor-pointer group"
                >
                  <img
                    src={asset.url}
                    alt={asset.label}
                    referrerPolicy="no-referrer"
                    className={`w-full ${asset.aspectClass} object-cover transition-transform duration-300 group-hover:scale-[1.03]`}
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-indigo-600/90 text-white text-[10px] font-black shadow-sm">
                    {asset.badge}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-slate-950/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Eye className="w-4 h-4" />
                  </span>
                </button>

                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-black text-slate-900 truncate">{asset.label}</h3>
                    <p className="text-[11px] font-semibold text-slate-500 truncate">{asset.tagline}</p>
                    <p className="text-[10px] font-black text-indigo-600 mt-0.5">{asset.spec}</p>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => handleDownloadOne(asset)}
                    className={`min-h-[40px] px-4 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0 border-b-2 ${
                      downloadedId === asset.id
                        ? 'bg-emerald-500 text-white border-emerald-700'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-800'
                    }`}
                  >
                    {downloadedId === asset.id ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Saved</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Download</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* 8 Real App Screenshots Grid */}
      {(filter === 'all' || filter === 'screenshots') && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-fuchsia-600" />
              8 Real App Screenshots (Play Store Ready)
            </h2>
            <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              1080 × 1920 PNG
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {PROMO_ASSETS.filter((a) => a.group === 'screenshots').map((asset) => {
              const fullIdx = PROMO_ASSETS.findIndex((x) => x.id === asset.id);
              return (
                <motion.div
                  key={asset.id}
                  whileHover={{ y: -4, scale: 1.01 }}
                  transition={BOUNCY_TAP_SPRING}
                  className="bg-white rounded-3xl border-2 border-slate-200/90 hover:border-indigo-300 shadow-sm p-2.5 flex flex-col gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playPop();
                      setPreviewIdx(fullIdx);
                    }}
                    className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 cursor-pointer group"
                  >
                    <img
                      src={asset.url}
                      alt={asset.label}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full aspect-[9/16] object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-slate-950/70 text-white text-[9px] font-black backdrop-blur-xs">
                      {asset.badge}
                    </span>
                    <span className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-slate-950/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Eye className="w-4 h-4" />
                    </span>
                  </button>

                  <div className="space-y-0.5 px-0.5 flex-1">
                    <p className="text-[11px] font-black text-slate-900 leading-snug line-clamp-1">
                      {asset.label}
                    </p>
                    <p className="text-[10px] font-semibold text-slate-500 leading-tight line-clamp-2">
                      {asset.tagline}
                    </p>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => handleDownloadOne(asset)}
                    className={`w-full min-h-[38px] rounded-2xl text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer border-b-2 ${
                      downloadedId === asset.id
                        ? 'bg-emerald-500 text-white border-emerald-700'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-800'
                    }`}
                  >
                    {downloadedId === asset.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Downloaded</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>Download PNG</span>
                      </>
                    )}
                  </motion.button>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Ready-to-Paste Play Store Copy */}
      <div className="bg-white rounded-3xl border-2 border-indigo-100 shadow-sm p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-black text-slate-900">
            Ready-to-Paste Store Listing Copy
          </h2>
          <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
            Google Play Console
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black text-slate-700">Short Description (≤80 chars)</span>
              <button
                type="button"
                onClick={() => handleCopyText('short', SHORT_DESC)}
                className="px-2.5 py-1 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 text-indigo-700 text-[10px] font-black flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'short' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedKey === 'short' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <p className="text-xs font-semibold text-slate-700 leading-relaxed">{SHORT_DESC}</p>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black text-slate-700">Full Description</span>
              <button
                type="button"
                onClick={() => handleCopyText('full', FULL_DESC)}
                className="px-2.5 py-1 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 text-indigo-700 text-[10px] font-black flex items-center gap-1 cursor-pointer"
              >
                {copiedKey === 'full' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedKey === 'full' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="text-[11px] font-sans font-medium text-slate-700 whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto">
              {FULL_DESC}
            </pre>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Viewer */}
      <SpringModalOverlay
        isOpen={Boolean(activePreview)}
        backdropClassName="bg-slate-950/80 backdrop-blur-sm z-[130]"
        onBackdropClick={() => setPreviewIdx(null)}
      >
        {activePreview && previewIdx !== null && (
          <SpringModalPanel
            className="relative max-w-2xl w-full max-h-[92vh] bg-white rounded-3xl overflow-hidden shadow-2xl border-4 border-white flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white">
              <div className="min-w-0">
                <p className="text-sm font-black truncate">{activePreview.label}</p>
                <p className="text-[11px] text-white/85 font-bold">
                  {activePreview.badge} · {activePreview.spec}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewIdx(null)}
                aria-label="Close preview"
                className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-auto bg-slate-100 p-4 flex items-center justify-center">
              <img
                src={activePreview.url}
                alt={activePreview.label}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] w-auto rounded-2xl shadow-xl object-contain"
              />
            </div>

            <div className="p-3 bg-white border-t border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playPop();
                    setPreviewIdx((previewIdx - 1 + PROMO_ASSETS.length) % PROMO_ASSETS.length);
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playPop();
                    setPreviewIdx((previewIdx + 1) % PROMO_ASSETS.length);
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleDownloadOne(activePreview)}
                className="min-h-[40px] px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer border-b-2 border-indigo-800"
              >
                <Download className="w-4 h-4" />
                <span>Download {activePreview.spec}</span>
              </button>
            </div>
          </SpringModalPanel>
        )}
      </SpringModalOverlay>
    </div>
  );
};
