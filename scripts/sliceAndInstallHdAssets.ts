import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { ALPHABET_ITEMS } from '../src/assets/alphabetCatalog';

const ROOT = process.cwd();
const IMG_DIR = path.join(ROOT, 'src/assets/images');
const ABC_OUT_DIR = path.join(ROOT, 'public/assets/alphabet');
const OUT_SIZE = 800;

function findLatestFile(prefix: string): string {
  const files = fs.readdirSync(IMG_DIR).filter((f) => f.startsWith(prefix) && f.endsWith('.jpg'));
  if (files.length === 0) throw new Error(`Missing generated sheet matching ${prefix}`);
  files.sort();
  return path.join(IMG_DIR, files[files.length - 1]);
}

function findBestSplit(density: number[], targetRatio: number, size: number): number {
  const minIdx = Math.floor(size * (targetRatio - 0.07));
  const maxIdx = Math.floor(size * (targetRatio + 0.07));
  let bestIdx = Math.floor(size * targetRatio);
  let bestScore = Infinity;

  // Prefer the center of the widest quiet white valley
  for (let i = minIdx; i <= maxIdx; i++) {
    let windowSum = 0;
    for (let k = -8; k <= 8; k++) {
      const idx = Math.max(0, Math.min(size - 1, i + k));
      windowSum += density[idx];
    }
    const distBias = Math.abs(i - size * targetRatio) * 0.05;
    const score = windowSum + distBias;
    if (score < bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  return bestIdx;
}

async function slice3x3Sheet(
  sheetPath: string,
  cellNames: (string | null)[],
  isLineArt: boolean,
  outFilesMap: (name: string) => string[]
) {
  const img = await loadImage(sheetPath);
  const w = img.width;
  const h = img.height;

  const srcCanvas = createCanvas(w, h);
  const sctx = srcCanvas.getContext('2d');
  sctx.fillStyle = '#ffffff';
  sctx.fillRect(0, 0, w, h);
  sctx.drawImage(img, 0, 0);

  const imgData = sctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Compute row and col ink density (non-white pixel count)
  const rowDensity = new Array<number>(h).fill(0);
  const colDensity = new Array<number>(w).fill(0);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (r < 242 || g < 242 || b < 242) {
        rowDensity[y]++;
        colDensity[x]++;
      }
    }
  }

  const colSplit1 = findBestSplit(colDensity, 1 / 3, w);
  const colSplit2 = findBestSplit(colDensity, 2 / 3, w);
  const rowSplit1 = findBestSplit(rowDensity, 1 / 3, h);
  const rowSplit2 = findBestSplit(rowDensity, 2 / 3, h);

  const colBounds = [
    [0, colSplit1],
    [colSplit1, colSplit2],
    [colSplit2, w],
  ];
  const rowBounds = [
    [0, rowSplit1],
    [rowSplit1, rowSplit2],
    [rowSplit2, h],
  ];

  console.log(`Slicing ${path.basename(sheetPath)} (${w}x${h}) splits cols=[${colSplit1},${colSplit2}] rows=[${rowSplit1},${rowSplit2}]`);

  let idx = 0;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const name = cellNames[idx++];
      if (!name) continue;

      const [x0, x1] = colBounds[c];
      const [y0, y1] = rowBounds[r];

      // Find tight non-white bounding box inside cell (ignoring 1px edge specks)
      let minX = x1, maxX = x0, minY = y1, maxY = y0;
      const padEdge = 4;
      for (let y = y0 + padEdge; y < y1 - padEdge; y++) {
        let rowNonWhite = 0;
        let rowMinX = x1, rowMaxX = x0;
        for (let x = x0 + padEdge; x < x1 - padEdge; x++) {
          const i = (y * w + x) * 4;
          const dr = data[i], dg = data[i + 1], db = data[i + 2];
          if (dr < 244 || dg < 244 || db < 244) {
            rowNonWhite++;
            if (x < rowMinX) rowMinX = x;
            if (x > rowMaxX) rowMaxX = x;
          }
        }
        if (rowNonWhite >= 2) {
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (rowMinX < minX) minX = rowMinX;
          if (rowMaxX > maxX) maxX = rowMaxX;
        }
      }

      if (maxX <= minX || maxY <= minY) {
        throw new Error(`Empty cell detected for ${name} in ${sheetPath}`);
      }

      const cropW = maxX - minX + 1;
      const cropH = maxY - minY + 1;

      const outCanvas = createCanvas(OUT_SIZE, OUT_SIZE);
      const octx = outCanvas.getContext('2d');
      octx.fillStyle = '#ffffff';
      octx.fillRect(0, 0, OUT_SIZE, OUT_SIZE);
      octx.imageSmoothingEnabled = true;
      octx.imageSmoothingQuality = 'high';

      const targetBox = Math.floor(OUT_SIZE * 0.88);
      const scale = Math.min(targetBox / cropW, targetBox / cropH);
      const drawW = Math.round(cropW * scale);
      const drawH = Math.round(cropH * scale);
      const dx = Math.round((OUT_SIZE - drawW) / 2);
      const dy = Math.round((OUT_SIZE - drawH) / 2);

      octx.drawImage(srcCanvas, minX, minY, cropW, cropH, dx, dy, drawW, drawH);

      // Clean near-white background & sharpen black ink for coloring book lineart
      const outData = octx.getImageData(0, 0, OUT_SIZE, OUT_SIZE);
      const px = outData.data;
      if (isLineArt) {
        for (let i = 0; i < px.length; i += 4) {
          const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
          if (lum >= 218) {
            px[i] = 255;
            px[i + 1] = 255;
            px[i + 2] = 255;
          } else if (lum <= 110) {
            px[i] = 15;
            px[i + 1] = 23;
            px[i + 2] = 42;
          } else {
            // Smooth grayscale anti-alias pushed toward crisp ink
            const t = (lum - 110) / (218 - 110);
            const v = Math.round(15 + t * (255 - 15));
            px[i] = v;
            px[i + 1] = v;
            px[i + 2] = v;
          }
          px[i + 3] = 255;
        }
      } else {
        // Pure clean white background for JPEG compression specks
        for (let i = 0; i < px.length; i += 4) {
          if (px[i] >= 247 && px[i + 1] >= 247 && px[i + 2] >= 247) {
            px[i] = 255;
            px[i + 1] = 255;
            px[i + 2] = 255;
          }
          px[i + 3] = 255;
        }
      }
      octx.putImageData(outData, 0, 0);

      const pngBuffer = outCanvas.toBuffer('image/png');
      for (const targetFile of outFilesMap(name)) {
        fs.mkdirSync(path.dirname(targetFile), { recursive: true });
        fs.writeFileSync(targetFile, pngBuffer);
        console.log(`  -> Wrote ${path.relative(ROOT, targetFile)} (${cropW}x${cropH})`);
      }
    }
  }
}

async function copyAndSquareExistingLineart(srcJpgName: string, outPngPath: string, forceTrim = false) {
  const fullSrc = fs.readdirSync(IMG_DIR).find((f) => f.startsWith(srcJpgName));
  if (!fullSrc) throw new Error(`Missing existing lineart ${srcJpgName}`);
  const img = await loadImage(path.join(IMG_DIR, fullSrc));
  const outCanvas = createCanvas(OUT_SIZE, OUT_SIZE);
  const ctx = outCanvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, OUT_SIZE, OUT_SIZE);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const pad = forceTrim ? Math.round(img.width * 0.09) : 0;
  const sw = img.width - pad * 2;
  const sh = img.height - pad * 2;
  const margin = Math.round(OUT_SIZE * 0.04);
  ctx.drawImage(img, pad, pad, sw, sh, margin, margin, OUT_SIZE - margin * 2, OUT_SIZE - margin * 2);

  const imgData = ctx.getImageData(0, 0, OUT_SIZE, OUT_SIZE);
  const px = imgData.data;
  for (let i = 0; i < px.length; i += 4) {
    const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
    if (lum >= 218) {
      px[i] = 255;
      px[i + 1] = 255;
      px[i + 2] = 255;
    } else if (lum <= 115) {
      px[i] = 15;
      px[i + 1] = 23;
      px[i + 2] = 42;
    }
    px[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);
  fs.writeFileSync(outPngPath, outCanvas.toBuffer('image/png'));
  console.log(`  -> Converted ${fullSrc} => ${path.relative(ROOT, outPngPath)}`);
}

async function main() {
  fs.mkdirSync(ABC_OUT_DIR, { recursive: true });

  // Remove stale test file if present
  const stale = path.join(ABC_OUT_DIR, 'test_apple.png');
  if (fs.existsSync(stale)) fs.unlinkSync(stale);

  const safeWordFor = (letter: string) => {
    const item = ALPHABET_ITEMS.find((a) => a.letter.toUpperCase() === letter.toUpperCase());
    if (!item) throw new Error(`Unknown letter ${letter}`);
    return item.word.toLowerCase().replace(/[^a-z0-9]/g, '_');
  };

  const abcColorOut = (letter: string) => [
    path.join(ABC_OUT_DIR, `alphabet_${letter}_${safeWordFor(letter)}_color.png`),
  ];

  // 1. Slice ALL 26 A-Z HD Colored 3D Cartoon Images (+ Strawberry bonus)
  await slice3x3Sheet(
    findLatestFile('abc_hd_color_1_'),
    ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
    false,
    abcColorOut
  );
  await slice3x3Sheet(
    findLatestFile('abc_hd_color_2_'),
    ['J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R'],
    false,
    abcColorOut
  );
  await slice3x3Sheet(
    findLatestFile('abc_hd_color_3_'),
    ['S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'BONUS_STRAWBERRY'],
    false,
    (key) => {
      if (key === 'BONUS_STRAWBERRY') {
        return [path.join(IMG_DIR, 'color_ai_strawberry_color.png')];
      }
      return abcColorOut(key);
    }
  );

  // 2. Slice 27 AI Cartoon B&W Line-Art Tiles (17 ABC + Strawberry + 9 Coloring Heroes)
  const abcLineAndColoringMap: Record<string, { letter?: string; colorKey: string }> = {
    A: { letter: 'A', colorKey: 'apple' },
    B: { letter: 'B', colorKey: 'beach_ball' },
    G: { letter: 'G', colorKey: 'grapes' },
    H: { letter: 'H', colorKey: 'house' },
    J: { letter: 'J', colorKey: 'juice' },
    K: { letter: 'K', colorKey: 'kite' },
    M: { letter: 'M', colorKey: 'mango' },
    N: { letter: 'N', colorKey: 'nest' },
    Q: { letter: 'Q', colorKey: 'queen' },
    S: { letter: 'S', colorKey: 'radiant_sun' },
    T: { letter: 'T', colorKey: 'roaring_tiger' },
    U: { letter: 'U', colorKey: 'umbrella' },
    V: { letter: 'V', colorKey: 'delivery_van' },
    W: { letter: 'W', colorKey: 'watermelon' },
    X: { letter: 'X', colorKey: 'xylophone' },
    Y: { letter: 'Y', colorKey: 'yoyo' },
    Z: { letter: 'Z', colorKey: 'striped_zebra' },
    STRAWBERRY: { colorKey: 'fresh_strawberry' },
    AIRPLANE: { colorKey: 'cargo_airplane' },
    HELICOPTER: { colorKey: 'chopper_helicopter' },
    PIRATE_SHIP: { colorKey: 'pirate_sailboat' },
    CRAB: { colorKey: 'hermit_crab' },
    SEAHORSE: { colorKey: 'seahorse_coral' },
    MERMAID: { colorKey: 'mermaid_lagoon' },
    WIZARD: { colorKey: 'ancient_wizard' },
    MARS_ROVER: { colorKey: 'mars_rover' },
    CACTUS: { colorKey: 'desert_cactus_pot' },
  };

  const lineOutFiles = (key: string) => {
    const info = abcLineAndColoringMap[key];
    const outs = [path.join(IMG_DIR, `color_ai_${info.colorKey}.png`)];
    if (info.letter) {
      outs.push(path.join(ABC_OUT_DIR, `alphabet_${info.letter}_${safeWordFor(info.letter)}_lineart.png`));
    }
    return outs;
  };

  await slice3x3Sheet(
    findLatestFile('cartoon_lineart_1_'),
    ['A', 'B', 'G', 'H', 'J', 'K', 'M', 'N', 'Q'],
    true,
    lineOutFiles
  );
  await slice3x3Sheet(
    findLatestFile('cartoon_lineart_2_'),
    ['S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'STRAWBERRY'],
    true,
    lineOutFiles
  );
  await slice3x3Sheet(
    findLatestFile('cartoon_lineart_3_'),
    ['AIRPLANE', 'HELICOPTER', 'PIRATE_SHIP', 'CRAB', 'SEAHORSE', 'MERMAID', 'WIZARD', 'MARS_ROVER', 'CACTUS'],
    true,
    lineOutFiles
  );

  // 3. Convert the 9 existing full-page AI lineart JPGs for C, D, E, F, I, L, O, P, R into ABC lineart PNGs
  const existingAbcLineart: [string, string, boolean][] = [
    ['C', 'color_curious_kitten_', false],
    ['D', 'color_playful_puppy_', false],
    ['E', 'color_baby_elephant_', false],
    ['F', 'color_clownfish_reef_', false],
    ['I', 'color_icecream_sundae_', false],
    ['L', 'color_king_lion_', true],
    ['O', 'color_barn_owl_', false],
    ['P', 'color_tropical_parrot_', false],
    ['R', 'color_hopping_bunny_', false],
  ];
  for (const [letter, prefix, forceTrim] of existingAbcLineart) {
    const outPath = path.join(ABC_OUT_DIR, `alphabet_${letter}_${safeWordFor(letter)}_lineart.png`);
    await copyAndSquareExistingLineart(prefix, outPath, forceTrim);
  }

  console.log('\nDONE! Checking counts:');
  console.log('Alphabet files in public/assets/alphabet:', fs.readdirSync(ABC_OUT_DIR).length);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
