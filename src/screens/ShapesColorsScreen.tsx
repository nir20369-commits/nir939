import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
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

  const currentShape = ALL_17_SHAPES[selectedShapeIndex];

  // Initialize new Quiz round
  const startQuizRound = () => {
    const target = ALL_17_SHAPES[Math.floor(Math.random() * ALL_17_SHAPES.length)];
    setQuizTarget(target);
    const others = ALL_17_SHAPES.filter(s => s.id !== target.id).sort(() => Math.random() - 0.5).slice(0, 3);
    const combined = [target, ...others].sort(() => Math.random() - 0.5);
    setQuizOptions(combined);
    setQuizFeedback(null);
    speakText(`Can you find the ${target.name}?`);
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

  const handleColorFillTap = (colorHex: string) => {
    sounds.playBloop();
    setCustomShapeColor(colorHex);
    onStarEarned(1);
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
    <div className="flex-1 w-full bg-[#FFF9F0] text-[#29354A] p-2 sm:p-4 flex flex-col justify-between overflow-y-auto select-none">
      {/* Mode Navigation Tabs */}
      <div className="flex items-center justify-center gap-1.5 max-w-sm sm:max-w-md w-full mx-auto mb-2">
        <button
          onClick={() => {
            sounds.playTap();
            setScreenMode('shapes');
          }}
          className={`cartoon-btn-3d px-3 py-1.5 rounded-2xl font-black text-xs transition-all cursor-pointer flex items-center gap-1 border ${
            screenMode === 'shapes'
              ? 'bg-[#B9A2FF] text-white shadow-[0_3px_0_#5e3ec4] border-[#8a68f0]'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Shapes className="w-3.5 h-3.5" />
          <span>17 Shapes</span>
        </button>

        <button
          onClick={() => {
            sounds.playTap();
            setScreenMode('colors');
          }}
          className={`cartoon-btn-3d px-3 py-1.5 rounded-2xl font-black text-xs transition-all cursor-pointer flex items-center gap-1 border ${
            screenMode === 'colors'
              ? 'bg-[#B9A2FF] text-white shadow-[0_3px_0_#5e3ec4] border-[#8a68f0]'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Learn Colors</span>
        </button>

        <button
          onClick={() => {
            sounds.playTap();
            setScreenMode('mix');
          }}
          className={`cartoon-btn-3d px-3 py-1.5 rounded-2xl font-black text-xs transition-all cursor-pointer flex items-center gap-1 border ${
            screenMode === 'mix'
              ? 'bg-[#B9A2FF] text-white shadow-[0_3px_0_#5e3ec4] border-[#8a68f0]'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <FlaskConical className="w-3.5 h-3.5" />
          <span>Mix Colors</span>
        </button>

        <button
          onClick={() => {
            sounds.playTap();
            setScreenMode('quiz');
          }}
          className={`cartoon-btn-3d px-3 py-1.5 rounded-2xl font-black text-xs transition-all cursor-pointer flex items-center gap-1 border ${
            screenMode === 'quiz'
              ? 'bg-[#B9A2FF] text-white shadow-[0_3px_0_#5e3ec4] border-[#8a68f0]'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Find Shape</span>
        </button>
      </div>

      {/* 1. SHAPES LEARNING & TRACING */}
      {screenMode === 'shapes' && (
        <div className="flex-1 max-w-sm sm:max-w-md w-full mx-auto flex flex-col items-center justify-center my-0.5">
          <div className="w-full bg-white rounded-3xl p-4 sm:p-5 border-4 border-purple-300 shadow-xl flex flex-col items-center text-center relative">
            {/* Audio Pronunciation Button */}
            <button
              onClick={() => {
                sounds.playTap();
                speakText(`${currentShape.name}! It is a ${currentShape.category} shape. ${currentShape.description}`);
              }}
              className="cartoon-btn-3d absolute top-3.5 right-3.5 w-10 h-10 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 flex items-center justify-center shadow-xs border-b-2 border-amber-600 cursor-pointer"
            >
              <Volume2 className="w-5 h-5 stroke-[2.5]" />
            </button>

            {/* Shape Category Tag */}
            <div className="bg-purple-100 text-purple-900 px-3 py-0.5 rounded-full text-xs font-black mb-1">
              {currentShape.category} Shape ({selectedShapeIndex + 1} of 17)
            </div>

            {/* Interactive Shape Display with Finger Tracing Layer */}
            <div className="relative w-44 h-44 rounded-3xl bg-purple-50/70 border-3 border-purple-200 flex items-center justify-center overflow-hidden my-1 shadow-inner">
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

            <h3 className="text-2xl font-black text-slate-800 tracking-wide mt-1">
              {currentShape.name}
            </h3>

            <p className="text-xs font-semibold text-slate-600 mt-1 max-w-xs">
              {currentShape.description}
            </p>

            {/* Real World Example Badge */}
            <div className="mt-2 bg-amber-50 text-amber-950 px-3 py-1.5 rounded-2xl border border-amber-200 text-xs font-bold flex items-center gap-2">
              <span className="text-xl">{currentShape.exampleIcon}</span>
              <span>Real World: {currentShape.realWorldExample}</span>
            </div>

            {/* Tap To Color Palette */}
            <div className="mt-3 w-full pt-2 border-t border-slate-100">
              <span className="text-[11px] font-black text-slate-500 mb-1 block">
                Tap a color to fill this shape:
              </span>
              <div className="flex items-center justify-center gap-1.5 flex-wrap">
                {['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#f97316', '#a855f7', '#ec4899', '#06b6d4'].map((hex) => (
                  <button
                    key={hex}
                    onClick={() => handleColorFillTap(hex)}
                    style={{ backgroundColor: hex }}
                    className="w-7 h-7 rounded-full border-2 border-white shadow-xs hover:scale-125 transition-transform cursor-pointer"
                  />
                ))}
                <button
                  onClick={clearTraceCanvas}
                  className="p-1.5 rounded-xl bg-slate-100 text-slate-600 cursor-pointer ml-1"
                  title="Clear tracing"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Dedicated Previous & Next Shape Navigation Bar */}
            <div className="w-full mt-3 pt-2.5 border-t border-purple-100 flex items-center justify-between gap-2">
              <button
                onClick={() => {
                  const prev = selectedShapeIndex > 0 ? selectedShapeIndex - 1 : ALL_17_SHAPES.length - 1;
                  handleSelectShape(prev);
                }}
                className="flex-1 py-1.5 px-3 rounded-2xl bg-purple-100 hover:bg-purple-200 text-purple-950 font-black text-xs flex items-center justify-center gap-1 cursor-pointer transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>◀ Previous Shape</span>
              </button>
              <span className="text-[11px] font-black text-purple-900 px-1">
                {selectedShapeIndex + 1} / 17
              </span>
              <button
                onClick={() => {
                  const next = (selectedShapeIndex + 1) % ALL_17_SHAPES.length;
                  handleSelectShape(next);
                }}
                className="flex-1 py-1.5 px-3 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs flex items-center justify-center gap-1 cursor-pointer transition-all"
              >
                <span>Next Shape ▶</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. COLORS LEARNING */}
      {screenMode === 'colors' && (
        <div className="flex-1 max-w-sm sm:max-w-md w-full mx-auto flex flex-col justify-center my-0.5">
          <div className="bg-white rounded-3xl p-4 border-4 border-purple-300 shadow-xl space-y-3">
            <h3 className="text-base font-black text-slate-800 text-center">
              Explore 11 Beautiful Colors
            </h3>
            <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto p-1">
              {COLORS_DATA.map((col) => (
                <button
                  key={col.name}
                  onClick={() => {
                    sounds.playPop();
                    speakText(`${col.name}! Objects that are ${col.name}: ${col.objects.join(', ')}`);
                  }}
                  className="cartoon-btn-3d p-2.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col items-start text-left cursor-pointer hover:border-purple-300 transition-all"
                >
                  <div className="flex items-center gap-2 mb-1 w-full">
                    <div
                      style={{ backgroundColor: col.hex }}
                      className="w-6 h-6 rounded-full border border-slate-300 shrink-0 shadow-xs"
                    />
                    <span className="font-black text-xs text-slate-800">{col.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-bold truncate w-full">
                    {col.objects.slice(0, 2).join(' • ')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. VIRTUAL COLOR MIXING LAB */}
      {screenMode === 'mix' && (
        <div className="flex-1 max-w-sm sm:max-w-md w-full mx-auto flex flex-col items-center justify-center my-0.5">
          <div className="w-full bg-white rounded-3xl p-5 border-4 border-purple-300 shadow-xl flex flex-col items-center text-center space-y-3">
            <h3 className="text-base font-black text-slate-800">
              🧪 Virtual Color Mixing Lab
            </h3>
            <p className="text-xs text-slate-500">
              Pick two colors to pour together and discover what new color they create!
            </p>

            {/* Mixing Beakers Row */}
            <div className="flex items-center justify-center gap-3 my-2">
              {/* Beaker A */}
              <div className="flex flex-col items-center gap-1">
                <div
                  style={{ backgroundColor: beakerA }}
                  className="w-16 h-20 rounded-b-2xl border-4 border-slate-800 shadow-md flex items-center justify-center text-white font-black text-xl"
                >
                  A
                </div>
                <div className="flex gap-1 mt-1">
                  {['#ef4444', '#3b82f6', '#eab308', '#f8fafc'].map((c) => (
                    <button
                      key={c}
                      onClick={() => { sounds.playTap(); setBeakerA(c); }}
                      style={{ backgroundColor: c }}
                      className="w-5 h-5 rounded-full border border-slate-400 cursor-pointer"
                    />
                  ))}
                </div>
              </div>

              <span className="text-2xl font-black text-purple-700">+</span>

              {/* Beaker B */}
              <div className="flex flex-col items-center gap-1">
                <div
                  style={{ backgroundColor: beakerB }}
                  className="w-16 h-20 rounded-b-2xl border-4 border-slate-800 shadow-md flex items-center justify-center text-white font-black text-xl"
                >
                  B
                </div>
                <div className="flex gap-1 mt-1">
                  {['#eab308', '#3b82f6', '#ef4444', '#f8fafc'].map((c) => (
                    <button
                      key={c}
                      onClick={() => { sounds.playTap(); setBeakerB(c); }}
                      style={{ backgroundColor: c }}
                      className="w-5 h-5 rounded-full border border-slate-400 cursor-pointer"
                    />
                  ))}
                </div>
              </div>

              <span className="text-2xl font-black text-purple-700">=</span>

              {/* Result Mixed Beaker */}
              <div className="flex flex-col items-center gap-1">
                <div
                  style={{ backgroundColor: getMixedColor(beakerA, beakerB).hex }}
                  className="w-20 h-24 rounded-b-3xl border-4 border-slate-800 shadow-lg flex items-center justify-center text-white font-black text-2xl animate-pulse"
                >
                  ✨
                </div>
                <span className="font-black text-xs text-purple-900 mt-1">
                  {getMixedColor(beakerA, beakerB).name}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                sounds.playFanfare();
                const res = getMixedColor(beakerA, beakerB);
                speakText(`Hooray! Mixing creates ${res.name}!`);
                onStarEarned(2);
              }}
              className="cartoon-btn-3d py-2 px-6 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs shadow-xs border-b-2 border-purple-800 cursor-pointer"
            >
              Listen to Result 🔊
            </button>
          </div>
        </div>
      )}

      {/* 4. FIND THE SHAPE QUIZ */}
      {screenMode === 'quiz' && (
        <div className="flex-1 max-w-sm sm:max-w-md w-full mx-auto flex flex-col items-center justify-center my-0.5">
          <div className="w-full bg-white rounded-3xl p-5 border-4 border-purple-300 shadow-xl flex flex-col items-center text-center space-y-3">
            <h3 className="text-lg font-black text-slate-800">
              Can you find the: <span className="text-purple-600">{quizTarget.name}</span>?
            </h3>

            <div className="grid grid-cols-2 gap-3 w-full my-2">
              {quizOptions.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    if (opt.id === quizTarget.id) {
                      sounds.playFanfare();
                      onStarEarned(3);
                      setQuizFeedback('correct');
                      triggerCelebration({
                        title: `Shape Found!`,
                        subtitle: `Great eye! You correctly identified the ${opt.name}!`,
                        icon: '📐',
                        stars: 3,
                      });
                      speakText(`Correct! You found the ${opt.name}!`);
                      setTimeout(startQuizRound, 1500);
                    } else {
                      sounds.playBoing();
                      setQuizFeedback('wrong');
                      speakText(`That is the ${opt.name}. Try again!`);
                    }
                  }}
                  className="cartoon-btn-3d p-4 rounded-3xl bg-purple-50 hover:bg-purple-100 border-2 border-purple-200 flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-transform"
                >
                  <div className="w-16 h-16 flex items-center justify-center pointer-events-none mb-1">
                    {opt.renderVisual(opt.colorHex)}
                  </div>
                  <span className="text-xs font-black text-slate-800">{opt.name}</span>
                </button>
              ))}
            </div>

            {quizFeedback === 'correct' && (
              <div className="text-xs font-black text-emerald-600 bg-emerald-100 px-3 py-1.5 rounded-full animate-bounce">
                Super Job! That is the {quizTarget.name}! ⭐ +3
              </div>
            )}
            {quizFeedback === 'wrong' && (
              <div className="text-xs font-bold text-rose-600 bg-rose-100 px-3 py-1.5 rounded-full">
                Keep looking! You can do it!
              </div>
            )}
          </div>
        </div>
      )}

      {/* 17 Shapes Horizontal Tray */}
      {screenMode === 'shapes' && (
        <div className="w-full bg-white/80 p-2 rounded-2xl border border-purple-200 shadow-xs flex items-center gap-1.5 overflow-x-auto mt-1">
          {ALL_17_SHAPES.map((shape, idx) => (
            <button
              key={shape.id}
              onClick={() => handleSelectShape(idx)}
              className={`px-2.5 py-1.5 rounded-xl font-black text-xs shrink-0 flex items-center gap-1 transition-all cursor-pointer ${
                selectedShapeIndex === idx
                  ? 'bg-purple-600 text-white shadow-xs ring-2 ring-purple-300'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <span>{shape.exampleIcon}</span>
              <span>{shape.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
