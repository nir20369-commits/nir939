import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Eye, Store, X, Check } from 'lucide-react';
import { BOUNCY_TAP_SPRING, SpringModalOverlay, SpringModalPanel } from './SpringMotion';
import { sounds } from '../services/soundEffects';

interface PlayStoreAsset {
  id: string;
  label: string;
  spec: string;
  filename: string;
  url: string;
  aspectClass: string;
  isWide?: boolean;
}

const ASSET_BASE =
  typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
    ? import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`
    : './';

const PLAY_STORE_ASSETS: PlayStoreAsset[] = [
  {
    id: 'icon',
    label: 'App Icon (Play Store)',
    spec: '512 × 512 PNG',
    filename: 'kids_studio_app_icon_512x512.png',
    url: `${ASSET_BASE}assets/playstore/app_icon_512x512.png`,
    aspectClass: 'aspect-square',
  },
  {
    id: 'feature',
    label: 'Feature Graphic Banner',
    spec: '1024 × 500 PNG',
    filename: 'kids_studio_feature_graphic_1024x500.png',
    url: `${ASSET_BASE}assets/playstore/feature_graphic_1024x500.png`,
    aspectClass: 'aspect-[1024/500]',
    isWide: true,
  },
  {
    id: 'shot1',
    label: '1 · Home Hub & 35+ Worlds',
    spec: '1080 × 1920 PNG',
    filename: 'playstore_1_home_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_1_home_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'shot2',
    label: '2 · 265 Unique Coloring Pages',
    spec: '1080 × 1920 PNG',
    filename: 'playstore_2_coloring_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_2_coloring_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'shot3',
    label: '3 · ABC Phonics & Tracing',
    spec: '1080 × 1920 PNG',
    filename: 'playstore_3_abc_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_3_abc_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'shot4',
    label: '4 · Numbers 1–100 Studio',
    spec: '1080 × 1920 PNG',
    filename: 'playstore_4_numbers_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_4_numbers_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'shot5',
    label: '5 · Hindi Barakhadi Studio',
    spec: '1080 × 1920 PNG',
    filename: 'playstore_5_barakhadi_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_5_barakhadi_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'shot6',
    label: '6 · Real Animal & Bird Sounds',
    spec: '1080 × 1920 PNG',
    filename: 'playstore_6_sounds_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_6_sounds_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'shot7',
    label: '7 · Rainbow Piano Band',
    spec: '1080 × 1920 PNG',
    filename: 'playstore_7_piano_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_7_piano_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: 'shot8',
    label: '8 · Pet Buddy & Star Awards',
    spec: '1080 × 1920 PNG',
    filename: 'playstore_8_rewards_1080x1920.png',
    url: `${ASSET_BASE}assets/playstore/screenshot_8_rewards_1080x1920.png`,
    aspectClass: 'aspect-[9/16]',
  },
];

export const PlayStoreKitPanel: React.FC = () => {
  const [previewAsset, setPreviewAsset] = useState<PlayStoreAsset | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const handleDownload = (asset: PlayStoreAsset) => {
    sounds.playCartoonChime();
    const link = document.createElement('a');
    link.href = asset.url;
    link.download = asset.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloadedId(asset.id);
    window.setTimeout(() => {
      setDownloadedId((curr) => (curr === asset.id ? null : curr));
    }, 1800);
  };

  return (
    <section className="rounded-3xl bg-white border-2 border-indigo-200/80 shadow-md p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-sm">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-slate-900">
              Google Play Store Launch Kit
            </h3>
            <p className="text-xs font-semibold text-slate-500">
              Upload-ready App Icon, Feature Graphic &amp; 8 real app screenshots
            </p>
          </div>
        </div>
        <span className="text-[11px] font-black text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-full">
          10 Real HD PNGs
        </span>
      </div>

      {/* Icon & Feature Graphic Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
        {PLAY_STORE_ASSETS.slice(0, 2).map((asset) => (
          <div
            key={asset.id}
            className={`rounded-2xl bg-slate-50 border border-slate-200 p-2.5 flex flex-col justify-between gap-2.5 ${
              asset.isWide ? 'sm:col-span-2' : ''
            }`}
          >
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                setPreviewAsset(asset);
              }}
              className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white cursor-pointer group relative"
            >
              <img
                src={asset.url}
                alt={asset.label}
                referrerPolicy="no-referrer"
                loading="lazy"
                className={`w-full ${asset.aspectClass} object-cover transition-transform duration-200 group-hover:scale-[1.03]`}
              />
              <span className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-slate-900/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Eye className="w-4 h-4" />
              </span>
            </button>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-black text-slate-800 truncate">{asset.label}</p>
                <p className="text-[10px] font-bold text-slate-500">{asset.spec}</p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => handleDownload(asset)}
                className={`min-h-[36px] px-3 rounded-xl text-[11px] font-black flex items-center gap-1 cursor-pointer shrink-0 border-b-2 ${
                  downloadedId === asset.id
                    ? 'bg-emerald-500 text-white border-emerald-700'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-800'
                }`}
              >
                {downloadedId === asset.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>PNG</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>
        ))}
      </div>

      {/* 8 Real App Phone Screenshots (2 rows of 4) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {PLAY_STORE_ASSETS.slice(2).map((asset) => (
          <div
            key={asset.id}
            className="rounded-2xl bg-slate-50 border border-slate-200 p-2 flex flex-col gap-2"
          >
            <button
              type="button"
              onClick={() => {
                sounds.playPop();
                setPreviewAsset(asset);
              }}
              className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white cursor-pointer group relative"
            >
              <img
                src={asset.url}
                alt={asset.label}
                referrerPolicy="no-referrer"
                loading="lazy"
                className={`w-full ${asset.aspectClass} object-cover transition-transform duration-200 group-hover:scale-[1.03]`}
              />
              <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-slate-900/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Eye className="w-3.5 h-3.5" />
              </span>
            </button>
            <div className="space-y-1.5">
              <p className="text-[11px] font-black text-slate-800 leading-tight line-clamp-1">
                {asset.label.replace(/^Screenshot \d+ · /, '')}
              </p>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => handleDownload(asset)}
                className={`w-full min-h-[34px] px-2 rounded-xl text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer border-b-2 ${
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
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Preview Modal */}
      <SpringModalOverlay
        isOpen={Boolean(previewAsset)}
        backdropClassName="bg-slate-950/75 backdrop-blur-sm z-[130]"
        onBackdropClick={() => setPreviewAsset(null)}
      >
        {previewAsset && (
          <SpringModalPanel
            className="relative max-w-2xl w-full max-h-[90vh] bg-white rounded-3xl overflow-hidden shadow-2xl border-4 border-white flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 px-4 py-3 bg-indigo-600 text-white">
              <div>
                <p className="text-sm font-black">{previewAsset.label}</p>
                <p className="text-[11px] text-indigo-100 font-bold">{previewAsset.spec}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewAsset(null)}
                className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-4 flex items-center justify-center">
              <img
                src={previewAsset.url}
                alt={previewAsset.label}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] w-auto rounded-2xl shadow-lg object-contain"
              />
            </div>
            <div className="p-3 bg-white border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDownload(previewAsset)}
                className="min-h-[42px] px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer border-b-2 border-indigo-800"
              >
                <Download className="w-4 h-4" />
                <span>Download {previewAsset.spec}</span>
              </button>
            </div>
          </SpringModalPanel>
        )}
      </SpringModalOverlay>
    </section>
  );
};
