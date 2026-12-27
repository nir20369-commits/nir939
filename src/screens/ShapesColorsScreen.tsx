import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  BOUNCY_CARD_SPRING,
  BOUNCY_TAP_SPRING,
} from '../components/SpringMotion';
import { triggerMagicBurstFromElement } from '../components/MagicSpellBurst';
import {
  Volume2,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  Shapes,
  Palette,
  FlaskConical,
  HelpCircle,
  PenTool,
  Check,
  Star,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { markActivityCompleted } from '../services/progressDatabase';
import { sounds, speakText } from '../services/soundEffects';
import { triggerCelebration } from '../components/ConfettiExplosion';
import { AdMobBanner } from '../components/AdMobBanner';
import { GameHeroBanner } from '../components/GameHeroBanner';
import shapesColorsHeroPromax from '../assets/images/shapes_colors_hero_promax_1798030792209.jpg';

interface ShapesColorsScreenProps {
  onBack: () => void;
  onStarEarned: (count: number) => void;
}

// 17 Complete Shapes (Basic & Advanced)
interface ShapeData {
  id: string;
  name: string;
  category: '2D' | '3D';
  colorName: string;
  colorHex: string;
  description: string;
  realWorldExample: string;
  exampleIcon: string;
  renderVisual: (color: string) => React.ReactNode;
}

const ALL_17_SHAPES: ShapeData[] = [
  {
    id: 'circle',
    name: 'Circle',
    category: '2D',
    colorName: 'Red',
    colorHex: '#ef4444',
    description: 'Round and smooth with no straight sides or corners.',
    realWorldExample: 'A rolling bicycle wheel or tasty pizza!',
    exampleIcon: '🍕',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <circle cx="50" cy="50" r="42" fill={c} stroke="#1e293b" strokeWidth="4" />
        <circle cx="38" cy="45" r="4" fill="#1e293b" />
        <circle cx="62" cy="45" r="4" fill="#1e293b" />
        <path d="M38,60 Q50,72 62,60" fill="none" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'square',
    name: 'Square',
    category: '2D',
    colorName: 'Blue',
    colorHex: '#3b82f6',
    description: '4 equal straight sides and 4 square corners.',
    realWorldExample: 'A board game box or picture frame!',
    exampleIcon: '📦',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <rect x="14" y="14" width="72" height="72" rx="10" fill={c} stroke="#1e293b" strokeWidth="4" />
        <circle cx="38" cy="45" r="4" fill="#1e293b" />
        <circle cx="62" cy="45" r="4" fill="#1e293b" />
        <path d="M38,60 Q50,72 62,60" fill="none" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'triangle',
    name: 'Triangle',
    category: '2D',
    colorName: 'Orange',
    colorHex: '#f97316',
    description: '3 straight sides and 3 pointy corners.',
    realWorldExample: 'A crunchy tortilla chip or slice of pie!',
    exampleIcon: '📐',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <polygon points="50,12 88,85 12,85" fill={c} stroke="#1e293b" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="42" cy="55" r="3.5" fill="#1e293b" />
        <circle cx="58" cy="55" r="3.5" fill="#1e293b" />
        <path d="M44,68 Q50,74 56,68" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'rectangle',
    name: 'Rectangle',
    category: '2D',
    colorName: 'Green',
    colorHex: '#22c55e',
    description: '2 long sides and 2 short sides with 4 corners.',
    realWorldExample: 'A classroom door or smartphone!',
    exampleIcon: '🚪',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <rect x="8" y="24" width="84" height="52" rx="8" fill={c} stroke="#1e293b" strokeWidth="4" />
        <circle cx="40" cy="46" r="3.5" fill="#1e293b" />
        <circle cx="60" cy="46" r="3.5" fill="#1e293b" />
        <path d="M42,58 Q50,66 58,58" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'oval',
    name: 'Oval',
    category: '2D',
    colorName: 'Purple',
    colorHex: '#a855f7',
    description: 'An elongated round shape like a stretched circle.',
    realWorldExample: 'A fresh bird egg or shiny mirror!',
    exampleIcon: '🥚',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <ellipse cx="50" cy="50" rx="36" ry="46" fill={c} stroke="#1e293b" strokeWidth="4" />
        <circle cx="42" cy="45" r="3.5" fill="#1e293b" />
        <circle cx="58" cy="45" r="3.5" fill="#1e293b" />
        <path d="M44,60 Q50,68 56,60" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'star',
    name: 'Star',
    category: '2D',
    colorName: 'Yellow',
    colorHex: '#eab308',
    description: '5 sparkling points shining bright.',
    realWorldExample: 'Twinkling stars in the night sky!',
    exampleIcon: '⭐',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <polygon points="50,8 63,35 93,39 71,60 76,90 50,75 24,90 29,60 7,39 37,35" fill={c} stroke="#1e293b" strokeWidth="3.5" strokeLinejoin="round" />
        <circle cx="43" cy="50" r="3" fill="#1e293b" />
        <circle cx="57" cy="50" r="3" fill="#1e293b" />
        <path d="M44,60 Q50,66 56,60" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'heart',
    name: 'Heart',
    category: '2D',
    colorName: 'Pink',
    colorHex: '#ec4899',
    description: 'A loving shape with two curves and a bottom point.',
    realWorldExample: 'A loving Valentine card!',
    exampleIcon: '💖',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <path d="M50,85 C20,60 10,40 10,25 C10,12 22,5 34,5 C42,5 48,10 50,16 C52,10 58,5 66,5 C78,5 90,12 90,25 C90,40 80,60 50,85 Z" fill={c} stroke="#1e293b" strokeWidth="4" />
        <circle cx="36" cy="35" r="3.5" fill="#1e293b" />
        <circle cx="64" cy="35" r="3.5" fill="#1e293b" />
        <path d="M42,50 Q50,58 58,50" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'diamond',
    name: 'Diamond',
    category: '2D',
    colorName: 'Cyan',
    colorHex: '#06b6d4',
    description: 'A rhombus with 4 equal tilted sides.',
    realWorldExample: 'A flying kite or shiny gemstone!',
    exampleIcon: '💎',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <polygon points="50,8 90,50 50,92 10,50" fill={c} stroke="#1e293b" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="42" cy="45" r="3.5" fill="#1e293b" />
        <circle cx="58" cy="45" r="3.5" fill="#1e293b" />
        <path d="M44,58 Q50,65 56,58" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'pentagon',
    name: 'Pentagon',
    category: '2D',
    colorName: 'Teal',
    colorHex: '#14b8a6',
    description: 'A 5-sided polygon like a little house.',
    realWorldExample: 'Patches on a classic soccer ball!',
    exampleIcon: '⚽',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <polygon points="50,10 92,42 75,90 25,90 8,42" fill={c} stroke="#1e293b" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="42" cy="50" r="3.5" fill="#1e293b" />
        <circle cx="58" cy="50" r="3.5" fill="#1e293b" />
        <path d="M44,65 Q50,72 56,65" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'hexagon',
    name: 'Hexagon',
    category: '2D',
    colorName: 'Amber',
    colorHex: '#f59e0b',
    description: 'A 6-sided polygon with symmetrical angles.',
    realWorldExample: 'Honeycomb cells built by honeybees!',
    exampleIcon: '🍯',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <polygon points="25,12 75,12 95,50 75,88 25,88 5,50" fill={c} stroke="#1e293b" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="42" cy="46" r="3.5" fill="#1e293b" />
        <circle cx="58" cy="46" r="3.5" fill="#1e293b" />
        <path d="M44,60 Q50,68 56,60" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'octagon',
    name: 'Octagon',
    category: '2D',
    colorName: 'Red',
    colorHex: '#dc2626',
    description: 'An 8-sided polygon.',
    realWorldExample: 'A red STOP sign on the street!',
    exampleIcon: '🛑',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <polygon points="30,8 70,8 92,30 92,70 70,92 30,92 8,70 8,30" fill={c} stroke="#1e293b" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="42" cy="45" r="3.5" fill="#1e293b" />
        <circle cx="58" cy="45" r="3.5" fill="#1e293b" />
        <path d="M44,60 Q50,68 56,60" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'crescent',
    name: 'Crescent',
    category: '2D',
    colorName: 'Indigo',
    colorHex: '#6366f1',
    description: 'A curved sliver shape.',
    realWorldExample: 'The smiling crescent moon in the night sky!',
    exampleIcon: '🌙',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <path d="M50,10 A40,40 0 1 0 90,70 A36,36 0 1 1 50,10 Z" fill={c} stroke="#1e293b" strokeWidth="4" />
        <circle cx="44" cy="46" r="3.5" fill="#1e293b" />
        <path d="M40,58 Q46,65 52,58" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'semicircle',
    name: 'Semicircle',
    category: '2D',
    colorName: 'Lime',
    colorHex: '#84cc16',
    description: 'Half of a full round circle.',
    realWorldExample: 'A colorful rainbow arc!',
    exampleIcon: '🌈',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <path d="M12,65 A40,40 0 0 1 88,65 Z" fill={c} stroke="#1e293b" strokeWidth="4" />
        <circle cx="40" cy="50" r="3.5" fill="#1e293b" />
        <circle cx="60" cy="50" r="3.5" fill="#1e293b" />
        <path d="M44,58 Q50,64 56,58" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
  },
  // 3D Shapes
  {
    id: 'cube',
    name: 'Cube',
    category: '3D',
    colorName: 'Sky Blue',
    colorHex: '#0284c7',
    description: 'A 3D solid with 6 identical square faces.',
    realWorldExample: 'A toy block, Rubik cube, or ice cube!',
    exampleIcon: '🧊',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        {/* Top face */}
        <polygon points="50,12 85,28 50,44 15,28" fill="#93c5fd" stroke="#1e293b" strokeWidth="3" />
        {/* Left face */}
        <polygon points="15,28 50,44 50,85 15,68" fill={c} stroke="#1e293b" strokeWidth="3" />
        {/* Right face */}
        <polygon points="50,44 85,28 85,68 50,85" fill="#1d4ed8" stroke="#1e293b" strokeWidth="3" />
      </svg>
    ),
  },
  {
    id: 'sphere',
    name: 'Sphere',
    category: '3D',
    colorName: 'Emerald',
    colorHex: '#10b981',
    description: 'A perfectly round 3D ball.',
    realWorldExample: 'Planet Earth or a basketball!',
    exampleIcon: '🌍',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <circle cx="50" cy="50" r="40" fill={c} stroke="#1e293b" strokeWidth="4" />
        <ellipse cx="50" cy="50" rx="38" ry="14" fill="none" stroke="#1e293b" strokeWidth="2.5" strokeDasharray="4,4" />
        <circle cx="36" cy="38" r="6" fill="#ffffff" opacity="0.6" />
      </svg>
    ),
  },
  {
    id: 'cone',
    name: 'Cone',
    category: '3D',
    colorName: 'Amber',
    colorHex: '#d97706',
    description: 'A circular base tapering up to a sharp tip.',
    realWorldExample: 'A birthday party hat or ice cream cone!',
    exampleIcon: '🍦',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <polygon points="50,10 85,75 15,75" fill={c} stroke="#1e293b" strokeWidth="3.5" />
        <ellipse cx="50" cy="75" rx="35" ry="12" fill="#b45309" stroke="#1e293b" strokeWidth="3.5" />
      </svg>
    ),
  },
  {
    id: 'cylinder',
    name: 'Cylinder',
    category: '3D',
    colorName: 'Rose',
    colorHex: '#f43f5e',
    description: 'Two parallel circular bases connected by a curved wall.',
    realWorldExample: 'A soda can or wooden drum!',
    exampleIcon: '🥫',
    renderVisual: (c) => (
      <svg viewBox="0 0 100 100" className="w-24 h-24 sm:w-28 sm:h-28">
        <rect x="20" y="26" width="60" height="52" fill={c} stroke="#1e293b" strokeWidth="3" />
        <ellipse cx="50" cy="78" rx="30" ry="12" fill="#be123c" stroke="#1e293b" strokeWidth="3" />
        <ellipse cx="50" cy="26" rx="30" ry="12" fill="#fda4af" stroke="#1e293b" strokeWidth="3" />
      </svg>
    ),
  },
];

// Colors Learning Data
const COLORS_DATA = [
  { name: 'Red', hex: '#ef4444', objects: ['🍎 Apple', '🍓 Strawberry', '🚒 Firetruck', '🌹 Rose'] },
  { name: 'Blue', hex: '#3b82f6', objects: ['🌊 Ocean', '🫐 Blueberry', '🐳 Whale', '👖 Jeans'] },
  { name: 'Yellow', hex: '#eab308', objects: ['☀️ Sun', '🍌 Banana', '🌻 Sunflower', '🐥 Chick'] },
  { name: 'Green', hex: '#22c55e', objects: ['🐸 Frog', '🍃 Leaf', '🥦 Broccoli', '🥑 Avocado'] },
  { name: 'Orange', hex: '#f97316', objects: ['🍊 Orange', '🥕 Carrot', '🏀 Basketball', '🦊 Fox'] },
  { name: 'Purple', hex: '#a855f7', objects: ['🍇 Grapes', '🍆 Eggplant', '🪻 Lavender', '🔮 Crystal'] },
  { name: 'Pink', hex: '#ec4899', objects: ['🦩 Flamingo', '🌸 Blossom', '🍧 Ice Pop', '🎀 Ribbon'] },
  { name: 'Brown', hex: '#78350f', objects: ['🐻 Bear', '🪵 Wood', '🥥 Coconut', '🌰 Acorn'] },
  { name: 'Black', hex: '#1e293b', objects: ['🐈‍⬛ Black Cat', '🛞 Tire', '🎩 Top Hat', '🦇 Bat'] },
  { name: 'White', hex: '#f8fafc', objects: ['☁️ Cloud', '⛄ Snowman', '🥛 Milk', '🐑 Sheep'] },
  { name: 'Grey', hex: '#64748b', objects: ['🐘 Elephant', '🦭 Seal', '🐨 Koala', '🪨 Pebble'] },
];

export const ShapesColorsScreen: React.FC<ShapesColorsScreenProps> = ({
  onStarEarned,
}) => {
  const [screenMode, setScreenMode] = useState<'shapes' | 'colors' | 'mix' | 'quiz'>('shapes');
  const [selectedShapeIndex, setSelectedShapeIndex] = useState(0);
  const [customShapeColor, setCustomShapeColor] = useState<string | null>(null);

  // Tracing Canvas Ref
  const traceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isTracing, setIsTracing] = useState(false);
  const [tracePointsCount, setTracePointsCount] = useState(0);

  // Color Mix Lab state
  const [beakerA, setBeakerA] = useState<string>('#ef4444'); // Red
  const [beakerB, setBeakerB] = useState<string>('#eab308'); // Yellow

  // Quiz State
  const [quizTarget, setQuizTarget] = useState<ShapeData>(ALL_17_SHAPES[0]);
  const [quizOptions, setQuizOptions] = useState<ShapeData[]>([]);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);
  const [quizStreak, setQuizStreak] = useState(0);

  const currentShape = ALL_17_SHAPES[selectedShapeIndex];

  // Initialize new Quiz round
  const startQuizRound = () => {
    const target = ALL_17_SHAPES[Math.floor(Math.random() * ALL_17_SHAPES.length)];
    setQuizTarget(target);
    const others = ALL_17_SHAPES.filter(s => s.id !== target.id).sort(() => Math.random() - 0.5).slice(0, 3);
    const combined = [target, ...others].sort(() => Math.random() - 0.5);
    setQuizOptions(combined);
    setQuizFeedback(null);
    speakText(`Chalo dhoondho: ${target.name} kahan hai?`);
  };

  useEffect(() => {
    if (screenMode === 'quiz') {
      startQuizRound();
    }
  }, [screenMode]);

  const handleSelectShape = (idx: number) => {
    sounds.playPop();
    setSelectedShapeIndex(idx);
    setCustomShapeColor(null);
    clearTraceCanvas();
    const item = ALL_17_SHAPES[idx];
    speakText(`${item.name}! ${item.description}`);
  };

  const handleColorFillTap = (colorHex: string, e?: React.MouseEvent<HTMLElement>) => {
    sounds.playBloop();
    setCustomShapeColor(colorHex);
    onStarEarned(1);
    if (e?.currentTarget) {
      triggerMagicBurstFromElement(e.currentTarget, 'card', colorHex, {
        x: e.clientX,
        y: e.clientY,
      });
    }
  };

  // Tracing
  const clearTraceCanvas = () => {
    const canvas = traceCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setTracePointsCount(0);
  };

  const handleTraceDraw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isTracing && e.type !== 'mousedown' && e.type !== 'touchstart') return;
    const canvas = traceCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = customShapeColor || currentShape.colorHex;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();

    setTracePointsCount(prev => {
      const next = prev + 1;
      if (next === 30) {
        sounds.playChime();
        onStarEarned(2);
      }
      return next;
    });
  };

  // Virtual Color Mixing Result Computation
  const getMixedColor = (colA: string, colB: string): { name: string; hex: string } => {
    const pair = [colA, colB].sort().join('+');
    if (pair.includes('#ef4444') && pair.includes('#eab308')) {
      return { name: 'Orange', hex: '#f97316' };
    }
    if (pair.includes('#3b82f6') && pair.includes('#eab308')) {
      return { name: 'Green', hex: '#22c55e' };
    }
    if (pair.includes('#ef4444') && pair.includes('#3b82f6')) {
      return { name: 'Purple', hex: '#a855f7' };
    }
    if (pair.includes('#ef4444') && pair.includes('#f8fafc')) {
      return { name: 'Pink', hex: '#f472b6' };
    }
    if (pair.includes('#3b82f6') && pair.includes('#f8fafc')) {
      return { name: 'Sky Blue', hex: '#38bdf8' };
    }
    return { name: 'Magic Blend', hex: '#8b5cf6' };
  };

  return (
    <div className="flex-1 w-full text-[#1A2B49] p-3.5 sm:p-6 flex flex-col justify-between overflow-y-auto select-none gap-4">
      <div className="max-w-5xl w-full mx-auto">
        <GameHeroBanner
          imageSrc={shapesColorsHeroPromax}
          imageAlt="3D smiling geometric shape characters painting a pastel rainbow on clouds"
          kicker="17 Shapes & Color Mixing"
          title="Shapes & Colors World"
          subtitle="Aakar aur sundar rang pehchano, trace karo aur mix karo!"
          voiceGuide="Shapes and Colors World! Circle, Square, Triangle aur rang mix karna seekho!"
          borderClassName="border-[#F4D885]"
          compact
        />
      </div>

      {/* Mode Navigation Tabs */}
      <div className="max-w-5xl w-full mx-auto ks-home-section-glass rounded-[22px] p-1.5 sm:p-2.5 grid grid-cols-4 gap-1.5 sm:gap-2">
        {[
          { id: 'shapes' as const, label: '17 Shapes', icon: Shapes },
          { id: 'colors' as const, label: 'Colors', icon: Palette },
          { id: 'mix' as const, label: 'Mix Lab', icon: FlaskConical },
          { id: 'quiz' as const, label: 'Find', icon: HelpCircle },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = screenMode === tab.id;
          return (
            <motion.button
              key={tab.id}
              type="button"
              whileHover={{ y: -1.5 }}
              whileTap={{ scale: 0.96 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playTap();
                setScreenMode(tab.id);
              }}
              className={`min-h-[44px] px-1.5 sm:px-3.5 py-2 rounded-[14px] sm:rounded-[16px] font-extrabold text-[11px] sm:text-sm cursor-pointer flex items-center justify-center gap-1 sm:gap-1.5 border transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-gradient-to-b from-[#A88BFF] to-[#7B59DC] text-white shadow-[0_6px_14px_-4px_rgba(123,89,220,0.45)] border-[#9778F6]'
                  : 'bg-white/85 text-[#1A2B49] border-white hover:bg-purple-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </motion.button>
          );
        })}
      </div>

      {/* 1. SHAPES LEARNING & TRACING */}
      {screenMode === 'shapes' && (
        <div className="flex-1 max-w-5xl w-full mx-auto flex flex-col items-center justify-center">
          <div className="ui-8d-card-spring w-full max-w-3xl rounded-[28px] p-5 sm:p-6 border border-white/95 flex flex-col items-center text-center relative">
            {/* Audio Pronunciation Button */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => {
                sounds.playTap();
                speakText(`${currentShape.name}! It is a ${currentShape.category} shape. ${currentShape.description}`);
              }}
              aria-label={`Hear ${currentShape.name}`}
              className="absolute top-4 right-4 w-11 h-11 rounded-[15px] bg-amber-400 hover:bg-amber-500 text-amber-950 flex items-center justify-center shadow-xs border-b-[3px] border-amber-600 cursor-pointer"
            >
              <Volume2 className="w-5 h-5 stroke-[2.5]" />
            </motion.button>

            {/* Shape Category Tag */}
            <div className="text-xs font-extrabold text-[#7B59DC] uppercase tracking-wider mb-2">
              {currentShape.category} Shape · {selectedShapeIndex + 1} of 17
            </div>

            {/* Interactive Shape Display with Finger Tracing Layer */}
            <div className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-[24px] bg-gradient-to-b from-purple-50/90 to-sky-50/70 border-2 border-white flex items-center justify-center overflow-hidden my-1 shadow-inner">
              {/* Visual SVG render */}
              <div className="pointer-events-none drop-shadow-md">
                {currentShape.renderVisual(customShapeColor || currentShape.colorHex)}
              </div>

              {/* Tracing Canvas Overlay */}
              <canvas
                ref={traceCanvasRef}
                width={200}
                height={200}
                onMouseDown={(e) => { setIsTracing(true); handleTraceDraw(e); }}
                onMouseMove={handleTraceDraw}
                onMouseUp={() => setIsTracing(false)}
                onTouchStart={(e) => { setIsTracing(true); handleTraceDraw(e); }}
                onTouchMove={handleTraceDraw}
                onTouchEnd={() => setIsTracing(false)}
                className="absolute inset-0 w-full h-full cursor-crosshair touch-none z-10"
              />
            </div>

            <h3 className="font-['Fredoka','Nunito',sans-serif] text-2xl sm:text-3xl font-bold text-[#1A2B49] tracking-wide mt-2">
              {currentShape.name}
            </h3>

            <p className="text-xs sm:text-sm font-semibold text-[#5C6F8C] mt-1 max-w-sm">
              {currentShape.description}
            </p>

            {/* Real World Example */}
            <div className="mt-2.5 bg-[#FFF9E6] text-amber-950 px-3.5 py-2 rounded-[16px] border border-amber-200/80 text-xs font-bold flex items-center gap-2">
              <span className="text-xl">{currentShape.exampleIcon}</span>
              <span>Real World: {currentShape.realWorldExample}</span>
            </div>

            {/* Tap To Color Palette */}
            <div className="mt-3.5 w-full pt-3 border-t border-[#E6EEF9]">
              <span className="text-xs font-extrabold text-[#5C6F8C] mb-2 block">
                Tap a color to fill or trace {currentShape.name}:
              </span>
              <div className="flex items-center justify-center gap-2 flex-wrap">
                {['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#f97316', '#a855f7', '#ec4899', '#06b6d4'].map((hex) => (
                  <motion.button
                    key={hex}
                    type="button"
                    data-magic-fx="custom"
                    whileHover={{ scale: 1.15, y: -2 }}
                    whileTap={{ scale: 0.9 }}
                    transition={BOUNCY_TAP_SPRING}
                    onClick={(e) => handleColorFillTap(hex, e)}
                    style={{ backgroundColor: hex }}
                    aria-label={`Color ${hex}`}
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-white shadow-sm cursor-pointer ${
                      customShapeColor === hex ? 'ring-2 ring-[#4C91E8] scale-110' : ''
                    }`}
                  />
                ))}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  transition={BOUNCY_TAP_SPRING}
                  onClick={clearTraceCanvas}
                  className="h-10 px-3 rounded-[14px] bg-[#EFF4FC] hover:bg-[#E1EAF9] text-[#425573] cursor-pointer ml-1 inline-flex items-center gap-1 text-xs font-extrabold border border-[#DCE6F7]"
                  title="Clear tracing"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </motion.button>
              </div>
            </div>

            {/* Dedicated Previous & Next Shape Navigation Bar */}
            <div className="w-full mt-4 pt-3 border-t border-[#E6EEF9] flex items-center justify-between gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  const prev = selectedShapeIndex > 0 ? selectedShapeIndex - 1 : ALL_17_SHAPES.length - 1;
                  handleSelectShape(prev);
                }}
                className="flex-1 min-h-[42px] py-2 px-3 rounded-[15px] bg-[#EFF4FC] hover:bg-[#E1EAF9] text-[#1A2B49] font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer border border-[#DCE6F7]"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous Shape</span>
              </motion.button>
              <span className="text-xs font-extrabold text-[#7B59DC] px-1.5 tabular-nums whitespace-nowrap">
                {selectedShapeIndex + 1} / 17
              </span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                transition={BOUNCY_TAP_SPRING}
                onClick={() => {
                  const next = (selectedShapeIndex + 1) % ALL_17_SHAPES.length;
                  handleSelectShape(next);
                }}
                className="flex-1 min-h-[42px] py-2 px-3 rounded-[15px] bg-gradient-to-b from-[#9878F8] to-[#7B59DC] text-white font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer border-b-[3px] border-[#5436B0]"
              >
                <span>Next Shape</span>
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>
      )}

      {/* 2. COLORS LEARNING */}
      {screenMode === 'colors' && (
        <div className="flex-1 max-w-5xl w-full mx-auto flex flex-col justify-center">
          <div className="ui-8d-card-spring rounded-[28px] p-5 sm:p-6 border border-white/95 space-y-4">
            <h3 className="font-['Fredoka','Nunito',sans-serif] text-xl font-bold text-[#1A2B49] text-center">
              Explore 11 Beautiful Colors · Rang pehchano!
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 p-0.5">
              {COLORS_DATA.map((col) => (
                <motion.button
                  key={col.name}
                  type="button"
                  data-magic-fx="custom"
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  transition={BOUNCY_CARD_SPRING}
                  onClick={(e) => {
                    sounds.playPop();
                    triggerMagicBurstFromElement(e.currentTarget, 'card', col.hex, {
                      x: e.clientX,
                      y: e.clientY,
                    });
                    speakText(`${col.name}! Objects that are ${col.name}: ${col.objects.join(', ')}`);
                  }}
                  className="p-3.5 rounded-[20px] bg-[#F6F9FF] hover:bg-white border border-[#DCE6F7] flex flex-col items-start text-left cursor-pointer shadow-xs transition-colors"
                >
                  <div className="flex items-center gap-2.5 mb-1.5 w-full">
                    <div
                      style={{ backgroundColor: col.hex }}
                      className="w-8 h-8 rounded-full border-2 border-white shrink-0 shadow-sm"
                    />
                    <span className="font-['Fredoka','Nunito',sans-serif] font-bold text-sm text-[#1A2B49]">
                      {col.name}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#5C6F8C] font-bold truncate w-full">
                    {col.objects.slice(0, 2).join(' · ')}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. VIRTUAL COLOR MIXING LAB */}
      {screenMode === 'mix' && (
        <div className="flex-1 max-w-5xl w-full mx-auto flex flex-col items-center justify-center">
          <div className="ui-8d-card-spring w-full max-w-3xl rounded-[28px] p-5 sm:p-6 border border-white/95 flex flex-col items-center text-center space-y-4">
            <h3 className="font-['Fredoka','Nunito',sans-serif] text-xl font-bold text-[#1A2B49]">
              🧪 Virtual Color Mixing Lab
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-[#5C6F8C]">
              Pick two colors to pour together and discover what new color they create!
            </p>

            {/* Mixing Beakers Row */}
            <div className="flex flex-wrap items-center justify-center gap-4 my-2">
              {/* Beaker A */}
              <div className="flex flex-col items-center gap-2">
                <div
                  style={{ backgroundColor: beakerA }}
                  className="w-18 h-22 rounded-b-[20px] rounded-t-[8px] border-4 border-[#1A2B49] shadow-md flex items-center justify-center text-white font-black text-xl transition-colors"
                >
                  A
                </div>
                <div className="flex gap-1.5 mt-1">
                  {['#ef4444', '#3b82f6', '#eab308', '#f8fafc'].map((c) => (
                    <motion.button
                      key={c}
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      transition={BOUNCY_TAP_SPRING}
                      onClick={() => { sounds.playTap(); setBeakerA(c); }}
                      style={{ backgroundColor: c }}
                      aria-label={`Beaker A color ${c}`}
                      className={`w-8 h-8 rounded-full border-2 border-white shadow-xs cursor-pointer ${
                        beakerA === c ? 'ring-2 ring-[#4C91E8] scale-110' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>

              <span className="text-2xl font-black text-[#7B59DC]">+</span>

              {/* Beaker B */}
              <div className="flex flex-col items-center gap-2">
                <div
                  style={{ backgroundColor: beakerB }}
                  className="w-18 h-22 rounded-b-[20px] rounded-t-[8px] border-4 border-[#1A2B49] shadow-md flex items-center justify-center text-white font-black text-xl transition-colors"
                >
                  B
                </div>
                <div className="flex gap-1.5 mt-1">
                  {['#eab308', '#3b82f6', '#ef4444', '#f8fafc'].map((c) => (
                    <motion.button
                      key={c}
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      transition={BOUNCY_TAP_SPRING}
                      onClick={() => { sounds.playTap(); setBeakerB(c); }}
                      style={{ backgroundColor: c }}
                      aria-label={`Beaker B color ${c}`}
                      className={`w-8 h-8 rounded-full border-2 border-white shadow-xs cursor-pointer ${
                        beakerB === c ? 'ring-2 ring-[#4C91E8] scale-110' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>

              <span className="text-2xl font-black text-[#7B59DC]">=</span>

              {/* Result Mixed Beaker */}
              <div className="flex flex-col items-center gap-1.5">
                <div
                  style={{ backgroundColor: getMixedColor(beakerA, beakerB).hex }}
                  className="w-22 h-24 rounded-b-[24px] rounded-t-[8px] border-4 border-[#1A2B49] shadow-lg flex items-center justify-center text-white font-black text-2xl transition-colors"
                >
                  ✨
                </div>
                <span className="font-['Fredoka','Nunito',sans-serif] font-bold text-sm text-[#7B59DC] mt-1">
                  {getMixedColor(beakerA, beakerB).name}
                </span>
              </div>
            </div>

            <motion.button
              type="button"
              data-magic-fx="custom"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={(e) => {
                sounds.playFanfare();
                const res = getMixedColor(beakerA, beakerB);
                triggerMagicBurstFromElement(e.currentTarget, 'spell', res.hex, {
                  x: e.clientX,
                  y: e.clientY,
                });
                speakText(`Wah! Dono rang milane se ban gaya ${res.name}!`);
                onStarEarned(2);
              }}
              className="min-h-[44px] py-2.5 px-6 rounded-[16px] bg-gradient-to-b from-[#9878F8] to-[#7B59DC] text-white font-extrabold text-xs sm:text-sm shadow-sm border-b-[3px] border-[#5436B0] cursor-pointer"
            >
              Listen to Result 🔊
            </motion.button>
          </div>
        </div>
      )}

      {/* 4. FIND THE SHAPE QUIZ */}
      {screenMode === 'quiz' && (
        <div className="flex-1 max-w-5xl w-full mx-auto flex flex-col items-center justify-center">
          <div className="ui-8d-card-spring w-full max-w-3xl rounded-[28px] p-5 sm:p-6 border border-white/95 flex flex-col items-center text-center space-y-4">
            <h3 className="font-['Fredoka','Nunito',sans-serif] text-xl font-bold text-[#1A2B49]">
              Can you find the: <span className="text-[#7B59DC]">{quizTarget.name}</span>?
            </h3>

            <div className="grid grid-cols-2 gap-3.5 w-full my-1">
              {quizOptions.map((opt) => (
                <motion.button
                  key={opt.id}
                  type="button"
                  data-magic-fx="custom"
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  transition={BOUNCY_CARD_SPRING}
                  onClick={(e) => {
                    if (opt.id === quizTarget.id) {
                      const nextStreak = quizStreak + 1;
                      const reward = nextStreak % 3 === 0 ? 5 : 3;
                      setQuizStreak(nextStreak);
                      sounds.playFanfare();
                      onStarEarned(reward);
                      setQuizFeedback('correct');
                      triggerMagicBurstFromElement(e.currentTarget, 'spell', opt.colorHex, {
                        x: e.clientX,
                        y: e.clientY,
                      });
                      triggerCelebration({
                        title: nextStreak % 3 === 0 ? `${nextStreak} Shape Streak!` : `Shape Found!`,
                        subtitle: `Shabash! Tumne ${opt.name} sahi pehchan liya!`,
                        icon: '📐',
                        stars: reward,
                      });
                      speakText(`Shabash! Bilkul sahi! Ye ${opt.name} hai!`);
                      setTimeout(startQuizRound, 1500);
                    } else {
                      setQuizStreak(0);
                      sounds.playBoing();
                      setQuizFeedback('wrong');
                      speakText(`Ye toh ${opt.name} hai! Ek aur try karo!`);
                    }
                  }}
                  className="p-4 rounded-[22px] bg-[#F4F8FF] hover:bg-purple-50 border border-[#DCE6F7] flex flex-col items-center justify-center cursor-pointer shadow-xs transition-colors"
                >
                  <div className="w-16 h-16 flex items-center justify-center pointer-events-none mb-1.5">
                    {opt.renderVisual(opt.colorHex)}
                  </div>
                  <span className="font-['Fredoka','Nunito',sans-serif] text-sm font-bold text-[#1A2B49]">
                    {opt.name}
                  </span>
                </motion.button>
              ))}
            </div>

            {quizFeedback === 'correct' && (
              <div className="text-xs sm:text-sm font-black text-emerald-800 bg-emerald-100 px-4 py-2 rounded-[14px] border border-emerald-300 animate-bounce">
                Shabash! Ye {quizTarget.name} hai! ⭐ Streak: {quizStreak} 🔥
              </div>
            )}
            {quizFeedback === 'wrong' && (
              <div className="text-xs sm:text-sm font-bold text-rose-700 bg-rose-100 px-4 py-2 rounded-[14px] border border-rose-200">
                Hint: {quizTarget.description} Ek aur try karo!
              </div>
            )}
          </div>
        </div>
      )}

      {/* All 17 Shapes Clearly Visible Together */}
      {screenMode === 'shapes' && (
        <div className="max-w-5xl w-full mx-auto ks-home-section-glass p-3 rounded-[24px] flex flex-wrap items-center justify-center gap-2">
          {ALL_17_SHAPES.map((shape, idx) => (
            <motion.button
              key={shape.id}
              type="button"
              whileHover={{ y: -2, scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              transition={BOUNCY_TAP_SPRING}
              onClick={() => handleSelectShape(idx)}
              className={`min-h-[42px] px-3 py-1.5 rounded-[14px] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer border-b-[3px] transition-colors ${
                selectedShapeIndex === idx
                  ? 'bg-gradient-to-b from-[#9878F8] to-[#7B59DC] text-white border-[#5436B0] shadow-xs'
                  : 'bg-white/85 hover:bg-purple-50 text-[#1A2B49] border-[#DCE6F7]'
              }`}
            >
              <span>{shape.exampleIcon}</span>
              <span>{shape.name}</span>
            </motion.button>
          ))}
        </div>
      )}

      {/* Persistent Bottom Prev / Next Bar Across All Modes */}
      <div className="w-full max-w-5xl mx-auto ks-home-section-glass p-2.5 rounded-[22px] flex items-center justify-between gap-2.5 shrink-0">
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          transition={BOUNCY_TAP_SPRING}
          onClick={() => {
            sounds.playTap();
            if (screenMode === 'shapes') {
              const prev = selectedShapeIndex > 0 ? selectedShapeIndex - 1 : ALL_17_SHAPES.length - 1;
              handleSelectShape(prev);
            } else {
              const order: ('shapes' | 'colors' | 'mix' | 'quiz')[] = ['shapes', 'colors', 'mix', 'quiz'];
              const prevMode = order[(order.indexOf(screenMode) - 1 + order.length) % order.length];
              setScreenMode(prevMode);
            }
          }}
          className="min-h-[44px] flex-1 px-3 py-2 rounded-[15px] bg-white hover:bg-[#F3F8FF] text-[#1A2B49] font-extrabold text-xs border border-[#DCE6F7] border-b-[3px] flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span>{screenMode === 'shapes' ? 'Prev Shape' : 'Prev Mode'}</span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          transition={BOUNCY_TAP_SPRING}
          onClick={() => {
            sounds.playPop();
            if (screenMode === 'shapes') {
              handleSelectShape((selectedShapeIndex + 1) % ALL_17_SHAPES.length);
            } else if (screenMode === 'quiz') {
              startQuizRound();
            } else if (screenMode === 'mix') {
              const palette = ['#ef4444', '#3b82f6', '#eab308', '#f8fafc'];
              const nextA = palette[(palette.indexOf(beakerA) + 1) % palette.length];
              const nextB = palette[(palette.indexOf(beakerB) + 2) % palette.length];
              setBeakerA(nextA);
              setBeakerB(nextB);
              const mixed = getMixedColor(nextA, nextB);
              speakText(`Mixing creates ${mixed.name}!`);
            } else {
              setScreenMode('mix');
            }
          }}
          className="min-h-[44px] flex-1 px-3 py-2 rounded-[15px] bg-gradient-to-b from-[#9878F8] to-[#7B59DC] text-white font-extrabold text-xs border-b-[3px] border-[#5436B0] flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <span>
            {screenMode === 'shapes'
              ? 'Next Shape'
              : screenMode === 'quiz'
              ? 'Next Question'
              : screenMode === 'mix'
              ? 'Next Color Mix'
              : 'Next: Mix Colors'}
          </span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </motion.button>
      </div>
      <div className="max-w-5xl w-full mx-auto">
        <AdMobBanner />
      </div>
    </div>
  );
};
