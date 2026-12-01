import { createCanvas } from '@napi-rs/canvas';
import { ALPHABET_ITEMS } from '../src/assets/alphabetCatalog';
import fs from 'fs';
import path from 'path';

const outputDir = path.join(process.cwd(), 'public', 'assets', 'alphabet');
fs.mkdirSync(outputDir, { recursive: true });

console.log(`Generating 52 high-resolution alphabet assets in: ${outputDir}`);

const SIZE = 1024; // High-resolution square PNG

ALPHABET_ITEMS.forEach((item, index) => {
  const safeWord = item.word.toLowerCase().replace(/[^a-z0-9]/g, '_');
  const colorFilename = `alphabet_${item.letter}_${safeWord}_color.png`;
  const lineartFilename = `alphabet_${item.letter}_${safeWord}_lineart.png`;

  // 1. Render Colored Illustration
  const colorCanvas = createCanvas(SIZE, SIZE);
  const colorCtx = colorCanvas.getContext('2d');
  colorCtx.fillStyle = '#ffffff';
  colorCtx.fillRect(0, 0, SIZE, SIZE);
  item.renderColoredIllustration(colorCtx as unknown as CanvasRenderingContext2D, SIZE, SIZE);
  fs.writeFileSync(path.join(outputDir, colorFilename), colorCanvas.toBuffer('image/png'));

  // 2. Render Black-and-White Line Art
  const lineartCanvas = createCanvas(SIZE, SIZE);
  const lineartCtx = lineartCanvas.getContext('2d');
  lineartCtx.fillStyle = '#ffffff';
  lineartCtx.fillRect(0, 0, SIZE, SIZE);
  item.renderOutline(lineartCtx as unknown as CanvasRenderingContext2D, SIZE, SIZE);
  fs.writeFileSync(path.join(outputDir, lineartFilename), lineartCanvas.toBuffer('image/png'));

  console.log(`[${index + 1}/26] Generated ${item.letter} - ${item.word}: ${colorFilename} & ${lineartFilename}`);
});

// Remove test file if exists
const testPath = path.join(outputDir, 'test_apple.png');
if (fs.existsSync(testPath)) {
  fs.unlinkSync(testPath);
}

console.log('Successfully generated all 52 alphabet asset files!');
