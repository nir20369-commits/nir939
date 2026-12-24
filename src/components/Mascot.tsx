import React, { useState, useEffect } from 'react';
import { Sparkles, Heart, Smile, Star, Volume2 } from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { UserProgress, ScreenType } from '../types';

interface MascotProps {
  onTap?: () => void;
  className?: string;
  progress?: UserProgress;
  currentScreen?: ScreenType;
}

const DEFAULT_MASCOT_MESSAGES = [
  "Hi friend! Ready to draw and create something wonderful today? ⭐",
  "You are such a fantastic artist! Keep shining bright! 🌟",
  "Tap me anytime for a cheerful high-five! 🖐️",
  "Did you know? Numbers and colors are magical friends! 🎨",
  "Let's play a cheerful melody on the Animal Piano! 🎹",
  "Every masterpiece starts with one happy color! 🌈",
  "Great job practicing! You make me smile so big! 😊",
  "Woohoo! You have super creative superpowers! 🚀"
];

export const Mascot: React.FC<MascotProps> = ({ onTap, className = '', progress, currentScreen = 'home' }) => {
  const [userTappedMood, setUserTappedMood] = useState<'happy' | 'excited' | 'cheering' | 'waving' | null>(null);
  const [bubbleText, setBubbleText] = useState<string>("Hi friend! Tap me for fun tips! ⭐");
  const [isBouncing, setIsBouncing] = useState<boolean>(false);
  const [particles, setParticles] = useState<{ id: number; emoji: string; x: number; y: number }[]>([]);

  // Calculate Mascot Mood state from currentScreen context
  const getScreenMoodState = (): {
    mood: 'happy' | 'thinking' | 'cheering' | 'artist' | 'learning' | 'excited';
    emoji: string;
    title: string;
    badgeEmoji: string;
    badgeBg: string;
  } => {
    if (userTappedMood) {
      return {
        mood: 'excited',
        emoji: userTappedMood === 'excited' ? '🦖' : userTappedMood === 'cheering' ? '🎉' : '👋',
        title: 'Sparky Fun',
        badgeEmoji: '✨',
        badgeBg: 'bg-amber-500',
      };
    }

    switch (currentScreen) {
      case 'coloring':
        return {
          mood: 'artist',
          emoji: '🎨',
          title: 'Sparky Artist',
          badgeEmoji: '🖌️',
          badgeBg: 'bg-pink-500',
        };
      case 'music_piano':
        return {
          mood: 'cheering',
          emoji: '🎹',
          title: 'Sparky Musician',
          badgeEmoji: '🎵',
          badgeBg: 'bg-fuchsia-500',
        };
      case 'space_dino':
        return {
          mood: 'excited',
          emoji: '🚀',
          title: 'Sparky Astronaut',
          badgeEmoji: '🦕',
          badgeBg: 'bg-cyan-500',
        };

      case 'jigsaw':
      case 'matching':
      case 'memory':
      case 'shapes':
        return {
          mood: 'thinking',
          emoji: '🤔',
          title: 'Sparky Puzzler',
          badgeEmoji: '💡',
          badgeBg: 'bg-purple-500',
        };

      case 'rewards':
        return {
          mood: 'cheering',
          emoji: '🎉',
          title: 'Sparky Cheer',
          badgeEmoji: '🏆',
          badgeBg: 'bg-amber-500',
        };

      case 'abc':
      case 'numbers':
      case 'progress':
        return {
          mood: 'learning',
          emoji: '🎓',
          title: 'Sparky Scholar',
          badgeEmoji: '⭐',
          badgeBg: 'bg-emerald-500',
        };

      case 'minigames':
        return {
          mood: 'excited',
          emoji: '🎈',
          title: 'Sparky Gamer',
          badgeEmoji: '🎮',
          badgeBg: 'bg-rose-500',
        };

      case 'home':
      default:
        return {
          mood: 'happy',
          emoji: '🦕',
          title: 'Sparky Dino',
          badgeEmoji: '💖',
          badgeBg: 'bg-pink-500',
        };
    }
  };

  const currentMoodState = getScreenMoodState();

  // Generate personalized tips based on child's progress and current screen context
  const getPersonalizedTips = (): string[] => {
    const tips = [...DEFAULT_MASCOT_MESSAGES];

    // Screen specific mood tips
    if (currentScreen === 'jigsaw' || currentScreen === 'memory' || currentScreen === 'matching') {
      tips.push("Thinking mode on! Take your time to find matching cards or puzzle pieces! 🧩");
      tips.push("Hmm... where does this piece go? I know you can solve it! 🤔");
    } else if (currentScreen === 'coloring') {
      tips.push("Artist mode activated! Mix bright pastel colors to make a masterpiece! 🎨");
    } else if (currentScreen === 'music_piano') {
      tips.push("Follow the glowing rainbow keys to play a song and earn stars! 🎹");
    } else if (currentScreen === 'space_dino') {
      tips.push("Explore planets and friendly dinosaurs to win bonus stars! 🚀");
    } else if (currentScreen === 'rewards') {
      tips.push("Woohoo! Look at all your shiny stars, badges and trophies! 🏆");
    } else if (currentScreen === 'abc') {
      tips.push("Learning is super fun! Try the new Quiz Mode to earn bonus stars! 🔤");
    }

    if (!progress) return tips;

    // Daily streak tip
    if (progress.dailyStreak && progress.dailyStreak > 1) {
      tips.push(`Woohoo! You are on a ${progress.dailyStreak}-day learning streak! Keep it burning! 🔥`);
    }

    // Incomplete daily missions tip
    if (progress.dailyMissions) {
      const pending = progress.dailyMissions.filter(m => !m.isCompleted);
      if (pending.length > 0) {
        tips.push(`You have ${pending.length} Daily Mission${pending.length > 1 ? 's' : ''} left today! Earn bonus stars! 🎯`);
      } else {
        tips.push("Amazing job! You finished all your Daily Missions for today! Champion! 🎉");
      }
    }

    return tips;
  };

  useEffect(() => {
    setUserTappedMood(null);
    const availableTips = getPersonalizedTips();
    const initialMsg = availableTips[Math.floor(Math.random() * availableTips.length)];
    setBubbleText(initialMsg);

    const interval = setInterval(() => {
      const tipsList = getPersonalizedTips();
      const randomMsg = tipsList[Math.floor(Math.random() * tipsList.length)];
      setBubbleText(randomMsg);
      setUserTappedMood(null);
    }, 18000);

    return () => clearInterval(interval);
  }, [progress, currentScreen]);

  const handleMascotClick = () => {
    sounds.playPop();
    setIsBouncing(true);
    setTimeout(() => setIsBouncing(false), 800);

    // Spawn 4 cheerful particles
    const newParticles = [
      { id: Date.now() + 1, emoji: '⭐', x: -20, y: -30 },
      { id: Date.now() + 2, emoji: '💖', x: 25, y: -35 },
      { id: Date.now() + 3, emoji: '✨', x: -30, y: 10 },
      { id: Date.now() + 4, emoji: '🎉', x: 30, y: 5 },
    ];
    setParticles(newParticles);
    setTimeout(() => setParticles([]), 1200);

    const moods: ('happy' | 'excited' | 'cheering' | 'waving')[] = ['excited', 'cheering', 'waving', 'happy'];
    const nextUserMood = moods[Math.floor(Math.random() * moods.length)];
    setUserTappedMood(nextUserMood);

    const tipsList = getPersonalizedTips();
    const nextMsg = tipsList[Math.floor(Math.random() * tipsList.length)];
    setBubbleText(nextMsg);
    speakText(nextMsg.replace(/[^\w\s,.?!']/g, ''));

    if (onTap) onTap();
  };

  return (
    <div className={`relative flex items-center gap-3 p-3 bg-gradient-to-r from-amber-100 via-orange-50 to-pink-100 rounded-3xl border-2 border-amber-300 shadow-md ${className}`}>
      {/* Interactive Mascot Character */}
      <button
        onClick={handleMascotClick}
        title={`Sparky Mascot (${currentMoodState.mood})`}
        className={`relative w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-white border-3 border-amber-400 shadow-lg flex items-center justify-center cursor-pointer transition-transform select-none shrink-0 ${
          isBouncing ? 'scale-125 rotate-6' : 'hover:scale-105 active:scale-95 animate-pulse'
        }`}
      >
        {/* Dinosaur / Mascot Face expression */}
        <div className="flex flex-col items-center justify-center">
          <span className="text-3xl sm:text-4xl filter drop-shadow-sm transition-all duration-300">
            {currentMoodState.emoji}
          </span>
          <span className="text-[9px] font-black tracking-wider text-amber-900 uppercase mt-0.5 truncate max-w-[60px]">
            {currentMoodState.title.split(' ')[1] || 'Sparky'}
          </span>
        </div>

        {/* Floating Heart / Star / Mood Badge */}
        <span className={`absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full ${currentMoodState.badgeBg} text-white flex items-center justify-center text-xs shadow-md border-2 border-white`}>
          <span>{currentMoodState.badgeEmoji}</span>
        </span>

        {/* Click burst particles */}
        {particles.map((p) => (
          <span
            key={p.id}
            className="absolute text-base pointer-events-none transition-all duration-700 ease-out animate-bounce"
            style={{
              transform: `translate(${p.x}px, ${p.y}px) scale(1.3)`,
              opacity: 0.9,
            }}
          >
            {p.emoji}
          </span>
        ))}
      </button>

      {/* Speech Bubble Dialog Box (Hidden on Home Screen for a clean, spacious UI) */}
      {currentScreen !== 'home' && (
        <div className="relative flex-1 bg-white/90 p-2.5 sm:p-3 rounded-2xl border-2 border-amber-200 shadow-xs">
          <div className="absolute -left-2 top-5 w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-r-8 border-r-white" />
          <div className="flex items-start justify-between gap-1.5">
            <p className="text-xs sm:text-sm font-extrabold text-[#29354A] leading-snug">
              {bubbleText}
            </p>
            <button
              onClick={() => {
                sounds.playTap();
                speakText(bubbleText.replace(/[^\w\s,.?!']/g, ''));
              }}
              className="w-7 h-7 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-800 flex items-center justify-center shrink-0 cursor-pointer shadow-xs border border-amber-300"
              title="Hear Sparky Speak"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
