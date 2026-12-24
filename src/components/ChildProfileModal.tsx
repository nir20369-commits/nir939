import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, Sparkles, X, UserPlus, Star, Trash2, Users } from 'lucide-react';
import { AgeGroup, AppSettings, ChildProfile, UserProgress } from '../types';
import { CHILD_AVATARS, getChildAvatarById } from '../data/childAvatars';
import {
  MAX_CHILD_PROFILES,
  getChildProfiles,
  createChildProfile,
  switchChildProfile,
  updateChildProfileDetails,
  deleteChildProfile,
  syncActiveProfileSnapshot,
} from '../services/profiles';
import { getStoredProgress } from '../services/storage';
import { sounds, speakText } from '../services/soundEffects';
import { SpringModalOverlay, SpringModalPanel, BOUNCY_TAP_SPRING } from './SpringMotion';

interface ChildProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (updated: AppSettings) => void;
  progress?: UserProgress;
  onSwitchProfile?: (profile: ChildProfile) => void;
}

export const ChildProfileModal: React.FC<ChildProfileModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  progress,
  onSwitchProfile,
}) => {
  const [profiles, setProfiles] = useState<ChildProfile[]>([]);
  const [mode, setMode] = useState<'edit' | 'add'>('edit');
  const [selectedAvatar, setSelectedAvatar] = useState(settings.childAvatarId || 'leo');
  const [selectedAge, setSelectedAge] = useState<AgeGroup>(settings.ageGroup || 'preschool');
  const [childName, setChildName] = useState(settings.childName || 'Little Star');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const activeProfileId = settings.activeProfileId || profiles[0]?.id || 'profile_1';

  useEffect(() => {
    if (!isOpen) return;
    const synced = syncActiveProfileSnapshot(progress || getStoredProgress(), settings);
    setProfiles(synced);
    setMode('edit');
    setStatusMessage(null);
    setSelectedAvatar(settings.childAvatarId || 'leo');
    setSelectedAge(settings.ageGroup || 'preschool');
    setChildName(settings.childName || 'Little Star');
  }, [isOpen, settings, progress]);

  const handleSelectExistingProfile = (target: ChildProfile) => {
    sounds.playPop();
    const res = switchChildProfile(target.id, progress || getStoredProgress(), settings);
    if (!res) return;
    setProfiles(res.profiles);
    setMode('edit');
    setSelectedAvatar(res.profile.avatarId);
    setSelectedAge(res.profile.ageGroup);
    setChildName(res.profile.name);
    onUpdateSettings(res.settings);
    if (onSwitchProfile) onSwitchProfile(res.profile);
    const buddy = getChildAvatarById(res.profile.avatarId);
    speakText(`Welcome back ${res.profile.name}! ${buddy.name} ready hai!`);
    setStatusMessage(`Switched to ${res.profile.name}!`);
    window.setTimeout(() => setStatusMessage(null), 1800);
  };

  const handleStartAddChild = () => {
    if (profiles.length >= MAX_CHILD_PROFILES) return;
    sounds.playPop();
    setMode('add');
    const nextAvatar = CHILD_AVATARS[profiles.length % CHILD_AVATARS.length];
    setSelectedAvatar(nextAvatar.id);
    setSelectedAge('preschool');
    setChildName('');
    setStatusMessage(null);
  };

  const handleSave = () => {
    const cleanName = childName.trim().slice(0, 18) || (mode === 'add' ? `Kid ${profiles.length + 1}` : 'Little Star');
    const buddy = CHILD_AVATARS.find((a) => a.id === selectedAvatar) || CHILD_AVATARS[0];

    if (mode === 'add') {
      const res = createChildProfile(cleanName, selectedAvatar, selectedAge, progress || getStoredProgress(), settings);
      if (!res) return;
      sounds.playFanfare();
      setProfiles(res.profiles);
      onUpdateSettings(res.settings);
      if (onSwitchProfile) onSwitchProfile(res.profile);
      speakText(`Yay! Welcome ${cleanName}! Tumhara apna profile aur ${buddy.name} ready hai!`);
      onClose();
      return;
    }

    sounds.playFanfare();
    const res = updateChildProfileDetails(
      activeProfileId,
      { name: cleanName, avatarId: selectedAvatar, ageGroup: selectedAge },
      settings
    );
    setProfiles(res.profiles);
    onUpdateSettings(res.settings);
    const modeSpeech =
      selectedAge === 'toddler'
        ? `Yay ${cleanName}! ${buddy.name} aur Ages 2 to 4 easy mode ready hai!`
        : `Awesome ${cleanName}! ${buddy.name} aur Ages 5 to 8 explorer mode ready hai!`;
    speakText(modeSpeech);
    onClose();
  };

  const handleDeleteProfile = (id: string) => {
    if (profiles.length <= 1) return;
    sounds.playTap();
    const res = deleteChildProfile(id, settings);
    if (!res) return;
    setProfiles(res.profiles);
    onUpdateSettings(res.settings);
    const active = res.profiles.find((p) => p.id === res.settings.activeProfileId) || res.profiles[0];
    if (active) {
      setSelectedAvatar(active.avatarId);
      setSelectedAge(active.ageGroup);
      setChildName(active.name);
      if (onSwitchProfile) onSwitchProfile(active);
    }
    setStatusMessage('Profile removed.');
    window.setTimeout(() => setStatusMessage(null), 1800);
  };

  return (
    <SpringModalOverlay isOpen={isOpen} onBackdropClick={onClose}>
      <SpringModalPanel className="bg-[#F5F8FF] rounded-[28px] p-5 sm:p-6 max-w-xl w-full border-2 border-[#B8D8FF] shadow-2xl space-y-4 text-[#263650] relative max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-12 h-12 rounded-[16px] bg-[#DCEEFF] border border-[#B8D8FF] flex items-center justify-center text-[#2459A6]">
              <Users className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#263650] leading-tight">
                Kids Profiles ({profiles.length}/{MAX_CHILD_PROFILES})
              </h2>
              <p className="text-xs font-medium text-[#77859A]">
                Har bachche ke separate stars, pet buddy aur progress!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              onClose();
            }}
            className="w-12 h-12 rounded-[16px] bg-white border border-[#DCE6F7] flex items-center justify-center text-[#77859A] hover:text-[#263650] cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Multi-Child Switcher Strip (Up to 4 Kids) */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {profiles.map((prof) => {
              const isActive = mode === 'edit' && prof.id === activeProfileId;
              const av = getChildAvatarById(prof.avatarId);
              return (
                <div key={prof.id} className="relative group">
                  <button
                    type="button"
                    onClick={() => handleSelectExistingProfile(prof)}
                    className={`w-full p-2.5 rounded-2xl border-2 border-b-4 flex flex-col items-center text-center gap-1 cursor-pointer transition-all bg-white ${
                      isActive
                        ? 'border-emerald-400 border-b-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-200'
                        : 'border-slate-200 hover:border-amber-300'
                    }`}
                  >
                    <span className={`w-10 h-10 rounded-xl bg-gradient-to-br ${av.bgGradient} flex items-center justify-center text-2xl shadow-inner`}>
                      {av.emoji}
                    </span>
                    <span className="text-xs font-black text-slate-900 truncate max-w-full">
                      {prof.name}
                    </span>
                    <span className="text-[10px] font-bold text-amber-700 flex items-center gap-0.5 tabular-nums">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                      {prof.progress?.totalStars ?? 0}
                    </span>
                  </button>
                  {profiles.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteProfile(prof.id);
                      }}
                      title={`Remove ${prof.name}`}
                      aria-label={`Remove ${prof.name}`}
                      className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center shadow-sm cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}

            {profiles.length < MAX_CHILD_PROFILES && (
              <button
                type="button"
                onClick={handleStartAddChild}
                className={`p-2.5 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-1 cursor-pointer transition-all min-h-[96px] ${
                  mode === 'add'
                    ? 'border-sky-500 bg-sky-50 text-sky-900 ring-2 ring-sky-200'
                    : 'border-amber-300 bg-amber-50/50 hover:bg-amber-50 text-amber-800'
                }`}
              >
                <UserPlus className="w-5 h-5" />
                <span className="text-xs font-black">Add Child</span>
                <span className="text-[10px] font-bold opacity-75">Slot {profiles.length + 1}</span>
              </button>
            )}
          </div>

          {statusMessage && (
            <div className="text-center text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl py-1.5">
              {statusMessage}
            </div>
          )}
        </div>

        {/* Form Divider */}
        <div className="border-t-2 border-amber-100 pt-3 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-800">
              {mode === 'add' ? 'Create New Child Profile' : `Edit Profile: ${childName || 'Little Star'}`}
            </h3>
            {mode === 'add' && (
              <button
                type="button"
                onClick={() => {
                  setMode('edit');
                  setSelectedAvatar(settings.childAvatarId || 'leo');
                  setSelectedAge(settings.ageGroup || 'preschool');
                  setChildName(settings.childName || 'Little Star');
                }}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>

          {/* 1. Cartoon Buddy Selector */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-700 block">
              1. Pick Avatar Buddy:
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {CHILD_AVATARS.map((av) => {
                const isSelected = selectedAvatar === av.id;
                return (
                  <motion.button
                    key={av.id}
                    type="button"
                    whileHover={{ y: -2, scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => {
                      sounds.playPop();
                      setSelectedAvatar(av.id);
                    }}
                    className={`p-2 rounded-2xl border-2 border-b-3 flex flex-col items-center text-center gap-0.5 cursor-pointer transition-all bg-white ${
                      isSelected
                        ? `${av.ringColor} ring-2 ring-amber-300 shadow-sm bg-amber-50/70`
                        : 'border-slate-200 hover:border-amber-200'
                    }`}
                  >
                    <span
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${av.bgGradient} flex items-center justify-center text-2xl shadow-inner`}
                    >
                      {av.emoji}
                    </span>
                    <span className="text-[10px] font-black text-slate-900 truncate max-w-full">{av.name.split(' ')[0]}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* 2. Child Nickname */}
          <div className="space-y-1.5">
            <label htmlFor="child-nickname-input" className="text-xs font-black text-slate-700 block">
              2. Child&apos;s Name:
            </label>
            <input
              id="child-nickname-input"
              type="text"
              value={childName}
              maxLength={18}
              onChange={(e) => setChildName(e.target.value)}
              placeholder="e.g. Aarav or Ananya"
              className="w-full px-4 py-2.5 rounded-2xl bg-white border-2 border-amber-200 focus:border-amber-400 focus:outline-none text-sm font-bold text-slate-900"
            />
          </div>

          {/* 3. Age Level Selector */}
          <div className="space-y-2">
            <span className="text-xs font-black text-slate-700 block">
              3. Learning Age Mode:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  setSelectedAge('toddler');
                }}
                className={`p-3 rounded-2xl border-2 border-b-4 text-left flex items-center gap-3 cursor-pointer transition-all ${
                  selectedAge === 'toddler'
                    ? 'bg-emerald-50 border-emerald-400 border-b-emerald-600 ring-2 ring-emerald-200'
                    : 'bg-white border-slate-200 hover:border-emerald-300'
                }`}
              >
                <span className="text-2xl shrink-0">🐣</span>
                <div className="min-w-0">
                  <div className="text-sm font-black text-slate-900">Ages 2–4</div>
                  <div className="text-[11px] font-bold text-emerald-700">
                    Slow Voice · ABC, 123 &amp; Coloring
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  sounds.playPop();
                  setSelectedAge('preschool');
                }}
                className={`p-3 rounded-2xl border-2 border-b-4 text-left flex items-center gap-3 cursor-pointer transition-all ${
                  selectedAge !== 'toddler'
                    ? 'bg-sky-50 border-sky-400 border-b-sky-600 ring-2 ring-sky-200'
                    : 'bg-white border-slate-200 hover:border-sky-300'
                }`}
              >
                <span className="text-2xl shrink-0">🚀</span>
                <div className="min-w-0">
                  <div className="text-sm font-black text-slate-900">Ages 5–8</div>
                  <div className="text-[11px] font-bold text-sky-700">
                    Stories, Words, Clock &amp; Quizzes
                  </div>
                </div>
              </button>
            </div>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.96, y: 2 }}
            transition={BOUNCY_TAP_SPRING}
            onClick={handleSave}
            className="cartoon-btn-3d w-full min-h-[48px] py-3 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-black text-sm border-2 border-emerald-200 border-b-4 border-b-emerald-800 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 fill-white" />
            <span>{mode === 'add' ? 'Create Child Profile' : 'Save Profile Changes'}</span>
            <Check className="w-4 h-4" />
          </motion.button>
        </div>
      </SpringModalPanel>
    </SpringModalOverlay>
  );
};
