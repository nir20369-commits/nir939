import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Volume2,
  Star,
  Zap,
  Lightbulb,
  Flame,
} from 'lucide-react';
import {
  getActivityMasteryStars,
  getCategoryMasteryStats,
  MasteryStarRating,
  recordActivityMastery,
  subscribeProgressDatabase,
} from '../services/progressDatabase';
import { adMobService } from '../services/adMobService';
import { recordMissionProgress } from '../services/storage';
import { sounds, speakText } from '../services/soundEffects';
import { triggerCelebration } from '../components/ConfettiExplosion';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import { FloatingBackButton } from '../components/FloatingBackButton';
import { MasteryStars } from '../components/MasteryStars';
import { RewardedAdModal } from '../components/RewardedAdModal';
import { BOUNCY_CARD_SPRING, BOUNCY_TAP_SPRING } from '../components/SpringMotion';
import { triggerMagicBurstFromElement } from '../components/MagicSpellBurst';
import arcadeMatchingPuppyBuddy from '../assets/images/arcade_matching_puppy_buddy_1798357023491.jpg';

interface MatchingGameScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
}

export type MatchingCategory =
  | 'baby'
  | 'home'
  | 'shadow'
  | 'upper_lower'
  | 'number_qty'
  | 'fruit_name'
  | 'shape_outline'
  | 'object_color'
  | 'vehicle_location'
  | 'animal_sound';

interface MatchItem {
  id: string;
  leftText: string;
  leftIcon: string;
  rightText: string;
  rightIcon: string;
  speakLeft: string;
  speakRight: string;
  isShadowCategory?: boolean;
}

// ==========================================
// CUSTOM VECTOR SILHOUETTE & ARTWORK COMPONENTS
// 100% Crisp Vector SVG rendering for Professional Shadow Matching
// ==========================================

export const ShadowVectorArt: React.FC<{ id: string; isShadow: boolean; size?: number }> = ({
  id,
  isShadow,
  size = 48,
}) => {
  const renderSvg = () => {
    switch (id) {
      case 'elephant':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100">
            {/* Elephant body */}
            <ellipse cx="48" cy="54" rx="28" ry="24" fill="#38bdf8" />
            <ellipse cx="68" cy="42" rx="16" ry="16" fill="#38bdf8" />
            {/* Ear */}
            <ellipse cx="54" cy="42" rx="14" ry="18" fill="#7dd3fc" />
            <ellipse cx="54" cy="42" rx="9" ry="12" fill="#f472b6" />
            {/* Trunk */}
            <path d="M78 46 C86 48 90 56 86 64 C83 67 79 64 78 58 Z" fill="#38bdf8" />
            {/* Legs */}
            <rect x="28" y="66" width="9" height="20" rx="4" fill="#0284c7" />
            <rect x="42" y="66" width="9" height="20" rx="4" fill="#0284c7" />
            <rect x="56" y="66" width="9" height="20" rx="4" fill="#0284c7" />
            {/* Eye */}
            <circle cx="72" cy="38" r="3.5" fill="#0f172a" />
            <circle cx="73" cy="37" r="1.2" fill="#ffffff" />
            {/* Cute smile */}
            <path d="M74 46 Q78 49 80 46" stroke="#0369a1" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        );

      case 'lion':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100">
            {/* Mane */}
            <circle cx="50" cy="50" r="38" fill="#ea580c" />
            <circle cx="50" cy="50" r="32" fill="#f97316" />
            {/* Face */}
            <circle cx="50" cy="50" r="24" fill="#facc15" />
            {/* Ears */}
            <circle cx="34" cy="32" r="8" fill="#facc15" />
            <circle cx="34" cy="32" r="4" fill="#ea580c" />
            <circle cx="66" cy="32" r="8" fill="#facc15" />
            <circle cx="66" cy="32" r="4" fill="#ea580c" />
            {/* Eyes */}
            <circle cx="42" cy="46" r="3.5" fill="#0f172a" />
            <circle cx="43" cy="45" r="1.2" fill="#ffffff" />
            <circle cx="58" cy="46" r="3.5" fill="#0f172a" />
            <circle cx="59" cy="45" r="1.2" fill="#ffffff" />
            {/* Nose & Mouth */}
            <polygon points="50,53 46,49 54,49" fill="#7c2d12" />
            <path d="M46 56 Q50 60 54 56" stroke="#7c2d12" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        );

      case 'rocket':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100">
            {/* Wings/Fins */}
            <path d="M32 50 L18 70 L34 68 Z" fill="#ef4444" />
            <path d="M68 50 L82 70 L66 68 Z" fill="#ef4444" />
            {/* Rocket body */}
            <path d="M50 10 C50 10 32 30 32 62 L68 62 C68 30 50 10 50 10 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
            {/* Nose cone tip */}
            <path d="M50 10 C44 20 40 28 40 32 L60 32 C60 28 56 20 50 10 Z" fill="#ef4444" />
            {/* Porthole window */}
            <circle cx="50" cy="44" r="8" fill="#0284c7" stroke="#38bdf8" strokeWidth="2.5" />
            <circle cx="52" cy="42" r="2.5" fill="#ffffff" opacity="0.8" />
            {/* Thruster exhaust flames */}
            <polygon points="42,66 50,86 58,66" fill="#f59e0b" />
            <polygon points="45,66 50,78 55,66" fill="#ef4444" />
          </svg>
        );

      case 'apple':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100">
            {/* Stem & Leaf */}
            <path d="M50 25 C48 16 52 10 56 8" stroke="#78350f" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M54 18 C65 14 70 20 66 24 C58 26 54 20 54 18 Z" fill="#22c55e" />
            {/* Apple Body */}
            <path
              d="M50 25 C44 25 36 22 28 28 C18 36 16 54 22 72 C28 86 42 88 50 84 C58 88 72 86 78 72 C84 54 82 36 72 28 C64 22 56 25 50 25 Z"
              fill="#ef4444"
            />
            {/* Highlights */}
            <ellipse cx="36" cy="44" rx="6" ry="12" transform="rotate(-20 36 44)" fill="#ffffff" opacity="0.35" />
          </svg>
        );

      case 'car':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100">
            {/* Car body */}
            <path d="M12 60 C12 52 20 48 30 48 L40 32 C45 25 54 24 68 24 L78 36 L88 46 C94 48 96 55 96 62 L96 70 L12 70 Z" fill="#ef4444" />
            {/* Windows */}
            <path d="M42 34 L64 34 L64 48 L36 48 Z" fill="#7dd3fc" />
            <path d="M68 36 L78 44 L78 48 L68 48 Z" fill="#7dd3fc" />
            {/* Wheels */}
            <circle cx="28" cy="70" r="11" fill="#1e293b" />
            <circle cx="28" cy="70" r="5" fill="#e2e8f0" />
            <circle cx="74" cy="70" r="11" fill="#1e293b" />
            <circle cx="74" cy="70" r="5" fill="#e2e8f0" />
            {/* Headlight */}
            <circle cx="92" cy="56" r="4" fill="#fde047" />
          </svg>
        );

      case 'butterfly':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100">
            {/* Wings */}
            <path d="M50 34 C44 16 18 14 14 34 C10 48 24 60 46 54 C24 66 22 86 36 88 C46 90 48 74 50 66 Z" fill="#a855f7" />
            <path d="M50 34 C56 16 82 14 86 34 C90 48 76 60 54 54 C76 66 78 86 64 88 C54 90 52 74 50 66 Z" fill="#a855f7" />
            {/* Inner Wing details */}
            <circle cx="28" cy="36" r="6" fill="#fde047" />
            <circle cx="72" cy="36" r="6" fill="#fde047" />
            <circle cx="34" cy="74" r="4" fill="#38bdf8" />
            <circle cx="66" cy="74" r="4" fill="#38bdf8" />
            {/* Body */}
            <ellipse cx="50" cy="50" rx="4" ry="22" fill="#3b0764" />
            {/* Antennas */}
            <path d="M48 30 Q44 20 42 16" stroke="#3b0764" strokeWidth="2" fill="none" />
            <circle cx="42" cy="16" r="2.5" fill="#fde047" />
            <path d="M52 30 Q56 20 58 16" stroke="#3b0764" strokeWidth="2" fill="none" />
            <circle cx="58" cy="16" r="2.5" fill="#fde047" />
          </svg>
        );

      case 'duck':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100">
            {/* Body */}
            <ellipse cx="52" cy="68" rx="26" ry="18" fill="#facc15" />
            {/* Head */}
            <circle cx="48" cy="38" r="16" fill="#facc15" />
            {/* Beak */}
            <polygon points="34,36 20,40 34,44" fill="#f97316" />
            {/* Eye */}
            <circle cx="44" cy="34" r="3" fill="#0f172a" />
            <circle cx="45" cy="33" r="1" fill="#ffffff" />
            {/* Wing */}
            <path d="M50 64 Q66 60 70 72 Q56 78 50 64 Z" fill="#eab308" />
          </svg>
        );

      case 'dog':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100">
            {/* Head & Body */}
            <circle cx="50" cy="46" r="22" fill="#d97706" />
            {/* Floppy Ears */}
            <ellipse cx="28" cy="44" rx="8" ry="16" fill="#92400e" transform="rotate(-15 28 44)" />
            <ellipse cx="72" cy="44" rx="8" ry="16" fill="#92400e" transform="rotate(15 72 44)" />
            {/* Snout */}
            <ellipse cx="50" cy="52" rx="10" ry="7" fill="#fde68a" />
            <ellipse cx="50" cy="48" rx="4" ry="2.5" fill="#1e293b" />
            {/* Eyes */}
            <circle cx="42" cy="40" r="3" fill="#1e293b" />
            <circle cx="43" cy="39" r="1" fill="#ffffff" />
            <circle cx="58" cy="40" r="3" fill="#1e293b" />
            <circle cx="59" cy="39" r="1" fill="#ffffff" />
            {/* Tongue */}
            <path d="M48 56 C48 60 52 60 52 56 Z" fill="#f43f5e" />
          </svg>
        );

      case 'cat':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100">
            {/* Body */}
            <ellipse cx="50" cy="62" rx="22" ry="18" fill="#f97316" />
            {/* Pointy Ears */}
            <polygon points="32,42 26,20 42,30" fill="#ea580c" />
            <polygon points="34,38 30,26 40,32" fill="#fbcfe8" />
            <polygon points="68,42 74,20 58,30" fill="#ea580c" />
            <polygon points="66,38 70,26 60,32" fill="#fbcfe8" />
            {/* Head */}
            <circle cx="50" cy="44" r="19" fill="#f97316" />
            {/* Eyes */}
            <ellipse cx="43" cy="42" rx="3" ry="4" fill="#0f172a" />
            <circle cx="44" cy="41" r="1" fill="#ffffff" />
            <ellipse cx="57" cy="42" rx="3" ry="4" fill="#0f172a" />
            <circle cx="58" cy="41" r="1" fill="#ffffff" />
            {/* Nose & Mouth */}
            <polygon points="50,48 47,45 53,45" fill="#f43f5e" />
            {/* Whiskers */}
            <line x1="38" y1="46" x2="22" y2="44" stroke="#0f172a" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="38" y1="49" x2="22" y2="50" stroke="#0f172a" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="62" y1="46" x2="78" y2="44" stroke="#0f172a" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="62" y1="49" x2="78" y2="50" stroke="#0f172a" strokeWidth="1.5" strokeLinecap="round" />
            {/* Tail */}
            <path d="M70 64 C82 58 88 44 80 34" stroke="#ea580c" strokeWidth="6" strokeLinecap="round" fill="none" />
          </svg>
        );

      case 'fish':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100">
            {/* Body */}
            <ellipse cx="50" cy="50" rx="28" ry="18" fill="#f97316" />
            {/* Tail Fin */}
            <polygon points="24,50 8,32 14,50 8,68" fill="#ea580c" />
            {/* Dorsal Fin */}
            <path d="M42 32 Q52 18 62 34 Z" fill="#ea580c" />
            {/* White Stripes */}
            <path d="M44 33 Q47 50 44 67" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M56 35 Q59 50 56 65" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" fill="none" />
            {/* Eye */}
            <circle cx="68" cy="46" r="4.5" fill="#ffffff" />
            <circle cx="69" cy="46" r="2.2" fill="#0f172a" />
            {/* Bubbles */}
            <circle cx="80" cy="38" r="2.5" fill="#38bdf8" opacity="0.8" />
            <circle cx="86" cy="30" r="3.5" fill="#38bdf8" opacity="0.6" />
          </svg>
        );

      default:
        return (
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-2xl ${
              isShadow ? 'bg-slate-800 text-slate-800' : 'bg-amber-100 text-amber-900'
            }`}
          >
            {isShadow ? '👥' : '⭐'}
          </div>
        );
    }
  };

  return (
    <div
      style={{ width: size, height: size }}
      className={`flex items-center justify-center transition-all duration-300 ${
        isShadow ? 'brightness-0 contrast-200 opacity-85' : 'drop-shadow-md'
      }`}
    >
      {renderSvg()}
    </div>
  );
};

// ==========================================
// 10 RICH MATCHING DATABASES
// ==========================================

const MATCHING_DATABASE: Record<
  MatchingCategory,
  {
    title: string;
    subtitle: string;
    badgeBg: string;
    borderColor: string;
    pairs: MatchItem[];
  }
> = {
  baby: {
    title: 'Animal to Baby',
    subtitle: 'Match mommies to cute babies!',
    badgeBg: 'bg-sky-50',
    borderColor: 'border-[#54C8F5]',
    pairs: [
      { id: 'cow', leftText: 'Cow Mommy', leftIcon: '🐮', rightText: 'Baby Calf', rightIcon: '🐮', speakLeft: 'Cow', speakRight: 'Calf' },
      { id: 'dog', leftText: 'Dog', leftIcon: '🐶', rightText: 'Little Puppy', rightIcon: '🐕', speakLeft: 'Dog', speakRight: 'Puppy' },
      { id: 'cat', leftText: 'Cat', leftIcon: '🐱', rightText: 'Sweet Kitten', rightIcon: '🐈', speakLeft: 'Cat', speakRight: 'Kitten' },
      { id: 'kangaroo', leftText: 'Kangaroo', leftIcon: '🦘', rightText: 'Tiny Joey', rightIcon: '🦘', speakLeft: 'Kangaroo', speakRight: 'Joey' },
      { id: 'sheep', leftText: 'Sheep', leftIcon: '🐑', rightText: 'Fluffy Lamb', rightIcon: '🐑', speakLeft: 'Sheep', speakRight: 'Lamb' },
      { id: 'duck', leftText: 'Mother Duck', leftIcon: '🦆', rightText: 'Baby Duckling', rightIcon: '🐥', speakLeft: 'Duck', speakRight: 'Duckling' },
    ],
  },
  home: {
    title: 'Animal to Home',
    subtitle: 'Where does each animal live?',
    badgeBg: 'bg-amber-50',
    borderColor: 'border-[#FFA000]',
    pairs: [
      { id: 'cow_barn', leftText: 'Farm Cow', leftIcon: '🐮', rightText: 'Red Barn', rightIcon: '🏡', speakLeft: 'Cow', speakRight: 'Barn' },
      { id: 'bee', leftText: 'Honeybee', leftIcon: '🐝', rightText: 'Beehive', rightIcon: '🍯', speakLeft: 'Bee', speakRight: 'Beehive' },
      { id: 'bird', leftText: 'Robin Bird', leftIcon: '🐦', rightText: 'Cozy Tree Nest', rightIcon: '🪺', speakLeft: 'Bird', speakRight: 'Nest' },
      { id: 'dog_house', leftText: 'Puppy Dog', leftIcon: '🐶', rightText: 'Doghouse', rightIcon: '🏠', speakLeft: 'Dog', speakRight: 'Doghouse' },
      { id: 'bear', leftText: 'Brown Bear', leftIcon: '🐻', rightText: 'Mountain Cave', rightIcon: '⛰️', speakLeft: 'Bear', speakRight: 'Cave' },
      { id: 'fish', leftText: 'Goldfish', leftIcon: '🐟', rightText: 'Fish Bowl', rightIcon: '🫧', speakLeft: 'Fish', speakRight: 'Bowl' },
    ],
  },
  shadow: {
    title: 'Shadow Matching',
    subtitle: 'Find the matching dark silhouette!',
    badgeBg: 'bg-purple-50',
    borderColor: 'border-[#B9A2FF]',
    pairs: [
      { id: 'elephant', leftText: 'Elephant', leftIcon: 'elephant', rightText: 'Shadow ?', rightIcon: 'elephant', speakLeft: 'Elephant', speakRight: 'Elephant shadow', isShadowCategory: true },
      { id: 'lion', leftText: 'Lion', leftIcon: 'lion', rightText: 'Shadow ?', rightIcon: 'lion', speakLeft: 'Lion', speakRight: 'Lion shadow', isShadowCategory: true },
      { id: 'rocket', leftText: 'Rocket Ship', leftIcon: 'rocket', rightText: 'Shadow ?', rightIcon: 'rocket', speakLeft: 'Rocket Ship', speakRight: 'Rocket shadow', isShadowCategory: true },
      { id: 'apple', leftText: 'Red Apple', leftIcon: 'apple', rightText: 'Shadow ?', rightIcon: 'apple', speakLeft: 'Red Apple', speakRight: 'Apple shadow', isShadowCategory: true },
      { id: 'car', leftText: 'Speedy Car', leftIcon: 'car', rightText: 'Shadow ?', rightIcon: 'car', speakLeft: 'Speedy Car', speakRight: 'Car shadow', isShadowCategory: true },
      { id: 'butterfly', leftText: 'Butterfly', leftIcon: 'butterfly', rightText: 'Shadow ?', rightIcon: 'butterfly', speakLeft: 'Butterfly', speakRight: 'Butterfly shadow', isShadowCategory: true },
      { id: 'duck', leftText: 'Yellow Duck', leftIcon: 'duck', rightText: 'Shadow ?', rightIcon: 'duck', speakLeft: 'Yellow Duck', speakRight: 'Duck shadow', isShadowCategory: true },
      { id: 'dog', leftText: 'Cute Puppy', leftIcon: 'dog', rightText: 'Shadow ?', rightIcon: 'dog', speakLeft: 'Cute Puppy', speakRight: 'Puppy shadow', isShadowCategory: true },
      { id: 'cat', leftText: 'Sweet Kitty', leftIcon: 'cat', rightText: 'Shadow ?', rightIcon: 'cat', speakLeft: 'Cat', speakRight: 'Cat shadow', isShadowCategory: true },
      { id: 'fish', leftText: 'Goldfish', leftIcon: 'fish', rightText: 'Shadow ?', rightIcon: 'fish', speakLeft: 'Fish', speakRight: 'Fish shadow', isShadowCategory: true },
    ],
  },
  upper_lower: {
    title: 'Letters Matching',
    subtitle: 'Match Big A to Small a!',
    badgeBg: 'bg-rose-50',
    borderColor: 'border-[#FF817A]',
    pairs: [
      { id: 'A', leftText: 'Capital A', leftIcon: 'A', rightText: 'Small a', rightIcon: 'a', speakLeft: 'Big A', speakRight: 'Little a' },
      { id: 'B', leftText: 'Capital B', leftIcon: 'B', rightText: 'Small b', rightIcon: 'b', speakLeft: 'Big B', speakRight: 'Little b' },
      { id: 'G', leftText: 'Capital G', leftIcon: 'G', rightText: 'Small g', rightIcon: 'g', speakLeft: 'Big G', speakRight: 'Little g' },
      { id: 'R', leftText: 'Capital R', leftIcon: 'R', rightText: 'Small r', rightIcon: 'r', speakLeft: 'Big R', speakRight: 'Little r' },
      { id: 'M', leftText: 'Capital M', leftIcon: 'M', rightText: 'Small m', rightIcon: 'm', speakLeft: 'Big M', speakRight: 'Little m' },
      { id: 'Q', leftText: 'Capital Q', leftIcon: 'Q', rightText: 'Small q', rightIcon: 'q', speakLeft: 'Big Q', speakRight: 'Little q' },
    ],
  },
  number_qty: {
    title: 'Numbers Matching',
    subtitle: 'Count objects and match the number!',
    badgeBg: 'bg-yellow-50',
    borderColor: 'border-[#FFD65A]',
    pairs: [
      { id: '1', leftText: 'Number 1', leftIcon: '1', rightText: 'One Star', rightIcon: '⭐', speakLeft: 'One', speakRight: 'One Star' },
      { id: '2', leftText: 'Number 2', leftIcon: '2', rightText: 'Two Hearts', rightIcon: '❤️❤️', speakLeft: 'Two', speakRight: 'Two Hearts' },
      { id: '3', leftText: 'Number 3', leftIcon: '3', rightText: 'Three Apples', rightIcon: '🍎🍎🍎', speakLeft: 'Three', speakRight: 'Three Apples' },
      { id: '4', leftText: 'Number 4', leftIcon: '4', rightText: 'Four Balloons', rightIcon: '🎈🎈🎈🎈', speakLeft: 'Four', speakRight: 'Four Balloons' },
      { id: '5', leftText: 'Number 5', leftIcon: '5', rightText: 'Five Flowers', rightIcon: '🌸🌸🌸🌸🌸', speakLeft: 'Five', speakRight: 'Five Flowers' },
      { id: '6', leftText: 'Number 6', leftIcon: '6', rightText: 'Six Fish', rightIcon: '🐟🐟🐟🐟🐟🐟', speakLeft: 'Six', speakRight: 'Six Fish' },
    ],
  },
  fruit_name: {
    title: 'Fruits & Veggies',
    subtitle: 'Tomato is a vegetable in our kitchen!',
    badgeBg: 'bg-emerald-50',
    borderColor: 'border-[#73DDB3]',
    pairs: [
      { id: 'tomato', leftText: 'Tomato', leftIcon: '🍅', rightText: 'Fresh Veggie', rightIcon: '🥦', speakLeft: 'Tomato', speakRight: 'Tomato is a healthy vegetable in our kitchen' },
      { id: 'apple', leftText: 'Apple', leftIcon: '🍎', rightText: 'Sweet Fruit', rightIcon: '🍎', speakLeft: 'Apple', speakRight: 'Sweet Fruit' },
      { id: 'carrot', leftText: 'Carrot', leftIcon: '🥕', rightText: 'Crunchy Veggie', rightIcon: '🥕', speakLeft: 'Carrot', speakRight: 'Carrot is a Vegetable' },
      { id: 'banana', leftText: 'Banana', leftIcon: '🍌', rightText: 'Sweet Fruit', rightIcon: '🍌', speakLeft: 'Banana', speakRight: 'Banana is a Fruit' },
      { id: 'broccoli', leftText: 'Broccoli', leftIcon: '🥦', rightText: 'Green Veggie', rightIcon: '🥦', speakLeft: 'Broccoli', speakRight: 'Broccoli is a Vegetable' },
      { id: 'watermelon', leftText: 'Watermelon', leftIcon: '🍉', rightText: 'Juicy Fruit', rightIcon: '🍉', speakLeft: 'Watermelon', speakRight: 'Watermelon is a Fruit' },
      { id: 'corn', leftText: 'Sweet Corn', leftIcon: '🌽', rightText: 'Golden Veggie', rightIcon: '🌽', speakLeft: 'Sweet Corn', speakRight: 'Corn is a Vegetable' },
      { id: 'grapes', leftText: 'Grapes', leftIcon: '🍇', rightText: 'Sweet Fruit', rightIcon: '🍇', speakLeft: 'Grapes', speakRight: 'Grapes are a Fruit' },
    ],
  },
  shape_outline: {
    title: 'Shapes to Outlines',
    subtitle: 'Match shapes to real world objects!',
    badgeBg: 'bg-cyan-50',
    borderColor: 'border-[#54C8F5]',
    pairs: [
      { id: 'circle_donut', leftText: 'Circle', leftIcon: '⭕', rightText: 'Donut', rightIcon: '🍩', speakLeft: 'Circle', speakRight: 'Round Donut' },
      { id: 'square_gift', leftText: 'Square', leftIcon: '⏹️', rightText: 'Gift Box', rightIcon: '🎁', speakLeft: 'Square', speakRight: 'Gift Box' },
      { id: 'triangle_pizza', leftText: 'Triangle', leftIcon: '🔺', rightText: 'Pizza Slice', rightIcon: '🍕', speakLeft: 'Triangle', speakRight: 'Pizza Slice' },
      { id: 'star_starfish', leftText: 'Star', leftIcon: '⭐', rightText: 'Starfish', rightIcon: '🌟', speakLeft: 'Star', speakRight: 'Starfish' },
      { id: 'heart_balloon', leftText: 'Heart', leftIcon: '❤️', rightText: 'Heart Card', rightIcon: '💌', speakLeft: 'Heart', speakRight: 'Heart Card' },
      { id: 'crescent_moon', leftText: 'Crescent', leftIcon: '🌙', rightText: 'Banana', rightIcon: '🍌', speakLeft: 'Crescent', speakRight: 'Curved Banana' },
    ],
  },
  object_color: {
    title: 'Object to Color',
    subtitle: 'What color is each object?',
    badgeBg: 'bg-pink-50',
    borderColor: 'border-[#B9A2FF]',
    pairs: [
      { id: 'red', leftText: 'Strawberry', leftIcon: '🍓', rightText: 'Red Color', rightIcon: '🔴', speakLeft: 'Strawberry', speakRight: 'Red' },
      { id: 'blue', leftText: 'Ocean Wave', leftIcon: '🌊', rightText: 'Blue Color', rightIcon: '🔵', speakLeft: 'Ocean', speakRight: 'Blue' },
      { id: 'yellow', leftText: 'Sun', leftIcon: '☀️', rightText: 'Yellow Color', rightIcon: '🟡', speakLeft: 'Sun', speakRight: 'Yellow' },
      { id: 'green', leftText: 'Frog', leftIcon: '🐸', rightText: 'Green Color', rightIcon: '🟢', speakLeft: 'Frog', speakRight: 'Green' },
      { id: 'orange', leftText: 'Carrot', leftIcon: '🥕', rightText: 'Orange Color', rightIcon: '🟠', speakLeft: 'Carrot', speakRight: 'Orange' },
      { id: 'purple', leftText: 'Grapes', leftIcon: '🍇', rightText: 'Purple Color', rightIcon: '🟣', speakLeft: 'Grapes', speakRight: 'Purple' },
    ],
  },
  vehicle_location: {
    title: 'Vehicle to Location',
    subtitle: 'Where does each vehicle travel?',
    badgeBg: 'bg-blue-50',
    borderColor: 'border-[#54C8F5]',
    pairs: [
      { id: 'airplane', leftText: 'Airplane', leftIcon: '✈️', rightText: 'Sky Clouds', rightIcon: '☁️', speakLeft: 'Airplane', speakRight: 'Sky Clouds' },
      { id: 'boat', leftText: 'Sailboat', leftIcon: '⛵', rightText: 'Ocean Waves', rightIcon: '🌊', speakLeft: 'Sailboat', speakRight: 'Ocean Waves' },
      { id: 'train', leftText: 'Train', leftIcon: '🚂', rightText: 'Railroad Track', rightIcon: '🛤️', speakLeft: 'Train', speakRight: 'Railroad Track' },
      { id: 'car', leftText: 'Car', leftIcon: '🚗', rightText: 'City Road', rightIcon: '🛣️', speakLeft: 'Car', speakRight: 'City Road' },
      { id: 'rocket', leftText: 'Rocket', leftIcon: '🚀', rightText: 'Outer Space', rightIcon: '🌌', speakLeft: 'Rocket', speakRight: 'Outer Space' },
      { id: 'submarine', leftText: 'Submarine', leftIcon: '🤿', rightText: 'Deep Ocean', rightIcon: '🐠', speakLeft: 'Submarine', speakRight: 'Deep Ocean' },
    ],
  },
  animal_sound: {
    title: 'Animal to Sound',
    subtitle: 'What sound does each animal make?',
    badgeBg: 'bg-emerald-50',
    borderColor: 'border-[#73DDB3]',
    pairs: [
      { id: 'cow', leftText: 'Cow', leftIcon: '🐮', rightText: '"Moo! Moo!"', rightIcon: '📢', speakLeft: 'Cow', speakRight: 'Moo Moo' },
      { id: 'dog', leftText: 'Dog', leftIcon: '🐶', rightText: '"Woof! Woof!"', rightIcon: '📢', speakLeft: 'Dog', speakRight: 'Woof Woof' },
      { id: 'cat', leftText: 'Cat', leftIcon: '🐱', rightText: '"Meow! Meow!"', rightIcon: '📢', speakLeft: 'Cat', speakRight: 'Meow Meow' },
      { id: 'duck', leftText: 'Duck', leftIcon: '🦆', rightText: '"Quack! Quack!"', rightIcon: '📢', speakLeft: 'Duck', speakRight: 'Quack Quack' },
      { id: 'lion', leftText: 'Lion', leftIcon: '🦁', rightText: '"Roar!"', rightIcon: '📢', speakLeft: 'Lion', speakRight: 'Roar' },
      { id: 'sheep', leftText: 'Sheep', leftIcon: '🐑', rightText: '"Baa! Baa!"', rightIcon: '📢', speakLeft: 'Sheep', speakRight: 'Baa Baa' },
    ],
  },
};

const SHOWCASE_FEATURED_CATEGORIES: MatchingCategory[] = [
  'baby',
  'home',
  'shadow',
  'upper_lower',
  'number_qty',
  'fruit_name',
];

const ALL_MATCH_CATEGORIES = Object.keys(MATCHING_DATABASE) as MatchingCategory[];

function computeMatchingMasteryStars(mistakes: number): 1 | 2 | 3 {
  if (mistakes <= 1) return 3;
  if (mistakes <= 3) return 2;
  return 1;
}

export const MatchingGameScreen: React.FC<MatchingGameScreenProps> = ({
  onBack,
  onStarEarned,
}) => {
  const [currentView, setCurrentView] = useState<'menu' | 'playing'>('menu');
  const [activeCategory, setActiveCategory] = useState<MatchingCategory>('shadow');
  const [difficulty, setDifficulty] = useState<3 | 4 | 6>(4);
  const [leftItems, setLeftItems] = useState<MatchItem[]>([]);
  const [rightItems, setRightItems] = useState<MatchItem[]>([]);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [justMatchedId, setJustMatchedId] = useState<string | null>(null);
  const [mistakesCount, setMistakesCount] = useState(0);
  const [roundMasteryStars, setRoundMasteryStars] = useState<1 | 2 | 3>(3);
  const [isCompleted, setIsCompleted] = useState(false);
  const [wrongRightId, setWrongRightId] = useState<string | null>(null);
  const [isRewardModalOpen, setIsRewardModalOpen] = useState(false);
  const [boostRemainingSec, setBoostRemainingSec] = useState(0);
  const [streak, setStreak] = useState(0);
  const [consecutiveMisses, setConsecutiveMisses] = useState(0);
  const [hintPairId, setHintPairId] = useState<string | null>(null);
  const [replayCount, setReplayCount] = useState(0);
  const [, setMasteryVersion] = useState(0);

  useEffect(() => {
    const unsubDb = subscribeProgressDatabase(() => setMasteryVersion((v) => v + 1));
    const unsubBoost = adMobService.subscribeStarBooster(setBoostRemainingSec);
    return () => {
      unsubDb();
      unsubBoost();
    };
  }, []);

  const matchingMasterySummary = getCategoryMasteryStats(
    'matching',
    ALL_MATCH_CATEGORIES.length
  );
  const activeCategoryBestStars: MasteryStarRating = getActivityMasteryStars(
    `matching_${activeCategory}`
  );

  const startRound = (cat: MatchingCategory, pairCount: 3 | 4 | 6 = difficulty) => {
    setActiveCategory(cat);
    setDifficulty(pairCount);
    const pool = MATCHING_DATABASE[cat].pairs;
    const shuffledPool = [...pool].sort(() => Math.random() - 0.5).slice(0, pairCount);
    setLeftItems(shuffledPool);
    setRightItems([...shuffledPool].sort(() => Math.random() - 0.5));
    setSelectedLeftId(null);
    setSelectedRightId(null);
    setWrongRightId(null);
    setMatchedIds([]);
    setMistakesCount(0);
    setStreak(0);
    setConsecutiveMisses(0);
    setHintPairId(null);
    setIsCompleted(false);
    setCurrentView('playing');

    if (cat === 'shadow') {
      speakText('Chalo shadow dhoondho! Left se rangin picture dabao aur right mein uski kaali parchhai milao!');
    } else {
      speakText(`Chalo jodi milao! ${MATCHING_DATABASE[cat].title}!`);
    }
  };

  const handleMatchingHint = () => {
    const nextItem = leftItems.find((item) => !matchedIds.includes(item.id));
    if (!nextItem) return;
    sounds.playCartoonChime();
    setHintPairId(nextItem.id);
    setConsecutiveMisses(0);
    speakText(`Dekho! ${nextItem.speakLeft} aur uski sahi jodi chamak rahi hai!`);
    window.setTimeout(() => {
      setHintPairId((cur) => (cur === nextItem.id ? null : cur));
    }, 2200);
  };

  const checkPairMatch = (leftId: string, rightId: string) => {
    const catMeta = MATCHING_DATABASE[activeCategory];
    if (leftId === rightId) {
      sounds.playGiggleChime();
      sounds.playPuzzleSnapCheer();
      const updated = [...matchedIds, leftId];
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setConsecutiveMisses(0);
      setHintPairId(null);
      setMatchedIds(updated);
      setJustMatchedId(leftId);
      window.setTimeout(() => {
        setJustMatchedId((cur) => (cur === leftId ? null : cur));
      }, 900);
      setSelectedLeftId(null);
      setSelectedRightId(null);
      setWrongRightId(null);

      try {
        confetti({ particleCount: 22, spread: 50, origin: { y: 0.68 } });
      } catch {}

      const matchedItem = leftItems.find((l) => l.id === leftId);
      const streakBonus = nextStreak >= 2 ? 1 : 0;
      if (activeCategory === 'shadow') {
        speakText(`Shabash! ${matchedItem?.speakLeft || 'Picture'} ki sahi parchhai mil gayi!`);
      } else if (leftId === 'tomato') {
        speakText('Wah! Laal Tomato hamare kitchen mein ek healthy veggie hai!');
      } else if (nextStreak >= 3) {
        speakText(`Wah! ${nextStreak} ki streak ban gayi! Bahut badiya!`);
      } else {
        speakText(`Bilkul sahi! ${matchedItem?.speakLeft || ''} match ho gaya!`);
      }

      onStarEarned(2 + streakBonus);

      if (updated.length === leftItems.length) {
        const earnedMastery = computeMatchingMasteryStars(mistakesCount);
        setRoundMasteryStars(earnedMastery);
        sounds.playMissionCompleteCheer();
        setIsCompleted(true);
        recordMissionProgress('win_matching', 1);

        const isReplay = replayCount > 0;
        const replayBonus = isReplay ? 5 : 0;
        const winBonus = (earnedMastery === 3 ? 8 : earnedMastery === 2 ? 6 : 5) + replayBonus;
        setReplayCount((r) => r + 1);
        onStarEarned(winBonus);

        recordActivityMastery(
          `matching_${activeCategory}`,
          'matching',
          catMeta.title,
          earnedMastery,
          { difficulty, mistakesCount }
        );

        try {
          confetti({ particleCount: 75, spread: 80, origin: { y: 0.6 } });
        } catch {}
        triggerCelebration({
          title: isReplay ? `Replay Bonus! (${earnedMastery}/3 ★)` : `Matching Won! (${earnedMastery}/3 ★)`,
          subtitle: isReplay
            ? `Wah champion! +5 Replay Bonus ke saath saari jodiyaan mil gayin!`
            : `Shabash! ${catMeta.title} ki saari jodiyaan sahi milayin!`,
          icon: '✨',
          stars: winBonus + 2,
        });
        speakText(
          isReplay
            ? `Wah champion! Replay bonus plus 5 stars ke saath saari jodiyaan mil gayin!`
            : `Shabash! Saari jodiyaan sahi mil gayin! Bahut badiya!`
        );
      }
    } else {
      sounds.playCartoonBoing();
      setStreak(0);
      setConsecutiveMisses((m) => m + 1);
      setMistakesCount((m) => m + 1);
      setWrongRightId(rightId);

      if (activeCategory === 'shadow') {
        const leftSelected = leftItems.find((l) => l.id === leftId);
        speakText(
          leftSelected
            ? `Ek aur try karo! ${leftSelected.speakLeft} ka shape dhyan se dekho!`
            : 'Ek aur try karo! Parchhai ka shape dhyan se dekho!'
        );
      } else {
        speakText('Ek aur try karo! Doosri jodi check karo!');
      }

      setTimeout(() => setWrongRightId(null), 1000);
    }
  };

  const handleLeftClick = (item: MatchItem) => {
    if (matchedIds.includes(item.id)) return;
    sounds.playTap();
    setWrongRightId(null);

    if (selectedRightId) {
      checkPairMatch(item.id, selectedRightId);
    } else {
      setSelectedLeftId(item.id);
      if (activeCategory === 'shadow') {
        speakText(`${item.speakLeft}! Chalo iski kaali parchhai dhoondho!`);
      } else {
        speakText(item.speakLeft);
      }
    }
  };

  const handleRightClick = (item: MatchItem) => {
    if (matchedIds.includes(item.id)) return;
    sounds.playTap();
    setWrongRightId(null);

    if (selectedLeftId) {
      checkPairMatch(selectedLeftId, item.id);
    } else {
      setSelectedRightId(item.id);
      if (activeCategory === 'shadow') {
        speakText('Parchhai chuni hai! Ab left se iski rangin picture dhoondho!');
      } else {
        speakText(item.speakRight || 'Left se sahi jodi chuno!');
      }
    }
  };

  const renderBoosterModal = () => (
    <RewardedAdModal
      isOpen={isRewardModalOpen}
      onClose={() => setIsRewardModalOpen(false)}
      onRewardEarned={(amount) => {
        onStarEarned(amount);
        speakText(`Yay! Plus ${amount} bonus stars and 2 times star booster unlocked!`);
      }}
      rewardTitle="+30 Bonus Stars & 10m 2× Stars"
      rewardStars={30}
      boostMinutes={10}
    />
  );

  // ==========================================
  // VIEW 1: FULL-SCREEN 8D CATEGORY MENU
  // ==========================================
  if (currentView === 'menu') {
    return (
      <div className="relative flex-1 w-full bg-gradient-to-br from-[#E2F3FF] via-[#EFF6FF] to-[#FFEAF6] text-[#263650] flex flex-col justify-between overflow-y-auto overflow-x-hidden select-none">
        <FloatingBackButton
          onBack={onBack}
          label="Home"
          rightSlot={
            <div className="flex items-center gap-1.5">
              {boostRemainingSec > 0 && (
                <div className="min-h-[44px] px-3 rounded-full bg-gradient-to-r from-amber-300 to-amber-400 border-2 border-white shadow-sm flex items-center gap-1 text-[11px] font-black text-amber-950 whitespace-nowrap tabular-nums">
                  <Zap className="w-3.5 h-3.5 fill-amber-950" />
                  <span>2× {Math.ceil(boostRemainingSec / 60)}m</span>
                </div>
              )}
              <div className="min-h-[44px] px-3 rounded-full bg-white border-2 border-sky-200 shadow-sm flex items-center gap-1.5 text-xs font-black text-slate-800 whitespace-nowrap tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                <span>
                  {matchingMasterySummary.earnedStars}/{matchingMasterySummary.maxStars} ★
                </span>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.93 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  sounds.playPop();
                  setIsRewardModalOpen(true);
                }}
                className="min-h-[44px] px-3 rounded-full bg-gradient-to-b from-[#FFE071] to-[#F59E0B] border-2 border-white shadow-[0_8px_20px_-8px_rgba(217,119,6,0.55)] flex items-center gap-1 text-xs font-black text-amber-950 cursor-pointer whitespace-nowrap"
                aria-label="Boost stars with short clip"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>+30 ★</span>
              </motion.button>
            </div>
          }
        />

        <div className="relative z-10 px-3.5 sm:px-6 pt-16 sm:pt-20 pb-5 max-w-5xl w-full mx-auto space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={BOUNCY_CARD_SPRING}
          >
            <GameHeroBanner
              imageSrc={arcadeMatchingPuppyBuddy}
              imageAlt="3D happy golden retriever puppy detective holding a magnifying glass"
              kicker="10 Match Worlds"
              title="Matching Game Studio"
              subtitle="Sahi jodi milao, Hint lo, streak banao aur replay stars jeeto!"
              voiceGuide="Chalo jodi milao! Sahi pictures aur shadows milao aur stars jeeto!"
              borderClassName="border-white"
            />
          </motion.div>

          {/* Frosted 8D Pairs Selector Strip */}
          <div className="ks-home-section-glass rounded-[24px] p-2.5 sm:px-4 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black text-slate-700 px-1">
              Difficulty:
            </span>
            <div className="grid grid-cols-3 gap-1.5 flex-1 sm:flex-initial">
              {([3, 4, 6] as const).map((cnt) => (
                <motion.button
                  key={cnt}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playTap();
                    setDifficulty(cnt);
                  }}
                  className={`min-h-[44px] px-3 py-1.5 rounded-xl font-black text-xs cursor-pointer border-b-[3px] whitespace-nowrap ${
                    difficulty === cnt
                      ? 'bg-gradient-to-b from-[#FFE071] to-[#F59E0B] text-amber-950 border-amber-700 shadow-xs'
                      : 'bg-white/90 text-slate-700 border-slate-300 hover:bg-white'
                  }`}
                >
                  {cnt} Pairs
                </motion.button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {SHOWCASE_FEATURED_CATEGORIES.map((catKey, idx) => {
              const cat = MATCHING_DATABASE[catKey];
              const isShadow = catKey === 'shadow';
              const catStars = getActivityMasteryStars(`matching_${catKey}`);

              return (
                <motion.button
                  key={catKey}
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...BOUNCY_CARD_SPRING, delay: idx * 0.03 }}
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => {
                    triggerMagicBurstFromElement(e.currentTarget, 'spark');
                    startRound(catKey, difficulty);
                  }}
                  className={`ui-8d-card-spring bg-white rounded-[26px] p-3.5 sm:p-4 border-2 border-b-4 border-sky-100 shadow-[0_14px_26px_-12px_rgba(37,59,105,0.2)] flex flex-col items-center text-center cursor-pointer relative overflow-hidden gap-1.5`}
                >
                  {isShadow && (
                    <span className="absolute top-2 right-2 bg-purple-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-xs">
                      POPULAR
                    </span>
                  )}

                  <div
                    className={`w-20 h-16 rounded-2xl ${cat.badgeBg} flex items-center justify-center gap-1.5 shadow-inner border border-white`}
                  >
                    {catKey === 'shadow' ? (
                      <div className="flex items-center gap-1">
                        <ShadowVectorArt id="elephant" isShadow={false} size={36} />
                        <span className="text-slate-400 text-xs">➔</span>
                        <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-300 flex items-center justify-center shadow-inner">
                          <ShadowVectorArt id="elephant" isShadow={true} size={28} />
                        </div>
                      </div>
                    ) : catKey === 'baby' ? (
                      <div className="flex items-center text-2xl gap-1">
                        <span>🐮</span>
                        <span className="text-xs text-slate-400">➔</span>
                        <span className="text-xl">🐄</span>
                      </div>
                    ) : catKey === 'home' ? (
                      <div className="flex items-center text-2xl gap-1">
                        <span>🐮</span>
                        <span className="text-xs text-slate-400">➔</span>
                        <span className="text-xl">🏡</span>
                      </div>
                    ) : catKey === 'upper_lower' ? (
                      <div className="flex items-center gap-1">
                        <span className="w-7 h-7 rounded-full bg-rose-500 text-white font-black text-sm flex items-center justify-center shadow-xs">
                          A
                        </span>
                        <span className="text-xs text-slate-400">➔</span>
                        <span className="w-7 h-7 rounded-full bg-sky-500 text-white font-black text-sm flex items-center justify-center shadow-xs">
                          a
                        </span>
                      </div>
                    ) : catKey === 'number_qty' ? (
                      <div className="flex items-center gap-1">
                        <span className="text-2xl font-black text-sky-600">3</span>
                        <span className="text-xs text-slate-400">➔</span>
                        <span className="text-sm">🍎🍎🍎</span>
                      </div>
                    ) : (
                      <div className="flex items-center text-2xl gap-1">
                        <span>🍎</span>
                        <span className="text-xs text-slate-400">+</span>
                        <span>🥕</span>
                      </div>
                    )}
                  </div>

                  <h3 className="text-sm sm:text-base font-black text-[#29354A] leading-tight">
                    {cat.title}
                  </h3>
                  <p className="text-[11px] font-bold text-slate-500 line-clamp-1">
                    {cat.subtitle}
                  </p>
                  <MasteryStars stars={catStars} size="xs" />
                </motion.button>
              );
            })}
          </div>

          {/* Additional Match Games Drawer */}
          <div className="ks-home-section-glass rounded-[26px] p-3 space-y-2.5">
            <span className="text-xs font-black text-slate-700 block text-center">
              More Educational Matching Worlds
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                ['shape_outline', 'object_color', 'vehicle_location', 'animal_sound'] as MatchingCategory[]
              ).map((catKey) => {
                const cat = MATCHING_DATABASE[catKey];
                const catStars = getActivityMasteryStars(`matching_${catKey}`);
                return (
                  <motion.button
                    key={catKey}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => startRound(catKey, difficulty)}
                    className="min-h-[56px] bg-white/90 hover:bg-white p-2.5 rounded-2xl border-2 border-b-3 border-white hover:border-sky-300 text-left flex items-center justify-between gap-2 cursor-pointer shadow-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xl shrink-0">
                        {catKey === 'shape_outline'
                          ? '🔺'
                          : catKey === 'object_color'
                          ? '🎨'
                          : catKey === 'vehicle_location'
                          ? '🚀'
                          : '🎵'}
                      </span>
                      <div className="min-w-0">
                        <span className="text-xs font-black text-slate-800 block truncate">
                          {cat.title}
                        </span>
                        <MasteryStars stars={catStars} size="xs" className="mt-0.5" />
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="pt-1">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => startRound(activeCategory, difficulty)}
              className="cartoon-btn-3d min-h-[50px] w-full max-w-md mx-auto py-2.5 px-5 rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 text-white font-black text-sm border-b-4 border-cyan-700 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shadow-md"
            >
              <span>Play {MATCHING_DATABASE[activeCategory].title}</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </motion.button>
          </div>

          <AdMobBanner className="mt-1" />
        </div>

        {renderBoosterModal()}
      </div>
    );
  }

  // ==========================================
  // VIEW 2: FULL-SCREEN 8D MATCHING GAMEPLAY BOARD
  // ==========================================
  const currentCategoryData = MATCHING_DATABASE[activeCategory];
  const isShadowMode = activeCategory === 'shadow';

  return (
    <div className="relative flex-1 w-full bg-gradient-to-br from-[#E2F3FF] via-[#EFF6FF] to-[#FFEAF6] text-[#263650] flex flex-col justify-between overflow-y-auto overflow-x-hidden select-none">
      <FloatingBackButton
        onBack={() => setCurrentView('menu')}
        label="Worlds"
        rightSlot={
          <div className="flex items-center gap-1.5">
            {boostRemainingSec > 0 && (
              <div className="min-h-[44px] px-3 rounded-full bg-gradient-to-r from-amber-300 to-amber-400 border-2 border-white shadow-sm flex items-center gap-1 text-[11px] font-black text-amber-950 whitespace-nowrap tabular-nums">
                <Zap className="w-3.5 h-3.5 fill-amber-950" />
                <span>2× {Math.ceil(boostRemainingSec / 60)}m</span>
              </div>
            )}
            <div className="min-h-[44px] px-3 rounded-full bg-white border-2 border-sky-200 shadow-sm flex items-center gap-1.5 text-xs font-black text-slate-800 whitespace-nowrap">
              <MasteryStars stars={activeCategoryBestStars} size="xs" />
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => startRound(activeCategory, difficulty)}
              className="min-h-[44px] px-3.5 rounded-full bg-white text-slate-800 border-2 border-sky-200 shadow-sm cursor-pointer flex items-center gap-1.5 text-xs font-black whitespace-nowrap"
              title="Shuffle cards"
            >
              <RotateCcw className="w-3.5 h-3.5 text-sky-600" />
              <span>Shuffle</span>
            </motion.button>
          </div>
        }
      />

      <div className="relative z-10 max-w-4xl w-full mx-auto px-3 sm:px-5 pt-16 sm:pt-20 pb-5 flex flex-col gap-3 flex-1 justify-between">
        {/* Frosted 8D Title & Pairs Control Strip */}
        <div className="ks-home-section-glass rounded-[26px] p-3 sm:px-4 space-y-2.5 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={arcadeMatchingPuppyBuddy}
                alt="Puppy detective buddy"
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border-2 border-sky-200 shrink-0 shadow-xs"
              />
              <h2 className="font-['Fredoka'] text-base sm:text-xl font-bold text-[#24324D] truncate">
                {currentCategoryData.title}
              </h2>
              <button
                type="button"
                onClick={() => {
                  if (isShadowMode) {
                    speakText('Shadow Matching! Left se rangin picture dabao, phir right mein uski parchhai milao!');
                  } else {
                    speakText(`Chalo ${currentCategoryData.title} milao!`);
                  }
                }}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-700 flex items-center justify-center cursor-pointer"
                title="Hear instructions"
                aria-label="Hear game instructions"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-black tabular-nums">
              <span className="flex items-center gap-1 bg-amber-100 text-amber-950 border border-amber-300 px-2.5 py-1.5 rounded-xl">
                <Flame className="w-3.5 h-3.5 text-orange-600 fill-orange-500" />
                {streak}
              </span>
              <span className="text-emerald-800 bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-xl flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                <span>
                  {matchedIds.length} / {leftItems.length}
                </span>
              </span>
              <button
                type="button"
                onClick={handleMatchingHint}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl font-black text-xs inline-flex items-center gap-1 cursor-pointer border-b-2 transition-all ${
                  consecutiveMisses >= 2
                    ? 'bg-amber-400 text-amber-950 border-amber-600 ring-4 ring-amber-200 animate-pulse'
                    : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Hint</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-slate-600 mr-0.5">Pairs:</span>
              {([3, 4, 6] as const).map((cnt) => (
                <motion.button
                  key={cnt}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => startRound(activeCategory, cnt)}
                  className={`min-h-[40px] px-3 py-1 rounded-xl font-black text-xs cursor-pointer border-b-2 whitespace-nowrap ${
                    difficulty === cnt
                      ? 'bg-[#FFD65A] text-amber-950 border-amber-600 shadow-xs'
                      : 'bg-white/90 text-slate-700 border-slate-200 hover:bg-white'
                  }`}
                >
                  {cnt} Pairs
                </motion.button>
              ))}
            </div>

            <button
              type="button"
              onClick={onBack}
              className="min-h-[40px] px-3 rounded-xl bg-white/90 hover:bg-white text-slate-700 border border-slate-200 text-xs font-black flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Exit to Home</span>
            </button>
          </div>
        </div>

        {/* Main Solid High-Contrast Matching Game Board */}
        <div className="flex-1 w-full flex flex-col justify-center">
          <div className="ui-8d-card-spring bg-white rounded-[30px] p-3.5 sm:p-6 border-2 border-sky-100 shadow-[0_18px_36px_-14px_rgba(37,59,105,0.2)] relative">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {/* Left Column Items */}
              <div className="space-y-2.5">
                <span className="text-[11px] font-black text-slate-500 block text-center">
                  1. Tap picture
                </span>
                {leftItems.map((item) => {
                  const isMatched = matchedIds.includes(item.id);
                  const isSelected = selectedLeftId === item.id;
                  const isJustMatched = justMatchedId === item.id;
                  const isHinted = hintPairId === item.id && !isMatched;

                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileTap={!isMatched ? { scale: 0.95 } : undefined}
                      transition={BOUNCY_TAP_SPRING}
                      onClick={() => handleLeftClick(item)}
                      disabled={isMatched}
                      className={`relative w-full min-h-[60px] p-2.5 rounded-2xl border-2 border-b-4 flex items-center gap-2 cursor-pointer transition-colors ${
                        isJustMatched
                          ? 'bg-emerald-100 border-emerald-500 ring-4 ring-emerald-300 sticker-spring-in'
                          : isMatched
                          ? 'bg-emerald-50 border-emerald-300 opacity-75 cursor-not-allowed'
                          : isHinted
                          ? 'bg-amber-100 text-amber-950 border-amber-400 ring-4 ring-amber-300 shadow-md animate-pulse'
                          : isSelected
                          ? 'bg-[#54C8F5] text-white border-[#2998c3] ring-4 ring-sky-200 shadow-md'
                          : 'bg-white border-slate-200 hover:border-[#54C8F5] text-slate-800 shadow-xs'
                      }`}
                    >
                      {isShadowMode ? (
                        <span className="w-12 h-12 rounded-xl bg-amber-50 border-2 border-amber-300 shadow-xs flex items-center justify-center shrink-0">
                          <ShadowVectorArt id={item.leftIcon} isShadow={false} size={36} />
                        </span>
                      ) : (
                        <span className="text-2xl sm:text-3xl shrink-0">{item.leftIcon}</span>
                      )}

                      <span className="text-xs sm:text-sm font-black truncate">{item.leftText}</span>
                      {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600 ml-auto shrink-0" />}
                      {isJustMatched && (
                        <span className="absolute -top-2.5 right-2 bg-amber-400 text-amber-950 text-[10px] font-black px-2 py-0.5 rounded-full border border-white shadow animate-bounce">
                          ✨ +2 ⭐
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* Right Column Items */}
              <div className="space-y-2.5">
                <span className="text-[11px] font-black text-slate-500 block text-center">
                  2. Find {isShadowMode ? 'shadow' : 'match'}
                </span>
                {rightItems.map((item) => {
                  const isMatched = matchedIds.includes(item.id);
                  const isSelected = selectedRightId === item.id;
                  const isWrong = wrongRightId === item.id;
                  const isJustMatched = justMatchedId === item.id;
                  const isHinted = hintPairId === item.id && !isMatched;

                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileTap={!isMatched ? { scale: 0.95 } : undefined}
                      transition={BOUNCY_TAP_SPRING}
                      onClick={() => handleRightClick(item)}
                      disabled={isMatched}
                      className={`relative w-full min-h-[60px] p-2.5 rounded-2xl border-2 border-b-4 flex items-center gap-2 cursor-pointer transition-colors ${
                        isWrong
                          ? 'bg-rose-500 text-white border-rose-700 animate-shake ring-4 ring-rose-200'
                          : isJustMatched
                          ? 'bg-emerald-100 border-emerald-500 ring-4 ring-emerald-300 sticker-spring-in'
                          : isMatched
                          ? 'bg-emerald-50 border-emerald-300 opacity-90 cursor-not-allowed'
                          : isHinted
                          ? 'bg-amber-100 text-amber-950 border-amber-400 ring-4 ring-amber-300 shadow-md animate-pulse'
                          : isSelected
                          ? 'bg-[#B9A2FF] text-white border-[#8b5cf6] ring-4 ring-purple-200 shadow-md'
                          : 'bg-white border-slate-200 hover:border-[#54C8F5] text-slate-800 shadow-xs'
                      }`}
                    >
                      {isShadowMode ? (
                        <span
                          className={`w-12 h-12 rounded-xl border-2 shadow-inner flex items-center justify-center shrink-0 transition-all ${
                            isMatched
                              ? 'bg-emerald-100 border-emerald-400'
                              : isSelected
                              ? 'bg-purple-100 border-purple-400'
                              : 'bg-slate-100 border-slate-300'
                          }`}
                        >
                          <ShadowVectorArt
                            id={item.rightIcon}
                            isShadow={!isMatched}
                            size={36}
                          />
                        </span>
                      ) : (
                        <span className="text-2xl sm:text-3xl shrink-0">{item.rightIcon}</span>
                      )}

                      <span className="text-xs sm:text-sm font-black truncate">
                        {isShadowMode
                          ? isMatched
                            ? `${item.speakLeft} Shadow`
                            : 'Find Shadow'
                          : item.rightText}
                      </span>

                      {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600 ml-auto shrink-0" />}
                      {isJustMatched && (
                        <span className="absolute -top-2 right-2 text-base animate-ping pointer-events-none">
                          ✨
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Crisp Victory Modal Overlay */}
            {isCompleted && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={BOUNCY_CARD_SPRING}
                className="absolute inset-0 bg-white/98 rounded-[30px] p-5 flex flex-col items-center justify-center text-center space-y-2.5 z-30"
              >
                <img
                  src={arcadeMatchingPuppyBuddy}
                  alt="Puppy detective celebrating"
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border-3 border-sky-300 shadow-md"
                />
                <MasteryStars stars={roundMasteryStars} size="lg" animated showLabel />

                <h3 className="font-['Fredoka'] text-2xl font-bold text-[#29354A]">
                  Shabash! Saari Jodiyaan Mil Gayin!
                </h3>

                <p className="text-xs font-bold text-slate-600">
                  {leftItems.length} pairs in {currentCategoryData.title} · {mistakesCount} misses
                </p>
                {replayCount > 0 && (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-black">
                    🔁 Play Again · +5 ★ Replay Bonus!
                  </span>
                )}

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={() => {
                    sounds.playPop();
                    setIsRewardModalOpen(true);
                  }}
                  className="min-h-[44px] w-full max-w-[260px] px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-400 text-amber-950 font-black text-xs border-2 border-b-4 border-amber-600 shadow-sm cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Watch 5s Clip · +30 ★ &amp; 2× Stars</span>
                </motion.button>

                <div className="flex items-center gap-2.5 pt-1">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => startRound(activeCategory, difficulty)}
                    className="min-h-[46px] px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs border-2 border-b-4 border-slate-300 cursor-pointer whitespace-nowrap"
                  >
                    Play Again
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={() => {
                      const nextCat =
                        ALL_MATCH_CATEGORIES[
                          (ALL_MATCH_CATEGORIES.indexOf(activeCategory) + 1) %
                            ALL_MATCH_CATEGORIES.length
                        ];
                      startRound(nextCat, difficulty);
                    }}
                    className="min-h-[46px] px-5 py-2 rounded-2xl bg-gradient-to-b from-sky-400 to-cyan-600 text-white font-black text-xs shadow-sm border-2 border-b-4 border-cyan-800 cursor-pointer flex items-center gap-1 whitespace-nowrap"
                  >
                    <span>Next Game</span>
                    <ChevronRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Frosted 8D Bottom Prev / Next Matching Game Bar */}
        <div className="ks-home-section-glass p-2.5 rounded-[26px] shrink-0 space-y-2">
          <div className="flex items-center justify-between px-2 text-xs font-black text-slate-800">
            <span className="truncate">{currentCategoryData.title}</span>
            <span className="tabular-nums text-slate-600">
              {ALL_MATCH_CATEGORIES.indexOf(activeCategory) + 1} / {ALL_MATCH_CATEGORIES.length}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                const idx = ALL_MATCH_CATEGORIES.indexOf(activeCategory);
                const prevCat =
                  ALL_MATCH_CATEGORIES[idx > 0 ? idx - 1 : ALL_MATCH_CATEGORIES.length - 1];
                sounds.playPop();
                startRound(prevCat, difficulty);
              }}
              className="min-h-[48px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-2xl bg-white/95 hover:bg-sky-50 text-sky-950 text-xs sm:text-sm font-black border-2 border-b-4 border-sky-200 cursor-pointer whitespace-nowrap shadow-xs"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span>Prev Game</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                const idx = ALL_MATCH_CATEGORIES.indexOf(activeCategory);
                const nextCat =
                  ALL_MATCH_CATEGORIES[(idx + 1) % ALL_MATCH_CATEGORIES.length];
                sounds.playPop();
                startRound(nextCat, difficulty);
              }}
              className="min-h-[48px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-2xl bg-gradient-to-b from-sky-400 to-cyan-600 hover:brightness-105 text-white text-xs sm:text-sm font-black border-2 border-b-4 border-cyan-800 cursor-pointer whitespace-nowrap shadow-sm"
            >
              <span>Next Game</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </motion.button>
          </div>
        </div>

        <AdMobBanner className="mt-1" />
      </div>

      {renderBoosterModal()}
    </div>
  );
};

