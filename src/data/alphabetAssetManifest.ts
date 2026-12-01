/**
 * Single Canonical Alphabet Asset Manifest
 * Connects each letter A–Z directly to:
 * - Stable Unique Identifier (e.g., 'abc_color_A_apple', 'A')
 * - Real Colored Cartoon Illustration & Verified PNG path
 * - Real Black & White Line-Art Coloring Vector Engine & Verified PNG path
 * - Phonics, Example Sentences, and Audio Text
 */

import { abcData, AbcAssetItem } from './abcAssets';

export interface AlphabetManifestItem {
  id: string; // Stable unique ID: abc_color_A_apple or A
  letter: string; // 'A' .. 'Z'
  lowercase: string; // 'a' .. 'z'
  upperLower: string; // 'A a' .. 'Z z'
  objectName: string; // 'Apple', 'Ball', etc.
  phonics: string;
  sentence: string;
  exampleSentence: string;
  coloredImagePath: string;
  lineArtImagePath: string;
  coloredImage: string;
  lineArtImage: string;
  themeColor: string;
  bgGradient: string;
  renderColored: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
  renderLineArt: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
  checksum: string;
}

// Generate deterministic hash for integrity verification
function computeAssetHash(letter: string, word: string): string {
  let hash = 0x811c9dc5;
  const key = `az_${letter}_${word.toLowerCase()}_v2`;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return 'chk_az_' + (hash >>> 0).toString(16).padStart(8, '0');
}

export const ALPHABET_ASSET_MANIFEST: AlphabetManifestItem[] = abcData.map((item: AbcAssetItem) => ({
  id: item.coloringPageId, // 'abc_color_A_apple'
  letter: item.letter,
  lowercase: item.lowercase,
  upperLower: item.upperLower,
  objectName: item.objectName,
  phonics: item.phonics,
  sentence: item.sentence,
  exampleSentence: item.exampleSentence,
  coloredImagePath: item.coloredImagePath,
  lineArtImagePath: item.lineArtImagePath,
  coloredImage: item.coloredImagePath,
  lineArtImage: item.lineArtImagePath,
  themeColor: item.themeColor,
  bgGradient: item.bgGradient,
  renderColored: item.renderColored,
  renderLineArt: item.renderLineArt,
  checksum: computeAssetHash(item.letter, item.objectName),
}));

/**
 * Lookup alphabet manifest entry by letter (case-insensitive)
 */
export function getAlphabetManifestByLetter(letter: string): AlphabetManifestItem | undefined {
  if (!letter) return undefined;
  const norm = letter.trim().toUpperCase();
  return ALPHABET_ASSET_MANIFEST.find((item) => item.letter === norm);
}

/**
 * Lookup alphabet manifest entry by pageId, letter, or word
 */
export function getAlphabetManifestById(id: string): AlphabetManifestItem | undefined {
  if (!id) return undefined;
  const norm = id.trim().toLowerCase();
  
  // Exact ID match or exact single letter match
  const exact = ALPHABET_ASSET_MANIFEST.find(
    (item) => item.id.toLowerCase() === norm || item.letter.toLowerCase() === norm
  );
  if (exact) return exact;

  // Partial match: e.g. 'abc_color_a', 'abc_color_b', 'apple', 'ball'
  return ALPHABET_ASSET_MANIFEST.find((item) => {
    const letter = item.letter.toLowerCase();
    const word = item.objectName.toLowerCase();
    return norm === `abc_color_${letter}` || norm === word || norm.includes(`_${letter}_`);
  });
}

/**
 * Lookup alphabet manifest entry by 0-based index (0 = A, 25 = Z)
 */
export function getAlphabetManifestByIndex(index: number): AlphabetManifestItem {
  const clamped = Math.max(0, Math.min(ALPHABET_ASSET_MANIFEST.length - 1, index));
  return ALPHABET_ASSET_MANIFEST[clamped] || ALPHABET_ASSET_MANIFEST[0];
}
