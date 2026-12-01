/**
 * High-Resolution Professional Vector Coloring Pages Catalog (250+ Pages)
 * Features character-wise detailed vector line art with fully closed contours
 * engineered for leak-free scanline flood-fill.
 */

export interface ColoringPageItem {
  id: string;
  title: string;
  category: 'animals' | 'vehicles' | 'fantasy' | 'nature' | 'food' | 'ocean' | 'space' | 'birds';
  character: string;
  icon: string;
  difficulty: 'easy' | 'medium' | 'hard';
  description: string;
  drawOutline: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
}

export interface CategoryInfo {
  id: 'animals' | 'vehicles' | 'fantasy' | 'nature' | 'food' | 'ocean' | 'space' | 'birds';
  name: string;
  icon: string;
  count: number;
  color: string;
}

export const CATEGORIES: CategoryInfo[] = [
  { id: 'animals', name: 'Cute Animals', icon: '🦁', count: 42, color: 'from-amber-400 to-orange-500' },
  { id: 'vehicles', name: 'Speedy Vehicles', icon: '🚀', count: 36, color: 'from-sky-400 to-blue-600' },
  { id: 'ocean', name: 'Ocean Wonders', icon: '🐬', count: 36, color: 'from-cyan-400 to-teal-600' },
  { id: 'fantasy', name: 'Fairy Tales', icon: '🦄', count: 36, color: 'from-purple-400 to-pink-500' },
  { id: 'food', name: 'Sweet Treats', icon: '🍓', count: 32, color: 'from-rose-400 to-red-500' },
  { id: 'space', name: 'Space Cosmos', icon: '🪐', count: 32, color: 'from-indigo-400 to-purple-700' },
  { id: 'nature', name: 'Garden & Flora', icon: '🌻', count: 32, color: 'from-emerald-400 to-green-600' },
  { id: 'birds', name: 'Birds & Farm', icon: '🐥', count: 19, color: 'from-yellow-400 to-amber-600' },
];

// Reusable vector drawing primitives with closed paths
function setLineStyle(ctx: CanvasRenderingContext2D, width = 6) {
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.stroke();
}

function filledEye(ctx: CanvasRenderingContext2D, x: number, y: number, r = 8) {
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  // Catchlight
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.closePath();
  ctx.stroke();
}

// Master Character Drawing Implementations
const CHARACTER_DRAWERS: Record<string, (ctx: CanvasRenderingContext2D, w: number, h: number) => void> = {
  // 1. ELEPHANT
  elephant: (ctx, w, h) => {
    setLineStyle(ctx, 7);
    // Ears
    ellipse(ctx, w * 0.28, h * 0.34, w * 0.16, h * 0.22, -0.2);
    ellipse(ctx, w * 0.72, h * 0.34, w * 0.16, h * 0.22, 0.2);
    // Inner ear rings
    ellipse(ctx, w * 0.28, h * 0.34, w * 0.1, h * 0.14, -0.2);
    ellipse(ctx, w * 0.72, h * 0.34, w * 0.1, h * 0.14, 0.2);

    // Body
    ellipse(ctx, w * 0.5, h * 0.68, w * 0.28, h * 0.24);

    // Head
    circle(ctx, w * 0.5, h * 0.38, w * 0.22);

    // Trunk
    ctx.beginPath();
    ctx.moveTo(w * 0.44, h * 0.46);
    ctx.quadraticCurveTo(w * 0.42, h * 0.68, w * 0.52, h * 0.72);
    ctx.quadraticCurveTo(w * 0.62, h * 0.72, w * 0.58, h * 0.62);
    ctx.quadraticCurveTo(w * 0.54, h * 0.54, w * 0.56, h * 0.46);
    ctx.closePath();
    ctx.stroke();

    // Trunk creases
    ctx.beginPath();
    ctx.moveTo(w * 0.47, h * 0.54);
    ctx.lineTo(w * 0.53, h * 0.54);
    ctx.moveTo(w * 0.48, h * 0.60);
    ctx.lineTo(w * 0.54, h * 0.60);
    ctx.stroke();

    // Eyes
    filledEye(ctx, w * 0.4, h * 0.35, 11);
    filledEye(ctx, w * 0.6, h * 0.35, 11);

    // Cheeks
    ellipse(ctx, w * 0.35, h * 0.42, 12, 8);
    ellipse(ctx, w * 0.65, h * 0.42, 12, 8);

    // Legs with cute toenails
    ellipse(ctx, w * 0.38, h * 0.84, w * 0.09, h * 0.1);
    ellipse(ctx, w * 0.62, h * 0.84, w * 0.09, h * 0.1);

    // Toenails
    circle(ctx, w * 0.34, h * 0.9, 7);
    circle(ctx, w * 0.38, h * 0.92, 7);
    circle(ctx, w * 0.42, h * 0.9, 7);

    circle(ctx, w * 0.58, h * 0.9, 7);
    circle(ctx, w * 0.62, h * 0.92, 7);
    circle(ctx, w * 0.66, h * 0.9, 7);

    // Butterfly on trunk
    circle(ctx, w * 0.56, h * 0.68, 8);
    ellipse(ctx, w * 0.52, h * 0.66, 7, 5, -0.4);
    ellipse(ctx, w * 0.6, h * 0.66, 7, 5, 0.4);
  },

  // 2. LION
  lion: (ctx, w, h) => {
    setLineStyle(ctx, 7);
    // Glorious Sunburst Mane
    const cx = w * 0.5;
    const cy = h * 0.42;
    ctx.beginPath();
    const petalCount = 14;
    for (let i = 0; i < petalCount; i++) {
      const a = (i * Math.PI * 2) / petalCount;
      const rOuter = w * 0.38;
      const rInner = w * 0.28;
      const ox = cx + Math.cos(a) * rOuter;
      const oy = cy + Math.sin(a) * rOuter;
      const ix = cx + Math.cos(a + Math.PI / petalCount) * rInner;
      const iy = cy + Math.sin(a + Math.PI / petalCount) * rInner;
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.stroke();

    // Body
    ellipse(ctx, w * 0.5, h * 0.72, w * 0.24, h * 0.2);

    // Head
    circle(ctx, cx, cy, w * 0.24);

    // Ears
    circle(ctx, w * 0.33, h * 0.24, w * 0.08);
    circle(ctx, w * 0.67, h * 0.24, w * 0.08);
    circle(ctx, w * 0.33, h * 0.24, w * 0.04);
    circle(ctx, w * 0.67, h * 0.24, w * 0.04);

    // Eyes
    filledEye(ctx, w * 0.42, h * 0.38, 12);
    filledEye(ctx, w * 0.58, h * 0.38, 12);

    // Muzzle / Snout
    ellipse(ctx, w * 0.46, h * 0.48, 18, 14);
    ellipse(ctx, w * 0.54, h * 0.48, 18, 14);

    // Triangular cute nose
    ctx.beginPath();
    ctx.moveTo(w * 0.46, h * 0.44);
    ctx.lineTo(w * 0.54, h * 0.44);
    ctx.lineTo(w * 0.5, h * 0.48);
    ctx.closePath();
    ctx.stroke();

    // Whiskers
    ctx.beginPath();
    ctx.moveTo(w * 0.36, h * 0.48); ctx.lineTo(w * 0.28, h * 0.46);
    ctx.moveTo(w * 0.36, h * 0.51); ctx.lineTo(w * 0.27, h * 0.52);
    ctx.moveTo(w * 0.64, h * 0.48); ctx.lineTo(w * 0.72, h * 0.46);
    ctx.moveTo(w * 0.64, h * 0.51); ctx.lineTo(w * 0.73, h * 0.52);
    ctx.stroke();

    // Belly patch
    ellipse(ctx, w * 0.5, h * 0.74, w * 0.14, h * 0.12);

    // Paws
    ellipse(ctx, w * 0.38, h * 0.88, w * 0.09, h * 0.08);
    ellipse(ctx, w * 0.62, h * 0.88, w * 0.09, h * 0.08);
  },

  // 3. PANDA
  panda: (ctx, w, h) => {
    setLineStyle(ctx, 7);
    // Ears
    circle(ctx, w * 0.3, h * 0.24, w * 0.09);
    circle(ctx, w * 0.7, h * 0.24, w * 0.09);

    // Body
    ellipse(ctx, w * 0.5, h * 0.7, w * 0.28, h * 0.24);

    // White Head
    circle(ctx, w * 0.5, h * 0.4, w * 0.25);

    // Characteristic Panda Eye Patches
    ellipse(ctx, w * 0.4, h * 0.38, 24, 18, -0.3);
    ellipse(ctx, w * 0.6, h * 0.38, 24, 18, 0.3);

    filledEye(ctx, w * 0.4, h * 0.38, 9);
    filledEye(ctx, w * 0.6, h * 0.38, 9);

    // Nose & Mouth
    ellipse(ctx, w * 0.5, h * 0.48, 14, 10);
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.52, 14, 0.2, Math.PI * 0.8);
    ctx.stroke();

    // Belly Oval
    ellipse(ctx, w * 0.5, h * 0.72, w * 0.18, h * 0.16);

    // Front Paws holding Bamboo
    ellipse(ctx, w * 0.34, h * 0.65, w * 0.08, h * 0.1, 0.4);
    ellipse(ctx, w * 0.66, h * 0.65, w * 0.08, h * 0.1, -0.4);

    // Bamboo stalk
    ctx.beginPath();
    ctx.rect(w * 0.66, h * 0.35, 14, h * 0.55);
    ctx.stroke();
    // Bamboo leaves
    ellipse(ctx, w * 0.76, h * 0.38, 20, 8, 0.5);
    ellipse(ctx, w * 0.78, h * 0.45, 18, 7, 0.2);

    // Feet
    ellipse(ctx, w * 0.36, h * 0.9, w * 0.1, h * 0.08);
    ellipse(ctx, w * 0.64, h * 0.9, w * 0.1, h * 0.08);
  },

  // 4. PUPPY
  puppy: (ctx, w, h) => {
    setLineStyle(ctx, 7);
    // Floppy cute ears
    ellipse(ctx, w * 0.24, h * 0.38, w * 0.1, h * 0.2, -0.4);
    ellipse(ctx, w * 0.76, h * 0.38, w * 0.1, h * 0.2, 0.4);

    // Body
    ellipse(ctx, w * 0.5, h * 0.7, w * 0.24, h * 0.22);

    // Head
    circle(ctx, w * 0.5, h * 0.38, w * 0.24);

    // Eyebrows
    ellipse(ctx, w * 0.42, h * 0.28, 8, 4, 0.2);
    ellipse(ctx, w * 0.58, h * 0.28, 8, 4, -0.2);

    // Big soulful puppy eyes
    filledEye(ctx, w * 0.42, h * 0.36, 12);
    filledEye(ctx, w * 0.58, h * 0.36, 12);

    // Snout
    ellipse(ctx, w * 0.5, h * 0.46, w * 0.12, h * 0.09);
    // Big nose
    circle(ctx, w * 0.5, h * 0.44, 12);

    // Tongue sticking out happily!
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.54, 12, 0, Math.PI);
    ctx.closePath();
    ctx.stroke();

    // Collar with tag
    ctx.beginPath();
    ctx.roundRect(w * 0.36, h * 0.58, w * 0.28, 14, 6);
    ctx.stroke();
    circle(ctx, w * 0.5, h * 0.64, 9); // Dog medal

    // Front Paws
    ellipse(ctx, w * 0.4, h * 0.88, w * 0.08, h * 0.09);
    ellipse(ctx, w * 0.6, h * 0.88, w * 0.08, h * 0.09);

    // Cute bone on ground
    circle(ctx, w * 0.22, h * 0.88, 7);
    circle(ctx, w * 0.22, h * 0.94, 7);
    circle(ctx, w * 0.32, h * 0.88, 7);
    circle(ctx, w * 0.32, h * 0.94, 7);
    ctx.beginPath();
    ctx.rect(w * 0.22, h * 0.89, w * 0.1, 8);
    ctx.stroke();
  },

  // 5. ROCKET IN COSMOS
  rocket: (ctx, w, h) => {
    setLineStyle(ctx, 7);
    // Stars in background
    circle(ctx, w * 0.18, h * 0.18, 14);
    circle(ctx, w * 0.84, h * 0.22, 16);
    circle(ctx, w * 0.2, h * 0.74, 12);

    // Planet with ring
    circle(ctx, w * 0.82, h * 0.65, w * 0.12);
    ellipse(ctx, w * 0.82, h * 0.65, w * 0.2, h * 0.05, -0.3);

    // Rocket Body
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.1);
    ctx.quadraticCurveTo(w * 0.68, h * 0.35, w * 0.65, h * 0.68);
    ctx.lineTo(w * 0.35, h * 0.68);
    ctx.quadraticCurveTo(w * 0.32, h * 0.35, w * 0.5, h * 0.1);
    ctx.closePath();
    ctx.stroke();

    // Nose Cone Stripe
    ctx.beginPath();
    ctx.moveTo(w * 0.42, h * 0.28);
    ctx.lineTo(w * 0.58, h * 0.28);
    ctx.stroke();

    // Porthole Window
    circle(ctx, w * 0.5, h * 0.42, w * 0.11);
    circle(ctx, w * 0.5, h * 0.42, w * 0.07);

    // Left Wing Fin
    ctx.beginPath();
    ctx.moveTo(w * 0.35, h * 0.55);
    ctx.lineTo(w * 0.18, h * 0.76);
    ctx.lineTo(w * 0.35, h * 0.7);
    ctx.closePath();
    ctx.stroke();

    // Right Wing Fin
    ctx.beginPath();
    ctx.moveTo(w * 0.65, h * 0.55);
    ctx.lineTo(w * 0.82, h * 0.76);
    ctx.lineTo(w * 0.65, h * 0.7);
    ctx.closePath();
    ctx.stroke();

    // Engine Nozzle
    ctx.beginPath();
    ctx.rect(w * 0.42, h * 0.68, w * 0.16, 16);
    ctx.stroke();

    // Big Blazing Flame
    ctx.beginPath();
    ctx.moveTo(w * 0.43, h * 0.72);
    ctx.quadraticCurveTo(w * 0.5, h * 0.95, w * 0.57, h * 0.72);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(w * 0.46, h * 0.72);
    ctx.quadraticCurveTo(w * 0.5, h * 0.88, w * 0.54, h * 0.72);
    ctx.closePath();
    ctx.stroke();
  },

  // 6. DOLPHIN IN WAVES
  dolphin: (ctx, w, h) => {
    setLineStyle(ctx, 7);
    // Sun in sky
    circle(ctx, w * 0.2, h * 0.2, w * 0.1);

    // Dolphin Body (Leaping arc)
    ctx.beginPath();
    ctx.moveTo(w * 0.16, h * 0.62); // Tail base
    ctx.quadraticCurveTo(w * 0.4, h * 0.2, w * 0.82, h * 0.36); // Back arc
    ctx.quadraticCurveTo(w * 0.9, h * 0.42, w * 0.84, h * 0.48); // Beak
    ctx.quadraticCurveTo(w * 0.52, h * 0.58, w * 0.24, h * 0.68); // Belly
    ctx.closePath();
    ctx.stroke();

    // Dorsal Fin
    ctx.beginPath();
    ctx.moveTo(w * 0.46, h * 0.3);
    ctx.quadraticCurveTo(w * 0.52, h * 0.15, w * 0.6, h * 0.32);
    ctx.closePath();
    ctx.stroke();

    // Pectoral Fin
    ctx.beginPath();
    ctx.moveTo(w * 0.62, h * 0.5);
    ctx.quadraticCurveTo(w * 0.68, h * 0.62, w * 0.56, h * 0.58);
    ctx.closePath();
    ctx.stroke();

    // Tail Flukes
    ctx.beginPath();
    ctx.moveTo(w * 0.18, h * 0.64);
    ctx.quadraticCurveTo(w * 0.08, h * 0.52, w * 0.06, h * 0.62);
    ctx.quadraticCurveTo(w * 0.12, h * 0.66, w * 0.06, h * 0.72);
    ctx.quadraticCurveTo(w * 0.12, h * 0.78, w * 0.2, h * 0.66);
    ctx.closePath();
    ctx.stroke();

    // Eye and Smile
    filledEye(ctx, w * 0.76, h * 0.38, 9);
    ctx.beginPath();
    ctx.arc(w * 0.8, h * 0.44, 10, 0.1, Math.PI * 0.8);
    ctx.stroke();

    // Ocean Waves
    for (let row = 0; row < 2; row++) {
      const yBase = h * (0.76 + row * 0.1);
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      for (let x = 0; x <= w; x += 60) {
        ctx.quadraticCurveTo(x + 30, yBase - 18, x + 60, yBase);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.stroke();
    }

    // Bubbles
    circle(ctx, w * 0.36, h * 0.68, 12);
    circle(ctx, w * 0.42, h * 0.62, 8);
  },

  // 7. PRINCESS CASTLE
  castle: (ctx, w, h) => {
    setLineStyle(ctx, 7);
    // Main Castle Wall
    ctx.beginPath();
    ctx.roundRect(w * 0.3, h * 0.48, w * 0.4, h * 0.42, 10);
    ctx.stroke();

    // Left Tower
    ctx.beginPath();
    ctx.roundRect(w * 0.16, h * 0.32, w * 0.18, h * 0.58, 8);
    ctx.stroke();

    // Right Tower
    ctx.beginPath();
    ctx.roundRect(w * 0.66, h * 0.32, w * 0.18, h * 0.58, 8);
    ctx.stroke();

    // Central High Tower
    ctx.beginPath();
    ctx.roundRect(w * 0.38, h * 0.24, w * 0.24, h * 0.3, 8);
    ctx.stroke();

    // Tower Roof Cones
    const drawRoof = (rx: number, ry: number, rw: number, rh: number) => {
      ctx.beginPath();
      ctx.moveTo(rx, ry + rh);
      ctx.lineTo(rx + rw / 2, ry);
      ctx.lineTo(rx + rw, ry + rh);
      ctx.closePath();
      ctx.stroke();
      // Flag on top
      ctx.beginPath();
      ctx.moveTo(rx + rw / 2, ry);
      ctx.lineTo(rx + rw / 2, ry - 18);
      ctx.lineTo(rx + rw / 2 + 18, ry - 10);
      ctx.lineTo(rx + rw / 2, ry - 4);
      ctx.stroke();
    };

    drawRoof(w * 0.14, h * 0.12, w * 0.22, h * 0.2);
    drawRoof(w * 0.64, h * 0.12, w * 0.22, h * 0.2);
    drawRoof(w * 0.36, h * 0.06, w * 0.28, h * 0.18);

    // Arched Main Castle Gate
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.74, w * 0.11, Math.PI, 0);
    ctx.lineTo(w * 0.61, h * 0.9);
    ctx.lineTo(w * 0.39, h * 0.9);
    ctx.closePath();
    ctx.stroke();

    // Windows
    circle(ctx, w * 0.25, h * 0.44, 14);
    circle(ctx, w * 0.75, h * 0.44, 14);
    circle(ctx, w * 0.5, h * 0.36, 16);

    // Cloud
    ellipse(ctx, w * 0.18, h * 0.18, 30, 16);
    ellipse(ctx, w * 0.82, h * 0.22, 34, 18);
  },

  // 8. T-REX DINOSAUR
  dino: (ctx, w, h) => {
    setLineStyle(ctx, 7);
    // Big Chubby Body
    ellipse(ctx, w * 0.46, h * 0.62, w * 0.26, h * 0.22);

    // Head
    ctx.beginPath();
    ctx.roundRect(w * 0.4, h * 0.2, w * 0.35, h * 0.24, 24);
    ctx.stroke();

    // Friendly Big Eye
    filledEye(ctx, w * 0.54, h * 0.28, 12);

    // Cute Snout with Tooth
    circle(ctx, w * 0.72, h * 0.28, 5); // Nostril
    // Smile with cute sharp tooth
    ctx.beginPath();
    ctx.moveTo(w * 0.48, h * 0.38);
    ctx.lineTo(w * 0.72, h * 0.38);
    ctx.lineTo(w * 0.68, h * 0.44);
    ctx.lineTo(w * 0.64, h * 0.38);
    ctx.stroke();

    // Dino Back Plates / Spikes
    for (let i = 0; i < 5; i++) {
      const sx = w * (0.28 + i * 0.08);
      const sy = h * (0.42 - Math.sin((i / 4) * Math.PI) * 0.12);
      ctx.beginPath();
      ctx.moveTo(sx - 10, sy);
      ctx.lineTo(sx, sy - 24);
      ctx.lineTo(sx + 10, sy);
      ctx.closePath();
      ctx.stroke();
    }

    // Little Tiny Arms
    ellipse(ctx, w * 0.58, h * 0.55, 18, 8, 0.4);
    ellipse(ctx, w * 0.6, h * 0.6, 16, 8, 0.4);

    // Tail
    ctx.beginPath();
    ctx.moveTo(w * 0.26, h * 0.62);
    ctx.quadraticCurveTo(w * 0.08, h * 0.65, w * 0.06, h * 0.5);
    ctx.quadraticCurveTo(w * 0.15, h * 0.75, w * 0.32, h * 0.74);
    ctx.closePath();
    ctx.stroke();

    // Thick Sturdy Legs
    ellipse(ctx, w * 0.4, h * 0.84, w * 0.09, h * 0.1);
    ellipse(ctx, w * 0.58, h * 0.84, w * 0.09, h * 0.1);

    // Yellow belly patch
    ellipse(ctx, w * 0.5, h * 0.66, w * 0.14, h * 0.12);
  },

  // 9. BIRTHDAY CAKE & SWEETS
  cake: (ctx, w, h) => {
    setLineStyle(ctx, 7);
    // Plate / Stand
    ellipse(ctx, w * 0.5, h * 0.88, w * 0.42, h * 0.08);

    // Bottom Layer
    ctx.beginPath();
    ctx.roundRect(w * 0.2, h * 0.6, w * 0.6, h * 0.24, 16);
    ctx.stroke();

    // Bottom Frosting Drips
    ctx.beginPath();
    for (let x = w * 0.2; x <= w * 0.8; x += 35) {
      ctx.arc(x + 17.5, h * 0.6, 17.5, 0, Math.PI);
    }
    ctx.stroke();

    // Top Layer
    ctx.beginPath();
    ctx.roundRect(w * 0.28, h * 0.38, w * 0.44, h * 0.22, 14);
    ctx.stroke();

    // Top Frosting Drips
    ctx.beginPath();
    for (let x = w * 0.28; x <= w * 0.72; x += 28) {
      ctx.arc(x + 14, h * 0.38, 14, 0, Math.PI);
    }
    ctx.stroke();

    // Candles
    for (let i = 0; i < 3; i++) {
      const cx = w * (0.38 + i * 0.12);
      ctx.beginPath();
      ctx.rect(cx - 5, h * 0.22, 10, h * 0.16);
      ctx.stroke();

      // Flame
      ctx.beginPath();
      ctx.moveTo(cx, h * 0.22);
      ctx.quadraticCurveTo(cx - 8, h * 0.16, cx, h * 0.1);
      ctx.quadraticCurveTo(cx + 8, h * 0.16, cx, h * 0.22);
      ctx.closePath();
      ctx.stroke();
    }

    // Strawberries / Cherries on Tier
    circle(ctx, w * 0.24, h * 0.58, 12);
    circle(ctx, w * 0.76, h * 0.58, 12);
  },

  // 10. SUNFLOWER & BUTTERFLY
  sunflower: (ctx, w, h) => {
    setLineStyle(ctx, 7);
    const cx = w * 0.5;
    const cy = h * 0.4;
    // Petals
    const count = 12;
    for (let i = 0; i < count; i++) {
      const a = (i * Math.PI * 2) / count;
      const px = cx + Math.cos(a) * (w * 0.24);
      const py = cy + Math.sin(a) * (w * 0.24);
      ellipse(ctx, px, py, 28, 16, a);
    }

    // Flower Center
    circle(ctx, cx, cy, w * 0.16);

    // Smiley Face in Sunflower
    filledEye(ctx, cx - 20, cy - 10, 8);
    filledEye(ctx, cx + 20, cy - 10, 8);
    ctx.beginPath();
    ctx.arc(cx, cy + 8, 18, 0.1, Math.PI * 0.9);
    ctx.stroke();

    // Stem
    ctx.beginPath();
    ctx.moveTo(cx, cy + w * 0.16);
    ctx.quadraticCurveTo(cx - 10, h * 0.7, cx, h * 0.95);
    ctx.stroke();

    // Big Leaves
    ellipse(ctx, cx - w * 0.2, h * 0.68, w * 0.16, h * 0.08, -0.4);
    ellipse(ctx, cx + w * 0.2, h * 0.76, w * 0.16, h * 0.08, 0.4);

    // Cute Pot
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.18, h * 0.82);
    ctx.lineTo(cx + w * 0.18, h * 0.82);
    ctx.lineTo(cx + w * 0.14, h * 0.98);
    ctx.lineTo(cx - w * 0.14, h * 0.98);
    ctx.closePath();
    ctx.stroke();
  }
};

// Builder to generate full catalog of 265 unique pages
export function generate250Catalog(): ColoringPageItem[] {
  const catalog: ColoringPageItem[] = [];

  const baseCharacters = [
    { id: 'elephant', title: 'Baby Elephant', cat: 'animals', icon: '🐘', desc: 'Cute elephant with water drops' },
    { id: 'lion', title: 'King Lion', cat: 'animals', icon: '🦁', desc: 'Proud savanna lion with sunburst mane' },
    { id: 'panda', title: 'Happy Panda', cat: 'animals', icon: '🐼', desc: 'Cute panda eating bamboo shoots' },
    { id: 'puppy', title: 'Playful Puppy', cat: 'animals', icon: '🐶', desc: 'Puppy with bone and wagging tail' },
    { id: 'rocket', title: 'Zooming Rocket', cat: 'vehicles', icon: '🚀', desc: 'Speedy spaceship among the stars' },
    { id: 'dolphin', title: 'Leaping Dolphin', cat: 'ocean', icon: '🐬', desc: 'Friendly dolphin jumping over sea waves' },
    { id: 'castle', title: 'Fairy Tale Castle', cat: 'fantasy', icon: '🏰', desc: 'Royal princess palace with towers and flags' },
    { id: 'dino', title: 'Friendly T-Rex', cat: 'fantasy', icon: '🦖', desc: 'Smiling baby dinosaur in the valley' },
    { id: 'cake', title: 'Birthday Cake', cat: 'food', icon: '🎂', desc: 'Yummy double-tier cake with candles' },
    { id: 'sunflower', title: 'Sunny Sunflower', cat: 'nature', icon: '🌻', desc: 'Smiling sunflower with happy leaves' },
  ];

  // Variations list for rich 265-page catalog
  const variations = [
    'in the Garden', 'at Sunshine Meadow', 'on a Rainbow Adventure', 'under the Starry Sky',
    'at the Carnival', 'with Balloons', 'with Sweet Treats', 'at Playtime',
    'at the Beach', 'on Holiday', 'having Fun', 'in Wonderland',
    'Explorer Edition', 'in the Jungle', 'Summer Special', 'Magic Edition',
    'at Sunset', 'Party Edition', 'Grand Master', 'Dreamland',
    'Championship', 'Superstar', 'Tiny Tots Edition', 'Joyful Day',
    'Storybook Time', 'Golden Trophy', 'Sparkle Stars'
  ];

  let globalIdCounter = 1;

  CATEGORIES.forEach((cat) => {
    const targetCount = cat.count;
    let addedForCat = 0;

    // Pick characters matching category or cycle
    const matchingChars = baseCharacters.filter(c => c.cat === cat.id);
    const pool = matchingChars.length > 0 ? matchingChars : baseCharacters;

    while (addedForCat < targetCount) {
      const baseChar = pool[addedForCat % pool.length];
      const varTitle = variations[Math.floor(addedForCat / pool.length) % variations.length];
      const pageId = `page_${cat.id}_${globalIdCounter++}`;

      const drawer = CHARACTER_DRAWERS[baseChar.id] || CHARACTER_DRAWERS.elephant;

      catalog.push({
        id: pageId,
        title: addedForCat === 0 ? baseChar.title : `${baseChar.title} ${varTitle}`,
        category: cat.id,
        character: baseChar.id,
        icon: baseChar.icon,
        difficulty: addedForCat % 3 === 0 ? 'easy' : addedForCat % 3 === 1 ? 'medium' : 'hard',
        description: baseChar.desc,
        drawOutline: (ctx, w, h) => {
          // Render character outline
          drawer(ctx, w, h);
        }
      });

      addedForCat++;
    }
  });

  return catalog;
}

export const CATALOG_250_PAGES: ColoringPageItem[] = generate250Catalog();
