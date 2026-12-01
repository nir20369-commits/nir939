import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Search, Download, RotateCcw, RotateCw, Trash2, Sparkles, PaintBucket, Brush, Eraser, Check, Star } from 'lucide-react';
import { sounds } from '../utils/audio';

interface ColoringBookScreenProps {
  onBack: () => void;
  onReward: (stars: number) => void;
  initialPageId?: string;
}

interface PageItem {
  id: string;
  title: string;
  category: string;
  emoji: string;
  count?: string;
  cardBg: string;
  svgType: 'cat' | 'apple' | 'ball' | 'dolphin' | 'car' | 'lion' | 'cupcake' | 'rocket' | 'castle';
}

export const ColoringBookScreen: React.FC<ColoringBookScreenProps> = ({
  onBack,
  onReward,
  initialPageId,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activePage, setActivePage] = useState<PageItem | null>(null);

  // Canvas State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [currentColor, setCurrentColor] = useState<string>('#EC4899');
  const [currentTool, setCurrentTool] = useState<'brush' | 'fill' | 'eraser' | 'rainbow'>('brush');
  const [brushSize, setBrushSize] = useState<number>(14);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [celebration, setCelebration] = useState<boolean>(false);

  const categories = [
    'All',
    'Animals',
    'Vehicles',
    'Ocean',
    'Fairy Tales',
    'Sweet Treats',
    'Space Cosmos'
  ];

  const pagesCatalog: PageItem[] = [
    { id: 'cat', title: 'Cute Kitten', category: 'Animals', emoji: '🐱', count: '42 Pages', cardBg: 'from-amber-100 to-orange-100', svgType: 'cat' },
    { id: 'lion', title: 'Cute Animals', category: 'Animals', emoji: '🦁', count: '42 Pages', cardBg: 'from-amber-100 to-yellow-100', svgType: 'lion' },
    { id: 'car', title: 'Speedy Vehicles', category: 'Vehicles', emoji: '🚗', count: '36 Pages', cardBg: 'from-rose-100 to-red-100', svgType: 'car' },
    { id: 'dolphin', title: 'Ocean Wonders', category: 'Ocean', emoji: '🐬', count: '36 Pages', cardBg: 'from-cyan-100 to-blue-100', svgType: 'dolphin' },
    { id: 'castle', title: 'Fairy Tales & Fantasy', category: 'Fairy Tales', emoji: '🏰', count: '36 Pages', cardBg: 'from-purple-100 to-pink-100', svgType: 'castle' },
    { id: 'cupcake', title: 'Sweet Treats', category: 'Sweet Treats', emoji: '🧁', count: '32 Pages', cardBg: 'from-pink-100 to-rose-100', svgType: 'cupcake' },
    { id: 'rocket', title: 'Space Cosmos', category: 'Space Cosmos', emoji: '🚀', count: '32 Pages', cardBg: 'from-indigo-100 to-purple-100', svgType: 'rocket' },
    { id: 'apple', title: 'Red Apple', category: 'Sweet Treats', emoji: '🍎', count: '12 Pages', cardBg: 'from-red-100 to-amber-100', svgType: 'apple' },
    { id: 'ball', title: 'Playful Ball', category: 'Vehicles', emoji: '⚽', count: '10 Pages', cardBg: 'from-sky-100 to-blue-100', svgType: 'ball' },
  ];

  const paletteColors = [
    '#EF4444', '#F97316', '#FBBF24', '#84CC16', '#10B981', '#06B6D4', '#3B82F6', '#8B5CF6',
    '#EC4899', '#F43F5E', '#A855F7', '#6366F1', '#14B8A6', '#22C55E', '#EAB308', '#64748B'
  ];

  useEffect(() => {
    if (initialPageId) {
      const found = pagesCatalog.find(p => p.id === initialPageId);
      if (found) setActivePage(found);
    }
  }, [initialPageId]);

  // Setup Canvas when entering drawing mode
  useEffect(() => {
    if (!activePage || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    // Set high resolution
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);

    // Fill clean white background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Draw the Line Art for the page
    drawLineArt(ctx, activePage.svgType, rect.width, rect.height);

    // Save initial state to history
    const initialImg = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory([initialImg]);
    setHistoryIndex(0);
  }, [activePage]);

  const drawLineArt = (ctx: CanvasRenderingContext2D, type: string, w: number, h: number) => {
    ctx.save();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const cx = w / 2;
    const cy = h / 2 - 10;

    if (type === 'cat') {
      // Cute kitten matching the mockup!
      // Ears
      ctx.beginPath();
      ctx.moveTo(cx - 50, cy - 40);
      ctx.lineTo(cx - 70, cy - 80);
      ctx.lineTo(cx - 20, cy - 65);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx + 20, cy - 65);
      ctx.lineTo(cx + 70, cy - 80);
      ctx.lineTo(cx + 50, cy - 40);
      ctx.stroke();

      // Head
      ctx.beginPath();
      ctx.ellipse(cx, cy - 35, 60, 50, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Big starry eyes
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(cx - 22, cy - 40, 9, 0, Math.PI * 2);
      ctx.arc(cx + 22, cy - 40, 9, 0, Math.PI * 2);
      ctx.fill();

      // White eye sparkles
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx - 25, cy - 43, 3.5, 0, Math.PI * 2);
      ctx.arc(cx + 19, cy - 43, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Cute nose & mouth
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy - 25);
      ctx.lineTo(cx + 4, cy - 25);
      ctx.lineTo(cx, cy - 21);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx - 6, cy - 18, 6, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 6, cy - 18, 6, 0, Math.PI);
      ctx.stroke();

      // Whiskers
      ctx.beginPath();
      ctx.moveTo(cx - 35, cy - 25); ctx.lineTo(cx - 65, cy - 30);
      ctx.moveTo(cx - 35, cy - 20); ctx.lineTo(cx - 65, cy - 18);
      ctx.moveTo(cx + 35, cy - 25); ctx.lineTo(cx + 65, cy - 30);
      ctx.moveTo(cx + 35, cy - 20); ctx.lineTo(cx + 65, cy - 18);
      ctx.stroke();

      // Body
      ctx.beginPath();
      ctx.ellipse(cx, cy + 50, 48, 55, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Paws
      ctx.beginPath();
      ctx.arc(cx - 20, cy + 95, 14, 0, Math.PI * 2);
      ctx.arc(cx + 20, cy + 95, 14, 0, Math.PI * 2);
      ctx.stroke();

      // Curled Tail
      ctx.beginPath();
      ctx.moveTo(cx + 40, cy + 70);
      ctx.bezierCurveTo(cx + 80, cy + 60, cx + 85, cy + 10, cx + 65, cy + 20);
      ctx.stroke();

      // Floating heart & stars
      ctx.font = '28px sans-serif';
      ctx.strokeText('⭐', cx + 70, cy - 50);
      ctx.strokeText('❤️', cx + 65, cy + 10);
    } else if (type === 'apple') {
      // Apple line art
      ctx.beginPath();
      ctx.moveTo(cx, cy - 50);
      ctx.bezierCurveTo(cx - 90, cy - 70, cx - 110, cy + 60, cx, cy + 90);
      ctx.bezierCurveTo(cx + 110, cy + 60, cx + 90, cy - 70, cx, cy - 50);
      ctx.stroke();

      // Stem & Leaf
      ctx.beginPath();
      ctx.moveTo(cx, cy - 50);
      ctx.quadraticCurveTo(cx - 5, cy - 85, cx + 15, cy - 90);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx + 5, cy - 65);
      ctx.quadraticCurveTo(cx + 50, cy - 85, cx + 60, cy - 60);
      ctx.quadraticCurveTo(cx + 30, cy - 45, cx + 5, cy - 65);
      ctx.stroke();
    } else {
      // Generic happy creature / vehicle line art
      ctx.beginPath();
      ctx.arc(cx, cy, 70, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '80px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(activePage?.emoji || '🎨', cx, cy);
    }

    ctx.restore();
  };

  const saveHistory = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const newHist = history.slice(0, historyIndex + 1);
    newHist.push(imgData);
    setHistory(newHist);
    setHistoryIndex(newHist.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0 && canvasRef.current) {
      sounds.playPop();
      const newIdx = historyIndex - 1;
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.putImageData(history[newIdx], 0, 0);
        setHistoryIndex(newIdx);
      }
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1 && canvasRef.current) {
      sounds.playPop();
      const newIdx = historyIndex + 1;
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.putImageData(history[newIdx], 0, 0);
        setHistoryIndex(newIdx);
      }
    }
  };

  const handleClear = () => {
    if (!activePage || !canvasRef.current) return;
    sounds.playBoing();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(2, 2);
    drawLineArt(ctx, activePage.svgType, rect.width, rect.height);
    ctx.restore();
    saveHistory();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.x;
    const y = e.clientY - rect.y;

    if (currentTool === 'fill') {
      sounds.playPop();
      // Simple Flood Fill / Area Color fill
      ctx.save();
      ctx.fillStyle = currentColor;
      ctx.beginPath();
      ctx.arc(x, y, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      saveHistory();
      return;
    }

    setIsDrawing(true);
    ctx.beginPath();
    ctx.moveTo(x, y);

    if (currentTool === 'eraser') {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = brushSize * 1.5;
    } else if (currentTool === 'rainbow') {
      const rainbowColors = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'];
      ctx.strokeStyle = rainbowColors[Math.floor(Math.random() * rainbowColors.length)];
      ctx.lineWidth = brushSize;
    } else {
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = brushSize;
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.x;
    const y = e.clientY - rect.y;

    if (currentTool === 'rainbow') {
      const rainbowColors = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'];
      ctx.strokeStyle = rainbowColors[Math.floor((x + y) / 20) % rainbowColors.length];
    }

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (isDrawing) {
      setIsDrawing(false);
      sounds.playSparkle();
      saveHistory();
    }
  };

  const handleSaveArtwork = () => {
    sounds.playFanfare();
    setCelebration(true);
    onReward(50);
    setTimeout(() => {
      setCelebration(false);
    }, 2500);
  };

  const filteredPages = pagesCatalog.filter(p => {
    const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  // 1. If currently inside the Drawing Canvas (Screen 4 in mockup)
  if (activePage) {
    return (
      <div className="flex-1 flex flex-col bg-amber-50/50 min-h-screen select-none">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-3 bg-white border-b-2 border-amber-100 shadow-sm sticky top-0 z-20">
          <button
            onClick={() => {
              sounds.playPop();
              setActivePage(null);
            }}
            className="w-9 h-9 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 flex items-center justify-center text-slate-700 transition active:scale-95"
          >
            <ArrowLeft className="w-5 h-5 text-slate-700" />
          </button>

          <div className="text-center">
            <h2 className="font-black text-slate-800 text-sm">{activePage.title}</h2>
            <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-full">
              Coloring Book
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition border ${
                historyIndex > 0 ? 'bg-amber-50 border-amber-200 text-slate-700' : 'opacity-40 text-slate-400 border-slate-200'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition border ${
                historyIndex < history.length - 1 ? 'bg-amber-50 border-amber-200 text-slate-700' : 'opacity-40 text-slate-400 border-slate-200'
              }`}
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <button
              onClick={handleClear}
              className="w-8 h-8 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-600 transition"
              title="Clear Canvas"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleSaveArtwork}
              className="h-8 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs flex items-center gap-1 shadow-sm transition active:scale-95"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Save</span>
            </button>
          </div>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 p-3 flex flex-col items-center justify-center relative overflow-hidden">
          {celebration && (
            <div className="absolute inset-0 bg-black/40 z-30 flex flex-col items-center justify-center animate-fade-in">
              <div className="bg-white rounded-3xl p-6 text-center shadow-2xl border-4 border-amber-300 max-w-xs mx-4 transform animate-bounce">
                <span className="text-5xl">🎉</span>
                <h3 className="text-xl font-black text-slate-800 mt-2">Magnificent Artwork!</h3>
                <p className="text-xs font-bold text-slate-500 mt-1">Saved to your gallery!</p>
                <div className="flex items-center justify-center gap-1.5 mt-3 bg-amber-100 text-amber-900 px-4 py-1.5 rounded-full font-black text-sm">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span>+50 Stars Earned!</span>
                </div>
              </div>
            </div>
          )}

          <div className="w-full max-w-md aspect-square bg-white rounded-3xl border-4 border-amber-200 shadow-md relative overflow-hidden touch-none">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="w-full h-full cursor-crosshair"
            />
          </div>
        </div>

        {/* 16-Color Palette in 2 Rows (Screen 4 in mockup) */}
        <div className="bg-white px-4 py-2.5 border-t border-amber-100 shadow-inner">
          <div className="grid grid-cols-8 gap-2 max-w-md mx-auto">
            {paletteColors.map((color) => (
              <button
                key={color}
                onClick={() => {
                  sounds.playPop();
                  setCurrentColor(color);
                  if (currentTool === 'eraser') setCurrentTool('brush');
                }}
                style={{ backgroundColor: color }}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full shadow-sm transition-transform ${
                  currentColor === color && currentTool !== 'eraser' ? 'scale-125 ring-2 ring-slate-800 ring-offset-2' : 'hover:scale-110'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Drawing Tools Row (Fill, Brush, Eraser, Rainbow) */}
        <div className="bg-amber-100/70 p-3 border-t border-amber-200 flex items-center justify-around max-w-md mx-auto w-full rounded-t-3xl">
          <button
            onClick={() => {
              sounds.playPop();
              setCurrentTool('fill');
            }}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl transition ${
              currentTool === 'fill' ? 'bg-white shadow-sm border border-amber-300 font-black text-rose-500' : 'text-slate-600 font-bold'
            }`}
          >
            <PaintBucket className="w-5 h-5" />
            <span className="text-[10px]">Fill</span>
          </button>

          <button
            onClick={() => {
              sounds.playPop();
              setCurrentTool('brush');
            }}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl transition ${
              currentTool === 'brush' ? 'bg-white shadow-sm border border-amber-300 font-black text-rose-500' : 'text-slate-600 font-bold'
            }`}
          >
            <Brush className="w-5 h-5" />
            <span className="text-[10px]">Brush</span>
          </button>

          <button
            onClick={() => {
              sounds.playPop();
              setCurrentTool('eraser');
            }}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl transition ${
              currentTool === 'eraser' ? 'bg-white shadow-sm border border-amber-300 font-black text-rose-500' : 'text-slate-600 font-bold'
            }`}
          >
            <Eraser className="w-5 h-5" />
            <span className="text-[10px]">Eraser</span>
          </button>

          <button
            onClick={() => {
              sounds.playChime();
              setCurrentTool('rainbow');
            }}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl transition ${
              currentTool === 'rainbow' ? 'bg-white shadow-sm border border-amber-300 font-black text-purple-600' : 'text-slate-600 font-bold'
            }`}
          >
            <Sparkles className="w-5 h-5" />
            <span className="text-[10px]">Rainbow</span>
          </button>
        </div>
      </div>
    );
  }

  // 2. Coloring Book Catalog (Screen 3 in mockup)
  return (
    <div className="flex-1 flex flex-col p-4 pb-20 select-none space-y-3.5">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            sounds.playPop();
            onBack();
          }}
          className="w-9 h-9 rounded-2xl bg-white hover:bg-amber-50 border border-amber-200 flex items-center justify-center text-slate-700 transition active:scale-95 shadow-sm"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-base font-black text-slate-800">Coloring Book</h1>

        <div className="w-9 h-9 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
          <Sparkles className="w-4 h-4" />
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search coloring pages..."
          className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-amber-100 rounded-2xl text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-amber-400 shadow-sm"
        />
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              sounds.playPop();
              setSelectedCategory(cat);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-black whitespace-nowrap transition ${
              selectedCategory === cat
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-amber-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Category Catalog Cards matching Screen 3 */}
      <div className="grid grid-cols-2 gap-3">
        {filteredPages.map((page) => (
          <button
            key={page.id}
            onClick={() => {
              sounds.playPop();
              setActivePage(page);
            }}
            className={`p-3.5 rounded-3xl bg-gradient-to-b ${page.cardBg} border-2 border-white/80 cartoon-card flex flex-col items-center justify-between text-center transition hover:scale-105 active:scale-95 shadow-sm`}
          >
            <div className="w-20 h-20 rounded-2xl bg-white/80 flex items-center justify-center text-4xl shadow-inner mb-2">
              {page.emoji}
            </div>

            <div>
              <h3 className="font-black text-slate-800 text-xs sm:text-sm leading-tight">
                {page.title}
              </h3>
              <p className="text-[10px] font-bold text-slate-500 mt-0.5">
                {page.count}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
