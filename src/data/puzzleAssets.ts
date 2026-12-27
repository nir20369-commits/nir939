/**
 * Jigsaw Puzzle Assets Catalog
 * 100% Real Ultra-HD 3D Pixar-style AI Cartoon square (1:1) illustrations
 * spanning all 7 kid-friendly categories, with lightweight canvas fallback.
 */
import puppyRainbowImg from '../assets/images/pz_puppy_rainbow_1798355583982.jpg';
import lionSavannaImg from '../assets/images/art_lion_savanna_1798355601912.jpg';
import pandaBambooImg from '../assets/images/pz_panda_bamboo_1798355585601.jpg';
import fireTruckImg from '../assets/images/art_fire_truck_1798355606733.jpg';
import expressTrainImg from '../assets/images/art_express_train_1798355626854.jpg';
import dinoMeadowImg from '../assets/images/art_dino_meadow_1798355606096.jpg';
import oceanDolphinImg from '../assets/images/art_ocean_dolphin_1798355607816.jpg';
import rocketSpaceImg from '../assets/images/art_rocket_space_1798355626287.jpg';
import unicornCastleImg from '../assets/images/art_unicorn_castle_1798355607046.jpg';
import sunnyGardenImg from '../assets/images/art_sunny_garden_1798355627532.jpg';
import winterSnowmanImg from '../assets/images/art_winter_snowman_1798355625492.jpg';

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
  pieceCount: number;
  themeColor: string;
  accentColor: string;
  imageUrl: string;
  emoji: string;
  description: string;
  tags: string[];
  drawScene: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
}

export const PUZZLE_CATEGORIES: { id: PuzzleCategory | 'All'; label: string; shortLabel: string; icon: string }[] = [
  { id: 'All', label: 'All Puzzles', shortLabel: 'All', icon: '🧩' },
  { id: 'Cute Animals', label: 'Cute Animals', shortLabel: 'Animals', icon: '🐶' },
  { id: 'Speedy Vehicles', label: 'Speedy Vehicles', shortLabel: 'Vehicles', icon: '🚒' },
  { id: 'Dinosaurs', label: 'Dinosaurs', shortLabel: 'Dinos', icon: '🦕' },
  { id: 'Ocean Wonders', label: 'Ocean Wonders', shortLabel: 'Ocean', icon: '🐬' },
  { id: 'Space & Planets', label: 'Space & Planets', shortLabel: 'Space', icon: '🚀' },
  { id: 'Fairy Tales', label: 'Fairy Tales', shortLabel: 'Magic', icon: '🦄' },
  { id: 'Nature & Seasons', label: 'Nature & Seasons', shortLabel: 'Nature', icon: '🌈' },
];

function createFallbackDrawer(topHex: string, midHex: string, bottomHex: string, emoji: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, topHex);
    grad.addColorStop(0.55, midHex);
    grad.addColorStop(1, bottomHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `${Math.round(Math.min(w, h) * 0.36)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, w * 0.5, h * 0.52);
  };
}

export const PUZZLE_ASSETS: PuzzleAsset[] = [
  // Featured #1 — Puppy, Rainbow & Kitten Friends
  {
    id: 'puzzle_puppy_rainbow',
    name: 'Puppy & Rainbow Kitten',
    category: 'Cute Animals',
    difficulty: 'easy',
    pieceCount: 4,
    themeColor: '#3b82f6',
    accentColor: '#1d4ed8',
    imageUrl: puppyRainbowImg,
    emoji: '🐶',
    description: 'A joyful golden puppy and playful orange kitten smiling under a bright rainbow meadow.',
    tags: ['animal', 'puppy', 'dog', 'kitten', 'cat', 'rainbow', 'butterfly', 'flowers'],
    drawScene: createFallbackDrawer('#60a5fa', '#93c5fd', '#4ade80', '🐶'),
  },
  {
    id: 'puzzle_lion_king',
    name: 'Lion King of the Savanna',
    category: 'Cute Animals',
    difficulty: 'easy',
    pieceCount: 9,
    themeColor: '#f59e0b',
    accentColor: '#b45309',
    imageUrl: lionSavannaImg,
    emoji: '🦁',
    description: 'A happy baby lion cub wearing a golden crown on a sunlit savanna hill.',
    tags: ['animal', 'lion', 'safari', 'crown', 'sunset'],
    drawScene: createFallbackDrawer('#f97316', '#fbbf24', '#65a30d', '🦁'),
  },
  {
    id: 'puzzle_happy_panda',
    name: 'Happy Bamboo Panda',
    category: 'Cute Animals',
    difficulty: 'easy',
    pieceCount: 9,
    themeColor: '#10b981',
    accentColor: '#047857',
    imageUrl: pandaBambooImg,
    emoji: '🐼',
    description: 'A smiling chubby panda hugging fresh bamboo stalks with pink blossoms.',
    tags: ['animal', 'panda', 'bamboo', 'flowers', 'ladybug'],
    drawScene: createFallbackDrawer('#a7f3d0', '#6ee7b7', '#059669', '🐼'),
  },
  {
    id: 'puzzle_fire_engine',
    name: 'Hero Fire Truck',
    category: 'Speedy Vehicles',
    difficulty: 'medium',
    pieceCount: 16,
    themeColor: '#ef4444',
    accentColor: '#b91c1c',
    imageUrl: fireTruckImg,
    emoji: '🚒',
    description: 'A bright red smiling fire engine cruising with its gleaming ladder and flashing lights.',
    tags: ['vehicle', 'truck', 'fire', 'ladder', 'city'],
    drawScene: createFallbackDrawer('#38bdf8', '#bae6fd', '#f87171', '🚒'),
  },
  {
    id: 'puzzle_speedy_train',
    name: 'Little Express Train',
    category: 'Speedy Vehicles',
    difficulty: 'easy',
    pieceCount: 9,
    themeColor: '#0284c7',
    accentColor: '#0369a1',
    imageUrl: expressTrainImg,
    emoji: '🚂',
    description: 'A cheerful blue steam train puffing heart-shaped clouds over sunny rainbow hills.',
    tags: ['vehicle', 'train', 'locomotive', 'railway', 'rainbow'],
    drawScene: createFallbackDrawer('#38bdf8', '#bbf7d0', '#22c55e', '🚂'),
  },
  {
    id: 'puzzle_bronto_valley',
    name: 'Baby Dinos Rainbow Valley',
    category: 'Dinosaurs',
    difficulty: 'easy',
    pieceCount: 9,
    themeColor: '#10b981',
    accentColor: '#059669',
    imageUrl: dinoMeadowImg,
    emoji: '🦕',
    description: 'A friendly green brontosaurus and baby triceratops splashing under a rainbow.',
    tags: ['dino', 'brontosaurus', 'triceratops', 'volcano', 'river'],
    drawScene: createFallbackDrawer('#38bdf8', '#6ee7b7', '#16a34a', '🦕'),
  },
  {
    id: 'puzzle_dolphin_cove',
    name: 'Tropical Dolphin & Reef',
    category: 'Ocean Wonders',
    difficulty: 'medium',
    pieceCount: 16,
    themeColor: '#0284c7',
    accentColor: '#0369a1',
    imageUrl: oceanDolphinImg,
    emoji: '🐬',
    description: 'A joyful dolphin swimming with a clownfish and sea turtle in a sunlit coral reef.',
    tags: ['ocean', 'dolphin', 'clownfish', 'turtle', 'coral'],
    drawScene: createFallbackDrawer('#38bdf8', '#0284c7', '#0c4a6e', '🐬'),
  },
  {
    id: 'puzzle_cosmic_rocket',
    name: 'Cosmic Puppy Rocket',
    category: 'Space & Planets',
    difficulty: 'medium',
    pieceCount: 16,
    themeColor: '#7c3aed',
    accentColor: '#5b21b6',
    imageUrl: rocketSpaceImg,
    emoji: '🚀',
    description: 'A cute puppy astronaut blasting past smiling Saturn, Earth, and twinkling stars.',
    tags: ['space', 'rocket', 'puppy', 'planets', 'saturn', 'moon'],
    drawScene: createFallbackDrawer('#0f172a', '#312e81', '#581c87', '🚀'),
  },
  {
    id: 'puzzle_magic_castle',
    name: 'Unicorn & Rainbow Castle',
    category: 'Fairy Tales',
    difficulty: 'hard',
    pieceCount: 25,
    themeColor: '#ec4899',
    accentColor: '#be185d',
    imageUrl: unicornCastleImg,
    emoji: '🦄',
    description: 'A sparkling white unicorn prancing before a pastel castle and glowing rainbow.',
    tags: ['fairytale', 'unicorn', 'castle', 'rainbow', 'butterflies'],
    drawScene: createFallbackDrawer('#fbcfe8', '#e9d5ff', '#86efac', '🦄'),
  },
  {
    id: 'puzzle_sunny_garden',
    name: 'Sunflower Butterfly Garden',
    category: 'Nature & Seasons',
    difficulty: 'easy',
    pieceCount: 9,
    themeColor: '#eab308',
    accentColor: '#ca8a04',
    imageUrl: sunnyGardenImg,
    emoji: '🌻',
    description: 'A happy golden sunflower surrounded by rainbow butterflies, bees, and ladybugs.',
    tags: ['nature', 'sunflower', 'butterfly', 'bee', 'garden'],
    drawScene: createFallbackDrawer('#38bdf8', '#fde047', '#22c55e', '🌻'),
  },
  {
    id: 'puzzle_winter_snowman',
    name: 'Winter Snowman & Penguins',
    category: 'Nature & Seasons',
    difficulty: 'medium',
    pieceCount: 16,
    themeColor: '#38bdf8',
    accentColor: '#0284c7',
    imageUrl: winterSnowmanImg,
    emoji: '⛄',
    description: 'A cozy smiling snowman playing with two baby penguins by a glowing cabin.',
    tags: ['nature', 'winter', 'snow', 'snowman', 'penguins'],
    drawScene: createFallbackDrawer('#1e3a8a', '#60a5fa', '#e0f2fe', '⛄'),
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
