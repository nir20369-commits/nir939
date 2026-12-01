/**
 * Jigsaw Puzzle Assets Catalog
 * Strictly separated from Alphabet Learning.
 * Real, vibrant, high-resolution original cartoon picture scenes across 7 categories:
 * 1. Cute Animals
 * 2. Speedy Vehicles
 * 3. Dinosaurs
 * 4. Ocean Wonders
 * 5. Space & Planets
 * 6. Fairy Tales
 * 7. Nature & Seasons
 */

export type PuzzleCategory =
  | 'Cute Animals'
  | 'Speedy Vehicles'
  | 'Dinosaurs'
  | 'Ocean Wonders'
  | 'Space & Planets'
  | 'Fairy Tales'
  | 'Nature & Seasons';

export interface PuzzleAsset {
  id: string;
  name: string;
  category: PuzzleCategory;
  difficulty: 'easy' | 'medium' | 'hard';
  pieceCount: number; // default recommended count
  themeColor: string;
  accentColor: string;
  description: string;
  tags: string[];
  drawScene: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
}

export const PUZZLE_CATEGORIES: { id: PuzzleCategory | 'All'; label: string; icon: string }[] = [
  { id: 'All', label: 'All Puzzles', icon: '🧩' },
  { id: 'Cute Animals', label: 'Cute Animals', icon: '🦁' },
  { id: 'Speedy Vehicles', label: 'Speedy Vehicles', icon: '🚀' },
  { id: 'Dinosaurs', label: 'Dinosaurs', icon: '🦕' },
  { id: 'Ocean Wonders', label: 'Ocean Wonders', icon: '🐬' },
  { id: 'Space & Planets', label: 'Space & Planets', icon: '🪐' },
  { id: 'Fairy Tales', label: 'Fairy Tales', icon: '🏰' },
  { id: 'Nature & Seasons', label: 'Nature & Seasons', icon: '🌈' },
];

export const PUZZLE_ASSETS: PuzzleAsset[] = [
  // -------------------------------------------------------------
  // 1. CUTE ANIMALS
  // -------------------------------------------------------------
  {
    id: 'puzzle_lion_king',
    name: 'Lion King of the Savanna',
    category: 'Cute Animals',
    difficulty: 'easy',
    pieceCount: 9,
    themeColor: '#f59e0b',
    accentColor: '#b45309',
    description: 'A happy lion cub with a fluffy mane resting under the warm golden sun.',
    tags: ['animal', 'lion', 'safari', 'wildlife', 'savanna'],
    drawScene: (ctx, w, h) => {
      // Golden savanna sunset sky
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#f97316');
      sky.addColorStop(0.35, '#fbbf24');
      sky.addColorStop(0.65, '#fde68a');
      sky.addColorStop(0.85, '#84cc16');
      sky.addColorStop(1, '#15803d');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Huge Sun
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.arc(w * 0.78, h * 0.28, w * 0.16, 0, Math.PI * 2);
      ctx.fill();

      // Clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.arc(w * 0.25, h * 0.22, 40, 0, Math.PI * 2);
      ctx.arc(w * 0.32, h * 0.2, 55, 0, Math.PI * 2);
      ctx.arc(w * 0.4, h * 0.22, 40, 0, Math.PI * 2);
      ctx.fill();

      // Acacia Tree Silhouette
      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.ellipse(w * 0.18, h * 0.48, w * 0.14, h * 0.05, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(w * 0.17, h * 0.48, w * 0.02, h * 0.26);

      // Lion Mane
      const maneGrad = ctx.createRadialGradient(w * 0.5, h * 0.53, 20, w * 0.5, h * 0.53, w * 0.34);
      maneGrad.addColorStop(0, '#f59e0b');
      maneGrad.addColorStop(0.8, '#d97706');
      maneGrad.addColorStop(1, '#92400e');
      ctx.fillStyle = maneGrad;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.53, w * 0.33, 0, Math.PI * 2);
      ctx.fill();

      // Mane petals/poufs
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16;
        const tx = w * 0.5 + Math.cos(a) * (w * 0.32);
        const ty = h * 0.53 + Math.sin(a) * (w * 0.32);
        ctx.fillStyle = i % 2 === 0 ? '#b45309' : '#f59e0b';
        ctx.beginPath();
        ctx.arc(tx, ty, 24, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lion Face
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.53, w * 0.22, 0, Math.PI * 2);
      ctx.fill();

      // Ears
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(w * 0.36, h * 0.36, 28, 0, Math.PI * 2);
      ctx.arc(w * 0.64, h * 0.36, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(w * 0.36, h * 0.36, 16, 0, Math.PI * 2);
      ctx.arc(w * 0.64, h * 0.36, 16, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(w * 0.43, h * 0.51, 14, 0, Math.PI * 2);
      ctx.arc(w * 0.57, h * 0.51, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.41, h * 0.49, 5, 0, Math.PI * 2);
      ctx.arc(w * 0.55, h * 0.49, 5, 0, Math.PI * 2);
      ctx.fill();

      // Cheeks
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.arc(w * 0.38, h * 0.58, 12, 0, Math.PI * 2);
      ctx.arc(w * 0.62, h * 0.58, 12, 0, Math.PI * 2);
      ctx.fill();

      // Cute Pink Nose & Mouth
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(w * 0.46, h * 0.57);
      ctx.lineTo(w * 0.54, h * 0.57);
      ctx.lineTo(w * 0.5, h * 0.63);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(w * 0.46, h * 0.64, 12, 0, Math.PI * 0.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w * 0.54, h * 0.64, 12, Math.PI * 0.2, Math.PI);
      ctx.stroke();

      // Little King Crown
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w * 0.42, h * 0.34);
      ctx.lineTo(w * 0.44, h * 0.24);
      ctx.lineTo(w * 0.5, h * 0.28);
      ctx.lineTo(w * 0.56, h * 0.24);
      ctx.lineTo(w * 0.58, h * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    },
  },
  {
    id: 'puzzle_happy_panda',
    name: 'Happy Bamboo Panda',
    category: 'Cute Animals',
    difficulty: 'easy',
    pieceCount: 9,
    themeColor: '#10b981',
    accentColor: '#047857',
    description: 'A cheerful chubby panda happily munching fresh bamboo leaves in the misty forest.',
    tags: ['animal', 'panda', 'bamboo', 'bear', 'forest'],
    drawScene: (ctx, w, h) => {
      // Lush mist gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#a7f3d0');
      bg.addColorStop(0.5, '#6ee7b7');
      bg.addColorStop(1, '#059669');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Bamboo stalks in background
      ctx.fillStyle = '#047857';
      for (const x of [0.12, 0.22, 0.78, 0.88]) {
        ctx.fillRect(w * x, 0, 18, h);
        for (let y = 0.15; y < 0.9; y += 0.25) {
          ctx.fillStyle = '#065f46';
          ctx.fillRect(w * x - 2, h * y, 22, 5);
          ctx.fillStyle = '#047857';
        }
      }

      // Panda Body
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.7, w * 0.28, h * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Panda Arms
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.ellipse(w * 0.28, h * 0.68, 38, 25, 0.4, 0, Math.PI * 2);
      ctx.ellipse(w * 0.72, h * 0.68, 38, 25, -0.4, 0, Math.PI * 2);
      ctx.fill();

      // Panda Head
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.45, w * 0.22, 0, Math.PI * 2);
      ctx.fill();

      // Ears
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(w * 0.34, h * 0.28, 28, 0, Math.PI * 2);
      ctx.arc(w * 0.66, h * 0.28, 28, 0, Math.PI * 2);
      ctx.fill();

      // Eye Patches
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.ellipse(w * 0.41, h * 0.44, 22, 16, -0.3, 0, Math.PI * 2);
      ctx.ellipse(w * 0.59, h * 0.44, 22, 16, 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.42, h * 0.43, 8, 0, Math.PI * 2);
      ctx.arc(w * 0.58, h * 0.43, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(w * 0.43, h * 0.43, 5, 0, Math.PI * 2);
      ctx.arc(w * 0.57, h * 0.43, 5, 0, Math.PI * 2);
      ctx.fill();

      // Pink Cheeks
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(w * 0.35, h * 0.5, 12, 0, Math.PI * 2);
      ctx.arc(w * 0.65, h * 0.5, 12, 0, Math.PI * 2);
      ctx.fill();

      // Nose & Smile
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.52, 12, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(w * 0.46, h * 0.56, 9, 0, Math.PI * 0.85);
      ctx.arc(w * 0.54, h * 0.56, 9, Math.PI * 0.15, Math.PI);
      ctx.stroke();

      // Bamboo in Hands
      ctx.fillStyle = '#84cc16';
      ctx.fillRect(w * 0.4, h * 0.62, 16, 90);
      ctx.beginPath();
      ctx.ellipse(w * 0.38, h * 0.64, 25, 8, -0.4, 0, Math.PI * 2);
      ctx.ellipse(w * 0.58, h * 0.66, 25, 8, 0.4, 0, Math.PI * 2);
      ctx.fill();
    },
  },

  // -------------------------------------------------------------
  // 2. SPEEDY VEHICLES
  // -------------------------------------------------------------
  {
    id: 'puzzle_fire_engine',
    name: 'Hero Fire Truck',
    category: 'Speedy Vehicles',
    difficulty: 'medium',
    pieceCount: 16,
    themeColor: '#ef4444',
    accentColor: '#b91c1c',
    description: 'A bright red shiny fire engine racing with flashing lights and a rescue ladder.',
    tags: ['vehicle', 'truck', 'fire', 'hero', 'emergency'],
    drawScene: (ctx, w, h) => {
      // City sunrise sky
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#38bdf8');
      sky.addColorStop(0.5, '#bae6fd');
      sky.addColorStop(0.75, '#fef08a');
      sky.addColorStop(1, '#64748b');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // City buildings silhouettes
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(w * 0.05, h * 0.3, w * 0.18, h * 0.45);
      ctx.fillRect(w * 0.28, h * 0.22, w * 0.2, h * 0.53);
      ctx.fillRect(w * 0.52, h * 0.35, w * 0.18, h * 0.4);
      ctx.fillRect(w * 0.74, h * 0.26, w * 0.22, h * 0.49);

      // Road
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, h * 0.75, w, h * 0.25);
      ctx.fillStyle = '#facc15';
      for (let x = 0.05; x < 1; x += 0.2) {
        ctx.fillRect(w * x, h * 0.86, w * 0.1, 8);
      }

      // Fire Truck Cab & Body
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(w * 0.15, h * 0.46, w * 0.7, h * 0.32, 16);
      ctx.fill();

      // Cab windshield section
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(w * 0.62, h * 0.46, w * 0.23, h * 0.32);
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.roundRect(w * 0.66, h * 0.5, w * 0.16, h * 0.14, 8);
      ctx.fill();

      // White stripe
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(w * 0.15, h * 0.65, w * 0.7, 14);

      // Flashing siren light
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(w * 0.75, h * 0.43, 16, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(w * 0.7, h * 0.44, 10, Math.PI, Math.PI * 2);
      ctx.fill();

      // Rescue ladder
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(w * 0.18, h * 0.4, w * 0.42, 14);
      for (let i = 0; i < 7; i++) {
        ctx.fillRect(w * 0.2 + i * 22, h * 0.36, 4, 20);
      }

      // Wheels
      const wheels = [0.26, 0.46, 0.72];
      wheels.forEach((wx) => {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(w * wx, h * 0.78, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.arc(w * wx, h * 0.78, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(w * wx, h * 0.78, 6, 0, Math.PI * 2);
        ctx.fill();
      });

      // Front bumper
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(w * 0.85, h * 0.7, 16, 24);
    },
  },
  {
    id: 'puzzle_speedy_train',
    name: 'Little Express Train',
    category: 'Speedy Vehicles',
    difficulty: 'easy',
    pieceCount: 9,
    themeColor: '#0284c7',
    accentColor: '#0369a1',
    description: 'A friendly steam train chuffing cheerful clouds of white smoke across the green hills.',
    tags: ['vehicle', 'train', 'locomotive', 'railway', 'express'],
    drawScene: (ctx, w, h) => {
      // Meadow Sky
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#67e8f9');
      sky.addColorStop(0.6, '#e0f2fe');
      sky.addColorStop(0.7, '#86efac');
      sky.addColorStop(1, '#22c55e');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Rolling green hills
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(w * 0.2, h * 0.8, w * 0.4, Math.PI, Math.PI * 2);
      ctx.arc(w * 0.8, h * 0.85, w * 0.5, Math.PI, Math.PI * 2);
      ctx.fill();

      // Rail Track
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, h * 0.82, w, 12);
      ctx.fillStyle = '#475569';
      for (let x = 0; x < w; x += 30) {
        ctx.fillRect(x, h * 0.8, 14, 16);
      }

      // Steam Puffs
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.68, h * 0.28, 22, 0, Math.PI * 2);
      ctx.arc(w * 0.6, h * 0.2, 32, 0, Math.PI * 2);
      ctx.arc(w * 0.48, h * 0.16, 42, 0, Math.PI * 2);
      ctx.fill();

      // Train Engine Body
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(w * 0.22, h * 0.52, w * 0.48, h * 0.26);

      // Cab section
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(w * 0.22, h * 0.42, w * 0.22, h * 0.36);

      // Cab roof
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.roundRect(w * 0.19, h * 0.38, w * 0.28, 16, 6);
      ctx.fill();

      // Cab window
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(w * 0.26, h * 0.46, 36, 36);

      // Smokestack
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(w * 0.62, h * 0.52);
      ctx.lineTo(w * 0.6, h * 0.36);
      ctx.lineTo(w * 0.72, h * 0.36);
      ctx.lineTo(w * 0.7, h * 0.52);
      ctx.closePath();
      ctx.fill();

      // Front Cowcatcher
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(w * 0.7, h * 0.78);
      ctx.lineTo(w * 0.82, h * 0.78);
      ctx.lineTo(w * 0.7, h * 0.66);
      ctx.closePath();
      ctx.fill();

      // Wheels
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(w * 0.32, h * 0.78, 28, 0, Math.PI * 2);
      ctx.arc(w * 0.52, h * 0.78, 28, 0, Math.PI * 2);
      ctx.arc(w * 0.68, h * 0.78, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.32, h * 0.78, 12, 0, Math.PI * 2);
      ctx.arc(w * 0.52, h * 0.78, 12, 0, Math.PI * 2);
      ctx.arc(w * 0.68, h * 0.78, 12, 0, Math.PI * 2);
      ctx.fill();
    },
  },

  // -------------------------------------------------------------
  // 3. DINOSAURS
  // -------------------------------------------------------------
  {
    id: 'puzzle_bronto_valley',
    name: 'Gentle Brontosaurus Valley',
    category: 'Dinosaurs',
    difficulty: 'easy',
    pieceCount: 9,
    themeColor: '#10b981',
    accentColor: '#059669',
    description: 'A tall friendly green long-neck dinosaur browsing delicious tree tops in a prehistoric valley.',
    tags: ['dino', 'bronto', 'prehistoric', 'jurassic', 'nature'],
    drawScene: (ctx, w, h) => {
      // Prehistoric valley gradient
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#6ee7b7');
      grad.addColorStop(0.45, '#a7f3d0');
      grad.addColorStop(0.7, '#86efac');
      grad.addColorStop(1, '#15803d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Distant volcanoes & smoke
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(w * 0.08, h * 0.6);
      ctx.lineTo(w * 0.22, h * 0.36);
      ctx.lineTo(w * 0.36, h * 0.6);
      ctx.closePath();
      ctx.fill();

      // Smoke puff
      ctx.fillStyle = 'rgba(203, 213, 225, 0.7)';
      ctx.beginPath();
      ctx.arc(w * 0.22, h * 0.32, 14, 0, Math.PI * 2);
      ctx.arc(w * 0.25, h * 0.25, 18, 0, Math.PI * 2);
      ctx.fill();

      // Big round body
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.ellipse(w * 0.52, h * 0.66, w * 0.26, h * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Four sturdy legs
      ctx.fillStyle = '#059669';
      ctx.fillRect(w * 0.36, h * 0.72, 34, 75);
      ctx.fillRect(w * 0.48, h * 0.72, 34, 75);
      ctx.fillRect(w * 0.62, h * 0.72, 34, 75);

      // Long arching neck & head
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.moveTo(w * 0.34, h * 0.64);
      ctx.quadraticCurveTo(w * 0.22, h * 0.46, w * 0.26, h * 0.26);
      ctx.lineTo(w * 0.34, h * 0.26);
      ctx.quadraticCurveTo(w * 0.36, h * 0.46, w * 0.44, h * 0.64);
      ctx.closePath();
      ctx.fill();

      // Friendly head
      ctx.beginPath();
      ctx.ellipse(w * 0.24, h * 0.24, 28, 18, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Eye
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(w * 0.22, h * 0.22, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.21, h * 0.21, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Cheerful Smile
      ctx.strokeStyle = '#065f46';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(w * 0.24, h * 0.26, 8, 0, Math.PI * 0.8);
      ctx.stroke();

      // Yellow spots
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(w * 0.46, h * 0.58, 12, 0, Math.PI * 2);
      ctx.arc(w * 0.56, h * 0.55, 15, 0, Math.PI * 2);
      ctx.arc(w * 0.66, h * 0.6, 11, 0, Math.PI * 2);
      ctx.fill();

      // Fern leaf
      ctx.fillStyle = '#15803d';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.ellipse(w * 0.85 - i * 16, h * 0.86, 28, 9, -0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  },
  {
    id: 'puzzle_triceratops_grove',
    name: 'Playful Baby Triceratops',
    category: 'Dinosaurs',
    difficulty: 'medium',
    pieceCount: 16,
    themeColor: '#f97316',
    accentColor: '#c2410c',
    description: 'A cute orange horned dinosaur smiling beside giant tropical mushrooms.',
    tags: ['dino', 'triceratops', 'horns', 'jurassic', 'orange'],
    drawScene: (ctx, w, h) => {
      // Sunset jungle sky
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#fdba74');
      sky.addColorStop(0.5, '#fed7aa');
      sky.addColorStop(0.7, '#86efac');
      sky.addColorStop(1, '#16a34a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Frill
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.arc(w * 0.4, h * 0.44, 75, Math.PI * 0.8, Math.PI * 1.8);
      ctx.fill();

      // Giant Frill studs
      ctx.fillStyle = '#fde047';
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * 0.85 + (i * (Math.PI * 0.9)) / 6;
        ctx.beginPath();
        ctx.arc(w * 0.4 + Math.cos(a) * 75, h * 0.44 + Math.sin(a) * 75, 10, 0, Math.PI * 2);
        ctx.fill();
      }

      // Triceratops Body
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(w * 0.58, h * 0.64, w * 0.25, h * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Legs
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(w * 0.46, h * 0.72, 32, 60);
      ctx.fillRect(w * 0.68, h * 0.72, 32, 60);

      // Triceratops Head
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(w * 0.38, h * 0.52, 50, 40, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Three White Horns
      ctx.fillStyle = '#fef08a';
      // Brow horns
      ctx.beginPath();
      ctx.moveTo(w * 0.34, h * 0.45);
      ctx.lineTo(w * 0.28, h * 0.32);
      ctx.lineTo(w * 0.38, h * 0.42);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w * 0.44, h * 0.44);
      ctx.lineTo(w * 0.42, h * 0.31);
      ctx.lineTo(w * 0.48, h * 0.42);
      ctx.fill();

      // Nose horn
      ctx.beginPath();
      ctx.moveTo(w * 0.28, h * 0.54);
      ctx.lineTo(w * 0.2, h * 0.5);
      ctx.lineTo(w * 0.28, h * 0.58);
      ctx.fill();

      // Cute Big Eye
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(w * 0.38, h * 0.5, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.36, h * 0.48, 4, 0, Math.PI * 2);
      ctx.fill();

      // Giant Mushroom
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(w * 0.84, h * 0.7, 45, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.76, h * 0.65, 8, 0, Math.PI * 2);
      ctx.arc(w * 0.88, h * 0.64, 9, 0, Math.PI * 2);
      ctx.arc(w * 0.83, h * 0.58, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(w * 0.82, h * 0.7, 16, 50);
    },
  },

  // -------------------------------------------------------------
  // 4. OCEAN WONDERS
  // -------------------------------------------------------------
  {
    id: 'puzzle_dolphin_cove',
    name: 'Tropical Dolphin Cove',
    category: 'Ocean Wonders',
    difficulty: 'easy',
    pieceCount: 9,
    themeColor: '#0284c7',
    accentColor: '#0369a1',
    description: 'A sparkling dolphin leaping gracefully above ocean waves and vibrant coral reefs.',
    tags: ['ocean', 'dolphin', 'sea', 'coral', 'underwater'],
    drawScene: (ctx, w, h) => {
      // Deep tropical ocean gradient
      const ocean = ctx.createLinearGradient(0, 0, 0, h);
      ocean.addColorStop(0, '#38bdf8');
      ocean.addColorStop(0.4, '#0284c7');
      ocean.addColorStop(1, '#0c4a6e');
      ctx.fillStyle = ocean;
      ctx.fillRect(0, 0, w, h);

      // Sun rays penetrating water
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.beginPath();
      ctx.moveTo(w * 0.12, 0);
      ctx.lineTo(w * 0.42, h);
      ctx.lineTo(w * 0.32, h);
      ctx.lineTo(0, 0);
      ctx.fill();

      // Leaping Dolphin Body
      ctx.fillStyle = '#93c5fd';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.46, w * 0.34, h * 0.18, Math.PI * -0.1, 0, Math.PI * 2);
      ctx.fill();

      // White belly
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.ellipse(w * 0.52, h * 0.52, w * 0.26, h * 0.1, Math.PI * -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Dorsal Fin
      ctx.fillStyle = '#60a5fa';
      ctx.beginPath();
      ctx.moveTo(w * 0.44, h * 0.32);
      ctx.quadraticCurveTo(w * 0.54, h * 0.14, w * 0.62, h * 0.34);
      ctx.fill();

      // Eye
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(w * 0.74, h * 0.44, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.42, 4, 0, Math.PI * 2);
      ctx.fill();

      // Coral Reef at bottom
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(w * 0.18, h * 0.9, w * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(w * 0.44, h * 0.92, w * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(w * 0.8, h * 0.88, w * 0.18, 0, Math.PI * 2);
      ctx.fill();

      // Rising bubbles
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.beginPath();
      ctx.arc(w * 0.84, h * 0.3, 14, 0, Math.PI * 2);
      ctx.arc(w * 0.9, h * 0.2, 10, 0, Math.PI * 2);
      ctx.arc(w * 0.78, h * 0.15, 8, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  {
    id: 'puzzle_clownfish_reef',
    name: 'Clownfish Coral Kingdom',
    category: 'Ocean Wonders',
    difficulty: 'medium',
    pieceCount: 16,
    themeColor: '#f97316',
    accentColor: '#ea580c',
    description: 'An adorable bright orange striped clownfish swimming safely inside colorful sea anemones.',
    tags: ['ocean', 'fish', 'clownfish', 'coral', 'sea'],
    drawScene: (ctx, w, h) => {
      // Turquoise ocean
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#06b6d4');
      bg.addColorStop(0.6, '#0891b2');
      bg.addColorStop(1, '#164e63');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Sea anemone tentacles
      ctx.fillStyle = '#ec4899';
      for (let i = 0; i < 14; i++) {
        const tx = w * 0.1 + i * 45;
        ctx.beginPath();
        ctx.moveTo(tx, h);
        ctx.quadraticCurveTo(tx + (i % 2 === 0 ? 30 : -30), h * 0.65, tx, h * 0.52);
        ctx.lineWidth = 18;
        ctx.strokeStyle = i % 2 === 0 ? '#ec4899' : '#d946ef';
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // Clownfish Body
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.44, w * 0.28, h * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();

      // White stripes with black outlines
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;

      // Middle stripe
      ctx.beginPath();
      ctx.ellipse(w * 0.48, h * 0.44, 20, h * 0.17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Head stripe
      ctx.beginPath();
      ctx.ellipse(w * 0.62, h * 0.44, 16, h * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tail
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(w * 0.26, h * 0.44);
      ctx.lineTo(w * 0.14, h * 0.32);
      ctx.lineTo(w * 0.14, h * 0.56);
      ctx.closePath();
      ctx.fill();

      // Eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.68, h * 0.4, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(w * 0.7, h * 0.4, 7, 0, Math.PI * 2);
      ctx.fill();

      // Bubbles
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.arc(w * 0.8, h * 0.35, 12, 0, Math.PI * 2);
      ctx.arc(w * 0.85, h * 0.28, 8, 0, Math.PI * 2);
      ctx.arc(w * 0.78, h * 0.22, 6, 0, Math.PI * 2);
      ctx.fill();
    },
  },

  // -------------------------------------------------------------
  // 5. SPACE & PLANETS
  // -------------------------------------------------------------
  {
    id: 'puzzle_cosmic_rocket',
    name: 'Cosmic Star Rocket',
    category: 'Space & Planets',
    difficulty: 'easy',
    pieceCount: 9,
    themeColor: '#7c3aed',
    accentColor: '#5b21b6',
    description: 'A speedy cartoon spacecraft blasting through sparkling constellations and Saturn rings.',
    tags: ['space', 'rocket', 'stars', 'planets', 'galaxy'],
    drawScene: (ctx, w, h) => {
      // Deep space nebula gradient
      const spGrad = ctx.createLinearGradient(0, 0, w, h);
      spGrad.addColorStop(0, '#0f172a');
      spGrad.addColorStop(0.4, '#1e1b4b');
      spGrad.addColorStop(1, '#581c87');
      ctx.fillStyle = spGrad;
      ctx.fillRect(0, 0, w, h);

      // Starfield
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 45; i++) {
        const sx = (i * 97) % w;
        const sy = (i * 123) % h;
        const sr = (i % 3) + 1.5;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ringed Saturn-like Planet
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(w * 0.25, h * 0.32, w * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.ellipse(w * 0.25, h * 0.32, w * 0.25, h * 0.07, Math.PI * -0.22, 0, Math.PI * 2);
      ctx.stroke();

      // Rocket Ship
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(w * 0.65, h * 0.18);
      ctx.lineTo(w * 0.54, h * 0.66);
      ctx.lineTo(w * 0.76, h * 0.66);
      ctx.closePath();
      ctx.fill();

      // Window
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(w * 0.65, h * 0.42, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.stroke();

      // Rocket Wings
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(w * 0.54, h * 0.54);
      ctx.lineTo(w * 0.44, h * 0.68);
      ctx.lineTo(w * 0.54, h * 0.68);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w * 0.76, h * 0.54);
      ctx.lineTo(w * 0.86, h * 0.68);
      ctx.lineTo(w * 0.76, h * 0.68);
      ctx.closePath();
      ctx.fill();

      // Jet Thruster Flame
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(w * 0.6, h * 0.66);
      ctx.lineTo(w * 0.65, h * 0.88);
      ctx.lineTo(w * 0.7, h * 0.66);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(w * 0.62, h * 0.66);
      ctx.lineTo(w * 0.65, h * 0.8);
      ctx.lineTo(w * 0.68, h * 0.66);
      ctx.fill();
    },
  },
  {
    id: 'puzzle_friendly_alien',
    name: 'Smiling Astro Alien',
    category: 'Space & Planets',
    difficulty: 'medium',
    pieceCount: 16,
    themeColor: '#10b981',
    accentColor: '#059669',
    description: 'A cute green friendly extraterrestrial waving hello from inside a glowing flying saucer.',
    tags: ['space', 'alien', 'ufo', 'stars', 'cosmos'],
    drawScene: (ctx, w, h) => {
      // Cosmic night
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#172554');
      bg.addColorStop(0.5, '#3b0764');
      bg.addColorStop(1, '#020617');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Stars
      ctx.fillStyle = '#fef08a';
      for (let i = 0; i < 30; i++) {
        const x = (i * 137) % w;
        const y = (i * 89) % h;
        ctx.fillRect(x, y, 3, 3);
      }

      // Moon
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.22, 45, 0, Math.PI * 2);
      ctx.fill();

      // UFO Tractor beam
      ctx.fillStyle = 'rgba(110, 231, 183, 0.25)';
      ctx.beginPath();
      ctx.moveTo(w * 0.42, h * 0.6);
      ctx.lineTo(w * 0.2, h);
      ctx.lineTo(w * 0.8, h);
      ctx.lineTo(w * 0.58, h * 0.6);
      ctx.closePath();
      ctx.fill();

      // Glass Dome
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.46, w * 0.2, Math.PI, Math.PI * 2);
      ctx.fill();

      // Cute Little Green Alien Inside
      ctx.fillStyle = '#86efac';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.44, 34, 40, 0, 0, Math.PI * 2);
      ctx.fill();

      // Antenna with light bulb
      ctx.strokeStyle = '#86efac';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.36);
      ctx.lineTo(w * 0.5, h * 0.3);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.28, 8, 0, Math.PI * 2);
      ctx.fill();

      // Single Huge Friendly Eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.42, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.42, 8, 0, Math.PI * 2);
      ctx.fill();

      // UFO Metal Saucer Base
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.58, w * 0.38, h * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glowing Saucer Lights
      const lights = [-0.28, -0.14, 0, 0.14, 0.28];
      lights.forEach((lx) => {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(w * (0.5 + lx), h * 0.58, 8, 0, Math.PI * 2);
        ctx.fill();
      });
    },
  },

  // -------------------------------------------------------------
  // 6. FAIRY TALES
  // -------------------------------------------------------------
  {
    id: 'puzzle_magic_castle',
    name: 'Magic Rainbow Castle',
    category: 'Fairy Tales',
    difficulty: 'hard',
    pieceCount: 25,
    themeColor: '#ec4899',
    accentColor: '#be185d',
    description: 'A fairytale castle with pink spires, golden flags, and a glowing magical rainbow.',
    tags: ['fairytale', 'castle', 'rainbow', 'magic', 'princess'],
    drawScene: (ctx, w, h) => {
      // Dreamy pastel sky
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#fbcfe8');
      sky.addColorStop(0.5, '#fed7aa');
      sky.addColorStop(1, '#a7f3d0');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Rainbow
      const colors = ['#f43f5e', '#f97316', '#facc15', '#4ade80', '#38bdf8', '#a855f7'];
      colors.forEach((col, idx) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.65, w * 0.44 - idx * 10, Math.PI, Math.PI * 2);
        ctx.stroke();
      });

      // Fluffy clouds at base of rainbow
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.15, h * 0.65, 35, 0, Math.PI * 2);
      ctx.arc(w * 0.24, h * 0.62, 45, 0, Math.PI * 2);
      ctx.arc(w * 0.85, h * 0.65, 35, 0, Math.PI * 2);
      ctx.arc(w * 0.76, h * 0.62, 45, 0, Math.PI * 2);
      ctx.fill();

      // Castle Main Walls
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(w * 0.28, h * 0.52, w * 0.44, h * 0.36);

      // Towers
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(w * 0.22, h * 0.42, w * 0.14, h * 0.46);
      ctx.fillRect(w * 0.64, h * 0.42, w * 0.14, h * 0.46);

      // High Central Keep Tower
      ctx.fillRect(w * 0.4, h * 0.32, w * 0.2, h * 0.3);

      // Pink Tower Spires (Cones)
      ctx.fillStyle = '#f472b6';
      // Left Spire
      ctx.beginPath();
      ctx.moveTo(w * 0.22, h * 0.42);
      ctx.lineTo(w * 0.29, h * 0.26);
      ctx.lineTo(w * 0.36, h * 0.42);
      ctx.closePath();
      ctx.fill();

      // Right Spire
      ctx.beginPath();
      ctx.moveTo(w * 0.64, h * 0.42);
      ctx.lineTo(w * 0.71, h * 0.26);
      ctx.lineTo(w * 0.78, h * 0.42);
      ctx.closePath();
      ctx.fill();

      // Center Spire
      ctx.beginPath();
      ctx.moveTo(w * 0.4, h * 0.32);
      ctx.lineTo(w * 0.5, h * 0.14);
      ctx.lineTo(w * 0.6, h * 0.32);
      ctx.closePath();
      ctx.fill();

      // Golden Flags
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.14);
      ctx.lineTo(w * 0.58, h * 0.17);
      ctx.lineTo(w * 0.5, h * 0.2);
      ctx.closePath();
      ctx.fill();

      // Arched Wooden Castle Gate
      ctx.fillStyle = '#92400e';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.76, 32, Math.PI, Math.PI * 2);
      ctx.fillRect(w * 0.42, h * 0.76, 64, 40);
      ctx.fill();
    },
  },
  {
    id: 'puzzle_magical_unicorn',
    name: 'Sparkle Unicorn Meadow',
    category: 'Fairy Tales',
    difficulty: 'easy',
    pieceCount: 9,
    themeColor: '#a855f7',
    accentColor: '#7e22ce',
    description: 'A friendly white unicorn with a golden spiral horn and pastel rainbow mane.',
    tags: ['fairytale', 'unicorn', 'magic', 'sparkle', 'rainbow'],
    drawScene: (ctx, w, h) => {
      // Twilight lavender gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#f5d0fe');
      bg.addColorStop(0.5, '#e9d5ff');
      bg.addColorStop(0.8, '#c084fc');
      bg.addColorStop(1, '#a855f7');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Floating sparkles
      ctx.fillStyle = '#fef08a';
      for (let i = 0; i < 20; i++) {
        const x = (i * 73) % w;
        const y = (i * 91) % (h * 0.7);
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Unicorn Body
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(w * 0.55, h * 0.65, w * 0.26, h * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Unicorn Head & Neck
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.62);
      ctx.lineTo(w * 0.38, h * 0.38);
      ctx.lineTo(w * 0.52, h * 0.48);
      ctx.lineTo(w * 0.56, h * 0.64);
      ctx.closePath();
      ctx.fill();

      // Head
      ctx.beginPath();
      ctx.ellipse(w * 0.38, h * 0.42, 36, 26, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Golden Spiral Horn
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(w * 0.34, h * 0.34);
      ctx.lineTo(w * 0.22, h * 0.18);
      ctx.lineTo(w * 0.38, h * 0.3);
      ctx.closePath();
      ctx.fill();

      // Rainbow Mane
      const maneCols = ['#f472b6', '#a78bfa', '#38bdf8', '#facc15'];
      maneCols.forEach((col, idx) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(w * 0.48 + idx * 8, h * 0.36 + idx * 16, 18, 0, Math.PI * 2);
        ctx.fill();
      });

      // Eye with sweet lashes
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.arc(w * 0.36, h * 0.4, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.34, h * 0.38, 3, 0, Math.PI * 2);
      ctx.fill();

      // Blush
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(w * 0.42, h * 0.46, 8, 0, Math.PI * 2);
      ctx.fill();
    },
  },

  // -------------------------------------------------------------
  // 7. NATURE & SEASONS
  // -------------------------------------------------------------
  {
    id: 'puzzle_sunny_garden',
    name: 'Sunflower Butterfly Garden',
    category: 'Nature & Seasons',
    difficulty: 'easy',
    pieceCount: 9,
    themeColor: '#eab308',
    accentColor: '#ca8a04',
    description: 'A happy giant yellow sunflower buzzing with friendly bees and colorful butterflies.',
    tags: ['nature', 'sunflower', 'butterfly', 'flower', 'garden'],
    drawScene: (ctx, w, h) => {
      // Sunny bright sky
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#38bdf8');
      sky.addColorStop(0.6, '#bae6fd');
      sky.addColorStop(0.8, '#86efac');
      sky.addColorStop(1, '#22c55e');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Huge Sunflower Stalk
      ctx.fillStyle = '#15803d';
      ctx.fillRect(w * 0.46, h * 0.5, 24, h * 0.5);

      // Stalk Leaves
      ctx.beginPath();
      ctx.ellipse(w * 0.35, h * 0.72, 45, 18, -0.3, 0, Math.PI * 2);
      ctx.ellipse(w * 0.65, h * 0.78, 45, 18, 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Sunflower Petals
      const cx = w * 0.5;
      const cy = h * 0.42;
      ctx.fillStyle = '#facc15';
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16;
        const px = cx + Math.cos(a) * 75;
        const py = cy + Math.sin(a) * 75;
        ctx.beginPath();
        ctx.arc(px, py, 26, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sunflower Brown Seed Center
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(cx, cy, 60, 0, Math.PI * 2);
      ctx.fill();

      // Cute Smile on Sunflower Center
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - 20, cy - 10, 10, 0, Math.PI * 2);
      ctx.arc(cx + 20, cy - 10, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(cx - 18, cy - 10, 5, 0, Math.PI * 2);
      ctx.arc(cx + 22, cy - 10, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy + 12, 16, 0, Math.PI);
      ctx.stroke();

      // Colorful Butterfly fluttering nearby
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.ellipse(w * 0.78, h * 0.26, 20, 12, -0.4, 0, Math.PI * 2);
      ctx.ellipse(w * 0.78, h * 0.34, 15, 10, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(w * 0.84, h * 0.26, 20, 12, 0.4, 0, Math.PI * 2);
      ctx.ellipse(w * 0.84, h * 0.34, 15, 10, -0.4, 0, Math.PI * 2);
      ctx.fill();
    },
  },
  {
    id: 'puzzle_winter_snowman',
    name: 'Winter Wonderland Snowman',
    category: 'Nature & Seasons',
    difficulty: 'medium',
    pieceCount: 16,
    themeColor: '#38bdf8',
    accentColor: '#0284c7',
    description: 'A cozy snowman with a warm red scarf, carrot nose, and dancing snowflakes.',
    tags: ['nature', 'winter', 'snow', 'snowman', 'seasons'],
    drawScene: (ctx, w, h) => {
      // Winter twilight blue
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#1e3a8a');
      bg.addColorStop(0.5, '#3b82f6');
      bg.addColorStop(0.8, '#93c5fd');
      bg.addColorStop(1, '#ffffff');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Falling Snowflakes
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 35; i++) {
        const sx = (i * 103) % w;
        const sy = (i * 71) % (h * 0.85);
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) + 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Snow ground
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.95, w * 0.65, Math.PI, Math.PI * 2);
      ctx.fill();

      // Snowman Bottom Ball
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.76, w * 0.24, 0, Math.PI * 2);
      ctx.fill();

      // Snowman Middle Ball
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.52, w * 0.18, 0, Math.PI * 2);
      ctx.fill();

      // Snowman Head
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.32, w * 0.13, 0, Math.PI * 2);
      ctx.fill();

      // Black Top Hat
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(w * 0.36, h * 0.22, w * 0.28, 10);
      ctx.fillRect(w * 0.42, h * 0.1, w * 0.16, 26);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(w * 0.42, h * 0.2, w * 0.16, 6);

      // Carrot Nose
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.33);
      ctx.lineTo(w * 0.62, h * 0.35);
      ctx.lineTo(w * 0.5, h * 0.37);
      ctx.closePath();
      ctx.fill();

      // Eyes & Smile
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(w * 0.46, h * 0.3, 5, 0, Math.PI * 2);
      ctx.arc(w * 0.54, h * 0.3, 5, 0, Math.PI * 2);
      ctx.fill();

      // Red Warm Scarf
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(w * 0.38, h * 0.41, w * 0.24, 18, 8);
      ctx.fill();
      ctx.fillRect(w * 0.54, h * 0.45, 18, 45);
    },
  },
];

/**
 * Filter puzzles by category
 */
export function getPuzzlesByCategory(category: PuzzleCategory | 'All'): PuzzleAsset[] {
  if (category === 'All') {
    return PUZZLE_ASSETS;
  }
  return PUZZLE_ASSETS.filter((p) => p.category === category);
}

/**
 * Find puzzle by stable ID
 */
export function getPuzzleById(id: string): PuzzleAsset | undefined {
  return PUZZLE_ASSETS.find((p) => p.id === id);
}
