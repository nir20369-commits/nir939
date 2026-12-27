/**
 * Canonical 26-Letter A–Z Alphabet Asset Manifest & Data Provider
 * Single source of truth for:
 * - 26 letters A through Z with matching objects:
 *   A Apple, B Ball, C Cat, D Dog, E Elephant, F Fish, G Grapes, H House,
 *   I Ice Cream, J Juice, K Kite, L Lion, M Mango, N Nest, O Owl, P Parrot,
 *   Q Queen, R Rabbit, S Sun, T Tiger, U Umbrella, V Van, W Watermelon,
 *   X Xylophone, Y Yo-yo, Z Zebra.
 * - Required properties: id, letter, lowercase, objectName, pronunciation,
 *   exampleSentence, coloredImagePath, lineArtImagePath.
 * - High-resolution verified PNG image paths in /assets/alphabet/
 * - 1:1 Black & White line-art coloring page paths
 * - Canvas vector renderers for instant rendering & flood fill masks
 * - Validation function: validateAbcData(data)
 */

import { ALPHABET_ITEMS, AlphabetItemData } from '../assets/alphabetCatalog';
import fullKingLionLineArt from '../assets/images/color_king_lion_full_1798191964730.jpg';

export interface AbcAssetItem {
  id: string; // 'A' .. 'Z'
  letter: string; // Uppercase, e.g. 'A'
  lowercase: string; // Lowercase, e.g. 'a'
  objectName: string; // e.g. 'Apple'
  pronunciation: string; // e.g. '/æ/ as in Apple'
  exampleSentence: string; // e.g. 'A is for Apple, red and sweet.'
  coloredImagePath: string; // e.g. '/assets/alphabet/alphabet_A_apple_color.png'
  lineArtImagePath: string; // e.g. '/assets/alphabet/alphabet_A_apple_lineart.png'

  // Aliases for compatibility
  coloredImage: string;
  lineArtImage: string;
  coloredImageUrl: string;
  lineArtImageUrl: string;

  // Extended fields for coloring canvas, speech, styling & tracing
  phonics: string;
  sentence: string;
  upperLower: string;
  themeColor: string;
  bgGradient: string;
  coloringPageId: string;
  audioPath: string;
  renderColored: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
  renderLineArt: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
  traceUpper: { x: number; y: number }[][];
  traceLower: { x: number; y: number }[][];
}

/**
 * All 26 complete Alphabet Asset Objects (A to Z)
 * Single source of truth across learning screens, coloring canvases, and navigation.
 */
const ASSET_BASE =
  typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
    ? import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`
    : './';

export const abcData: AbcAssetItem[] = ALPHABET_ITEMS.map((item: AlphabetItemData) => {
  const letterUpper = item.letter.toUpperCase();
  const letterLower = item.letter.toLowerCase();
  const safeWord = item.word.toLowerCase().replace(/[^a-z0-9]/g, '_');

  const colorPath = `${ASSET_BASE}assets/alphabet/alphabet_${letterUpper}_${safeWord}_color.png`;
  const lineartPath =
    letterUpper === 'L'
      ? fullKingLionLineArt
      : `${ASSET_BASE}assets/alphabet/alphabet_${letterUpper}_${safeWord}_lineart.png`;

  return {
    id: letterUpper, // 'A' .. 'Z'
    letter: letterUpper,
    lowercase: letterLower,
    objectName: item.word,
    pronunciation: `/${item.phonics}/ as in ${item.word}`,
    exampleSentence: item.sentence,
    phonics: item.phonics,
    sentence: item.sentence,
    upperLower: item.upperLower,
    themeColor: item.themeColor,
    bgGradient: item.bgGradient,
    coloringPageId: item.coloringPageId,
    audioPath: `./audio/alphabet/${letterLower}_${safeWord}.mp3`,

    coloredImagePath: colorPath,
    lineArtImagePath: lineartPath,
    coloredImage: colorPath,
    lineArtImage: lineartPath,
    coloredImageUrl: colorPath,
    lineArtImageUrl: lineartPath,

    renderColored: item.renderColoredIllustration,
    renderLineArt: item.renderOutline,
    traceUpper: item.traceUpper,
    traceLower: item.traceLower,
  };
});

/**
 * Backward compatibility alias
 */
export const ABC_ASSETS: AbcAssetItem[] = abcData;

/**
 * Validation function to ensure all 26 objects are correctly defined
 * Validates:
 * 1. Exactly 26 items
 * 2. Proper alphabetical order A to Z
 * 3. Uppercase letter, matching lowercase
 * 4. Non-empty object name, pronunciation, and example sentence
 * 5. Valid image paths
 * 6. Vector rendering functions present
 */
export function validateAbcData(data: AbcAssetItem[] = abcData): boolean {
  if (!Array.isArray(data) || data.length !== 26) {
    console.error(`validateAbcData: expected array of 26 items, received ${data?.length}`);
    return false;
  }

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const seenLetters = new Set<string>();

  for (let i = 0; i < data.length; i++) {
    const item = data[i];
    if (!item) {
      console.error(`validateAbcData: item at index ${i} is null or undefined.`);
      return false;
    }

    const expectedLetter = alphabet[i];
    if (item.letter !== expectedLetter) {
      console.error(`validateAbcData: expected letter '${expectedLetter}' at index ${i}, found '${item.letter}'.`);
      return false;
    }

    if (item.id !== expectedLetter && item.id !== item.coloringPageId) {
      console.error(`validateAbcData: invalid id '${item.id}' for letter '${expectedLetter}'.`);
      return false;
    }

    if (item.lowercase !== expectedLetter.toLowerCase()) {
      console.error(`validateAbcData: invalid lowercase '${item.lowercase}' for letter '${expectedLetter}'.`);
      return false;
    }

    if (!item.objectName || item.objectName.trim() === '') {
      console.error(`validateAbcData: empty objectName for letter '${expectedLetter}'.`);
      return false;
    }

    if (!item.pronunciation || item.pronunciation.trim() === '') {
      console.error(`validateAbcData: empty pronunciation for letter '${expectedLetter}'.`);
      return false;
    }

    if (!item.exampleSentence || item.exampleSentence.trim() === '') {
      console.error(`validateAbcData: empty exampleSentence for letter '${expectedLetter}'.`);
      return false;
    }

    if (typeof item.coloredImagePath !== 'string' || item.coloredImagePath.length === 0) {
      console.error(`validateAbcData: missing coloredImagePath for letter '${expectedLetter}'.`);
      return false;
    }

    if (typeof item.lineArtImagePath !== 'string' || item.lineArtImagePath.length === 0) {
      console.error(`validateAbcData: missing lineArtImagePath for letter '${expectedLetter}'.`);
      return false;
    }

    if (typeof item.renderColored !== 'function' || typeof item.renderLineArt !== 'function') {
      console.error(`validateAbcData: missing vector renderers for letter '${expectedLetter}'.`);
      return false;
    }

    if (seenLetters.has(item.letter)) {
      console.error(`validateAbcData: duplicate letter '${item.letter}'.`);
      return false;
    }
    seenLetters.add(item.letter);
  }

  return seenLetters.size === 26;
}

/**
 * Detailed validation report utility
 */
export interface AbcValidationResult {
  isValid: boolean;
  totalCount: number;
  expectedCount: number;
  missingLetters: string[];
  duplicateLetters: string[];
  errors: string[];
}

export function validateAbcAssets(): AbcValidationResult {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const errors: string[] = [];
  const foundLetters = new Set<string>();
  const duplicateLetters: string[] = [];

  abcData.forEach((item, index) => {
    if (!item.letter) {
      errors.push(`Item at index ${index} is missing letter identifier.`);
    } else {
      const upper = item.letter.toUpperCase();
      if (foundLetters.has(upper)) {
        duplicateLetters.push(upper);
        errors.push(`Duplicate letter found: ${upper}`);
      }
      foundLetters.add(upper);
    }

    if (!item.objectName || item.objectName.trim() === '') {
      errors.push(`Letter ${item.letter} has empty object name.`);
    }

    if (!item.coloringPageId || item.coloringPageId.trim() === '') {
      errors.push(`Letter ${item.letter} has empty coloringPageId.`);
    }

    if (typeof item.renderColored !== 'function') {
      errors.push(`Letter ${item.letter} is missing renderColored function.`);
    }

    if (typeof item.renderLineArt !== 'function') {
      errors.push(`Letter ${item.letter} is missing renderLineArt function.`);
    }
  });

  const missingLetters = alphabet.filter((l) => !foundLetters.has(l));
  if (missingLetters.length > 0) {
    errors.push(`Missing letters in alphabet manifest: ${missingLetters.join(', ')}`);
  }

  const isValid = errors.length === 0 && abcData.length === 26 && validateAbcData(abcData);

  return {
    isValid,
    totalCount: abcData.length,
    expectedCount: 26,
    missingLetters,
    duplicateLetters,
    errors,
  };
}

/**
 * Lookup by letter (case-insensitive)
 */
export function getAbcDataByLetter(letter: string): AbcAssetItem | undefined {
  if (!letter) return undefined;
  const norm = letter.trim().toUpperCase();
  return abcData.find((a) => a.letter === norm);
}

/**
 * Lookup by 0-based index (0 = A, 25 = Z)
 */
export function getAbcDataByIndex(index: number): AbcAssetItem {
  const clamped = Math.max(0, Math.min(abcData.length - 1, index));
  return abcData[clamped] || abcData[0];
}

/**
 * Lookup by ID, letter, coloring page ID, or word (case-insensitive)
 */
export function getAbcDataById(id: string): AbcAssetItem | undefined {
  if (!id) return undefined;
  const norm = id.trim().toLowerCase();
  return abcData.find(
    (a) =>
      a.id.toLowerCase() === norm ||
      a.letter.toLowerCase() === norm ||
      a.coloringPageId.toLowerCase() === norm ||
      a.objectName.toLowerCase() === norm ||
      `abc_color_${a.letter.toLowerCase()}` === norm ||
      norm.includes(`_${a.letter.toLowerCase()}_`)
  );
}

// Backward-compatible lookup aliases
export const getAbcAssetByLetter = getAbcDataByLetter;
export const getAbcAssetByIndex = getAbcDataByIndex;
export const getAbcAssetById = getAbcDataById;
