/**
 * 26 Complete Alphabet Learning & Coloring Items (A to Z)
 * Every letter has:
 * 1. Upper & Lowercase letter format ('A a' to 'Z z')
 * 2. Real character/object illustration (renderColoredIllustration)
 * 3. 1:1 Black & White Coloring Line Art with closed thick outlines (renderOutline)
 * 4. Word, Phonics, Pronunciation text, and child-friendly sentence
 * 5. Stroke tracing coordinates for Upper & Lowercase letters
 */

export interface AlphabetItemData {
  letter: string;
  upperLower: string;
  word: string;
  phonics: string;
  sentence: string;
  themeColor: string;
  bgGradient: string;
  coloringPageId: string;
  traceUpper: { x: number; y: number }[][];
  traceLower: { x: number; y: number }[][];
  renderColoredIllustration: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  renderOutline: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
}

// Drawing Helper Utilities
function drawLine(ctx: CanvasRenderingContext2D, width = 7) {
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

function strokeCircle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.stroke();
}

function strokeEllipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.closePath();
  ctx.stroke();
}

function drawEye(ctx: CanvasRenderingContext2D, x: number, y: number, r = 9, highlightOnly = false) {
  if (!highlightOnly) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.38, 0, Math.PI * 2);
  ctx.fill();
}

// -------------------------------------------------------------
// 26 INDIVIDUAL ALPHABET ITEMS WITH COLORED & OUTLINE ENGINES
// -------------------------------------------------------------

export const ALPHABET_ITEMS: AlphabetItemData[] = [
  // A - Apple
  {
    letter: 'A',
    upperLower: 'A a',
    word: 'Apple',
    phonics: 'ah',
    sentence: 'A is for Apple. Sweet, crunchy red apple!',
    themeColor: '#ef4444',
    bgGradient: 'from-rose-400 to-red-500',
    coloringPageId: 'abc_color_A_apple',
    traceUpper: [
      [{ x: 50, y: 15 }, { x: 20, y: 85 }],
      [{ x: 50, y: 15 }, { x: 80, y: 85 }],
      [{ x: 32, y: 60 }, { x: 68, y: 60 }],
    ],
    traceLower: [
      [{ x: 65, y: 35 }, { x: 45, y: 35 }, { x: 30, y: 55 }, { x: 45, y: 75 }, { x: 65, y: 75 }, { x: 70, y: 55 }, { x: 65, y: 35 }],
      [{ x: 70, y: 35 }, { x: 70, y: 85 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Shaded Apple Body
      const grad = ctx.createRadialGradient(w * 0.4, h * 0.45, 10, w * 0.5, h * 0.55, w * 0.4);
      grad.addColorStop(0, '#f87171');
      grad.addColorStop(0.7, '#dc2626');
      grad.addColorStop(1, '#991b1b');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.35);
      ctx.bezierCurveTo(w * 0.28, h * 0.2, w * 0.15, h * 0.5, w * 0.25, h * 0.78);
      ctx.bezierCurveTo(w * 0.35, h * 0.95, w * 0.46, h * 0.9, w * 0.5, h * 0.85);
      ctx.bezierCurveTo(w * 0.54, h * 0.9, w * 0.65, h * 0.95, w * 0.75, h * 0.78);
      ctx.bezierCurveTo(w * 0.85, h * 0.5, w * 0.72, h * 0.2, w * 0.5, h * 0.35);
      ctx.closePath();
      ctx.fill();

      // Stem
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.moveTo(w * 0.48, h * 0.35);
      ctx.quadraticCurveTo(w * 0.5, h * 0.18, w * 0.58, h * 0.15);
      ctx.quadraticCurveTo(w * 0.55, h * 0.24, w * 0.52, h * 0.35);
      ctx.closePath();
      ctx.fill();

      // Leaf
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.moveTo(w * 0.53, h * 0.24);
      ctx.quadraticCurveTo(w * 0.75, h * 0.16, w * 0.72, h * 0.28);
      ctx.quadraticCurveTo(w * 0.62, h * 0.34, w * 0.53, h * 0.24);
      ctx.closePath();
      ctx.fill();

      // Smile & Eyes
      drawEye(ctx, w * 0.4, h * 0.52, 9);
      drawEye(ctx, w * 0.6, h * 0.52, 9);
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.6, 16, 0.2, Math.PI - 0.2);
      ctx.stroke();

      // Blush
      ctx.fillStyle = 'rgba(254, 202, 202, 0.7)';
      ctx.beginPath();
      ctx.arc(w * 0.33, h * 0.57, 10, 0, Math.PI * 2);
      ctx.arc(w * 0.67, h * 0.57, 10, 0, Math.PI * 2);
      ctx.fill();

      // Outline
      drawLine(ctx, 6);
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.35);
      ctx.bezierCurveTo(w * 0.28, h * 0.2, w * 0.15, h * 0.5, w * 0.25, h * 0.78);
      ctx.bezierCurveTo(w * 0.35, h * 0.95, w * 0.46, h * 0.9, w * 0.5, h * 0.85);
      ctx.bezierCurveTo(w * 0.54, h * 0.9, w * 0.65, h * 0.95, w * 0.75, h * 0.78);
      ctx.bezierCurveTo(w * 0.85, h * 0.5, w * 0.72, h * 0.2, w * 0.5, h * 0.35);
      ctx.closePath();
      ctx.stroke();
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      // Apple body closed path
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.35);
      ctx.bezierCurveTo(w * 0.28, h * 0.2, w * 0.15, h * 0.5, w * 0.25, h * 0.78);
      ctx.bezierCurveTo(w * 0.35, h * 0.95, w * 0.46, h * 0.9, w * 0.5, h * 0.85);
      ctx.bezierCurveTo(w * 0.54, h * 0.9, w * 0.65, h * 0.95, w * 0.75, h * 0.78);
      ctx.bezierCurveTo(w * 0.85, h * 0.5, w * 0.72, h * 0.2, w * 0.5, h * 0.35);
      ctx.closePath();
      ctx.stroke();

      // Stem
      ctx.beginPath();
      ctx.moveTo(w * 0.48, h * 0.35);
      ctx.quadraticCurveTo(w * 0.5, h * 0.18, w * 0.58, h * 0.15);
      ctx.quadraticCurveTo(w * 0.55, h * 0.24, w * 0.52, h * 0.35);
      ctx.closePath();
      ctx.stroke();

      // Leaf
      ctx.beginPath();
      ctx.moveTo(w * 0.53, h * 0.24);
      ctx.quadraticCurveTo(w * 0.75, h * 0.16, w * 0.72, h * 0.28);
      ctx.quadraticCurveTo(w * 0.62, h * 0.34, w * 0.53, h * 0.24);
      ctx.closePath();
      ctx.stroke();

      // Eyes & Smile
      drawEye(ctx, w * 0.4, h * 0.52, 10);
      drawEye(ctx, w * 0.6, h * 0.52, 10);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.6, 18, 0.2, Math.PI - 0.2);
      ctx.stroke();
    },
  },

  // B - Ball
  {
    letter: 'B',
    upperLower: 'B b',
    word: 'Ball',
    phonics: 'buh',
    sentence: 'B is for Ball. Bouncy, colorful play ball!',
    themeColor: '#3b82f6',
    bgGradient: 'from-blue-400 to-indigo-500',
    coloringPageId: 'abc_color_B_ball',
    traceUpper: [
      [{ x: 30, y: 15 }, { x: 30, y: 85 }],
      [{ x: 30, y: 15 }, { x: 60, y: 15 }, { x: 70, y: 30 }, { x: 60, y: 48 }, { x: 30, y: 48 }],
      [{ x: 30, y: 48 }, { x: 65, y: 48 }, { x: 75, y: 65 }, { x: 65, y: 85 }, { x: 30, y: 85 }],
    ],
    traceLower: [
      [{ x: 30, y: 15 }, { x: 30, y: 85 }],
      [{ x: 30, y: 55 }, { x: 45, y: 38 }, { x: 70, y: 45 }, { x: 70, y: 75 }, { x: 45, y: 85 }, { x: 30, y: 75 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const r = w * 0.35;

      // Base sphere gradient
      const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 10, cx, cy, r);
      grad.addColorStop(0, '#60a5fa');
      grad.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Yellow middle stripe
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.7, cy - r * 0.5);
      ctx.quadraticCurveTo(cx, cy - r * 0.2, cx + r * 0.9, cy + r * 0.3);
      ctx.lineTo(cx + r * 0.7, cy + r * 0.6);
      ctx.quadraticCurveTo(cx, cy + r * 0.1, cx - r * 0.9, cy - r * 0.2);
      ctx.closePath();
      ctx.fill();

      // Red star decal
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Ball outline & seams
      drawLine(ctx, 6);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.45, -0.4, 0, Math.PI * 2);
      ctx.stroke();
    },
    renderOutline: (ctx, w, h) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const r = w * 0.36;
      drawLine(ctx, 7);
      strokeCircle(ctx, cx, cy, r);
      // Segment curves
      ctx.beginPath();
      ctx.arc(cx - r * 0.5, cy, r * 0.8, -0.8, 0.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + r * 0.5, cy, r * 0.8, Math.PI - 0.8, Math.PI + 0.8);
      ctx.stroke();
      strokeCircle(ctx, cx, cy, r * 0.25);
    },
  },

  // C - Cat
  {
    letter: 'C',
    upperLower: 'C c',
    word: 'Cat',
    phonics: 'kuh',
    sentence: 'C is for Cat. Fluffy, cute little kitten!',
    themeColor: '#f59e0b',
    bgGradient: 'from-amber-400 to-orange-500',
    coloringPageId: 'abc_color_C_cat',
    traceUpper: [
      [{ x: 75, y: 25 }, { x: 50, y: 15 }, { x: 25, y: 50 }, { x: 50, y: 85 }, { x: 75, y: 75 }],
    ],
    traceLower: [
      [{ x: 68, y: 45 }, { x: 50, y: 38 }, { x: 35, y: 60 }, { x: 50, y: 82 }, { x: 68, y: 75 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Ginger cat body & head
      ctx.fillStyle = '#fbbf24';
      // Body
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.68, w * 0.28, h * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ears
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(w * 0.3, h * 0.32);
      ctx.lineTo(w * 0.24, h * 0.16);
      ctx.lineTo(w * 0.42, h * 0.24);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w * 0.7, h * 0.32);
      ctx.lineTo(w * 0.76, h * 0.16);
      ctx.lineTo(w * 0.58, h * 0.24);
      ctx.closePath();
      ctx.fill();

      // Inner pink ears
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(w * 0.31, h * 0.3);
      ctx.lineTo(w * 0.27, h * 0.2);
      ctx.lineTo(w * 0.39, h * 0.25);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w * 0.69, h * 0.3);
      ctx.lineTo(w * 0.73, h * 0.2);
      ctx.lineTo(w * 0.61, h * 0.25);
      ctx.closePath();
      ctx.fill();

      // Head
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.38, w * 0.24, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      drawEye(ctx, w * 0.42, h * 0.36, 10);
      drawEye(ctx, w * 0.58, h * 0.36, 10);

      // Pink Nose & Mouth
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.46);
      ctx.lineTo(w * 0.46, h * 0.43);
      ctx.lineTo(w * 0.54, h * 0.43);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(w * 0.46, h * 0.49, 8, 0, Math.PI);
      ctx.arc(w * 0.54, h * 0.49, 8, 0, Math.PI);
      ctx.stroke();

      // Whiskers
      ctx.beginPath();
      ctx.moveTo(w * 0.34, h * 0.45); ctx.lineTo(w * 0.18, h * 0.42);
      ctx.moveTo(w * 0.34, h * 0.48); ctx.lineTo(w * 0.18, h * 0.5);
      ctx.moveTo(w * 0.66, h * 0.45); ctx.lineTo(w * 0.82, h * 0.42);
      ctx.moveTo(w * 0.66, h * 0.48); ctx.lineTo(w * 0.82, h * 0.5);
      ctx.stroke();

      // Outline
      drawLine(ctx, 6);
      strokeCircle(ctx, w * 0.5, h * 0.38, w * 0.24);
      strokeEllipse(ctx, w * 0.5, h * 0.68, w * 0.28, h * 0.22);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      // Ears
      ctx.beginPath();
      ctx.moveTo(w * 0.3, h * 0.32);
      ctx.lineTo(w * 0.24, h * 0.16);
      ctx.lineTo(w * 0.42, h * 0.24);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(w * 0.7, h * 0.32);
      ctx.lineTo(w * 0.76, h * 0.16);
      ctx.lineTo(w * 0.58, h * 0.24);
      ctx.closePath();
      ctx.stroke();

      // Body & Head
      strokeEllipse(ctx, w * 0.5, h * 0.68, w * 0.28, h * 0.22);
      strokeCircle(ctx, w * 0.5, h * 0.38, w * 0.24);

      // Face
      drawEye(ctx, w * 0.42, h * 0.36, 10);
      drawEye(ctx, w * 0.58, h * 0.36, 10);

      // Nose & Mouth
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.46);
      ctx.lineTo(w * 0.46, h * 0.43);
      ctx.lineTo(w * 0.54, h * 0.43);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(w * 0.46, h * 0.49, 9, 0, Math.PI);
      ctx.arc(w * 0.54, h * 0.49, 9, 0, Math.PI);
      ctx.stroke();

      // Whiskers
      ctx.beginPath();
      ctx.moveTo(w * 0.34, h * 0.45); ctx.lineTo(w * 0.18, h * 0.42);
      ctx.moveTo(w * 0.34, h * 0.48); ctx.lineTo(w * 0.18, h * 0.5);
      ctx.moveTo(w * 0.66, h * 0.45); ctx.lineTo(w * 0.82, h * 0.42);
      ctx.moveTo(w * 0.66, h * 0.48); ctx.lineTo(w * 0.82, h * 0.5);
      ctx.stroke();

      // Paws
      strokeEllipse(ctx, w * 0.4, h * 0.86, w * 0.08, h * 0.08);
      strokeEllipse(ctx, w * 0.6, h * 0.86, w * 0.08, h * 0.08);
    },
  },

  // D - Dog
  {
    letter: 'D',
    upperLower: 'D d',
    word: 'Dog',
    phonics: 'duh',
    sentence: 'D is for Dog. Friendly puppy with a wagging tail!',
    themeColor: '#10b981',
    bgGradient: 'from-emerald-400 to-teal-500',
    coloringPageId: 'abc_color_D_dog',
    traceUpper: [
      [{ x: 30, y: 15 }, { x: 30, y: 85 }],
      [{ x: 30, y: 15 }, { x: 60, y: 20 }, { x: 75, y: 50 }, { x: 60, y: 80 }, { x: 30, y: 85 }],
    ],
    traceLower: [
      [{ x: 65, y: 15 }, { x: 65, y: 85 }],
      [{ x: 65, y: 55 }, { x: 50, y: 38 }, { x: 25, y: 48 }, { x: 25, y: 72 }, { x: 50, y: 85 }, { x: 65, y: 75 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Golden puppy
      ctx.fillStyle = '#f59e0b';
      // Body
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.7, w * 0.26, h * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Floppy Ears
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.ellipse(w * 0.26, h * 0.4, w * 0.1, h * 0.18, -0.3, 0, Math.PI * 2);
      ctx.ellipse(w * 0.74, h * 0.4, w * 0.1, h * 0.18, 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Head
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.38, w * 0.24, 0, Math.PI * 2);
      ctx.fill();

      // Snout patch
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.48, w * 0.13, h * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      drawEye(ctx, w * 0.42, h * 0.35, 11);
      drawEye(ctx, w * 0.58, h * 0.35, 11);

      // Nose & tongue
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.44, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.52, 8, 0, Math.PI);
      ctx.fill();

      drawLine(ctx, 6);
      strokeCircle(ctx, w * 0.5, h * 0.38, w * 0.24);
      strokeEllipse(ctx, w * 0.26, h * 0.4, w * 0.1, h * 0.18, -0.3);
      strokeEllipse(ctx, w * 0.74, h * 0.4, w * 0.1, h * 0.18, 0.3);
      strokeEllipse(ctx, w * 0.5, h * 0.7, w * 0.26, h * 0.22);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      strokeEllipse(ctx, w * 0.26, h * 0.4, w * 0.1, h * 0.18, -0.3);
      strokeEllipse(ctx, w * 0.74, h * 0.4, w * 0.1, h * 0.18, 0.3);
      strokeCircle(ctx, w * 0.5, h * 0.38, w * 0.24);
      strokeEllipse(ctx, w * 0.5, h * 0.7, w * 0.26, h * 0.22);
      strokeEllipse(ctx, w * 0.5, h * 0.48, w * 0.13, h * 0.1);
      drawEye(ctx, w * 0.42, h * 0.35, 11);
      drawEye(ctx, w * 0.58, h * 0.35, 11);
      strokeCircle(ctx, w * 0.5, h * 0.44, 10);
      strokeEllipse(ctx, w * 0.38, h * 0.88, w * 0.08, h * 0.08);
      strokeEllipse(ctx, w * 0.62, h * 0.88, w * 0.08, h * 0.08);
    },
  },

  // E - Elephant
  {
    letter: 'E',
    upperLower: 'E e',
    word: 'Elephant',
    phonics: 'eh',
    sentence: 'E is for Elephant. Big gentle elephant with a long trunk!',
    themeColor: '#8b5cf6',
    bgGradient: 'from-purple-400 to-indigo-500',
    coloringPageId: 'abc_color_E_elephant',
    traceUpper: [
      [{ x: 30, y: 15 }, { x: 30, y: 85 }],
      [{ x: 30, y: 15 }, { x: 75, y: 15 }],
      [{ x: 30, y: 50 }, { x: 65, y: 50 }],
      [{ x: 30, y: 85 }, { x: 75, y: 85 }],
    ],
    traceLower: [
      [{ x: 30, y: 55 }, { x: 75, y: 55 }, { x: 75, y: 35 }, { x: 50, y: 25 }, { x: 25, y: 55 }, { x: 50, y: 85 }, { x: 75, y: 75 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      ctx.fillStyle = '#94a3b8';
      // Big Ears
      ctx.beginPath();
      ctx.ellipse(w * 0.26, h * 0.35, w * 0.16, h * 0.22, -0.2, 0, Math.PI * 2);
      ctx.ellipse(w * 0.74, h * 0.35, w * 0.16, h * 0.22, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Pink inner ears
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.ellipse(w * 0.26, h * 0.35, w * 0.1, h * 0.15, -0.2, 0, Math.PI * 2);
      ctx.ellipse(w * 0.74, h * 0.35, w * 0.1, h * 0.15, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Body & Head
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.68, w * 0.28, h * 0.24, 0, 0, Math.PI * 2);
      ctx.arc(w * 0.5, h * 0.38, w * 0.22, 0, Math.PI * 2);
      ctx.fill();

      // Curled Trunk
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(w * 0.44, h * 0.46);
      ctx.quadraticCurveTo(w * 0.42, h * 0.72, w * 0.54, h * 0.74);
      ctx.quadraticCurveTo(w * 0.64, h * 0.74, w * 0.6, h * 0.62);
      ctx.quadraticCurveTo(w * 0.54, h * 0.54, w * 0.56, h * 0.46);
      ctx.closePath();
      ctx.fill();

      drawEye(ctx, w * 0.4, h * 0.34, 10);
      drawEye(ctx, w * 0.6, h * 0.34, 10);

      drawLine(ctx, 6);
      strokeCircle(ctx, w * 0.5, h * 0.38, w * 0.22);
      strokeEllipse(ctx, w * 0.5, h * 0.68, w * 0.28, h * 0.24);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      strokeEllipse(ctx, w * 0.26, h * 0.35, w * 0.16, h * 0.22, -0.2);
      strokeEllipse(ctx, w * 0.74, h * 0.35, w * 0.16, h * 0.22, 0.2);
      strokeEllipse(ctx, w * 0.5, h * 0.68, w * 0.28, h * 0.24);
      strokeCircle(ctx, w * 0.5, h * 0.38, w * 0.22);
      ctx.beginPath();
      ctx.moveTo(w * 0.44, h * 0.46);
      ctx.quadraticCurveTo(w * 0.42, h * 0.72, w * 0.54, h * 0.74);
      ctx.quadraticCurveTo(w * 0.64, h * 0.74, w * 0.6, h * 0.62);
      ctx.quadraticCurveTo(w * 0.54, h * 0.54, w * 0.56, h * 0.46);
      ctx.closePath();
      ctx.stroke();
      drawEye(ctx, w * 0.4, h * 0.34, 10);
      drawEye(ctx, w * 0.6, h * 0.34, 10);
      strokeEllipse(ctx, w * 0.38, h * 0.88, w * 0.09, h * 0.09);
      strokeEllipse(ctx, w * 0.62, h * 0.88, w * 0.09, h * 0.09);
    },
  },

  // F - Fish
  {
    letter: 'F',
    upperLower: 'F f',
    word: 'Fish',
    phonics: 'fuh',
    sentence: 'F is for Fish. Swimming happily in the blue pond!',
    themeColor: '#06b6d4',
    bgGradient: 'from-cyan-400 to-blue-500',
    coloringPageId: 'abc_color_F_fish',
    traceUpper: [
      [{ x: 30, y: 15 }, { x: 30, y: 85 }],
      [{ x: 30, y: 15 }, { x: 75, y: 15 }],
      [{ x: 30, y: 50 }, { x: 65, y: 50 }],
    ],
    traceLower: [
      [{ x: 65, y: 20 }, { x: 50, y: 15 }, { x: 40, y: 30 }, { x: 40, y: 85 }],
      [{ x: 25, y: 45 }, { x: 60, y: 45 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Orange gold fish
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(w * 0.45, h * 0.5, w * 0.3, h * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tail
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(w * 0.72, h * 0.5);
      ctx.lineTo(w * 0.92, h * 0.3);
      ctx.quadraticCurveTo(w * 0.82, h * 0.5, w * 0.92, h * 0.7);
      ctx.closePath();
      ctx.fill();

      // Top Fin
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(w * 0.38, h * 0.29);
      ctx.quadraticCurveTo(w * 0.48, h * 0.12, w * 0.6, h * 0.3);
      ctx.closePath();
      ctx.fill();

      // Eye & Smile
      drawEye(ctx, w * 0.3, h * 0.45, 12);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.22, h * 0.54, 8, 0, Math.PI);
      ctx.fill();

      drawLine(ctx, 6);
      strokeEllipse(ctx, w * 0.45, h * 0.5, w * 0.3, h * 0.22);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      strokeEllipse(ctx, w * 0.45, h * 0.5, w * 0.3, h * 0.22);
      ctx.beginPath();
      ctx.moveTo(w * 0.72, h * 0.5);
      ctx.lineTo(w * 0.92, h * 0.3);
      ctx.quadraticCurveTo(w * 0.82, h * 0.5, w * 0.92, h * 0.7);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(w * 0.38, h * 0.29);
      ctx.quadraticCurveTo(w * 0.48, h * 0.12, w * 0.6, h * 0.3);
      ctx.closePath();
      ctx.stroke();

      drawEye(ctx, w * 0.3, h * 0.45, 12);
      // Gill curve
      ctx.beginPath();
      ctx.arc(w * 0.42, h * 0.5, 24, -1, 1);
      ctx.stroke();
    },
  },

  // G - Grapes
  {
    letter: 'G',
    upperLower: 'G g',
    word: 'Grapes',
    phonics: 'guh',
    sentence: 'G is for Grapes. Sweet purple grapes on the green vine!',
    themeColor: '#8b5cf6',
    bgGradient: 'from-purple-400 to-pink-500',
    coloringPageId: 'abc_color_G_grapes',
    traceUpper: [
      [{ x: 75, y: 25 }, { x: 50, y: 15 }, { x: 25, y: 50 }, { x: 50, y: 85 }, { x: 75, y: 85 }, { x: 75, y: 55 }, { x: 55, y: 55 }],
    ],
    traceLower: [
      [{ x: 65, y: 35 }, { x: 45, y: 35 }, { x: 30, y: 55 }, { x: 45, y: 70 }, { x: 65, y: 70 }, { x: 65, y: 35 }],
      [{ x: 65, y: 35 }, { x: 65, y: 95 }, { x: 40, y: 105 }, { x: 25, y: 95 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Stem & Vine
      ctx.fillStyle = '#78350f';
      ctx.fillRect(w * 0.48, h * 0.12, w * 0.04, h * 0.18);
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(w * 0.62, h * 0.2, w * 0.12, h * 0.07, 0.4, 0, Math.PI * 2);
      ctx.fill();

      // Cluster of 10 purple berries
      const berries = [
        { x: 0.38, y: 0.36 }, { x: 0.5, y: 0.34 }, { x: 0.62, y: 0.36 },
        { x: 0.32, y: 0.48 }, { x: 0.44, y: 0.47 }, { x: 0.56, y: 0.47 }, { x: 0.68, y: 0.48 },
        { x: 0.38, y: 0.6 }, { x: 0.5, y: 0.6 }, { x: 0.62, y: 0.6 },
        { x: 0.44, y: 0.72 }, { x: 0.56, y: 0.72 },
        { x: 0.5, y: 0.82 }
      ];

      berries.forEach(b => {
        const grad = ctx.createRadialGradient(w * b.x - 4, h * b.y - 4, 3, w * b.x, h * b.y, 22);
        grad.addColorStop(0, '#c084fc');
        grad.addColorStop(1, '#6b21a8');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(w * b.x, h * b.y, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3b0764';
        ctx.lineWidth = 4;
        ctx.stroke();
      });
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      // Stem
      ctx.strokeRect(w * 0.48, h * 0.12, w * 0.04, h * 0.18);
      strokeEllipse(ctx, w * 0.62, h * 0.2, w * 0.12, h * 0.07, 0.4);
      const berries = [
        { x: 0.38, y: 0.36 }, { x: 0.5, y: 0.34 }, { x: 0.62, y: 0.36 },
        { x: 0.32, y: 0.48 }, { x: 0.44, y: 0.47 }, { x: 0.56, y: 0.47 }, { x: 0.68, y: 0.48 },
        { x: 0.38, y: 0.6 }, { x: 0.5, y: 0.6 }, { x: 0.62, y: 0.6 },
        { x: 0.44, y: 0.72 }, { x: 0.56, y: 0.72 },
        { x: 0.5, y: 0.82 }
      ];
      berries.forEach(b => {
        strokeCircle(ctx, w * b.x, h * b.y, 22);
      });
    },
  },

  // H - House
  {
    letter: 'H',
    upperLower: 'H h',
    word: 'House',
    phonics: 'huh',
    sentence: 'H is for House. Cozy little home with a chimney and roof!',
    themeColor: '#f97316',
    bgGradient: 'from-amber-500 to-rose-500',
    coloringPageId: 'abc_color_H_house',
    traceUpper: [
      [{ x: 30, y: 15 }, { x: 30, y: 85 }],
      [{ x: 70, y: 15 }, { x: 70, y: 85 }],
      [{ x: 30, y: 50 }, { x: 70, y: 50 }],
    ],
    traceLower: [
      [{ x: 30, y: 15 }, { x: 30, y: 85 }],
      [{ x: 30, y: 50 }, { x: 50, y: 40 }, { x: 65, y: 55 }, { x: 65, y: 85 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Chimney
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(w * 0.65, h * 0.18, w * 0.1, h * 0.2);

      // House walls
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(w * 0.22, h * 0.46, w * 0.56, h * 0.44);

      // Roof
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(w * 0.15, h * 0.48);
      ctx.lineTo(w * 0.5, h * 0.2);
      ctx.lineTo(w * 0.85, h * 0.48);
      ctx.closePath();
      ctx.fill();

      // Door
      ctx.fillStyle = '#b45309';
      ctx.fillRect(w * 0.42, h * 0.62, w * 0.16, h * 0.28);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(w * 0.54, h * 0.76, 5, 0, Math.PI * 2);
      ctx.fill();

      // Windows
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(w * 0.28, h * 0.55, w * 0.1, h * 0.12);
      ctx.fillRect(w * 0.62, h * 0.55, w * 0.1, h * 0.12);

      drawLine(ctx, 6);
      ctx.strokeRect(w * 0.22, h * 0.46, w * 0.56, h * 0.44);
      ctx.strokeRect(w * 0.42, h * 0.62, w * 0.16, h * 0.28);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      ctx.strokeRect(w * 0.65, h * 0.18, w * 0.1, h * 0.2);
      ctx.strokeRect(w * 0.22, h * 0.46, w * 0.56, h * 0.44);
      ctx.beginPath();
      ctx.moveTo(w * 0.15, h * 0.48);
      ctx.lineTo(w * 0.5, h * 0.2);
      ctx.lineTo(w * 0.85, h * 0.48);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeRect(w * 0.42, h * 0.62, w * 0.16, h * 0.28);
      ctx.strokeRect(w * 0.28, h * 0.55, w * 0.1, h * 0.12);
      ctx.strokeRect(w * 0.62, h * 0.55, w * 0.1, h * 0.12);
    },
  },

  // I - Ice Cream
  {
    letter: 'I',
    upperLower: 'I i',
    word: 'Ice Cream',
    phonics: 'eye',
    sentence: 'I is for Ice Cream. Cool sweet swirl in a crunchy cone!',
    themeColor: '#0284c7',
    bgGradient: 'from-sky-400 to-blue-500',
    coloringPageId: 'abc_color_I_icecream',
    traceUpper: [
      [{ x: 35, y: 15 }, { x: 65, y: 15 }],
      [{ x: 50, y: 15 }, { x: 50, y: 85 }],
      [{ x: 35, y: 85 }, { x: 65, y: 85 }],
    ],
    traceLower: [
      [{ x: 50, y: 35 }, { x: 50, y: 85 }],
      [{ x: 50, y: 18 }, { x: 50, y: 22 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Cone
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.moveTo(w * 0.32, h * 0.55);
      ctx.lineTo(w * 0.5, h * 0.92);
      ctx.lineTo(w * 0.68, h * 0.55);
      ctx.closePath();
      ctx.fill();

      // Scoop 1 (Strawberry)
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.48, w * 0.22, 0, Math.PI * 2);
      ctx.fill();

      // Scoop 2 (Vanilla Swirl)
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.3, w * 0.17, 0, Math.PI * 2);
      ctx.fill();

      // Cherry on top
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.16, 12, 0, Math.PI * 2);
      ctx.fill();

      drawLine(ctx, 6);
      ctx.beginPath();
      ctx.moveTo(w * 0.32, h * 0.55);
      ctx.lineTo(w * 0.5, h * 0.92);
      ctx.lineTo(w * 0.68, h * 0.55);
      ctx.closePath();
      ctx.stroke();
      strokeCircle(ctx, w * 0.5, h * 0.48, w * 0.22);
      strokeCircle(ctx, w * 0.5, h * 0.3, w * 0.17);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      ctx.beginPath();
      ctx.moveTo(w * 0.32, h * 0.55);
      ctx.lineTo(w * 0.5, h * 0.92);
      ctx.lineTo(w * 0.68, h * 0.55);
      ctx.closePath();
      ctx.stroke();
      strokeCircle(ctx, w * 0.5, h * 0.48, w * 0.22);
      strokeCircle(ctx, w * 0.5, h * 0.3, w * 0.17);
      strokeCircle(ctx, w * 0.5, h * 0.16, 12);
    },
  },

  // J - Juice
  {
    letter: 'J',
    upperLower: 'J j',
    word: 'Juice',
    phonics: 'juh',
    sentence: 'J is for Juice. Refreshing fruity juice in a glass!',
    themeColor: '#ea580c',
    bgGradient: 'from-orange-400 to-red-500',
    coloringPageId: 'abc_color_J_juice',
    traceUpper: [
      [{ x: 30, y: 15 }, { x: 75, y: 15 }],
      [{ x: 55, y: 15 }, { x: 55, y: 70 }, { x: 45, y: 85 }, { x: 30, y: 75 }],
    ],
    traceLower: [
      [{ x: 55, y: 35 }, { x: 55, y: 90 }, { x: 40, y: 105 }, { x: 25, y: 95 }],
      [{ x: 55, y: 18 }, { x: 55, y: 22 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Glass
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.moveTo(w * 0.32, h * 0.3);
      ctx.lineTo(w * 0.38, h * 0.85);
      ctx.lineTo(w * 0.62, h * 0.85);
      ctx.lineTo(w * 0.68, h * 0.3);
      ctx.closePath();
      ctx.fill();

      // Orange juice level
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(w * 0.34, h * 0.42);
      ctx.lineTo(w * 0.38, h * 0.85);
      ctx.lineTo(w * 0.62, h * 0.85);
      ctx.lineTo(w * 0.66, h * 0.42);
      ctx.closePath();
      ctx.fill();

      // Straw
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(w * 0.52, h * 0.75);
      ctx.lineTo(w * 0.62, h * 0.18);
      ctx.lineTo(w * 0.72, h * 0.15);
      ctx.stroke();

      // Orange wheel on rim
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(w * 0.34, h * 0.3, 20, 0, Math.PI * 2);
      ctx.fill();

      drawLine(ctx, 6);
      ctx.beginPath();
      ctx.moveTo(w * 0.32, h * 0.3);
      ctx.lineTo(w * 0.38, h * 0.85);
      ctx.lineTo(w * 0.62, h * 0.85);
      ctx.lineTo(w * 0.68, h * 0.3);
      ctx.closePath();
      ctx.stroke();
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      ctx.beginPath();
      ctx.moveTo(w * 0.32, h * 0.3);
      ctx.lineTo(w * 0.38, h * 0.85);
      ctx.lineTo(w * 0.62, h * 0.85);
      ctx.lineTo(w * 0.68, h * 0.3);
      ctx.closePath();
      ctx.stroke();

      // Juice line
      ctx.beginPath();
      ctx.moveTo(w * 0.34, h * 0.42);
      ctx.lineTo(w * 0.66, h * 0.42);
      ctx.stroke();

      // Straw
      ctx.strokeRect(w * 0.52, h * 0.18, 10, h * 0.6);
      strokeCircle(ctx, w * 0.34, h * 0.3, 20);
    },
  },

  // K - Kite
  {
    letter: 'K',
    upperLower: 'K k',
    word: 'Kite',
    phonics: 'kuh',
    sentence: 'K is for Kite. High flying diamond kite in the sunny sky!',
    themeColor: '#7c3aed',
    bgGradient: 'from-violet-400 to-purple-600',
    coloringPageId: 'abc_color_K_kite',
    traceUpper: [
      [{ x: 30, y: 15 }, { x: 30, y: 85 }],
      [{ x: 70, y: 15 }, { x: 30, y: 50 }],
      [{ x: 40, y: 45 }, { x: 70, y: 85 }],
    ],
    traceLower: [
      [{ x: 30, y: 15 }, { x: 30, y: 85 }],
      [{ x: 65, y: 45 }, { x: 30, y: 65 }],
      [{ x: 45, y: 60 }, { x: 65, y: 85 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // 4 quadrants of diamond kite
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.12);
      ctx.lineTo(w * 0.25, h * 0.45);
      ctx.lineTo(w * 0.5, h * 0.45);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.12);
      ctx.lineTo(w * 0.75, h * 0.45);
      ctx.lineTo(w * 0.5, h * 0.45);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.45);
      ctx.lineTo(w * 0.25, h * 0.45);
      ctx.lineTo(w * 0.5, h * 0.75);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.45);
      ctx.lineTo(w * 0.75, h * 0.45);
      ctx.lineTo(w * 0.5, h * 0.75);
      ctx.closePath();
      ctx.fill();

      // Tail with bows
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.75);
      ctx.quadraticCurveTo(w * 0.6, h * 0.85, w * 0.5, h * 0.95);
      ctx.stroke();

      drawLine(ctx, 6);
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.12);
      ctx.lineTo(w * 0.75, h * 0.45);
      ctx.lineTo(w * 0.5, h * 0.75);
      ctx.lineTo(w * 0.25, h * 0.45);
      ctx.closePath();
      ctx.stroke();
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.12);
      ctx.lineTo(w * 0.75, h * 0.45);
      ctx.lineTo(w * 0.5, h * 0.75);
      ctx.lineTo(w * 0.25, h * 0.45);
      ctx.closePath();
      ctx.stroke();

      // Cross struts
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.12); ctx.lineTo(w * 0.5, h * 0.75);
      ctx.moveTo(w * 0.25, h * 0.45); ctx.lineTo(w * 0.75, h * 0.45);
      ctx.stroke();

      // Tail
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.75);
      ctx.quadraticCurveTo(w * 0.6, h * 0.85, w * 0.5, h * 0.95);
      ctx.stroke();
    },
  },

  // L - Lion
  {
    letter: 'L',
    upperLower: 'L l',
    word: 'Lion',
    phonics: 'luh',
    sentence: 'L is for Lion. Brave smiling king of the jungle!',
    themeColor: '#d97706',
    bgGradient: 'from-amber-400 to-yellow-500',
    coloringPageId: 'abc_color_L_lion',
    traceUpper: [
      [{ x: 30, y: 15 }, { x: 30, y: 85 }],
      [{ x: 30, y: 85 }, { x: 75, y: 85 }],
    ],
    traceLower: [
      [{ x: 50, y: 15 }, { x: 50, y: 85 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Mane
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.42, w * 0.36, 0, Math.PI * 2);
      ctx.fill();

      // Face
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.42, w * 0.24, 0, Math.PI * 2);
      ctx.fill();

      // Snout
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.48, 24, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      drawEye(ctx, w * 0.42, h * 0.38, 11);
      drawEye(ctx, w * 0.58, h * 0.38, 11);

      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.46);
      ctx.lineTo(w * 0.44, h * 0.43);
      ctx.lineTo(w * 0.56, h * 0.43);
      ctx.closePath();
      ctx.fill();

      drawLine(ctx, 6);
      strokeCircle(ctx, w * 0.5, h * 0.42, w * 0.36);
      strokeCircle(ctx, w * 0.5, h * 0.42, w * 0.24);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      strokeCircle(ctx, w * 0.5, h * 0.42, w * 0.36);
      strokeCircle(ctx, w * 0.5, h * 0.42, w * 0.24);
      strokeEllipse(ctx, w * 0.5, h * 0.48, 24, 18);
      drawEye(ctx, w * 0.42, h * 0.38, 11);
      drawEye(ctx, w * 0.58, h * 0.38, 11);
      strokeCircle(ctx, w * 0.5, h * 0.74, w * 0.22);
    },
  },

  // M - Mango
  {
    letter: 'M',
    upperLower: 'M m',
    word: 'Mango',
    phonics: 'muh',
    sentence: 'M is for Mango. Delicious juicy golden sweet fruit!',
    themeColor: '#84cc16',
    bgGradient: 'from-lime-400 to-green-500',
    coloringPageId: 'abc_color_M_mango',
    traceUpper: [
      [{ x: 25, y: 85 }, { x: 25, y: 15 }],
      [{ x: 25, y: 15 }, { x: 50, y: 60 }],
      [{ x: 50, y: 60 }, { x: 75, y: 15 }],
      [{ x: 75, y: 15 }, { x: 75, y: 85 }],
    ],
    traceLower: [
      [{ x: 25, y: 40 }, { x: 25, y: 85 }],
      [{ x: 25, y: 55 }, { x: 40, y: 40 }, { x: 50, y: 55 }, { x: 50, y: 85 }],
      [{ x: 50, y: 55 }, { x: 65, y: 40 }, { x: 75, y: 55 }, { x: 75, y: 85 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w * 0.4, h * 0.45, 10, w * 0.5, h * 0.55, w * 0.35);
      grad.addColorStop(0, '#fde047');
      grad.addColorStop(0.6, '#f97316');
      grad.addColorStop(1, '#ef4444');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.54, w * 0.28, h * 0.34, 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Green Leaf
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(w * 0.6, h * 0.22, w * 0.14, h * 0.07, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Stem
      ctx.fillStyle = '#78350f';
      ctx.fillRect(w * 0.48, h * 0.16, 8, 20);

      drawLine(ctx, 6);
      strokeEllipse(ctx, w * 0.5, h * 0.54, w * 0.28, h * 0.34, 0.25);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      strokeEllipse(ctx, w * 0.5, h * 0.54, w * 0.28, h * 0.34, 0.25);
      strokeEllipse(ctx, w * 0.6, h * 0.22, w * 0.14, h * 0.07, -0.3);
      ctx.strokeRect(w * 0.48, h * 0.16, 8, 20);
    },
  },

  // N - Nest
  {
    letter: 'N',
    upperLower: 'N n',
    word: 'Nest',
    phonics: 'nuh',
    sentence: 'N is for Nest. Warm cozy twig nest with baby bird eggs!',
    themeColor: '#78716c',
    bgGradient: 'from-stone-400 to-amber-700',
    coloringPageId: 'abc_color_N_nest',
    traceUpper: [
      [{ x: 30, y: 85 }, { x: 30, y: 15 }],
      [{ x: 30, y: 15 }, { x: 70, y: 85 }],
      [{ x: 70, y: 85 }, { x: 70, y: 15 }],
    ],
    traceLower: [
      [{ x: 30, y: 40 }, { x: 30, y: 85 }],
      [{ x: 30, y: 55 }, { x: 50, y: 40 }, { x: 70, y: 55 }, { x: 70, y: 85 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // 3 blue eggs
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.ellipse(w * 0.38, h * 0.42, 18, 24, -0.2, 0, Math.PI * 2);
      ctx.ellipse(w * 0.5, h * 0.38, 18, 24, 0, 0, Math.PI * 2);
      ctx.ellipse(w * 0.62, h * 0.42, 18, 24, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Twig nest bowl
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.65, w * 0.38, h * 0.22, 0, 0, Math.PI);
      ctx.fill();

      drawLine(ctx, 6);
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.65, w * 0.38, h * 0.22, 0, 0, Math.PI);
      ctx.stroke();
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      strokeEllipse(ctx, w * 0.38, h * 0.42, 18, 24, -0.2);
      strokeEllipse(ctx, w * 0.5, h * 0.38, 18, 24);
      strokeEllipse(ctx, w * 0.62, h * 0.42, 18, 24, 0.2);
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.65, w * 0.38, h * 0.22, 0, 0, Math.PI);
      ctx.stroke();
    },
  },

  // O - Owl
  {
    letter: 'O',
    upperLower: 'O o',
    word: 'Owl',
    phonics: 'aw',
    sentence: 'O is for Owl. Wise big-eyed owl resting on a tree branch!',
    themeColor: '#f97316',
    bgGradient: 'from-orange-400 to-amber-600',
    coloringPageId: 'abc_color_O_owl',
    traceUpper: [
      [{ x: 50, y: 15 }, { x: 25, y: 50 }, { x: 50, y: 85 }, { x: 75, y: 50 }, { x: 50, y: 15 }],
    ],
    traceLower: [
      [{ x: 50, y: 35 }, { x: 30, y: 60 }, { x: 50, y: 85 }, { x: 70, y: 60 }, { x: 50, y: 35 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Owl body
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.5, w * 0.28, h * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();

      // Belly
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.6, w * 0.18, h * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Giant Eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.4, h * 0.38, 26, 0, Math.PI * 2);
      ctx.arc(w * 0.6, h * 0.38, 26, 0, Math.PI * 2);
      ctx.fill();

      drawEye(ctx, w * 0.4, h * 0.38, 12);
      drawEye(ctx, w * 0.6, h * 0.38, 12);

      // Beak
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.48);
      ctx.lineTo(w * 0.45, h * 0.42);
      ctx.lineTo(w * 0.55, h * 0.42);
      ctx.closePath();
      ctx.fill();

      drawLine(ctx, 6);
      strokeEllipse(ctx, w * 0.5, h * 0.5, w * 0.28, h * 0.36);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      strokeEllipse(ctx, w * 0.5, h * 0.5, w * 0.28, h * 0.36);
      strokeCircle(ctx, w * 0.4, h * 0.38, 26);
      strokeCircle(ctx, w * 0.6, h * 0.38, 26);
      drawEye(ctx, w * 0.4, h * 0.38, 12);
      drawEye(ctx, w * 0.6, h * 0.38, 12);
      strokeEllipse(ctx, w * 0.5, h * 0.6, w * 0.18, h * 0.22);
    },
  },

  // P - Parrot
  {
    letter: 'P',
    upperLower: 'P p',
    word: 'Parrot',
    phonics: 'puh',
    sentence: 'P is for Parrot. Colorful tropical bird with bright feathers!',
    themeColor: '#ef4444',
    bgGradient: 'from-rose-400 to-emerald-500',
    coloringPageId: 'abc_color_P_parrot',
    traceUpper: [
      [{ x: 30, y: 15 }, { x: 30, y: 85 }],
      [{ x: 30, y: 15 }, { x: 65, y: 20 }, { x: 75, y: 38 }, { x: 65, y: 55 }, { x: 30, y: 55 }],
    ],
    traceLower: [
      [{ x: 30, y: 35 }, { x: 30, y: 95 }],
      [{ x: 30, y: 35 }, { x: 65, y: 40 }, { x: 75, y: 55 }, { x: 65, y: 75 }, { x: 30, y: 75 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Body
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.ellipse(w * 0.45, h * 0.48, w * 0.22, h * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();

      // Wing (Blue & Yellow)
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.ellipse(w * 0.48, h * 0.54, w * 0.14, h * 0.22, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Hooked beak
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(w * 0.3, h * 0.32);
      ctx.quadraticCurveTo(w * 0.14, h * 0.38, w * 0.22, h * 0.46);
      ctx.lineTo(w * 0.32, h * 0.42);
      ctx.closePath();
      ctx.fill();

      drawEye(ctx, w * 0.38, h * 0.32, 9);
      drawLine(ctx, 6);
      strokeEllipse(ctx, w * 0.45, h * 0.48, w * 0.22, h * 0.32);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      strokeEllipse(ctx, w * 0.45, h * 0.48, w * 0.22, h * 0.32);
      strokeEllipse(ctx, w * 0.48, h * 0.54, w * 0.14, h * 0.22, 0.2);
      ctx.beginPath();
      ctx.moveTo(w * 0.3, h * 0.32);
      ctx.quadraticCurveTo(w * 0.14, h * 0.38, w * 0.22, h * 0.46);
      ctx.lineTo(w * 0.32, h * 0.42);
      ctx.closePath();
      ctx.stroke();
      drawEye(ctx, w * 0.38, h * 0.32, 9);
    },
  },

  // Q - Queen
  {
    letter: 'Q',
    upperLower: 'Q q',
    word: 'Queen',
    phonics: 'kwuh',
    sentence: 'Q is for Queen. Kind royal queen wearing a sparkling crown!',
    themeColor: '#c026d3',
    bgGradient: 'from-fuchsia-400 to-purple-600',
    coloringPageId: 'abc_color_Q_queen',
    traceUpper: [
      [{ x: 50, y: 15 }, { x: 25, y: 50 }, { x: 50, y: 85 }, { x: 75, y: 50 }, { x: 50, y: 15 }],
      [{ x: 55, y: 65 }, { x: 80, y: 90 }],
    ],
    traceLower: [
      [{ x: 65, y: 35 }, { x: 45, y: 35 }, { x: 30, y: 55 }, { x: 45, y: 70 }, { x: 65, y: 70 }, { x: 65, y: 35 }],
      [{ x: 65, y: 35 }, { x: 65, y: 95 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Royal Gown
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.55);
      ctx.lineTo(w * 0.2, h * 0.92);
      ctx.lineTo(w * 0.8, h * 0.92);
      ctx.closePath();
      ctx.fill();

      // Face
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.42, w * 0.18, 0, Math.PI * 2);
      ctx.fill();

      // Golden Crown
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(w * 0.35, h * 0.26);
      ctx.lineTo(w * 0.35, h * 0.14);
      ctx.lineTo(w * 0.42, h * 0.22);
      ctx.lineTo(w * 0.5, h * 0.12);
      ctx.lineTo(w * 0.58, h * 0.22);
      ctx.lineTo(w * 0.65, h * 0.14);
      ctx.lineTo(w * 0.65, h * 0.26);
      ctx.closePath();
      ctx.fill();

      drawEye(ctx, w * 0.44, h * 0.42, 7);
      drawEye(ctx, w * 0.56, h * 0.42, 7);

      drawLine(ctx, 6);
      strokeCircle(ctx, w * 0.5, h * 0.42, w * 0.18);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      // Crown
      ctx.beginPath();
      ctx.moveTo(w * 0.35, h * 0.26);
      ctx.lineTo(w * 0.35, h * 0.14);
      ctx.lineTo(w * 0.42, h * 0.22);
      ctx.lineTo(w * 0.5, h * 0.12);
      ctx.lineTo(w * 0.58, h * 0.22);
      ctx.lineTo(w * 0.65, h * 0.14);
      ctx.lineTo(w * 0.65, h * 0.26);
      ctx.closePath();
      ctx.stroke();

      strokeCircle(ctx, w * 0.5, h * 0.42, w * 0.18);
      drawEye(ctx, w * 0.44, h * 0.42, 8);
      drawEye(ctx, w * 0.56, h * 0.42, 8);

      // Gown
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.55);
      ctx.lineTo(w * 0.2, h * 0.92);
      ctx.lineTo(w * 0.8, h * 0.92);
      ctx.closePath();
      ctx.stroke();
    },
  },

  // R - Rabbit
  {
    letter: 'R',
    upperLower: 'R r',
    word: 'Rabbit',
    phonics: 'ruh',
    sentence: 'R is for Rabbit. Soft hopping bunny with long fluffy ears!',
    themeColor: '#ec4899',
    bgGradient: 'from-pink-400 to-rose-500',
    coloringPageId: 'abc_color_R_rabbit',
    traceUpper: [
      [{ x: 30, y: 15 }, { x: 30, y: 85 }],
      [{ x: 30, y: 15 }, { x: 65, y: 20 }, { x: 75, y: 35 }, { x: 65, y: 50 }, { x: 30, y: 50 }],
      [{ x: 45, y: 50 }, { x: 75, y: 85 }],
    ],
    traceLower: [
      [{ x: 35, y: 40 }, { x: 35, y: 85 }],
      [{ x: 35, y: 55 }, { x: 50, y: 40 }, { x: 65, y: 45 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Long Ears
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(w * 0.38, h * 0.24, w * 0.08, h * 0.18, -0.1, 0, Math.PI * 2);
      ctx.ellipse(w * 0.62, h * 0.24, w * 0.08, h * 0.18, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Pink inner ears
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.ellipse(w * 0.38, h * 0.24, w * 0.04, h * 0.12, -0.1, 0, Math.PI * 2);
      ctx.ellipse(w * 0.62, h * 0.24, w * 0.04, h * 0.12, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Body & Head
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.72, w * 0.26, h * 0.22, 0, 0, Math.PI * 2);
      ctx.arc(w * 0.5, h * 0.44, w * 0.22, 0, Math.PI * 2);
      ctx.fill();

      drawEye(ctx, w * 0.42, h * 0.42, 10);
      drawEye(ctx, w * 0.58, h * 0.42, 10);

      // Pink nose
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.49, 7, 0, Math.PI * 2);
      ctx.fill();

      drawLine(ctx, 6);
      strokeCircle(ctx, w * 0.5, h * 0.44, w * 0.22);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      strokeEllipse(ctx, w * 0.38, h * 0.24, w * 0.08, h * 0.18, -0.1);
      strokeEllipse(ctx, w * 0.62, h * 0.24, w * 0.08, h * 0.18, 0.1);
      strokeCircle(ctx, w * 0.5, h * 0.44, w * 0.22);
      strokeEllipse(ctx, w * 0.5, h * 0.72, w * 0.26, h * 0.22);
      drawEye(ctx, w * 0.42, h * 0.42, 10);
      drawEye(ctx, w * 0.58, h * 0.42, 10);
      strokeCircle(ctx, w * 0.5, h * 0.49, 7);
    },
  },

  // S - Sun
  {
    letter: 'S',
    upperLower: 'S s',
    word: 'Sun',
    phonics: 'suh',
    sentence: 'S is for Sun. Warm smiling sun shining in the bright sky!',
    themeColor: '#ca8a04',
    bgGradient: 'from-yellow-300 to-amber-500',
    coloringPageId: 'abc_color_S_sun',
    traceUpper: [
      [{ x: 70, y: 25 }, { x: 50, y: 15 }, { x: 30, y: 35 }, { x: 50, y: 50 }, { x: 70, y: 65 }, { x: 50, y: 85 }, { x: 30, y: 75 }],
    ],
    traceLower: [
      [{ x: 65, y: 45 }, { x: 50, y: 38 }, { x: 35, y: 50 }, { x: 50, y: 62 }, { x: 65, y: 75 }, { x: 50, y: 85 }, { x: 35, y: 78 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      const cx = w * 0.5;
      const cy = h * 0.5;

      // Sun rays
      ctx.fillStyle = '#f59e0b';
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a - 0.15) * w * 0.28, cy + Math.sin(a - 0.15) * w * 0.28);
        ctx.lineTo(cx + Math.cos(a) * w * 0.44, cy + Math.sin(a) * w * 0.44);
        ctx.lineTo(cx + Math.cos(a + 0.15) * w * 0.28, cy + Math.sin(a + 0.15) * w * 0.28);
        ctx.closePath();
        ctx.fill();
      }

      // Center disc
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(cx, cy, w * 0.26, 0, Math.PI * 2);
      ctx.fill();

      // Cute Face
      drawEye(ctx, cx - 30, cy - 10, 11);
      drawEye(ctx, cx + 30, cy - 10, 11);

      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy + 15, 25, 0.2, Math.PI - 0.2);
      ctx.stroke();

      drawLine(ctx, 6);
      strokeCircle(ctx, cx, cy, w * 0.26);
    },
    renderOutline: (ctx, w, h) => {
      const cx = w * 0.5;
      const cy = h * 0.5;
      drawLine(ctx, 7);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a - 0.15) * w * 0.28, cy + Math.sin(a - 0.15) * w * 0.28);
        ctx.lineTo(cx + Math.cos(a) * w * 0.44, cy + Math.sin(a) * w * 0.44);
        ctx.lineTo(cx + Math.cos(a + 0.15) * w * 0.28, cy + Math.sin(a + 0.15) * w * 0.28);
        ctx.closePath();
        ctx.stroke();
      }
      strokeCircle(ctx, cx, cy, w * 0.26);
      drawEye(ctx, cx - 30, cy - 10, 11);
      drawEye(ctx, cx + 30, cy - 10, 11);
      ctx.beginPath();
      ctx.arc(cx, cy + 15, 25, 0.2, Math.PI - 0.2);
      ctx.stroke();
    },
  },

  // T - Tiger
  {
    letter: 'T',
    upperLower: 'T t',
    word: 'Tiger',
    phonics: 'tuh',
    sentence: 'T is for Tiger. Playful striped tiger running in the wild!',
    themeColor: '#ea580c',
    bgGradient: 'from-orange-500 to-amber-600',
    coloringPageId: 'abc_color_T_tiger',
    traceUpper: [
      [{ x: 25, y: 15 }, { x: 75, y: 15 }],
      [{ x: 50, y: 15 }, { x: 50, y: 85 }],
    ],
    traceLower: [
      [{ x: 50, y: 15 }, { x: 50, y: 85 }, { x: 65, y: 80 }],
      [{ x: 35, y: 40 }, { x: 65, y: 40 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Tiger head
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.45, w * 0.28, 0, Math.PI * 2);
      ctx.fill();

      // Ears
      ctx.beginPath();
      ctx.arc(w * 0.28, h * 0.25, 28, 0, Math.PI * 2);
      ctx.arc(w * 0.72, h * 0.25, 28, 0, Math.PI * 2);
      ctx.fill();

      // Snout
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.55, 30, 20, 0, 0, Math.PI * 2);
      ctx.fill();

      // Stripes
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.2); ctx.lineTo(w * 0.46, h * 0.3); ctx.lineTo(w * 0.54, h * 0.3); ctx.closePath(); ctx.fill();

      drawEye(ctx, w * 0.4, h * 0.42, 10);
      drawEye(ctx, w * 0.6, h * 0.42, 10);

      drawLine(ctx, 6);
      strokeCircle(ctx, w * 0.5, h * 0.45, w * 0.28);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      strokeCircle(ctx, w * 0.28, h * 0.25, 28);
      strokeCircle(ctx, w * 0.72, h * 0.25, 28);
      strokeCircle(ctx, w * 0.5, h * 0.45, w * 0.28);
      strokeEllipse(ctx, w * 0.5, h * 0.55, 30, 20);
      drawEye(ctx, w * 0.4, h * 0.42, 10);
      drawEye(ctx, w * 0.6, h * 0.42, 10);
    },
  },

  // U - Umbrella
  {
    letter: 'U',
    upperLower: 'U u',
    word: 'Umbrella',
    phonics: 'uh',
    sentence: 'U is for Umbrella. Colorful umbrella keeping us dry from rain!',
    themeColor: '#0d9488',
    bgGradient: 'from-teal-400 to-emerald-600',
    coloringPageId: 'abc_color_U_umbrella',
    traceUpper: [
      [{ x: 30, y: 15 }, { x: 30, y: 65 }, { x: 50, y: 85 }, { x: 70, y: 65 }, { x: 70, y: 15 }],
    ],
    traceLower: [
      [{ x: 35, y: 40 }, { x: 35, y: 70 }, { x: 50, y: 85 }, { x: 65, y: 70 }, { x: 65, y: 40 }],
      [{ x: 65, y: 40 }, { x: 65, y: 85 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Umbrella Canopy (Rainbow 3 sectors)
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.45, w * 0.36, Math.PI, 0);
      ctx.fill();

      // Handle shaft & hook
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.45);
      ctx.lineTo(w * 0.5, h * 0.85);
      ctx.arc(w * 0.44, h * 0.85, 18, 0, Math.PI);
      ctx.stroke();

      drawLine(ctx, 6);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.45, w * 0.36, Math.PI, 0);
      ctx.closePath();
      ctx.stroke();
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.45, w * 0.36, Math.PI, 0);
      ctx.closePath();
      ctx.stroke();

      // 3 scallops at base
      ctx.beginPath();
      ctx.arc(w * 0.26, h * 0.45, w * 0.12, 0, Math.PI);
      ctx.arc(w * 0.5, h * 0.45, w * 0.12, 0, Math.PI);
      ctx.arc(w * 0.74, h * 0.45, w * 0.12, 0, Math.PI);
      ctx.stroke();

      // Handle shaft & curved hook
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.45);
      ctx.lineTo(w * 0.5, h * 0.85);
      ctx.arc(w * 0.44, h * 0.85, 18, 0, Math.PI);
      ctx.stroke();
    },
  },

  // V - Van
  {
    letter: 'V',
    upperLower: 'V v',
    word: 'Van',
    phonics: 'vuh',
    sentence: 'V is for Van. Beep beep! A cheerful travel van on the road!',
    themeColor: '#4f46e5',
    bgGradient: 'from-indigo-400 to-purple-600',
    coloringPageId: 'abc_color_V_van',
    traceUpper: [
      [{ x: 25, y: 15 }, { x: 50, y: 85 }],
      [{ x: 75, y: 15 }, { x: 50, y: 85 }],
    ],
    traceLower: [
      [{ x: 30, y: 40 }, { x: 50, y: 85 }],
      [{ x: 70, y: 40 }, { x: 50, y: 85 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Van body
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(w * 0.18, h * 0.35, w * 0.64, h * 0.35, 16);
      ctx.fill();

      // Windows
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(w * 0.24, h * 0.4, w * 0.18, h * 0.14);
      ctx.fillRect(w * 0.46, h * 0.4, w * 0.18, h * 0.14);

      // Wheels
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(w * 0.32, h * 0.72, 22, 0, Math.PI * 2);
      ctx.arc(w * 0.68, h * 0.72, 22, 0, Math.PI * 2);
      ctx.fill();

      drawLine(ctx, 6);
      ctx.strokeRect(w * 0.18, h * 0.35, w * 0.64, h * 0.35);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      ctx.strokeRect(w * 0.18, h * 0.35, w * 0.64, h * 0.35);
      ctx.strokeRect(w * 0.24, h * 0.4, w * 0.18, h * 0.14);
      ctx.strokeRect(w * 0.46, h * 0.4, w * 0.18, h * 0.14);
      strokeCircle(ctx, w * 0.32, h * 0.72, 22);
      strokeCircle(ctx, w * 0.68, h * 0.72, 22);
      strokeCircle(ctx, w * 0.32, h * 0.72, 10);
      strokeCircle(ctx, w * 0.68, h * 0.72, 10);
    },
  },

  // W - Watermelon
  {
    letter: 'W',
    upperLower: 'W w',
    word: 'Watermelon',
    phonics: 'wuh',
    sentence: 'W is for Watermelon. Big slice of sweet summer watermelon!',
    themeColor: '#059669',
    bgGradient: 'from-emerald-400 to-rose-500',
    coloringPageId: 'abc_color_W_watermelon',
    traceUpper: [
      [{ x: 20, y: 15 }, { x: 35, y: 85 }],
      [{ x: 35, y: 85 }, { x: 50, y: 35 }],
      [{ x: 50, y: 35 }, { x: 65, y: 85 }],
      [{ x: 65, y: 85 }, { x: 80, y: 15 }],
    ],
    traceLower: [
      [{ x: 25, y: 40 }, { x: 38, y: 85 }],
      [{ x: 38, y: 85 }, { x: 50, y: 55 }],
      [{ x: 50, y: 55 }, { x: 62, y: 85 }],
      [{ x: 62, y: 85 }, { x: 75, y: 40 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // Outer green rind
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.38, w * 0.38, 0, Math.PI);
      ctx.fill();

      // Red sweet flesh
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.38, w * 0.32, 0, Math.PI);
      ctx.fill();

      // Black seeds
      ctx.fillStyle = '#0f172a';
      [
        { x: 0.36, y: 0.48 }, { x: 0.5, y: 0.46 }, { x: 0.64, y: 0.48 },
        { x: 0.42, y: 0.58 }, { x: 0.58, y: 0.58 }, { x: 0.5, y: 0.66 }
      ].forEach(s => {
        ctx.beginPath();
        ctx.ellipse(w * s.x, h * s.y, 5, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      drawLine(ctx, 6);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.38, w * 0.38, 0, Math.PI);
      ctx.closePath();
      ctx.stroke();
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.38, w * 0.38, 0, Math.PI);
      ctx.closePath();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.38, w * 0.32, 0, Math.PI);
      ctx.stroke();

      // Seeds
      [
        { x: 0.36, y: 0.48 }, { x: 0.5, y: 0.46 }, { x: 0.64, y: 0.48 },
        { x: 0.42, y: 0.58 }, { x: 0.58, y: 0.58 }, { x: 0.5, y: 0.66 }
      ].forEach(s => {
        strokeEllipse(ctx, w * s.x, h * s.y, 5, 8);
      });
    },
  },

  // X - Xylophone
  {
    letter: 'X',
    upperLower: 'X x',
    word: 'Xylophone',
    phonics: 'zuh',
    sentence: 'X is for Xylophone. Musical rainbow bars that make happy sounds!',
    themeColor: '#db2777',
    bgGradient: 'from-pink-400 to-purple-500',
    coloringPageId: 'abc_color_X_xylophone',
    traceUpper: [
      [{ x: 25, y: 15 }, { x: 75, y: 85 }],
      [{ x: 75, y: 15 }, { x: 25, y: 85 }],
    ],
    traceLower: [
      [{ x: 30, y: 40 }, { x: 70, y: 85 }],
      [{ x: 70, y: 40 }, { x: 30, y: 85 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6'];
      colors.forEach((col, i) => {
        ctx.fillStyle = col;
        const barW = w * 0.12;
        const barH = h * (0.55 - i * 0.06);
        const bx = w * 0.16 + i * (barW + 8);
        const by = h * 0.5 - barH * 0.5;
        ctx.beginPath();
        ctx.roundRect(bx, by, barW, barH, 8);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.stroke();
      });

      // Mallet
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(w * 0.78, h * 0.25);
      ctx.lineTo(w * 0.52, h * 0.72);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(w * 0.78, h * 0.25, 14, 0, Math.PI * 2);
      ctx.fill();
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      for (let i = 0; i < 5; i++) {
        const barW = w * 0.12;
        const barH = h * (0.55 - i * 0.06);
        const bx = w * 0.16 + i * (barW + 8);
        const by = h * 0.5 - barH * 0.5;
        ctx.strokeRect(bx, by, barW, barH);
        strokeCircle(ctx, bx + barW * 0.5, by + 12, 4);
        strokeCircle(ctx, bx + barW * 0.5, by + barH - 12, 4);
      }
    },
  },

  // Y - Yo-yo
  {
    letter: 'Y',
    upperLower: 'Y y',
    word: 'Yo-yo',
    phonics: 'yuh',
    sentence: 'Y is for Yo-yo. Spin up and down with a fun shiny yo-yo!',
    themeColor: '#0369a1',
    bgGradient: 'from-sky-400 to-indigo-500',
    coloringPageId: 'abc_color_Y_yoyo',
    traceUpper: [
      [{ x: 25, y: 15 }, { x: 50, y: 48 }],
      [{ x: 75, y: 15 }, { x: 50, y: 48 }],
      [{ x: 50, y: 48 }, { x: 50, y: 85 }],
    ],
    traceLower: [
      [{ x: 30, y: 40 }, { x: 50, y: 70 }],
      [{ x: 70, y: 40 }, { x: 35, y: 105 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // String
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.15);
      ctx.lineTo(w * 0.5, h * 0.45);
      ctx.stroke();

      // Top finger loop
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.15, 8, 0, Math.PI * 2);
      ctx.stroke();

      // Dual discs of yo-yo
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.62, w * 0.28, 0, Math.PI * 2);
      ctx.fill();

      // Yellow star center
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.62, w * 0.14, 0, Math.PI * 2);
      ctx.fill();

      drawLine(ctx, 6);
      strokeCircle(ctx, w * 0.5, h * 0.62, w * 0.28);
      strokeCircle(ctx, w * 0.5, h * 0.62, w * 0.14);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      strokeCircle(ctx, w * 0.5, h * 0.62, w * 0.28);
      strokeCircle(ctx, w * 0.5, h * 0.62, w * 0.14);
      strokeCircle(ctx, w * 0.5, h * 0.15, 8);
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.15);
      ctx.lineTo(w * 0.5, h * 0.45);
      ctx.stroke();
    },
  },

  // Z - Zebra
  {
    letter: 'Z',
    upperLower: 'Z z',
    word: 'Zebra',
    phonics: 'zee',
    sentence: 'Z is for Zebra. Striped black-and-white zebra galloping free!',
    themeColor: '#18181b',
    bgGradient: 'from-slate-700 to-zinc-900',
    coloringPageId: 'abc_color_Z_zebra',
    traceUpper: [
      [{ x: 25, y: 15 }, { x: 75, y: 15 }],
      [{ x: 75, y: 15 }, { x: 25, y: 85 }],
      [{ x: 25, y: 85 }, { x: 75, y: 85 }],
    ],
    traceLower: [
      [{ x: 30, y: 40 }, { x: 70, y: 40 }],
      [{ x: 70, y: 40 }, { x: 30, y: 85 }],
      [{ x: 30, y: 85 }, { x: 70, y: 85 }],
    ],
    renderColoredIllustration: (ctx, w, h) => {
      // White body & head
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.68, w * 0.26, h * 0.22, 0, 0, Math.PI * 2);
      ctx.arc(w * 0.5, h * 0.4, w * 0.22, 0, Math.PI * 2);
      ctx.fill();

      // Ears
      ctx.beginPath();
      ctx.arc(w * 0.34, h * 0.24, 18, 0, Math.PI * 2);
      ctx.arc(w * 0.66, h * 0.24, 18, 0, Math.PI * 2);
      ctx.fill();

      // Black stripes
      ctx.fillStyle = '#0f172a';
      [-0.15, 0, 0.15].forEach(dy => {
        ctx.beginPath();
        ctx.moveTo(w * 0.3, h * (0.38 + dy));
        ctx.lineTo(w * 0.42, h * (0.38 + dy));
        ctx.lineTo(w * 0.32, h * (0.42 + dy));
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(w * 0.7, h * (0.38 + dy));
        ctx.lineTo(w * 0.58, h * (0.38 + dy));
        ctx.lineTo(w * 0.68, h * (0.42 + dy));
        ctx.closePath();
        ctx.fill();
      });

      // Snout
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.5, 24, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      drawEye(ctx, w * 0.42, h * 0.36, 9);
      drawEye(ctx, w * 0.58, h * 0.36, 9);

      drawLine(ctx, 6);
      strokeCircle(ctx, w * 0.5, h * 0.4, w * 0.22);
    },
    renderOutline: (ctx, w, h) => {
      drawLine(ctx, 7);
      strokeCircle(ctx, w * 0.34, h * 0.24, 18);
      strokeCircle(ctx, w * 0.66, h * 0.24, 18);
      strokeCircle(ctx, w * 0.5, h * 0.4, w * 0.22);
      strokeEllipse(ctx, w * 0.5, h * 0.68, w * 0.26, h * 0.22);
      strokeEllipse(ctx, w * 0.5, h * 0.5, 24, 16);
      drawEye(ctx, w * 0.42, h * 0.36, 9);
      drawEye(ctx, w * 0.58, h * 0.36, 9);
    },
  },
];
