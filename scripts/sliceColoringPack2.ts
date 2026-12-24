import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, loadImage } from '@napi-rs/canvas';

const ROOT = process.cwd();
const IMG_DIR = path.join(ROOT, 'src/assets/images');
const OUT_DIR = path.join(ROOT, 'public/assets/coloring');
const OUT_SIZE = 800;

function findLatestFile(prefix: string): string {
  const files = fs.readdirSync(IMG_DIR).filter((f) => f.startsWith(prefix) && f.endsWith('.jpg'));
  if (files.length === 0) throw new Error(`Missing generated sheet matching ${prefix}`);
  files.sort();
  return path.join(IMG_DIR, files[files.length - 1]);
}

function findBestSplit(density: number[], targetRatio: number, size: number, hasGridLines: boolean): number {
  const minIdx = Math.floor(size * (targetRatio - 0.07));
  const maxIdx = Math.floor(size * (targetRatio + 0.07));
  let bestIdx = Math.floor(size * targetRatio);

  if (hasGridLines) {
    // Pick the darkest straight grid line near targetRatio
    let maxScore = -1;
    for (let i = minIdx; i <= maxIdx; i++) {
      if (density[i] > maxScore) {
        maxScore = density[i];
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  let bestScore = Infinity;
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
  cellNames: string[],
  hasGridLines = false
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

  const rowDensity = new Array<number>(h).fill(0);
  const colDensity = new Array<number>(w).fill(0);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (data[i] < 220 || data[i + 1] < 220 || data[i + 2] < 220) {
        rowDensity[y]++;
        colDensity[x]++;
      }
    }
  }

  const colSplit1 = findBestSplit(colDensity, 1 / 3, w, hasGridLines);
  const colSplit2 = findBestSplit(colDensity, 2 / 3, w, hasGridLines);
  const rowSplit1 = findBestSplit(rowDensity, 1 / 3, h, hasGridLines);
  const rowSplit2 = findBestSplit(rowDensity, 2 / 3, h, hasGridLines);

  const inset = hasGridLines ? 12 : 4;
  const colBounds = [
    [inset, colSplit1 - inset],
    [colSplit1 + inset, colSplit2 - inset],
    [colSplit2 + inset, w - inset],
  ];
  const rowBounds = [
    [inset, rowSplit1 - inset],
    [rowSplit1 + inset, rowSplit2 - inset],
    [rowSplit2 + inset, h - inset],
  ];

  console.log(
    `Slicing ${path.basename(sheetPath)} (${w}x${h}) grid=${hasGridLines} cols=[${colSplit1},${colSplit2}] rows=[${rowSplit1},${rowSplit2}]`
  );

  let idx = 0;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const name = cellNames[idx++];
      const [x0, x1] = colBounds[c];
      const [y0, y1] = rowBounds[r];

      // Tight bounding box inside cell (ignoring stray specks)
      let minX = x1, maxX = x0, minY = y1, maxY = y0;
      for (let y = y0; y < y1; y++) {
        let rowNonWhite = 0;
        let rowMinX = x1, rowMaxX = x0;
        for (let x = x0; x < x1; x++) {
          const i = (y * w + x) * 4;
          if (data[i] < 238 || data[i + 1] < 238 || data[i + 2] < 238) {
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

      // Push paper to pure #FFFFFF and ink to crisp #0F172A for flawless flood-fill
      const outData = octx.getImageData(0, 0, OUT_SIZE, OUT_SIZE);
      const px = outData.data;
      for (let i = 0; i < px.length; i += 4) {
        const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
        if (lum >= 216) {
          px[i] = 255;
          px[i + 1] = 255;
          px[i + 2] = 255;
        } else if (lum <= 112) {
          px[i] = 15;
          px[i + 1] = 23;
          px[i + 2] = 42;
        } else {
          const t = (lum - 112) / (216 - 112);
          const v = Math.round(15 + t * (255 - 15));
          px[i] = v;
          px[i + 1] = v;
          px[i + 2] = v;
        }
        px[i + 3] = 255;
      }
      octx.putImageData(outData, 0, 0);

      const targetFile = path.join(OUT_DIR, `${name}.png`);
      fs.writeFileSync(targetFile, outCanvas.toBuffer('image/png'));
      console.log(`  -> Wrote public/assets/coloring/${name}.png (${cropW}x${cropH})`);
    }
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  await slice3x3Sheet(
    findLatestFile('coloring_pack2_animals_a_'),
    [
      'majestic_deer',
      'friendly_hippo',
      'happy_pig',
      'galloping_horse',
      'clever_raccoon',
      'playful_otter',
      'kangaroo_joey',
      'baby_sloth',
      'desert_camel',
    ],
    false
  );

  await slice3x3Sheet(
    findLatestFile('coloring_pack2_animals_b_'),
    [
      'cute_hedgehog',
      'baby_rhino',
      'squirrel_nut',
      'wild_wolf',
      'spotted_cheetah',
      'alpaca_wool',
      'goat_mountain',
      'beaver_dam',
      'lemur_tail',
    ],
    false
  );

  await slice3x3Sheet(
    findLatestFile('coloring_pack2_vehicles_'),
    [
      'police_patrol_car',
      'city_ambulance',
      'yellow_submarine',
      'farm_tractor',
      'construction_bulldozer',
      'dump_truck',
      'hot_air_balloon',
      'motor_scooter',
      'mountain_bicycle',
    ],
    false
  );

  await slice3x3Sheet(
    findLatestFile('coloring_pack2_ocean_fantasy_'),
    [
      'golden_starfish',
      'glowing_jellyfish',
      'hammerhead_shark',
      'manta_ray',
      'smiling_seal',
      'narwhal_horn',
      'pufferfish_spikes',
      'golden_crown',
      'magic_potion_bottle',
    ],
    false
  );

  await slice3x3Sheet(
    findLatestFile('coloring_pack2_food_space_'),
    [
      'pancakes_berries',
      'chocolate_cookie',
      'lollipops_swirl',
      'juicy_pineapple',
      'banana_peel',
      'milkshake_cherry',
      'cratered_moon',
      'shooting_star_comet',
      'space_station',
    ],
    true
  );

  await slice3x3Sheet(
    findLatestFile('coloring_pack2_nature_birds_'),
    [
      'blooming_rose',
      'ladybug_leaf',
      'buzzing_honeybee',
      'garden_snail',
      'pink_flamingo',
      'king_penguin',
      'friendly_toucan',
      'cute_scarecrow',
      'red_barn_silo',
    ],
    false
  );

  const count = fs.readdirSync(OUT_DIR).filter((f) => f.endsWith('.png')).length;
  console.log(`\nDONE! Total PNGs in public/assets/coloring/: ${count}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
