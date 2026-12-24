import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  Trophy,
  ChevronRight,
  ChevronLeft,
  Volume2,
  HelpCircle,
  Star,
  Grid,
} from 'lucide-react';
import { markActivityCompleted } from '../services/progressDatabase';
import { recordMissionProgress } from '../services/storage';
import { sounds, speakText } from '../services/soundEffects';
import { triggerCelebration } from '../components/ConfettiExplosion';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import matchingGameHeroPromax from '../assets/images/matching_game_hero_promax_1798030794168.jpg';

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

export const MatchingGameScreen: React.FC<MatchingGameScreenProps> = ({
  onStarEarned,
}) => {
  const [currentView, setCurrentView] = useState<'menu' | 'playing'>('menu');
  const [activeCategory, setActiveCategory] = useState<MatchingCategory>('shadow');
  const [difficulty, setDifficulty] = useState<3 | 4 | 6>(4); // Easy: 3, Med: 4, Hard: 6
  const [leftItems, setLeftItems] = useState<MatchItem[]>([]);
  const [rightItems, setRightItems] = useState<MatchItem[]>([]);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [justMatchedId, setJustMatchedId] = useState<string | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [wrongRightId, setWrongRightId] = useState<string | null>(null);

  // Initialize round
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
    setIsCompleted(false);
    setCurrentView('playing');

    if (cat === 'shadow') {
      speakText('Shadow Matching! Tap any colorful picture or dark silhouette to make a match!');
    } else {
      speakText(`Match ${MATCHING_DATABASE[cat].title}!`);
    }
  };

  // Check a match attempt between left and right ids
  const checkPairMatch = (leftId: string, rightId: string) => {
    if (leftId === rightId) {
      // Correct Match!
      sounds.playGiggleChime();
      sounds.playPuzzleSnapCheer();
      const updated = [...matchedIds, leftId];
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
      if (activeCategory === 'shadow') {
        speakText(`Super! You matched the ${matchedItem?.speakLeft || 'picture'} with its shadow!`);
      } else if (leftId === 'tomato') {
        speakText('Yes! Fresh Tomato is a healthy, delicious vegetable in our kitchen!');
      } else {
        speakText(`Yes! ${matchedItem?.speakLeft || ''} matches!`);
      }

      onStarEarned(2);

      if (updated.length === leftItems.length) {
        // Round Completed
        sounds.playMissionCompleteCheer();
        setIsCompleted(true);
        recordMissionProgress('win_matching', 1);
        onStarEarned(5);
        try {
          confetti({ particleCount: 75, spread: 80, origin: { y: 0.6 } });
        } catch {}
        triggerCelebration({
          title: `Matching Round Won!`,
          subtitle: `Splendid! You matched all items in ${currentCategoryData.title}!`,
          icon: '✨',
          stars: 7,
        });
      }
    } else {
      // Gentle incorrect feedback
      sounds.playCartoonBoing();
      setWrongRightId(rightId);

      if (activeCategory === 'shadow') {
        const leftSelected = leftItems.find((l) => l.id === leftId);
        speakText(
          leftSelected
            ? `That's a different shadow! Look closely at the shape of the ${leftSelected.speakLeft}!`
            : "Look closely at the silhouette's shape and try again!"
        );
      } else {
        speakText('Oops! Not quite that one. Try another match!');
      }

      setTimeout(() => setWrongRightId(null), 1000);
    }
  };

  // Handle Left Tap
  const handleLeftClick = (item: MatchItem) => {
    if (matchedIds.includes(item.id)) return;
    sounds.playTap();
    setWrongRightId(null);

    if (selectedRightId) {
      // User tapped right shadow first, now tapped left item!
      checkPairMatch(item.id, selectedRightId);
    } else {
      setSelectedLeftId(item.id);
      if (activeCategory === 'shadow') {
        speakText(`${item.speakLeft}! Can you find its dark shadow?`);
      } else {
        speakText(item.speakLeft);
      }
    }
  };

  // Handle Right Tap
  const handleRightClick = (item: MatchItem) => {
    if (matchedIds.includes(item.id)) return;
    sounds.playTap();
    setWrongRightId(null);

    if (selectedLeftId) {
      // User tapped left item first, now tapped right item!
      checkPairMatch(selectedLeftId, item.id);
    } else {
      // User tapped right item first! Select right and prompt for left
      setSelectedRightId(item.id);
      if (activeCategory === 'shadow') {
        speakText('You tapped this shadow! Can you find its colorful picture on the left?');
      } else {
        speakText(item.speakRight || 'Find the matching item on the left!');
      }
    }
  };

  // ==========================================
  // VIEW 1: CATEGORY SELECTION MENU (EXACT PHOTO LAYOUT)
  // ==========================================
  if (currentView === 'menu') {
    return (
      <div className="flex-1 w-full ui-8d-canvas text-[#263650] flex flex-col justify-between overflow-y-auto select-none">
        {/* 6 Showcase Feature Cards Grid */}
        <div className="p-4 sm:p-6 max-w-5xl w-full mx-auto space-y-5">
          <GameHeroBanner
            imageSrc={matchingGameHeroPromax}
            imageAlt="3D smiling golden puppy and duckling matching glossy picture cards"
            kicker="10 Fun Match Worlds"
            title="Matching Game Studio"
            subtitle="Sahi jodi milao aur stars jeeto — match animals, shadows, fruits & more!"
            voiceGuide="Matching Game Studio! Sahi jodi milao aur golden stars jeeto!"
            borderClassName="border-[#B5D7FF]"
          />

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {SHOWCASE_FEATURED_CATEGORIES.map((catKey) => {
              const cat = MATCHING_DATABASE[catKey];
              const isShadow = catKey === 'shadow';

              return (
                <button
                  key={catKey}
                  onClick={() => startRound(catKey, 4)}
                  className={`cartoon-btn-3d bg-white rounded-3xl p-3 sm:p-4 border-4 ${cat.borderColor} shadow-md flex flex-col items-center text-center cursor-pointer hover:scale-102 transition-all relative overflow-hidden group`}
                >
                  {/* Decorative corner tag for Shadow */}
                  {isShadow && (
                    <span className="absolute top-1.5 right-1.5 bg-purple-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-xs">
                      HOT ⭐
                    </span>
                  )}

                  {/* Card Icon Art Preview */}
                  <div className={`w-20 h-16 rounded-2xl ${cat.badgeBg} flex items-center justify-center gap-1.5 mb-2 shadow-inner border border-slate-200/60`}>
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
                      /* fruit_name */
                      <div className="flex items-center text-2xl gap-1">
                        <span>🍎</span>
                        <span className="text-xs text-slate-400">+</span>
                        <span>🥕</span>
                      </div>
                    )}
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-sm sm:text-base font-black text-[#29354A] leading-tight mb-0.5">
                    {cat.title}
                  </h3>
                  <p className="text-[10px] sm:text-xs font-bold text-slate-500 line-clamp-1">
                    {cat.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Additional Match Games Drawer */}
          <div className="pt-2">
            <span className="text-xs font-black text-slate-600 block text-center mb-2">
              More Educational Matching:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['shape_outline', 'object_color', 'vehicle_location', 'animal_sound'] as MatchingCategory[]).map(
                (catKey) => {
                  const cat = MATCHING_DATABASE[catKey];
                  return (
                    <button
                      key={catKey}
                      onClick={() => startRound(catKey, 4)}
                      className="cartoon-btn-3d bg-white p-2.5 rounded-2xl border-2 border-slate-200 hover:border-sky-400 text-left flex items-center gap-2 cursor-pointer shadow-xs"
                    >
                      <span className="text-xl">
                        {catKey === 'shape_outline'
                          ? '🔺'
                          : catKey === 'object_color'
                          ? '🎨'
                          : catKey === 'vehicle_location'
                          ? '🚀'
                          : '🎵'}
                      </span>
                      <span className="text-xs font-black text-slate-800 truncate">
                        {cat.title}
                      </span>
                    </button>
                  );
                }
              )}
            </div>
          </div>
        </div>

        {/* Bottom Start / Next Game CTA */}
        <div className="p-3 sm:p-5 max-w-5xl w-full mx-auto">
          <button
            type="button"
            onClick={() => startRound(activeCategory, difficulty)}
            className="cartoon-btn-3d min-h-[48px] w-full max-w-md mx-auto py-2.5 px-5 rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 text-white font-black text-sm border-b-3 border-cyan-700 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span>Play {MATCHING_DATABASE[activeCategory].title}</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW 2: INTERACTIVE MATCHING GAMEPLAY BOARD
  // ==========================================
  const currentCategoryData = MATCHING_DATABASE[activeCategory];
  const isShadowMode = activeCategory === 'shadow';

  return (
    <div className="flex-1 w-full ui-8d-canvas text-[#263650] p-3 sm:p-5 flex flex-col justify-between overflow-y-auto select-none">
      {/* Sub-view Bar for Gameplay */}
      <div className="flex items-center justify-between max-w-4xl w-full mx-auto pb-2 border-b-2 border-slate-200">
        <button
          onClick={() => setCurrentView('menu')}
          className="cartoon-btn-3d px-3 py-1.5 rounded-2xl bg-white text-slate-800 border-2 border-slate-200 shadow-xs cursor-pointer flex items-center gap-1.5 text-xs font-black"
        >
          <ArrowLeft className="w-4 h-4 text-slate-700" />
          <span>All Match Games</span>
        </button>

        <div className="flex items-center gap-1.5 bg-white px-3 py-1 rounded-2xl border-2 border-[#54C8F5] shadow-xs">
          <span className="text-xs font-black text-slate-800">
            {currentCategoryData.title}
          </span>
          <button
            onClick={() => {
              if (isShadowMode) {
                speakText('Shadow Matching! Tap a colorful picture on the left, then find its dark silhouette on the right!');
              } else {
                speakText(`Match ${currentCategoryData.title}!`);
              }
            }}
            className="p-0.5 rounded-lg text-sky-600 hover:bg-sky-50"
            title="Hear instructions"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          onClick={() => startRound(activeCategory, difficulty)}
          className="cartoon-btn-3d p-1.5 px-2.5 rounded-xl bg-white text-slate-700 border-2 border-slate-200 shadow-xs cursor-pointer flex items-center gap-1 text-xs font-bold"
          title="Shuffle cards"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
          <span>Shuffle</span>
        </button>
      </div>

      {/* Category Cycling Navigation Bar */}
      <div className="w-full max-w-4xl mx-auto mt-2 flex items-center justify-between gap-2 bg-white/90 p-2 rounded-2xl border-2 border-[#54C8F5] shadow-xs">
        <button
          onClick={() => {
            const keys = Object.keys(MATCHING_DATABASE) as MatchingCategory[];
            const idx = keys.indexOf(activeCategory);
            const prevCat = keys[idx > 0 ? idx - 1 : keys.length - 1];
            startRound(prevCat, difficulty);
          }}
          className="cartoon-btn-3d flex items-center gap-1 px-2.5 py-1 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 text-xs font-black border border-sky-300 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>◀ Prev Game</span>
        </button>

        <span className="text-xs font-black text-slate-800 truncate">
          {currentCategoryData.title}
        </span>

        <button
          onClick={() => {
            const keys = Object.keys(MATCHING_DATABASE) as MatchingCategory[];
            const idx = keys.indexOf(activeCategory);
            const nextCat = keys[(idx + 1) % keys.length];
            startRound(nextCat, difficulty);
          }}
          className="cartoon-btn-3d flex items-center gap-1 px-2.5 py-1 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-black border border-sky-600 cursor-pointer"
        >
          <span>Next Game ▶</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Difficulty & Status Bar */}
      <div className="flex items-center justify-between max-w-4xl w-full mx-auto my-2 px-1">
        <div className="flex items-center gap-1">
          <span className="text-xs font-black text-slate-500 mr-1">Pairs:</span>
          {[3, 4, 6].map((cnt) => (
            <button
              key={cnt}
              onClick={() => startRound(activeCategory, cnt as 3 | 4 | 6)}
              className={`cartoon-btn-3d px-2.5 py-1 rounded-xl font-black text-xs cursor-pointer ${
                difficulty === cnt
                  ? 'bg-[#FFD65A] text-amber-950 shadow-xs border-b-2 border-amber-600'
                  : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              {cnt} Pairs
            </button>
          ))}
        </div>

        <div className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1 tabular-nums">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
          <span>
            {matchedIds.length} / {leftItems.length}
          </span>
        </div>
      </div>

      {/* Main Matching Game Board */}
      <div className="flex-1 max-w-4xl w-full mx-auto flex flex-col justify-center my-1">
        <div className="bg-white rounded-3xl p-4 sm:p-6 border-4 border-[#54C8F5] shadow-xl relative">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {/* Left Column Items */}
            <div className="space-y-2">
              <span className="text-[11px] font-black text-slate-400 block text-center mb-1">
                1. Tap picture:
              </span>
              {leftItems.map((item) => {
                const isMatched = matchedIds.includes(item.id);
                const isSelected = selectedLeftId === item.id;
                const isJustMatched = justMatchedId === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleLeftClick(item)}
                    disabled={isMatched}
                    className={`cartoon-btn-3d relative w-full p-2.5 rounded-2xl border-2 flex items-center gap-2 cursor-pointer transition-all ${
                      isJustMatched
                        ? 'bg-emerald-100 border-emerald-500 ring-4 ring-emerald-300 sticker-spring-in'
                        : isMatched
                        ? 'bg-emerald-50 border-emerald-300 opacity-70 cursor-not-allowed'
                        : isSelected
                        ? 'bg-[#54C8F5] text-white border-[#2998c3] ring-4 ring-sky-200 scale-102 shadow-md'
                        : 'bg-white border-slate-200 hover:border-[#54C8F5] text-slate-800'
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
                        ✨ Match! +2 ⭐
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Column Items */}
            <div className="space-y-2">
              <span className="text-[11px] font-black text-slate-400 block text-center mb-1">
                2. Find {isShadowMode ? 'shadow' : 'match'}:
              </span>
              {rightItems.map((item) => {
                const isMatched = matchedIds.includes(item.id);
                const isSelected = selectedRightId === item.id;
                const isWrong = wrongRightId === item.id;
                const isJustMatched = justMatchedId === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleRightClick(item)}
                    disabled={isMatched}
                    className={`cartoon-btn-3d relative w-full p-2.5 rounded-2xl border-2 flex items-center gap-2 cursor-pointer transition-all ${
                      isWrong
                        ? 'bg-rose-500 text-white border-rose-700 animate-shake ring-4 ring-rose-200'
                        : isJustMatched
                        ? 'bg-emerald-100 border-emerald-500 ring-4 ring-emerald-300 sticker-spring-in'
                        : isMatched
                        ? 'bg-emerald-50 border-emerald-300 opacity-90 cursor-not-allowed'
                        : isSelected
                        ? 'bg-[#B9A2FF] text-white border-[#8b5cf6] ring-4 ring-purple-200 scale-102 shadow-md'
                        : 'bg-white border-slate-200 hover:border-[#54C8F5] text-slate-800'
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
                        {/* If matched: reveals full color art! If playing: renders true solid crisp silhouette */}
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
                      {isShadowMode ? (isMatched ? `${item.speakLeft} Shadow` : 'Find Shadow') : item.rightText}
                    </span>

                    {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600 ml-auto shrink-0" />}
                    {isJustMatched && (
                      <span className="absolute -top-2 right-2 text-base animate-ping pointer-events-none">
                        ✨
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Victory Modal Overlay */}
          {isCompleted && (
            <div className="absolute inset-0 bg-white/95 rounded-3xl p-6 flex flex-col items-center justify-center text-center space-y-3 z-30 animate-in zoom-in-75 duration-200">
              <div className="w-16 h-16 rounded-3xl bg-[#FFD65A] text-amber-950 flex items-center justify-center text-3xl shadow-lg animate-bounce border-2 border-amber-500">
                🏆
              </div>

              <h3 className="text-xl font-black text-[#29354A]">
                All Pairs Matched!
              </h3>

              <p className="text-xs font-semibold text-slate-600">
                You matched all {leftItems.length} pairs of {currentCategoryData.title}!
              </p>

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => startRound(activeCategory, difficulty)}
                  className="cartoon-btn-3d px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs cursor-pointer"
                >
                  Play Again
                </button>

                <button
                  onClick={() => {
                    const keys = Object.keys(MATCHING_DATABASE) as MatchingCategory[];
                    const nextCat = keys[(keys.indexOf(activeCategory) + 1) % keys.length];
                    startRound(nextCat, difficulty);
                  }}
                  className="cartoon-btn-3d px-5 py-2.5 rounded-2xl bg-cyan-500 hover:bg-cyan-600 text-white font-black text-xs shadow-xs border-b-2 border-cyan-700 cursor-pointer flex items-center gap-1"
                >
                  <span>Next Game</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Persistent Bottom Prev / Next Matching Game Bar */}
      <div className="w-full max-w-4xl mx-auto mt-2 bg-white/95 p-2 rounded-3xl border-2 border-[#54C8F5] shadow-xs flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            const keys = Object.keys(MATCHING_DATABASE) as MatchingCategory[];
            const idx = keys.indexOf(activeCategory);
            const prevCat = keys[idx > 0 ? idx - 1 : keys.length - 1];
            sounds.playPop();
            startRound(prevCat, difficulty);
          }}
          className="cartoon-btn-3d min-h-[44px] flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-2xl bg-sky-50 hover:bg-sky-100 text-sky-900 text-xs font-black border-b-2 border-sky-300 cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>Prev Game</span>
        </button>

        <span className="text-xs font-black text-slate-700 px-1 truncate whitespace-nowrap">
          {(Object.keys(MATCHING_DATABASE) as MatchingCategory[]).indexOf(activeCategory) + 1} / {Object.keys(MATCHING_DATABASE).length}
        </span>

        <button
          type="button"
          onClick={() => {
            const keys = Object.keys(MATCHING_DATABASE) as MatchingCategory[];
            const idx = keys.indexOf(activeCategory);
            const nextCat = keys[(idx + 1) % keys.length];
            sounds.playPop();
            startRound(nextCat, difficulty);
          }}
          className="cartoon-btn-3d min-h-[44px] flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-black border-b-2 border-sky-700 cursor-pointer whitespace-nowrap"
        >
          <span>Next Game</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
      <AdMobBanner className="mt-2" />
    </div>
  );
};
