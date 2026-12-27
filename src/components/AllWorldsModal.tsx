import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Volume2, X, LayoutGrid } from 'lucide-react';
import { ScreenType } from '../types';
import {
  ALL_WORLDS_CATALOG,
  WORLD_ZONE_META,
  WorldZoneId,
  WorldCatalogEntry,
} from '../data/allWorldsCatalog';
import { sounds, speakText } from '../services/soundEffects';
import { SpringModalOverlay, SpringModalPanel, BOUNCY_CARD_SPRING } from './SpringMotion';

interface AllWorldsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentScreen: ScreenType;
  onSelectScreen: (screen: ScreenType) => void;
  isToddlerMode?: boolean;
}

export const AllWorldsModal: React.FC<AllWorldsModalProps> = ({
  isOpen,
  onClose,
  currentScreen,
  onSelectScreen,
  isToddlerMode = false,
}) => {
  const [selectedZone, setSelectedZone] = useState<'all' | WorldZoneId>('all');
  const [searchText, setSearchText] = useState('');
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const visibleEntries = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return ALL_WORLDS_CATALOG.filter((entry) => {
      if (selectedZone !== 'all' && entry.zone !== selectedZone) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.shortDesc.toLowerCase().includes(q) ||
        entry.spokenGuide.toLowerCase().includes(q)
      );
    });
  }, [selectedZone, searchText]);

  const handleOpenEntry = (entry: WorldCatalogEntry) => {
    sounds.playCartoonChime();
    speakText(entry.spokenGuide, { rate: isToddlerMode ? 0.88 : 0.96 });
    onClose();
    onSelectScreen(entry.screen);
  };

  const handleSpeakOnly = (entry: WorldCatalogEntry, e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    sounds.playPop();
    setSpeakingId(entry.id);
    speakText(entry.spokenGuide, { rate: isToddlerMode ? 0.88 : 0.96 });
    window.setTimeout(() => {
      setSpeakingId((cur) => (cur === entry.id ? null : cur));
    }, 1800);
  };

  return (
    <SpringModalOverlay isOpen={isOpen} onBackdropClick={onClose}>
      <SpringModalPanel className="bg-[#F5F8FF] w-full max-w-5xl max-h-[90vh] rounded-[28px] border-2 border-[#B8D8FF] shadow-2xl flex flex-col overflow-hidden select-none">
        {/* Top Modal Header */}
        <div className="bg-gradient-to-r from-[#4C91E8] to-[#9274E8] px-4 sm:px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-12 h-12 rounded-[16px] bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
              <LayoutGrid className="w-6 h-6 text-[#FFE5A5]" />
            </span>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight leading-tight truncate">
                All {ALL_WORLDS_CATALOG.length} Kids Learning &amp; Play Worlds
              </h2>
              <p className="text-xs font-medium text-white/90 truncate">
                Tap any card to play, or tap the speaker to hear its guide
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              onClose();
            }}
            aria-label="Close All Worlds Explorer"
            className="min-w-[48px] min-h-[48px] rounded-[16px] bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Category Tabs + Quick Search */}
        <div className="p-3.5 sm:p-4 bg-white border-b border-[#DCE6F7] flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0">
          <div
            role="tablist"
            aria-label="Filter All Apps"
            className="grid grid-cols-2 sm:grid-cols-5 gap-2 w-full lg:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedZone === 'all'}
              onClick={() => {
                sounds.playTap();
                setSelectedZone('all');
                speakText(`Sabhi ${ALL_WORLDS_CATALOG.length} worlds ek saath dekho!`);
              }}
              className={`ui-option-tile min-h-[48px] px-3 py-2 rounded-[16px] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer border-b-2 whitespace-nowrap ${
                selectedZone === 'all'
                  ? 'bg-gradient-to-b from-[#4C91E8] to-[#3A7FD6] text-white border-[#2B64B0]'
                  : 'bg-[#F5F8FF] text-[#263650] border-[#DCE6F7] hover:bg-[#DCEEFF]'
              }`}
            >
              <span>✨</span>
              <span>All ({ALL_WORLDS_CATALOG.length})</span>
            </button>

            {WORLD_ZONE_META.map((zone) => {
              const count = ALL_WORLDS_CATALOG.filter((w) => w.zone === zone.id).length;
              const isActive = selectedZone === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    sounds.playTap();
                    setSelectedZone(zone.id);
                    speakText(zone.spokenGuide);
                  }}
                  className={`ui-option-tile min-h-[48px] px-3 py-2 rounded-[16px] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer border-b-2 whitespace-nowrap ${
                    isActive
                      ? 'bg-gradient-to-b from-[#4C91E8] to-[#3A7FD6] text-white border-[#2B64B0]'
                      : 'bg-[#F5F8FF] text-[#263650] border-[#DCE6F7] hover:bg-[#DCEEFF]'
                  }`}
                >
                  <span>{zone.emoji}</span>
                  <span className="truncate">{zone.label.split(' ')[0]} ({count})</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-64 shrink-0">
            <Search className="w-4 h-4 text-[#77859A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search game, ABC, piano..."
              aria-label="Search all learning worlds"
              className="w-full min-h-[48px] pl-10 pr-10 py-2 rounded-[16px] bg-[#F5F8FF] border border-[#DCE6F7] text-sm font-semibold text-[#263650] placeholder:text-[#77859A] focus:outline-none focus:ring-2 focus:ring-[#4C91E8]"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setSearchText('');
                }}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl hover:bg-[#DCEEFF] text-[#64748B] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Visual Animated Grid of ALL 35 Worlds */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {visibleEntries.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-lg font-bold text-[#263650]">No matching world found</p>
              <button
                type="button"
                onClick={() => {
                  setSearchText('');
                  setSelectedZone('all');
                }}
                className="min-h-[48px] px-5 py-2.5 rounded-[16px] bg-[#4C91E8] text-white font-bold text-sm cursor-pointer"
              >
                Show All {ALL_WORLDS_CATALOG.length} Worlds
              </button>
            </div>
          ) : (
            <div
              className={`grid gap-2.5 sm:gap-4 ${
                isToddlerMode
                  ? 'grid-cols-2'
                  : 'grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {visibleEntries.map((entry, idx) => {
                const isCurrent = currentScreen === entry.screen;
                const isSpeaking = speakingId === entry.id;
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...BOUNCY_CARD_SPRING, delay: Math.min(idx * 0.012, 0.14) }}
                    className={`ui-8d-card group rounded-[20px] sm:rounded-[22px] border-2 bg-white ${
                      isCurrent ? 'ring-2 ring-[#2563EB] border-[#2563EB]' : 'border-[#D4E2F6] hover:border-[#3B82F6]'
                    } p-2.5 sm:p-3.5 flex items-center justify-between gap-2`}
                  >
                    <button
                      type="button"
                      data-magic-fx="card"
                      onClick={() => handleOpenEntry(entry)}
                      className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#3B82F6] rounded-[14px] py-0.5"
                    >
                      <span className="ui-promax-medallion w-12 h-12 sm:w-14 sm:h-14 rounded-[15px] bg-[#E8F2FF] border-2 border-[#D4E2F6] flex items-center justify-center text-2xl sm:text-3xl shrink-0">
                        {entry.imgSrc ? (
                          <img
                            src={entry.imgSrc}
                            alt={entry.imgAlt || entry.title}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="w-full h-full object-cover contrast-[1.07] saturate-[1.1] transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <span>{entry.emoji}</span>
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm sm:text-base font-extrabold text-[#111F38] leading-tight truncate">
                          {entry.title}
                        </div>
                        <div className="text-xs font-semibold text-[#435775] truncate mt-0.5">
                          {entry.shortDesc}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleSpeakOnly(entry, e)}
                      aria-label={`Listen to ${entry.title}`}
                      title="Sunne ke liye tap karo"
                      className={`min-w-[44px] min-h-[44px] rounded-[13px] flex items-center justify-center shrink-0 cursor-pointer transition-colors border ${
                        isSpeaking
                          ? 'bg-[#2563EB] text-white border-[#1D4ED8] shadow-sm scale-105'
                          : 'bg-[#E8F2FF] hover:bg-[#D4E7FF] text-[#1D4ED8] border-[#C6DDFC]'
                      }`}
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </SpringModalPanel>
    </SpringModalOverlay>
  );
};
