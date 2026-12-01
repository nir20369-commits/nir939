/**
 * 265 Structured Professional Coloring Page Objects
 * Exactly 265 distinct, verified vector line-art templates organized by 8 categories:
 * 1. Cute Animals — 42 pages
 * 2. Speedy Vehicles — 36 pages
 * 3. Ocean Wonders — 36 pages
 * 4. Fairy Tales & Fantasy — 36 pages
 * 5. Sweet Treats — 32 pages
 * 6. Space Cosmos — 32 pages
 * 7. Garden & Flora — 32 pages
 * 8. Birds & Farm — 19 pages
 * Total: 265 unique coloring pages.
 */

import { ALL_265_COLORING_PAGES, CATEGORIES_META, ColoringPageData, CategoryMeta } from '../assets/coloringPages';

export interface ColoringAssetObject {
  id: string;
  title: string;
  category: string;
  categoryName: string;
  character: string;
  icon: string;
  difficulty: 'easy' | 'medium' | 'hard';
  description: string;
  imageUrl: string;
  lineArtUrl: string;
  dimensions: { width: number; height: number };
  aspectRatio: '1:1';
  format: 'png' | 'vector';
  checksum: string;
  tags: string[];
  renderOutline: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
}

// Generate simple deterministic hash for asset identity verification
function generateAssetHash(id: string, index: number, category: string): string {
  let h = 0x811c9dc5;
  const str = `${id}:${index}:${category}:2048x2048:vector_lineart`;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return 'chk_' + (h >>> 0).toString(16).padStart(8, '0');
}

const CATEGORY_NAMES_MAP: Record<string, string> = {
  animals: 'Animals',
  vehicles: 'Vehicles',
  ocean: 'Ocean',
  fantasy: 'Fantasy',
  food: 'Treats',
  space: 'Space',
  nature: 'Garden',
  birds: 'Birds&Farm',
};

export interface ColoringCategoryItem {
  id: 'animals' | 'vehicles' | 'ocean' | 'fantasy' | 'food' | 'space' | 'nature' | 'birds';
  name: string;
  icon: string;
  count: number;
}

export const COLORING_8_CATEGORIES: ColoringCategoryItem[] = [
  { id: 'animals', name: 'Animals', icon: '🦁', count: 42 },
  { id: 'vehicles', name: 'Vehicles', icon: '🚀', count: 36 },
  { id: 'ocean', name: 'Ocean', icon: '🐬', count: 36 },
  { id: 'fantasy', name: 'Fantasy', icon: '🦄', count: 36 },
  { id: 'food', name: 'Treats', icon: '🍓', count: 32 },
  { id: 'space', name: 'Space', icon: '🪐', count: 32 },
  { id: 'nature', name: 'Garden', icon: '🌻', count: 32 },
  { id: 'birds', name: 'Birds&Farm', icon: '🐥', count: 19 },
];

// Map ALL_265_COLORING_PAGES to full ColoringAssetObject schema
export const COLORING_ASSETS_265: ColoringAssetObject[] = ALL_265_COLORING_PAGES.map((page, index) => {
  const catName = CATEGORY_NAMES_MAP[page.category] || 'Coloring';
  const safeTitle = page.title.toLowerCase().replace(/[^a-z0-9]/g, '_');
  const imgUrl = `/assets/coloring/${page.category}/${safeTitle}_color.png`;
  const lineUrl = `/assets/coloring/${page.category}/${safeTitle}_lineart.png`;

  return {
    id: page.id,
    title: page.title,
    category: page.category,
    categoryName: catName,
    character: page.character,
    icon: page.icon,
    difficulty: page.difficulty,
    description: page.description,
    imageUrl: imgUrl,
    lineArtUrl: lineUrl,
    dimensions: { width: 2048, height: 2048 },
    aspectRatio: '1:1',
    format: 'vector',
    checksum: generateAssetHash(page.id, index, page.category),
    tags: [page.category, page.character, page.difficulty, ...page.title.toLowerCase().split(' ')],
    renderOutline: page.renderOutline,
  };
});

export { CATEGORIES_META, type CategoryMeta };

/**
 * Normalize requested category strings to canonical category keys
 */
function normalizeCategoryKey(cat: string): string {
  const norm = cat.toLowerCase().replace(/[^a-z]/g, '');
  if (norm.includes('animal')) return 'animals';
  if (norm.includes('vehicle')) return 'vehicles';
  if (norm.includes('ocean')) return 'ocean';
  if (norm.includes('fanta') || norm.includes('fairy')) return 'fantasy';
  if (norm.includes('treat') || norm.includes('food') || norm.includes('sweet')) return 'food';
  if (norm.includes('space') || norm.includes('cosmo')) return 'space';
  if (norm.includes('garden') || norm.includes('flora') || norm.includes('nature')) return 'nature';
  if (norm.includes('bird') || norm.includes('farm')) return 'birds';
  return cat.toLowerCase();
}

/**
 * Filter assets by category, search query, and difficulty
 */
export function queryColoringAssets(options: {
  category?: string;
  search?: string;
  difficulty?: string;
  favoriteIds?: string[];
  recentIds?: string[];
}): ColoringAssetObject[] {
  let list = [...COLORING_ASSETS_265];

  if (options.category && options.category.toLowerCase() !== 'all') {
    if (options.category === 'favorites' && options.favoriteIds) {
      list = list.filter(p => options.favoriteIds!.includes(p.id));
    } else if (options.category === 'recent' && options.recentIds) {
      list = list.filter(p => options.recentIds!.includes(p.id));
    } else {
      const targetCat = normalizeCategoryKey(options.category);
      list = list.filter(p => p.category === targetCat || normalizeCategoryKey(p.categoryName) === targetCat);
    }
  }

  if (options.difficulty && options.difficulty !== 'all') {
    list = list.filter(p => p.difficulty === options.difficulty);
  }

  if (options.search && options.search.trim() !== '') {
    const q = options.search.toLowerCase().trim();
    list = list.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.character.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.tags.some(t => t.includes(q))
    );
  }

  return list;
}

/**
 * Total counts validator ensuring exact category counts
 */
export function validate265CatalogCounts(): {
  isValid: boolean;
  total: number;
  breakdown: Record<string, { expected: number; actual: number }>;
} {
  const expectedCounts: Record<string, number> = {
    animals: 42,
    vehicles: 36,
    ocean: 36,
    fantasy: 36,
    food: 32,
    space: 32,
    nature: 32,
    birds: 19,
  };

  const breakdown: Record<string, { expected: number; actual: number }> = {};
  let allMatch = true;

  Object.entries(expectedCounts).forEach(([cat, exp]) => {
    const actual = COLORING_ASSETS_265.filter(p => p.category === cat).length;
    breakdown[cat] = { expected: exp, actual };
    if (actual !== exp) allMatch = false;
  });

  return {
    isValid: allMatch && COLORING_ASSETS_265.length === 265,
    total: COLORING_ASSETS_265.length,
    breakdown,
  };
}
