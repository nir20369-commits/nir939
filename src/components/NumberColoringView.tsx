import React, { useState, useRef, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  ChevronLeft,
  ChevronRight,
  Wand2,
  Check,
  Star,
  Paintbrush,
  Droplet,
  Undo2,
  Redo2,
  Eraser,
  Download,
  Trash2,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { NumberLesson, SavedArtwork } from '../types';
import { saveArtwork } from '../services/storage';
import { markActivityCompleted } from '../services/progressDatabase';
import crayonBuddyImg from '../assets/images/numbers_coloring_crayon_buddy_1798356291441.jpg';

interface NumberColoringViewProps {
  activeNumber: number;
  lesson: NumberLesson;
  onNextNumber: () => void;
  onPrevNumber: () => void;
  hasNext: boolean;
  hasPrev: boolean;
  onColorCompleted: (number: number) => void;
}

type NumberColorTool = 'bucket' | 'brush' | 'rainbow' | 'neon' | 'eraser';
type FillPattern = 'solid' | 'dots' | 'stripes' | 'stars';

interface NumberColors {
  numberBody: string;
  itemMain: string;
  background: string;
  decorStars: string;
  pattern: FillPattern;
}

const DEFAULT_COLORS: NumberColors = {
  numberBody: '#FFFFFF',
  itemMain: '#FFFFFF',
  background: '#FFFFFF',
  decorStars: '#FFFFFF',
  pattern: 'solid',
};

const PALETTE = [
  '#EF4444',
  '#F97316',
  '#F59E0B',
  '#FACC15',
  '#84CC16',
  '#10B981',
  '#14B8A6',
  '#06B6D4',
  '#3B82F6',
  '#6366F1',
  '#8B5CF6',
  '#A855F7',
  '#EC4899',
  '#F43F5E',
  '#78350F',
  '#1E293B',
  '#FFFFFF',
];

const PATTERN_OPTIONS: { id: FillPattern; label: string; icon: string }[] = [
  { id: 'solid', label: 'Solid', icon: '⬤' },
  { id: 'dots', label: 'Dots', icon: '::: ' },
  { id: 'stripes', label: 'Stripes', icon: '▤' },
  { id: 'stars', label: 'Stars', icon: '★' },
];

const CANVAS_W = 380;
const CANVAS_H = 285;

export const NumberColoringView: React.FC<NumberColoringViewProps> = ({
  activeNumber,
  lesson,
  onNextNumber,
  onPrevNumber,
  hasNext,
  hasPrev,
  onColorCompleted,
}) => {
  const [colors, setColors] = useState<NumberColors>(() => {
    try {
      const saved = localStorage.getItem(`kids_num_colors_${activeNumber}`);
      if (saved) return { ...DEFAULT_COLORS, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return DEFAULT_COLORS;
  });

  const [selectedColor, setSelectedColor] = useState<string>('#EF4444');
  const [tool, setTool] = useState<NumberColorTool>('bucket');
  const [brushSize, setBrushSize] = useState<number>(14);
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const [undoStack, setUndoStack] = useState<NumberColors[]>([]);
  const [redoStack, setRedoStack] = useState<NumberColors[]>([]);

  const brushCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const rainbowHueRef = useRef(0);
  const lastTouchRef = useRef(0);
  const brushUndoRef = useRef<ImageData[]>([]);

  const persistBrushLayer = useCallback(() => {
    const canvas = brushCanvasRef.current;
    if (!canvas) return;
    try {
      localStorage.setItem(`kids_num_brush_${activeNumber}`, canvas.toDataURL('image/png'));
    } catch {
      // ignore quota errors
    }
  }, [activeNumber]);

  // Restore both region colors & brush strokes when activeNumber changes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`kids_num_colors_${activeNumber}`);
      setColors(saved ? { ...DEFAULT_COLORS, ...JSON.parse(saved) } : DEFAULT_COLORS);
    } catch {
      setColors(DEFAULT_COLORS);
    }
    setUndoStack([]);
    setRedoStack([]);
    brushUndoRef.current = [];
    setShowClearConfirm(false);
    setSaveSuccess(false);
    isDrawingRef.current = false;
    lastPosRef.current = null;

    const canvas = brushCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let cancelled = false;
    try {
      const savedBrush = localStorage.getItem(`kids_num_brush_${activeNumber}`);
      if (savedBrush) {
        const img = new Image();
        img.onload = () => {
          if (cancelled) return;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = savedBrush;
      }
    } catch {
      // ignore storage errors
    }

    return () => {
      cancelled = true;
    };
  }, [activeNumber]);

  const saveColors = (newColors: NumberColors, recordHistory = true) => {
    if (recordHistory) {
      setUndoStack((prev) => [...prev.slice(-20), colors]);
      setRedoStack([]);
    }

    setColors(newColors);
    try {
      localStorage.setItem(`kids_num_colors_${activeNumber}`, JSON.stringify(newColors));
    } catch {
      // ignore storage errors
    }

    if (
      newColors.numberBody !== '#FFFFFF' ||
      newColors.itemMain !== '#FFFFFF' ||
      newColors.background !== '#FFFFFF'
    ) {
      onColorCompleted(activeNumber);
    }
  };

  const handleUndo = () => {
    const canvas = brushCanvasRef.current;
    if (tool !== 'bucket' && brushUndoRef.current.length > 0 && canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        sounds.playTap();
        const prevImg = brushUndoRef.current.pop()!;
        ctx.putImageData(prevImg, 0, 0);
        persistBrushLayer();
        return;
      }
    }
    if (undoStack.length === 0) return;
    sounds.playTap();
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, prev.length - 1));
    setRedoStack((prev) => [...prev, colors]);
    setColors(previous);
    try {
      localStorage.setItem(`kids_num_colors_${activeNumber}`, JSON.stringify(previous));
    } catch {
      // ignore
    }
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    sounds.playTap();
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, prev.length - 1));
    setUndoStack((prev) => [...prev, colors]);
    setColors(next);
    try {
      localStorage.setItem(`kids_num_colors_${activeNumber}`, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleRegionClick = (region: Exclude<keyof NumberColors, 'pattern'>, e: React.MouseEvent) => {
    if (tool !== 'bucket' && tool !== 'eraser') return;
    e.stopPropagation();
    sounds.playPop();

    const targetFill = tool === 'eraser' ? '#FFFFFF' : selectedColor;
    const updated = { ...colors, [region]: targetFill };
    saveColors(updated);

    if (tool === 'bucket' && region === 'numberBody' && colors.numberBody === '#FFFFFF') {
      try {
        confetti({ particleCount: 30, spread: 60, origin: { y: 0.6 } });
      } catch {
        // ignore
      }
      speakText(`${lesson.words.en || activeNumber}! Beautiful color!`);
    }
  };

  const getPointerCoords = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = brushCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    let clientX: number;
    let clientY: number;
    if ('touches' in e) {
      const touch = e.touches[0] || e.changedTouches[0];
      if (!touch) return null;
      clientX = touch.clientX;
      clientY = touch.clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const drawSegment = (x: number, y: number) => {
    const canvas = brushCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowBlur = 0;

    const drawStrokePath = () => {
      ctx.beginPath();
      if (lastPosRef.current) {
        ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        ctx.arc(x, y, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#000000';
      ctx.fillStyle = '#000000';
      ctx.lineWidth = brushSize;
      drawStrokePath();
    } else if (tool === 'rainbow') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      rainbowHueRef.current = (rainbowHueRef.current + 6) % 360;
      const c = `hsl(${rainbowHueRef.current}, 95%, 52%)`;
      ctx.strokeStyle = c;
      ctx.fillStyle = c;
      ctx.lineWidth = brushSize;
      drawStrokePath();
    } else if (tool === 'neon') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = selectedColor;
      ctx.fillStyle = selectedColor;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = brushSize * 1.9;
      drawStrokePath();

      ctx.globalAlpha = 1;
      ctx.lineWidth = brushSize * 0.92;
      drawStrokePath();
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.strokeStyle = selectedColor;
      ctx.fillStyle = selectedColor;
      ctx.lineWidth = brushSize;
      drawStrokePath();
    }

    lastPosRef.current = { x, y };
  };

  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (tool === 'bucket') return;
    if ('touches' in e) {
      lastTouchRef.current = Date.now();
    } else if (Date.now() - lastTouchRef.current < 450) {
      return;
    }
    const coords = getPointerCoords(e);
    if (!coords) return;

    const canvas = brushCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        brushUndoRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
        if (brushUndoRef.current.length > 15) brushUndoRef.current.shift();
      }
    }

    isDrawingRef.current = true;
    lastPosRef.current = null;
    drawSegment(coords.x, coords.y);
    onColorCompleted(activeNumber);
  };

  const moveDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawingRef.current) return;
    if (!('touches' in e) && Date.now() - lastTouchRef.current < 450) return;
    const coords = getPointerCoords(e);
    if (!coords) return;
    drawSegment(coords.x, coords.y);
  };

  const stopDrawing = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPosRef.current = null;
    persistBrushLayer();
  };

  const handleMagicFill = () => {
    sounds.playFanfare();
    const magicPalettes: FillPattern[] = ['dots', 'stars', 'stripes'];
    const nextPattern = magicPalettes[activeNumber % magicPalettes.length];
    const magic: NumberColors = {
      numberBody: lesson.color || '#F59E0B',
      itemMain: '#38BDF8',
      background: '#FEF9C3',
      decorStars: '#FBBF24',
      pattern: nextPattern,
    };
    saveColors(magic);
    try {
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.55 } });
    } catch {
      // ignore
    }
    speakText(`Magic! Number ${activeNumber} is shining with ${nextPattern}!`);
  };

  const handleConfirmClear = () => {
    sounds.playPop();
    saveColors(DEFAULT_COLORS);
    const canvas = brushCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    brushUndoRef.current = [];
    try {
      localStorage.removeItem(`kids_num_brush_${activeNumber}`);
    } catch {
      // ignore
    }
    setShowClearConfirm(false);
  };

  // Export complete high-resolution composite (SVG artwork + pattern + stars + brush strokes)
  const handleSaveArtwork = () => {
    sounds.playFanfare();
    const compositeCanvas = document.createElement('canvas');
    compositeCanvas.width = 760;
    compositeCanvas.height = 570;
    const ctx = compositeCanvas.getContext('2d');
    if (!ctx) return;

    const finalizeSave = () => {
      if (brushCanvasRef.current) {
        ctx.drawImage(brushCanvasRef.current, 0, 0, 760, 570);
      }
      const dataUrl = compositeCanvas.toDataURL('image/png');
      const art: SavedArtwork = {
        id: `number_art_${activeNumber}_${Date.now()}`,
        templateId: `num_${activeNumber}`,
        title: `Number ${activeNumber} - ${lesson.words.en}`,
        drawingDataUrl: dataUrl,
        timestamp: Date.now(),
        dataUrl,
        stickers: [],
      };
      markActivityCompleted(`num_${activeNumber}`, 'numbers', `Number ${activeNumber} - ${lesson.words.en}`, {
        number: activeNumber,
      });
      saveArtwork(art);
      setSaveSuccess(true);
      try {
        confetti({ particleCount: 40, spread: 60 });
      } catch {
        // ignore
      }
      speakText(`Saved Number ${activeNumber} to your artwork gallery!`);
      setTimeout(() => setSaveSuccess(false), 3000);
    };

    const svgEl = svgRef.current;
    if (svgEl) {
      const xml = new XMLSerializer().serializeToString(svgEl);
      const svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = colors.background;
        ctx.fillRect(0, 0, 760, 570);
        ctx.drawImage(img, 0, 0, 760, 570);
        URL.revokeObjectURL(url);
        finalizeSave();
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        ctx.fillStyle = colors.background;
        ctx.fillRect(0, 0, 760, 570);
        finalizeSave();
      };
      img.src = url;
    } else {
      ctx.fillStyle = colors.background;
      ctx.fillRect(0, 0, 760, 570);
      finalizeSave();
    }
  };

  const numberFillAttr =
    colors.pattern === 'solid' || colors.numberBody === '#FFFFFF'
      ? colors.numberBody
      : `url(#numPattern_${colors.pattern}_${activeNumber})`;

  const renderCompanionIllustration = () => {
    const isSingleDigit = activeNumber < 10;
    const itemX = isSingleDigit ? 268 : 284;
    const itemY = 152;

    return (
      <g
        className="cursor-pointer"
        onClick={(e) => handleRegionClick('itemMain', e)}
      >
        <g transform={`translate(${itemX}, ${itemY}) scale(0.95)`}>
          {/* Cute cloud badge */}
          <rect
            x="-58"
            y="-58"
            width="116"
            height="116"
            rx="28"
            fill={colors.itemMain}
            stroke="#1E293B"
            strokeWidth="6"
          />
          <text x="0" y="6" textAnchor="middle" dominantBaseline="central" fontSize="54">
            {lesson.itemEmoji}
          </text>
          <rect
            x="-52"
            y="36"
            width="104"
            height="20"
            rx="10"
            fill="#FFF7ED"
            stroke="#F59E0B"
            strokeWidth="2"
          />
          <text x="0" y="46" textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="900" fill="#78350F">
            {activeNumber} {lesson.itemName.slice(0, 10).toUpperCase()}
          </text>
        </g>
      </g>
    );
  };

  return (
    <div className="ui-8d-card-spring w-full max-w-2xl rounded-[26px] p-3.5 sm:p-5 border border-white/95 flex flex-col items-center gap-3 relative">
      {/* 1. Ultra-HD Crayon Bunny Header */}
      <div className="w-full flex items-center justify-between gap-2.5 bg-gradient-to-r from-pink-50 via-amber-50 to-sky-50 p-2.5 rounded-[20px] border border-pink-200/90">
        <button
          type="button"
          onClick={() => {
            sounds.playPop();
            speakText(
              `Let's color number ${activeNumber}! Pick a color, pattern, Rainbow brush, or tap Magic!`
            );
          }}
          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
        >
          <img
            src={crayonBuddyImg}
            alt="Cute bunny holding rainbow crayons"
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-[14px] object-cover border-2 border-white shadow-sm shrink-0"
          />
          <div className="min-w-0">
            <div className="text-[10.5px] font-black uppercase tracking-wider text-pink-700">
              AI Cartoon Number Studio
            </div>
            <div className="text-sm sm:text-base font-black text-[#1A2B49] truncate">
              Color #{activeNumber} · {lesson.words.en}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              sounds.playPop();
              speakText(
                `Tap any color and tap the giant number ${activeNumber}! You can also add polka dots, stripes, stars, or rainbow strokes!`
              );
            }}
            className="min-h-[40px] w-10 rounded-[12px] bg-white hover:bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center cursor-pointer"
            title="Hear coloring guide"
          >
            <Volume2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleMagicFill}
            className="min-h-[40px] px-3 rounded-[12px] bg-gradient-to-b from-amber-300 to-amber-500 text-amber-950 font-black text-xs border-b-[3px] border-amber-700 flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>Magic</span>
          </button>
        </div>
      </div>

      {/* 2. 5 Working Tools + Undo / Redo / Clear / Save */}
      <div className="w-full grid grid-cols-5 gap-1.5">
        {(
          [
            { id: 'bucket', label: 'Fill', icon: Droplet, active: 'from-rose-400 to-pink-600 border-pink-800' },
            { id: 'brush', label: 'Brush', icon: Paintbrush, active: 'from-sky-400 to-blue-600 border-blue-800' },
            { id: 'rainbow', label: 'Rainbow', icon: Sparkles, active: 'from-amber-400 via-pink-500 to-indigo-500 border-indigo-800' },
            { id: 'neon', label: 'Neon', icon: Zap, active: 'from-emerald-400 to-teal-600 border-teal-800' },
            { id: 'eraser', label: 'Eraser', icon: Eraser, active: 'from-slate-500 to-slate-700 border-slate-900' },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const isActive = tool === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                sounds.playTap();
                setTool(item.id);
              }}
              className={`min-h-[48px] px-1 py-1.5 rounded-[14px] border-b-[3px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-black cursor-pointer transition-colors ${
                isActive
                  ? `bg-gradient-to-b ${item.active} text-white shadow-xs`
                  : 'bg-[#F4F8FF] hover:bg-[#E7EFFC] text-[#334155] border-[#DCE6F7]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Pattern Picker + Brush Size + Actions Row */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 bg-[#F8FAFF] rounded-[16px] px-2.5 py-2 border border-[#DCE6F7]">
        <div className="flex items-center gap-1">
          {PATTERN_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                sounds.playPop();
                saveColors({ ...colors, pattern: opt.id });
              }}
              className={`min-h-[34px] px-2.5 rounded-[10px] text-[11px] font-black cursor-pointer transition-colors whitespace-nowrap ${
                colors.pattern === opt.id
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-purple-50'
              }`}
              title={`${opt.label} pattern inside number`}
            >
              {opt.icon} {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0 && brushUndoRef.current.length === 0}
            className="min-h-[34px] w-9 rounded-[10px] bg-white hover:bg-slate-100 disabled:opacity-35 text-slate-700 border border-slate-200 flex items-center justify-center cursor-pointer"
            title="Undo"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="min-h-[34px] w-9 rounded-[10px] bg-white hover:bg-slate-100 disabled:opacity-35 text-slate-700 border border-slate-200 flex items-center justify-center cursor-pointer"
            title="Redo"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowClearConfirm(true)}
            className="min-h-[34px] w-9 rounded-[10px] bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 flex items-center justify-center cursor-pointer"
            title="Clear Canvas"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleSaveArtwork}
            className="min-h-[34px] px-2.5 rounded-[10px] bg-teal-500 hover:bg-teal-600 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer whitespace-nowrap"
            title="Save to My Artwork"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* Brush Size Row when drawing */}
      {tool !== 'bucket' && (
        <div className="w-full flex items-center justify-between gap-2 px-2">
          <span className="text-xs font-extrabold text-slate-600">Brush Size:</span>
          <div className="flex items-center gap-2">
            {[
              { sz: 8, label: 'S' },
              { sz: 14, label: 'M' },
              { sz: 24, label: 'L' },
            ].map((b) => (
              <button
                key={b.sz}
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setBrushSize(b.sz);
                }}
                className={`min-h-[34px] px-3 rounded-[10px] text-xs font-black flex items-center gap-1.5 cursor-pointer border ${
                  brushSize === b.sz
                    ? 'bg-sky-500 text-white border-sky-700'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                <span
                  className={`rounded-full inline-block ${
                    brushSize === b.sz ? 'bg-white' : 'bg-slate-700'
                  }`}
                  style={{ width: b.sz * 0.65, height: b.sz * 0.65 }}
                />
                <span>{b.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {saveSuccess && (
        <div className="w-full bg-teal-50 border border-teal-300 text-teal-900 text-xs font-black p-2 rounded-[14px] text-center flex items-center justify-center gap-1.5">
          <Check className="w-4 h-4 text-teal-600" />
          <span>Saved Number {activeNumber} to My Artwork Gallery!</span>
        </div>
      )}

      {/* 3. Main Coloring SVG + Brush Canvas (100% leak-proof & properly layered!) */}
      <div className="relative w-full aspect-[4/3] max-h-[330px] bg-white rounded-[22px] border-3 border-pink-300 overflow-hidden shadow-inner flex items-center justify-center select-none">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
          className="w-full h-full absolute inset-0 select-none z-10"
        >
          <defs>
            <pattern
              id={`numPattern_dots_${activeNumber}`}
              width="22"
              height="22"
              patternUnits="userSpaceOnUse"
            >
              <rect width="22" height="22" fill={colors.numberBody} />
              <circle cx="11" cy="11" r="4.5" fill="rgba(255,255,255,0.55)" />
            </pattern>
            <pattern
              id={`numPattern_stripes_${activeNumber}`}
              width="18"
              height="18"
              patternTransform="rotate(35)"
              patternUnits="userSpaceOnUse"
            >
              <rect width="18" height="18" fill={colors.numberBody} />
              <rect width="7" height="18" fill="rgba(255,255,255,0.42)" />
            </pattern>
            <pattern
              id={`numPattern_stars_${activeNumber}`}
              width="28"
              height="28"
              patternUnits="userSpaceOnUse"
            >
              <rect width="28" height="28" fill={colors.numberBody} />
              <text x="14" y="15" textAnchor="middle" dominantBaseline="central" fontSize="14" fill="rgba(255,255,255,0.72)">
                ★
              </text>
            </pattern>
          </defs>

          {/* Background Region */}
          <rect
            x="4"
            y="4"
            width="372"
            height="277"
            rx="20"
            fill={colors.background}
            stroke="#CBD5E1"
            strokeWidth="3"
            className="cursor-pointer"
            onClick={(e) => handleRegionClick('background', e)}
          />

          {/* Decorative Stars & Bubbles */}
          <g className="cursor-pointer" onClick={(e) => handleRegionClick('decorStars', e)}>
            <path
              d="M 40,34 L 44,44 L 55,45 L 46,52 L 49,62 L 40,56 L 31,62 L 34,52 L 25,45 L 36,44 Z"
              fill={colors.decorStars}
              stroke="#1E293B"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M 338,32 L 341,39 L 349,40 L 343,45 L 345,53 L 338,48 L 331,53 L 333,45 L 327,40 L 335,39 Z"
              fill={colors.decorStars}
              stroke="#1E293B"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <circle cx="46" cy="232" r="12" fill={colors.decorStars} stroke="#1E293B" strokeWidth="3.5" />
            <circle cx="70" cy="246" r="6.5" fill={colors.decorStars} stroke="#1E293B" strokeWidth="2.5" />
            <circle cx="332" cy="236" r="9" fill={colors.decorStars} stroke="#1E293B" strokeWidth="3" />
          </g>

          {/* Giant Sealed Bubble Number */}
          <g
            className="cursor-pointer"
            onClick={(e) => handleRegionClick('numberBody', e)}
          >
            <text
              x={activeNumber < 10 ? '128' : activeNumber < 100 ? '122' : '116'}
              y="150"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={activeNumber < 10 ? '176' : activeNumber < 100 ? '132' : '96'}
              fontWeight="800"
              fontFamily="Fredoka, Nunito, sans-serif"
              fill={numberFillAttr}
              stroke="#1E293B"
              strokeWidth="14"
              strokeLinejoin="round"
              paintOrder="stroke fill"
            >
              {activeNumber}
            </text>
            {/* Friendly cartoon face */}
            <circle cx={activeNumber < 10 ? '114' : '104'} cy="112" r="5" fill="#1E293B" />
            <circle cx={activeNumber < 10 ? '142' : '132'} cy="112" r="5" fill="#1E293B" />
            <circle cx={activeNumber < 10 ? '116' : '106'} cy="110" r="1.8" fill="#FFFFFF" />
            <circle cx={activeNumber < 10 ? '144' : '134'} cy="110" r="1.8" fill="#FFFFFF" />
            <circle cx={activeNumber < 10 ? '106' : '96'} cy="121" r="4" fill="#F472B6" opacity="0.7" />
            <circle cx={activeNumber < 10 ? '150' : '140'} cy="121" r="4" fill="#F472B6" opacity="0.7" />
            <path
              d={activeNumber < 10 ? 'M 121,122 Q 128,129 135,122' : 'M 111,122 Q 118,129 125,122'}
              stroke="#1E293B"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
          </g>

          {/* Companion Cartoon Illustration */}
          {renderCompanionIllustration()}

          {/* Bottom Number Banner */}
          <g transform="translate(190, 258)">
            <rect x="-92" y="-13" width="184" height="24" rx="12" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5" />
            <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="900" fill="#78350F">
              {lesson.words.en?.toUpperCase()}
            </text>
          </g>
        </svg>

        {/* Brush Drawing Layer sits above SVG only when Brush/Rainbow/Neon/Eraser is active */}
        <canvas
          ref={brushCanvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onMouseDown={startDrawing}
          onMouseMove={moveDrawing}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={moveDrawing}
          onTouchEnd={stopDrawing}
          onTouchCancel={stopDrawing}
          className={`absolute inset-0 w-full h-full touch-none z-20 ${
            tool !== 'bucket' ? 'cursor-crosshair pointer-events-auto' : 'pointer-events-none'
          }`}
        />
      </div>

      {/* 4. Color Swatches Palette */}
      <div className="w-full flex flex-wrap items-center justify-center gap-2 px-1">
        {PALETTE.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              sounds.playTap();
              setSelectedColor(c);
              if (tool === 'eraser') setTool('bucket');
            }}
            aria-label={`Select color ${c}`}
            className={`w-9 h-9 rounded-full shrink-0 border-2 border-white shadow-xs cursor-pointer transition-transform ${
              selectedColor === c && tool !== 'eraser'
                ? 'scale-115 ring-2 ring-slate-900 ring-offset-1'
                : 'hover:scale-105'
            }`}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>

      {/* 5. Navigation Controls */}
      <div className="w-full flex items-center justify-between gap-2 pt-2 border-t border-[#E6EEF9]">
        <button
          type="button"
          onClick={() => {
            sounds.playPop();
            onPrevNumber();
          }}
          disabled={!hasPrev}
          className="min-h-[44px] flex items-center justify-center gap-1 flex-1 px-3 py-2 rounded-[15px] bg-[#EFF4FC] hover:bg-[#E1EAF9] disabled:opacity-35 text-[#1A2B49] text-xs sm:text-sm font-black border border-[#DCE6F7] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Prev</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sounds.playFanfare();
            try {
              confetti({ particleCount: 40, spread: 60 });
            } catch {
              // ignore
            }
            onColorCompleted(activeNumber);
            speakText(`Number ${activeNumber} completed! Great job!`);
            if (hasNext) onNextNumber();
          }}
          className="min-h-[44px] flex items-center justify-center gap-1.5 flex-[1.4] px-4 py-2 rounded-[15px] bg-gradient-to-b from-emerald-400 to-emerald-600 text-white text-xs sm:text-sm font-black border-b-[3px] border-emerald-800 cursor-pointer"
        >
          <Star className="w-4 h-4 fill-amber-300 text-amber-200" />
          <span>Next #{Math.min(100, activeNumber + 1)}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Clear Confirmation Dialog */}
      {showClearConfirm && (
        <div className="absolute inset-0 bg-black/50 z-50 rounded-[26px] flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] p-5 max-w-xs w-full text-center border-3 border-rose-300 shadow-xl space-y-3">
            <span className="text-3xl">🧹</span>
            <h4 className="text-sm font-black text-slate-800">Clear this page?</h4>
            <p className="text-xs text-slate-500">Reset all colors and brush strokes for #{activeNumber}?</p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 min-h-[42px] px-3 py-1.5 rounded-[12px] bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Keep Drawing
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="flex-1 min-h-[42px] px-3 py-1.5 rounded-[12px] bg-rose-500 text-white font-black text-xs cursor-pointer"
              >
                Yes, Clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
