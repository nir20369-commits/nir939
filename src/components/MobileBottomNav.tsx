import React from 'react';
import { motion } from 'framer-motion';
import { Home, BookOpen, Gamepad2, Trophy, LayoutGrid } from 'lucide-react';
import { ScreenType } from '../types';
import { sounds } from '../services/soundEffects';
import { BOUNCY_TAP_SPRING } from './SpringMotion';

interface MobileBottomNavProps {
  currentScreen: ScreenType;
  onNavigate: (screen: ScreenType) => void;
  onOpenAllWorlds?: () => void;
}

const LEARN_SCREENS: ScreenType[] = [
  'abc',
  'numbers',
  'barakhadi',
  'coloring',
  'stories_poems',
  'kid_story_maker',
];

const GAME_SCREENS: ScreenType[] = [
  'jigsaw',
  'shapes',
  'matching',
  'memory',
  'word_builder',
  'pattern_train',
  'clock_game',
  'balloon_counting',
  'quiz_mode',
  'animal_sound_quiz',
  'minigames',
];

const REWARD_SCREENS: ScreenType[] = [
  'rewards',
  'pet_buddy',
  'trophy_room',
  'daily_rewards',
  'sticker_album',
  'sticker_store',
  'my_artwork',
  'daily_missions',
  'progress',
];

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentScreen,
  onNavigate,
  onOpenAllWorlds,
}) => {
  const activeTab: 'home' | 'learn' | 'all' | 'games' | 'rewards' =
    currentScreen === 'home'
      ? 'home'
      : LEARN_SCREENS.includes(currentScreen)
      ? 'learn'
      : GAME_SCREENS.includes(currentScreen)
      ? 'games'
      : REWARD_SCREENS.includes(currentScreen)
      ? 'rewards'
      : 'all';

  const tabs: {
    id: 'home' | 'learn' | 'all' | 'games' | 'rewards';
    label: string;
    target?: ScreenType;
    openAll?: boolean;
    Icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'Home', target: 'home', Icon: Home },
    { id: 'learn', label: 'Learn', target: 'abc', Icon: BookOpen },
    { id: 'all', label: 'Worlds', openAll: true, Icon: LayoutGrid },
    { id: 'games', label: 'Games', target: 'jigsaw', Icon: Gamepad2 },
    { id: 'rewards', label: 'Rewards', target: 'rewards', Icon: Trophy },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden sticky bottom-0 z-30 w-full glass-bottom-frosted px-2.5 py-1.5 shrink-0 select-none"
    >
      <div className="max-w-md mx-auto grid grid-cols-5 gap-1.5">
        {tabs.map(({ id, label, target, openAll, Icon }) => {
          const isActive = activeTab === id;
          return (
            <motion.button
              key={id}
              type="button"
              whileTap={{ scale: 0.93 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playBouncyMenuTap();
                if (openAll && onOpenAllWorlds) {
                  onOpenAllWorlds();
                } else if (target) {
                  onNavigate(target);
                }
              }}
              className={`min-h-[48px] py-1 px-1 rounded-[16px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                openAll
                  ? 'bg-[#EFE9FF] text-[#5A3FB5] border border-[#D3C4FF] shadow-2xs'
                  : isActive
                  ? 'bg-[#DCEEFF] text-[#2459A6] border border-[#B8D8FF] shadow-2xs'
                  : 'text-[#77859A] hover:text-[#263650] hover:bg-[#F5F8FF] border border-transparent'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive || openAll ? 'stroke-[2.5]' : 'stroke-[2]'}`} />
              <span className="text-[11px] font-bold leading-none whitespace-nowrap">
                {label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
};
