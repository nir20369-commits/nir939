import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Sparkles,
  Wand2,
  Check,
  Star,
  Paintbrush,
  Droplet,
  Undo2,
  Redo2,
  Eraser,
  Download,
  Trash2
} from 'lucide-react';
import { sounds, speakText } from '../services/soundEffects';
import { NumberLesson, SavedArtwork } from '../types';
import { getSavedArtworks, saveArtwork } from '../services/storage';
import { markActivityCompleted } from '../services/progressDatabase';

interface NumberColoringViewProps {
  activeNumber: number;
  lesson: NumberLesson;
  onNextNumber: () => void;
  onPrevNumber: () => void;
  hasNext: boolean;
  hasPrev: boolean;
  onColorCompleted: (number: number) => void;
}

interface NumberColors {
  numberBody: string;
  numberPattern?: string;
  itemMain: string;
  itemAccent: string;
  background: string;
  decorStars: string;
}

const DEFAULT_COLORS: NumberColors = {
  numberBody: '#FFFFFF',
  numberPattern: '#FFFBEB',
  itemMain: '#FFFFFF',
  itemAccent: '#FFFFFF',
  background: '#FFFFFF',
  decorStars: '#FFFFFF'
};

const PALETTE = [
  '#EF4444', // Red
  '#F97316', // Orange
  '#F59E0B', // Amber
  '#FACC15', // Yellow
  '#10B981', // Emerald
  '#14B8A6', // Teal
  '#06B6D4', // Cyan
  '#3B82F6', // Blue
  '#6366F1', // Indigo
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#F43F5E', // Rose
  '#84CC16', // Lime
  '#A855F7', // Violet
  '#78350F', // Brown
  '#64748B', // Slate
  '#FFFFFF', // White
];

export const NumberColoringView: React.FC<NumberColoringViewProps> = ({
  activeNumber,
  lesson,
  onNextNumber,
  onPrevNumber,
  hasNext,
  hasPrev,
  onColorCompleted,
}) => {
  // Load saved colors for this number
  const [colors, setColors] = useState<NumberColors>(() => {
    try {
      const saved = localStorage.getItem(`kids_num_colors_${activeNumber}`);
      return saved ? JSON.parse(saved) : DEFAULT_COLORS;
    } catch {
      return DEFAULT_COLORS;
    }
  });

  const [selectedColor, setSelectedColor] = useState<string>('#EF4444');
  const [tool, setTool] = useState<'bucket' | 'brush' | 'eraser'>('bucket');
  const [brushSize, setBrushSize] = useState<number>(18);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Undo & Redo History Stacks
  const [undoStack, setUndoStack] = useState<NumberColors[]>([]);
  const [redoStack, setRedoStack] = useState<NumberColors[]>([]);

  const brushCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Sync when activeNumber changes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`kids_num_colors_${activeNumber}`);
      setColors(saved ? JSON.parse(saved) : DEFAULT_COLORS);
    } catch {
      setColors(DEFAULT_COLORS);
    }
    setUndoStack([]);
    setRedoStack([]);
    setShowClearConfirm(false);
    setSaveSuccess(false);

    // Clear brush canvas for new number
    const canvas = brushCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [activeNumber]);

  // Save color state with Undo recording
  const saveColors = (newColors: NumberColors, recordHistory = true) => {
    if (recordHistory) {
      setUndoStack((prev) => [...prev.slice(-20), colors]);
      setRedoStack([]);
    }

    setColors(newColors);
    try {
      localStorage.setItem(`kids_num_colors_${activeNumber}`, JSON.stringify(newColors));
    } catch {}

    // If number body is colored (not white), mark as completed
    if (newColors.numberBody !== '#FFFFFF') {
      onColorCompleted(activeNumber);
    }
  };

  // Undo Handler
  const handleUndo = () => {
    if (undoStack.length === 0) return;
    sounds.playTap();
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, prev.length - 1));
    setRedoStack((prev) => [...prev, colors]);
    setColors(previous);
    try {
      localStorage.setItem(`kids_num_colors_${activeNumber}`, JSON.stringify(previous));
    } catch {}
  };

  // Redo Handler
  const handleRedo = () => {
    if (redoStack.length === 0) return;
    sounds.playTap();
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, prev.length - 1));
    setUndoStack((prev) => [...prev, colors]);
    setColors(next);
    try {
      localStorage.setItem(`kids_num_colors_${activeNumber}`, JSON.stringify(next));
    } catch {}
  };

  // Bucket fill click on an SVG region
  const handleRegionClick = (region: keyof NumberColors, e: React.MouseEvent) => {
    if (tool !== 'bucket' && tool !== 'eraser') return;
    e.stopPropagation();
    sounds.playPop();

    const targetFill = tool === 'eraser' ? '#FFFFFF' : selectedColor;
    const updated = { ...colors, [region]: targetFill };
    saveColors(updated);

    // Confetti pop on first color of the number
    if (tool === 'bucket' && region === 'numberBody' && colors.numberBody === '#FFFFFF') {
      confetti({
        particleCount: 30,
        spread: 60,
        origin: { y: 0.6 }
      });
      speakText(`${lesson.words.en || activeNumber}! Beautiful color!`);
    }
  };

  // Brush / Eraser drawing handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (tool === 'bucket') return;
    setIsDrawing(true);
    drawBrush(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const drawBrush = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing && e.type !== 'mousedown' && e.type !== 'touchstart') return;
    const canvas = brushCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.save();
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, brushSize, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      ctx.fillStyle = selectedColor;
      ctx.fill();
    }
    ctx.restore();

    onColorCompleted(activeNumber);
  };

  // Magic Rainbow Auto-fill
  const handleMagicFill = () => {
    sounds.playFanfare();
    const magic: NumberColors = {
      numberBody: lesson.color || '#F59E0B',
      numberPattern: '#FEF08A',
      itemMain: '#38BDF8',
      itemAccent: '#F43F5E',
      background: '#FEF9C3',
      decorStars: '#FBBF24'
    };
    saveColors(magic);
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.55 }
    });
    speakText(`Magic! Number ${activeNumber} is shining!`);
  };

  // Clear Canvas confirmed
  const handleConfirmClear = () => {
    sounds.playPop();
    saveColors(DEFAULT_COLORS);
    const canvas = brushCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setShowClearConfirm(false);
  };

  // Save Artwork to Gallery
  const handleSaveArtwork = () => {
    sounds.playFanfare();
    const compositeCanvas = document.createElement('canvas');
    compositeCanvas.width = 400;
    compositeCanvas.height = 300;
    const ctx = compositeCanvas.getContext('2d');
    if (ctx) {
      // Background
      ctx.fillStyle = colors.background;
      ctx.fillRect(0, 0, 400, 300);

      // Draw brush strokes
      if (brushCanvasRef.current) {
        ctx.drawImage(brushCanvasRef.current, 0, 0, 400, 300);
      }

      // Draw large styled number text
      ctx.font = '800 130px Nunito, Comic Sans MS, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 14;
      ctx.strokeText(activeNumber.toString(), 150, 160);
      ctx.fillStyle = colors.numberBody;
      ctx.fillText(activeNumber.toString(), 150, 160);

      // Title & Emoji
      ctx.font = 'bold 22px sans-serif';
      ctx.fillStyle = '#1E293B';
      ctx.fillText(`${lesson.words.en?.toUpperCase()} ${lesson.itemEmoji}`, 200, 270);

      const dataUrl = compositeCanvas.toDataURL('image/png');
      const art: SavedArtwork = {
        id: `number_art_${activeNumber}_${Date.now()}`,
        templateId: `num_${activeNumber}`,
        title: `Number ${activeNumber} - ${lesson.words.en}`,
        
        
        drawingDataUrl: dataUrl,
      timestamp: Date.now(),
      dataUrl: dataUrl,
        stickers: []
      };

      markActivityCompleted(`num_${activeNumber}`, 'numbers', `Number ${activeNumber} - ${lesson.words.en}`, { number: activeNumber });
      saveArtwork(art);
      setSaveSuccess(true);
      confetti({ particleCount: 40, spread: 60 });
      speakText(`Saved Number ${activeNumber} to your artwork gallery!`);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  // Determine companion illustration for number
  const renderCompanionIllustration = () => {
    const isSingleDigit = activeNumber < 10;
    const itemX = isSingleDigit ? 260 : 275;
    const itemY = 170;

    return (
      <g className="cursor-pointer transition-transform hover:scale-105" onClick={(e) => handleRegionClick('itemMain', e)}>
        {activeNumber === 1 ? (
          // Smiling Sun/Star for Number 1
          <g transform={`translate(${itemX}, ${itemY}) scale(0.95)`}>
            <path
              d="M 0,-60 L 0,-40 M 42,-42 L 28,-28 M 60,0 L 40,0 M 42,42 L 28,28 M 0,60 L 0,40 M -42,42 L -28,28 M -60,0 L -40,0 M -42,-42 L -28,-28"
              stroke="#1E293B"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <circle
              cx="0"
              cy="0"
              r="38"
              fill={colors.itemMain}
              stroke="#1E293B"
              strokeWidth="7"
            />
            <circle cx="-16" cy="8" r="6" fill="#F472B6" />
            <circle cx="16" cy="8" r="6" fill="#F472B6" />
            <circle cx="-12" cy="-4" r="4" fill="#1E293B" />
            <circle cx="12" cy="-4" r="4" fill="#1E293B" />
            <path d="M -10,12 Q 0,22 10,12" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" fill="none" />
            <text x="0" y="65" textAnchor="middle" fontSize="13" fontWeight="900" fill="#475569">
              1 {lesson.itemName.toUpperCase()}
            </text>
          </g>
        ) : activeNumber === 2 ? (
          // Cute Duckling for Number 2
          <g transform={`translate(${itemX}, ${itemY}) scale(0.9)`}>
            <path
              d="M -30,10 C -30,35 15,35 30,15 C 35,5 30,-15 10,-15 C -10,-15 -25,-5 -30,10 Z"
              fill={colors.itemMain}
              stroke="#1E293B"
              strokeWidth="7"
            />
            <circle cx="-18" cy="-25" r="20" fill={colors.itemMain} stroke="#1E293B" strokeWidth="7" />
            <path d="M -35,-25 L -48,-20 L -35,-15 Z" fill="#F97316" stroke="#1E293B" strokeWidth="5" />
            <circle cx="-22" cy="-28" r="3.5" fill="#1E293B" />
            <path d="M -45,35 Q -25,25 -5,35 Q 15,45 35,35" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" fill="none" />
            <text x="0" y="65" textAnchor="middle" fontSize="13" fontWeight="900" fill="#475569">
              2 DUCKLINGS
            </text>
          </g>
        ) : (
          // Universal Cute Mascot for all numbers up to 100
          <g transform={`translate(${itemX}, ${itemY}) scale(0.9)`}>
            <circle
              cx="0"
              cy="0"
              r="40"
              fill={colors.itemMain}
              stroke="#1E293B"
              strokeWidth="7"
            />
            <circle cx="-14" cy="-5" r="4.5" fill="#1E293B" />
            <circle cx="14" cy="-5" r="4.5" fill="#1E293B" />
            <circle cx="-18" cy="8" r="5" fill="#F472B6" />
            <circle cx="18" cy="8" r="5" fill="#F472B6" />
            <path d="M -10,10 Q 0,20 10,10" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" fill="none" />
            <text x="0" y="-18" textAnchor="middle" fontSize="24">
              {lesson.itemEmoji}
            </text>
            <text x="0" y="60" textAnchor="middle" fontSize="13" fontWeight="900" fill="#475569">
              {lesson.itemName.toUpperCase()}
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <div className="w-full max-w-lg bg-white rounded-3xl p-3 sm:p-4 border-3 border-pink-400 shadow-md flex flex-col items-center relative">
      {/* 1. Header with Page Indicator and Next/Prev Controls */}
      <div className="w-full flex items-center justify-between gap-2 mb-2 bg-pink-50 p-2 rounded-2xl border border-pink-200">
        <button
          onClick={() => {
            sounds.playPop();
            onPrevNumber();
          }}
          disabled={!hasPrev}
          className="cartoon-btn-3d flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-40 text-slate-700 text-xs font-black border border-slate-300 shadow-xs cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>⬅️ Prev</span>
        </button>

        <div className="flex flex-col items-center">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-pink-700">
            Number Coloring Page
          </span>
          <span className="text-base font-black text-pink-950 leading-none">
            {activeNumber} of 100
          </span>
        </div>

        <button
          onClick={() => {
            sounds.playPop();
            onNextNumber();
          }}
          disabled={!hasNext}
          className="cartoon-btn-3d flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white text-xs font-black shadow-xs cursor-pointer"
        >
          <span>Next {activeNumber < 100 ? activeNumber + 1 : ''}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Tool Mode Bar: Bucket, Brush, Eraser, Undo, Redo, Clear */}
      <div className="w-full flex items-center justify-between gap-1.5 mb-2 flex-wrap">
        {/* Tools */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => {
              sounds.playTap();
              setTool('bucket');
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-black cursor-pointer transition-all ${
              tool === 'bucket' ? 'bg-pink-500 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
            title="Bucket Fill"
          >
            <Droplet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Bucket</span>
          </button>
          <button
            onClick={() => {
              sounds.playTap();
              setTool('brush');
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-black cursor-pointer transition-all ${
              tool === 'brush' ? 'bg-pink-500 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
            title="Brush / Marker"
          >
            <Paintbrush className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Brush</span>
          </button>
          <button
            onClick={() => {
              sounds.playTap();
              setTool('eraser');
            }}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-black cursor-pointer transition-all ${
              tool === 'eraser' ? 'bg-pink-500 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
            title="Eraser"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Eraser</span>
          </button>
        </div>

        {/* Undo, Redo, Magic, Clear, Save */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="cartoon-btn-3d p-1.5 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-30 text-slate-700 border border-slate-300 cursor-pointer"
            title="Undo"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="cartoon-btn-3d p-1.5 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-30 text-slate-700 border border-slate-300 cursor-pointer"
            title="Redo"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleMagicFill}
            className="cartoon-btn-3d flex items-center gap-1 px-2 py-1 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-black border border-amber-300 shadow-xs cursor-pointer"
            title="Magic Rainbow Fill"
          >
            <Wand2 className="w-3.5 h-3.5 text-amber-600" />
            <span className="hidden sm:inline">Magic</span>
          </button>
          <button
            onClick={() => setShowClearConfirm(true)}
            className="cartoon-btn-3d p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-300 cursor-pointer"
            title="Clear Canvas"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleSaveArtwork}
            className="cartoon-btn-3d flex items-center gap-1 px-2 py-1 rounded-xl bg-teal-100 hover:bg-teal-200 text-teal-900 text-xs font-black border border-teal-300 shadow-xs cursor-pointer"
            title="Save to My Artwork"
          >
            <Download className="w-3.5 h-3.5 text-teal-600" />
            <span className="hidden sm:inline">Save</span>
          </button>
        </div>
      </div>

      {/* Save Success Alert Banner */}
      {saveSuccess && (
        <div className="w-full mb-2 bg-teal-50 border border-teal-300 text-teal-900 text-xs font-black p-1.5 rounded-xl text-center animate-fade-in flex items-center justify-center gap-1">
          <Check className="w-4 h-4 text-teal-600" />
          <span>Saved to My Artwork Gallery!</span>
        </div>
      )}

      {/* 3. Main Coloring Canvas & SVG Vector Area (100% LEAK-PROOF) */}
      <div className="relative w-full aspect-[4/3] max-h-[300px] bg-slate-50 rounded-2xl border-3 border-pink-300 overflow-hidden shadow-inner flex items-center justify-center select-none">
        {/* Brush drawing layer (underneath outlines) */}
        <canvas
          ref={brushCanvasRef}
          width={380}
          height={285}
          onMouseDown={startDrawing}
          onMouseUp={stopDrawing}
          onMouseMove={drawBrush}
          onTouchStart={startDrawing}
          onTouchEnd={stopDrawing}
          onTouchMove={drawBrush}
          className={`absolute inset-0 w-full h-full ${
            tool === 'brush' || tool === 'eraser' ? 'cursor-crosshair pointer-events-auto' : 'pointer-events-none'
          }`}
        />

        {/* Crisp Vector Line-Art & Coloring SVG (Bucket click fills exact region) */}
        <svg
          ref={svgRef}
          viewBox="0 0 380 285"
          className="w-full h-full absolute inset-0 select-none"
        >
          {/* Background Card Region */}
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

          {/* Floating Stars / Bubbles */}
          <g className="cursor-pointer" onClick={(e) => handleRegionClick('decorStars', e)}>
            <path
              d="M 40,30 L 43,38 L 52,39 L 45,45 L 47,54 L 40,49 L 33,54 L 35,45 L 28,39 L 37,38 Z"
              fill={colors.decorStars}
              stroke="#1E293B"
              strokeWidth="3.5"
            />
            <path
              d="M 340,35 L 342,41 L 349,42 L 343,47 L 345,54 L 340,50 L 335,54 L 337,47 L 331,42 L 338,41 Z"
              fill={colors.decorStars}
              stroke="#1E293B"
              strokeWidth="3"
            />
            <circle cx="50" cy="240" r="10" fill={colors.decorStars} stroke="#1E293B" strokeWidth="3" />
            <circle cx="70" cy="250" r="5" fill={colors.decorStars} stroke="#1E293B" strokeWidth="2.5" />
          </g>

          {/* Giant Number Bubble (100% Sealed Geometric Shape - NEVER SPILLS!) */}
          <g
            className="cursor-pointer transition-transform hover:scale-[1.02]"
            onClick={(e) => handleRegionClick('numberBody', e)}
          >
            {activeNumber === 1 ? (
              // Stylized Bubble Number 1
              <path
                d="M 85,90 C 85,80 100,70 125,70 L 150,70 C 168,70 180,84 180,102 L 180,210 L 205,210 C 218,210 225,218 225,230 C 225,242 218,250 205,250 L 95,250 C 82,250 75,242 75,230 C 75,218 82,210 95,210 L 125,210 L 125,130 L 100,145 C 90,150 78,145 74,132 C 70,119 75,104 85,90 Z"
                fill={colors.numberBody}
                stroke="#1E293B"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              // Stylized Bubble Text for all numbers
              <text
                x={activeNumber < 10 ? '145' : '135'}
                y="180"
                textAnchor="middle"
                fontSize={activeNumber < 10 ? '160' : activeNumber < 100 ? '125' : '95'}
                fontWeight="800"
                fontFamily="Nunito, Comic Sans MS, sans-serif"
                fill={colors.numberBody}
                stroke="#1E293B"
                strokeWidth="14"
                strokeLinejoin="round"
                paintOrder="stroke fill"
              >
                {activeNumber}
              </text>
            )}

            {/* Cute Cartoon Eyes on the Number */}
            <circle cx={activeNumber < 10 ? '125' : '110'} cy="115" r="6" fill="#1E293B" />
            <circle cx={activeNumber < 10 ? '155' : '140'} cy="115" r="6" fill="#1E293B" />
            <circle cx={activeNumber < 10 ? '127' : '112'} cy="113" r="2" fill="#FFFFFF" />
            <circle cx={activeNumber < 10 ? '157' : '142'} cy="113" r="2" fill="#FFFFFF" />
            {/* Cute Cheeks */}
            <circle cx={activeNumber < 10 ? '118' : '103'} cy="125" r="4.5" fill="#F472B6" />
            <circle cx={activeNumber < 10 ? '162' : '147'} cy="125" r="4.5" fill="#F472B6" />
            {/* Cute Smile */}
            <path
              d={activeNumber < 10 ? 'M 132,126 Q 140,134 148,126' : 'M 117,126 Q 125,134 133,126'}
              stroke="#1E293B"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
            />
          </g>

          {/* Accompanying Cute Cartoon Illustration */}
          {renderCompanionIllustration()}

          {/* Bottom Number Title Banner */}
          <g transform="translate(190, 268)">
            <rect x="-80" y="-14" width="160" height="20" rx="10" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
            <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fontSize="12" fontWeight="900" fill="#78350F">
              {lesson.words.en?.toUpperCase()}
            </text>
          </g>
        </svg>
      </div>

      {/* 4. All Color Palette Swatches Visible Together */}
      <div className="w-full mt-2.5">
        <div className="flex flex-wrap items-center justify-center gap-2 pb-1 px-1">
          {PALETTE.map((c) => (
            <button
              key={c}
              onClick={() => {
                sounds.playTap();
                setSelectedColor(c);
                if (tool === 'eraser') setTool('brush');
              }}
              aria-label={`Select color ${c}`}
              className={`ui-option-tile w-8 h-8 sm:w-9 sm:h-9 rounded-full shrink-0 border-2 border-white shadow-xs cursor-pointer ${
                selectedColor === c && tool !== 'eraser' ? 'scale-120 ring-2 ring-slate-800 ring-offset-1' : ''
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      {/* 5. Big Kid-Friendly Navigation & Completion Buttons */}
      <div className="w-full flex items-center justify-between gap-2 mt-3 pt-2 border-t border-slate-100">
        <button
          onClick={() => {
            sounds.playPop();
            onPrevNumber();
          }}
          disabled={!hasPrev}
          className="cartoon-btn-3d flex items-center justify-center gap-1 flex-1 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-800 text-xs sm:text-sm font-black border border-slate-300 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        <button
          onClick={() => {
            sounds.playFanfare();
            confetti({ particleCount: 40, spread: 60 });
            onColorCompleted(activeNumber);
            speakText(`Number ${activeNumber} completed! Great job!`);
            if (hasNext) onNextNumber();
          }}
          className="cartoon-btn-3d flex items-center justify-center gap-1.5 flex-[1.4] py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs sm:text-sm font-black shadow-md border-2 border-emerald-400 cursor-pointer"
        >
          <Star className="w-4 h-4 fill-amber-300 text-amber-200 animate-spin" />
          <span>Next Page ➡️</span>
        </button>
      </div>

      {/* Clear Confirmation Dialog */}
      {showClearConfirm && (
        <div className="absolute inset-0 bg-black/50 z-50 rounded-3xl flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-4 max-w-xs text-center border-3 border-rose-300 shadow-xl space-y-3 animate-scale-in">
            <span className="text-3xl">🧹</span>
            <h4 className="text-sm font-black text-slate-800">Clear this page?</h4>
            <p className="text-xs text-slate-500">Do you want to reset all colors and start fresh?</p>
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="cartoon-btn-3d px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
              >
                Keep Drawing
              </button>
              <button
                onClick={handleConfirmClear}
                className="cartoon-btn-3d px-3 py-1.5 rounded-xl bg-rose-500 text-white font-bold text-xs"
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
