/**
 * 265 Real Cartoon Coloring Pages Catalog
 * Exactly 265 distinct, professional cartoon vector illustrations across 8 categories:
 * 1. Cute Animals: 42 pages
 * 2. Speedy Vehicles: 36 pages
 * 3. Ocean Wonders: 36 pages
 * 4. Fairy Tales & Fantasy: 36 pages
 * 5. Sweet Treats: 32 pages
 * 6. Space Cosmos: 32 pages
 * 7. Garden & Flora: 32 pages
 * 8. Birds & Farm: 19 pages
 * Total: 265 unique pages
 */

export interface ColoringPageData {
  id: string;
  title: string;
  category: 'animals' | 'vehicles' | 'ocean' | 'fantasy' | 'food' | 'space' | 'nature' | 'birds';
  character: string;
  icon: string;
  difficulty: 'easy' | 'medium' | 'hard';
  description: string;
  renderOutline: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
}

export interface CategoryMeta {
  id: 'animals' | 'vehicles' | 'ocean' | 'fantasy' | 'food' | 'space' | 'nature' | 'birds';
  name: string;
  icon: string;
  count: number;
  color: string;
}

export const CATEGORIES_META: CategoryMeta[] = [
  { id: 'animals', name: 'Cute Animals', icon: '🦁', count: 42, color: 'from-amber-400 to-orange-500' },
  { id: 'vehicles', name: 'Speedy Vehicles', icon: '🚀', count: 36, color: 'from-sky-400 to-blue-600' },
  { id: 'ocean', name: 'Ocean Wonders', icon: '🐬', count: 36, color: 'from-cyan-400 to-teal-600' },
  { id: 'fantasy', name: 'Fairy Tales', icon: '🦄', count: 36, color: 'from-purple-400 to-pink-500' },
  { id: 'food', name: 'Sweet Treats', icon: '🍓', count: 32, color: 'from-rose-400 to-red-500' },
  { id: 'space', name: 'Space Cosmos', icon: '🪐', count: 32, color: 'from-indigo-400 to-purple-700' },
  { id: 'nature', name: 'Garden & Flora', icon: '🌻', count: 32, color: 'from-emerald-400 to-green-600' },
  { id: 'birds', name: 'Birds & Farm', icon: '🐥', count: 19, color: 'from-yellow-400 to-amber-600' },
];

// Vector Drawing Helper Functions (proportional stroke width for crisp thumbnails & 2048px exports)
function setInk(ctx: CanvasRenderingContext2D, w: number, h: number, base = 8) {
  const scale = Math.min(w, h) / 800;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(2.1, base * scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fillWhite = false) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
  if (fillWhite) {
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
  ctx.stroke();
}

function ellipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot = 0,
  fillWhite = false
) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.closePath();
  if (fillWhite) {
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
  ctx.stroke();
}

function roundedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rad = 14,
  fillWhite = false
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rad);
  ctx.closePath();
  if (fillWhite) {
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
  ctx.stroke();
}

function filledEye(ctx: CanvasRenderingContext2D, x: number, y: number, r = 10) {
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.32, r * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + r * 0.28, y + r * 0.22, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
}

function cuteFace(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  filledEye(ctx, cx - s * 0.32, cy - s * 0.08, Math.max(2, s * 0.11));
  filledEye(ctx, cx + s * 0.32, cy - s * 0.08, Math.max(2, s * 0.11));
  // Happy cheeks (hollow ovals kids can color pink!)
  ellipse(ctx, cx - s * 0.46, cy + s * 0.1, s * 0.13, s * 0.075, 0, true);
  ellipse(ctx, cx + s * 0.46, cy + s * 0.1, s * 0.13, s * 0.075, 0, true);
  // Warm smile
  ctx.beginPath();
  ctx.arc(cx, cy + s * 0.06, s * 0.18, 0.2, Math.PI - 0.2);
  ctx.stroke();
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x - s * 0.9, y + s * 0.28);
  ctx.arc(x - s * 0.55, y + s * 0.02, s * 0.35, Math.PI * 0.55, Math.PI * 1.48);
  ctx.arc(x - s * 0.05, y - s * 0.18, s * 0.44, Math.PI * 0.95, Math.PI * 1.9);
  ctx.arc(x + s * 0.52, y + s * 0.02, s * 0.34, Math.PI * 1.35, Math.PI * 0.45);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.stroke();
}

function drawStar5(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.stroke();
}

function drawHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.45);
  ctx.bezierCurveTo(cx - s * 0.85, cy - s * 0.05, cx - s * 0.5, cy - s * 0.72, cx, cy - s * 0.22);
  ctx.bezierCurveTo(cx + s * 0.5, cy - s * 0.72, cx + s * 0.85, cy - s * 0.05, cx, cy + s * 0.45);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.stroke();
}

function drawDaisy(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ellipse(ctx, cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78, r * 0.42, r * 0.26, a, true);
  }
  circle(ctx, cx, cy, r * 0.42, true);
}

function drawSmilingSun(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10;
    ellipse(ctx, cx + Math.cos(a) * r * 1.48, cy + Math.sin(a) * r * 1.48, r * 0.26, r * 0.14, a, true);
  }
  circle(ctx, cx, cy, r, true);
  cuteFace(ctx, cx, cy, r * 1.1);
}

function drawSparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.18, cy - r * 0.18, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.18, cy + r * 0.18, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.18, cy + r * 0.18, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.18, cy - r * 0.18, cx, cy - r);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.stroke();
}

function drawGrassTuft(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x - s * 0.6, y);
  ctx.quadraticCurveTo(x - s * 0.45, y - s * 0.75, x - s * 0.2, y - s * 0.9);
  ctx.quadraticCurveTo(x - s * 0.12, y - s * 0.35, x, y - s * 1.15);
  ctx.quadraticCurveTo(x + s * 0.15, y - s * 0.35, x + s * 0.28, y - s * 0.85);
  ctx.quadraticCurveTo(x + s * 0.48, y - s * 0.55, x + s * 0.62, y);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.stroke();
}

function drawBow(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ellipse(ctx, cx - s * 0.62, cy, s * 0.55, s * 0.35, -0.22, true);
  ellipse(ctx, cx + s * 0.62, cy, s * 0.55, s * 0.35, 0.22, true);
  circle(ctx, cx, cy, s * 0.28, true);
}

// Per-page playful printed coloring-book scene frame so every single one of the 265 pages looks rich & unique
function drawCartoonSceneBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  category: ColoringPageData['category'],
  seed: number
) {
  setInk(ctx, w, h, 5.5);
  const flip = seed % 2 === 1;

  if (category === 'ocean') {
    // Sandy seabed wave
    ctx.beginPath();
    ctx.moveTo(0, h * 0.85);
    ctx.quadraticCurveTo(w * 0.25, h * (flip ? 0.78 : 0.88), w * 0.5, h * 0.84);
    ctx.quadraticCurveTo(w * 0.75, h * (flip ? 0.9 : 0.78), w, h * 0.86);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.stroke();

    // Seaweed left & right
    for (const sx of [0.1, 0.9]) {
      ctx.beginPath();
      ctx.moveTo(w * sx - w * 0.025, h * 0.96);
      ctx.quadraticCurveTo(w * (sx + (sx < 0.5 ? 0.04 : -0.04)), h * 0.76, w * sx, h * 0.62);
      ctx.quadraticCurveTo(w * (sx + (sx < 0.5 ? 0.07 : -0.07)), h * 0.78, w * sx + w * 0.028, h * 0.96);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.stroke();
    }

    // Floating ocean bubbles
    const bubbles = [
      [0.14, 0.22, 0.032], [0.19, 0.14, 0.02], [0.84, 0.18, 0.034], [0.78, 0.28, 0.019], [0.88, 0.34, 0.022],
    ];
    bubbles.forEach(([bx, by, br], i) => {
      const ox = ((seed + i) % 3) * 0.012 - 0.012;
      circle(ctx, w * (bx + ox), h * by, w * br, true);
    });
    return;
  }

  if (category === 'space') {
    // Twinkling stars & distant planet
    const starSpots: [number, number, number][] = [
      [0.12, 0.15, 0.04], [0.87, 0.14, 0.045], [0.22, 0.82, 0.032], [0.84, 0.82, 0.038], [0.11, 0.48, 0.028], [0.89, 0.46, 0.03],
    ];
    starSpots.forEach(([sx, sy, sr], idx) => {
      if ((idx + seed) % 2 === 0) drawStar5(ctx, w * sx, h * sy, w * sr);
      else drawSparkle(ctx, w * sx, h * sy, w * sr * 1.15);
    });
    // Tiny distant ringed planet in alternating corner
    const px = flip ? w * 0.14 : w * 0.85;
    ellipse(ctx, px, h * 0.25, w * 0.085, h * 0.022, -0.35, true);
    circle(ctx, px, h * 0.25, w * 0.045, true);
    return;
  }

  if (category === 'food') {
    // Cute doily table line + sparkles & hearts
    ctx.beginPath();
    ctx.moveTo(w * 0.04, h * 0.84);
    ctx.quadraticCurveTo(w * 0.5, h * 0.91, w * 0.96, h * 0.84);
    ctx.stroke();
    drawSparkle(ctx, w * 0.14, h * 0.2, w * 0.04);
    drawSparkle(ctx, w * 0.86, h * 0.22, w * 0.036);
    drawHeart(ctx, w * (flip ? 0.16 : 0.84), h * 0.42, w * 0.052);
    drawHeart(ctx, w * (flip ? 0.85 : 0.15), h * 0.68, w * 0.044);
    circle(ctx, w * 0.22, h * 0.15, w * 0.015, true);
    circle(ctx, w * 0.78, h * 0.16, w * 0.018, true);
    return;
  }

  if (category === 'fantasy') {
    // Dreamy clouds, rainbow corner, hearts & stars
    drawCloud(ctx, w * 0.18, h * 0.16, w * 0.09);
    drawCloud(ctx, w * 0.82, h * 0.15, w * 0.085);
    drawStar5(ctx, w * (flip ? 0.13 : 0.86), h * 0.34, w * 0.04);
    drawSparkle(ctx, w * (flip ? 0.85 : 0.15), h * 0.35, w * 0.045);
    drawHeart(ctx, w * 0.15, h * 0.76, w * 0.048);
    drawHeart(ctx, w * 0.85, h * 0.75, w * 0.048);
    // Soft cloud hill floor
    ctx.beginPath();
    ctx.moveTo(0, h * 0.88);
    ctx.quadraticCurveTo(w * 0.28, h * 0.8, w * 0.5, h * 0.86);
    ctx.quadraticCurveTo(w * 0.72, h * 0.8, w, h * 0.88);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.stroke();
    return;
  }

  // Animals, Vehicles, Nature, Birds: Sunny sky clouds, rolling meadow hill, daisies & grass tufts!
  drawCloud(ctx, w * (flip ? 0.78 : 0.22), h * 0.14, w * 0.095);
  if (seed % 3 === 0) {
    drawSmilingSun(ctx, w * (flip ? 0.17 : 0.83), h * 0.15, w * 0.068);
  } else {
    drawCloud(ctx, w * (flip ? 0.21 : 0.79), h * 0.17, w * 0.082);
  }
  // Meadow ground curve
  ctx.beginPath();
  ctx.moveTo(0, h * 0.84);
  ctx.quadraticCurveTo(w * 0.5, h * (flip ? 0.77 : 0.81), w, h * 0.85);
  ctx.stroke();
  drawGrassTuft(ctx, w * 0.12, h * 0.9, w * 0.06);
  drawGrassTuft(ctx, w * 0.88, h * 0.9, w * 0.06);
  drawDaisy(ctx, w * (flip ? 0.18 : 0.82), h * 0.91, w * 0.036);
  if (seed % 2 === 0) drawDaisy(ctx, w * (flip ? 0.8 : 0.2), h * 0.92, w * 0.03);
}

// Small variation prop overlay so sibling items in same archetype always look visibly distinct
function drawVariationProp(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number) {
  setInk(ctx, w, h, 5.5);
  const mode = seed % 5;
  if (mode === 1) {
    drawSparkle(ctx, w * 0.14, h * 0.34, w * 0.035);
    drawSparkle(ctx, w * 0.86, h * 0.34, w * 0.032);
  } else if (mode === 2) {
    drawHeart(ctx, w * 0.84, h * 0.32, w * 0.044);
  } else if (mode === 3) {
    drawStar5(ctx, w * 0.16, h * 0.32, w * 0.038);
  } else if (mode === 4) {
    // Little fluttering butterfly friend
    ellipse(ctx, w * 0.15, h * 0.4, w * 0.032, h * 0.022, -0.4, true);
    ellipse(ctx, w * 0.19, h * 0.4, w * 0.032, h * 0.022, 0.4, true);
    ellipse(ctx, w * 0.17, h * 0.405, w * 0.01, h * 0.026, 0, true);
  }
}

// -------------------------------------------------------------
// Category 1: Animals (42 Items)
// -------------------------------------------------------------
const ANIMAL_ITEMS = [
  { id: 'baby_elephant', title: 'Baby Elephant', icon: '🐘', type: 'elephant' },
  { id: 'king_lion', title: 'King Lion', icon: '🦁', type: 'lion' },
  { id: 'happy_panda', title: 'Happy Panda', icon: '🐼', type: 'panda' },
  { id: 'playful_puppy', title: 'Playful Puppy', icon: '🐶', type: 'puppy' },
  { id: 'curious_kitten', title: 'Curious Kitten', icon: '🐱', type: 'cat' },
  { id: 'tall_giraffe', title: 'Tall Giraffe', icon: '🦒', type: 'giraffe' },
  { id: 'hopping_bunny', title: 'Hopping Bunny', icon: '🐰', type: 'bunny' },
  { id: 'grizzly_bear', title: 'Grizzly Bear', icon: '🐻', type: 'bear' },
  { id: 'cheeky_monkey', title: 'Cheeky Monkey', icon: '🐵', type: 'monkey' },
  { id: 'sleepy_koala', title: 'Sleepy Koala', icon: '🐨', type: 'koala' },
  { id: 'clever_fox', title: 'Clever Fox', icon: '🦊', type: 'fox' },
  { id: 'roaring_tiger', title: 'Roaring Tiger', icon: '🐯', type: 'tiger' },
  { id: 'striped_zebra', title: 'Striped Zebra', icon: '🦓', type: 'zebra' },
  { id: 'majestic_deer', title: 'Majestic Deer', icon: '🦌', type: 'deer' },
  { id: 'friendly_hippo', title: 'Friendly Hippo', icon: '🦛', type: 'hippo' },
  { id: 'cute_hamster', title: 'Cute Hamster', icon: '🐹', type: 'hamster' },
  { id: 'fluffy_sheep', title: 'Fluffy Sheep', icon: '🐑', type: 'sheep' },
  { id: 'happy_pig', title: 'Happy Pig', icon: '🐷', type: 'pig' },
  { id: 'dairy_cow', title: 'Dairy Cow', icon: '🐮', type: 'cow' },
  { id: 'galloping_horse', title: 'Galloping Horse', icon: '🐴', type: 'horse' },
  { id: 'clever_raccoon', title: 'Clever Raccoon', icon: '🦝', type: 'cat' },
  { id: 'playful_otter', title: 'Playful Otter', icon: '🦦', type: 'bear' },
  { id: 'kangaroo_joey', title: 'Kangaroo with Joey', icon: '🦘', type: 'bunny' },
  { id: 'baby_sloth', title: 'Baby Sloth', icon: '🦥', type: 'koala' },
  { id: 'desert_camel', title: 'Desert Camel', icon: '🐫', type: 'horse' },
  { id: 'polar_bear', title: 'Arctic Polar Bear', icon: '🐻‍❄️', type: 'bear' },
  { id: 'cute_hedgehog', title: 'Cute Hedgehog', icon: '🦔', type: 'hamster' },
  { id: 'baby_rhino', title: 'Baby Rhino', icon: '🦏', type: 'hippo' },
  { id: 'red_panda', title: 'Cute Red Panda', icon: '🐾', type: 'panda' },
  { id: 'squirrel_nut', title: 'Squirrel with Acorn', icon: '🐿️', type: 'hamster' },
  { id: 'chipmunk_cheeks', title: 'Chipmunk Cheeks', icon: '🌰', type: 'hamster' },
  { id: 'walrus_ice', title: 'Walrus on Ice', icon: '🦭', type: 'hippo' },
  { id: 'meerkat_watch', title: 'Meerkat on Lookout', icon: '👀', type: 'monkey' },
  { id: 'wild_wolf', title: 'Friendly Wolf', icon: '🐺', type: 'fox' },
  { id: 'spotted_cheetah', title: 'Spotted Cheetah', icon: '🐆', type: 'tiger' },
  { id: 'highland_yak', title: 'Highland Yak', icon: '🐂', type: 'cow' },
  { id: 'badger_burrow', title: 'Badger at Burrow', icon: '🦡', type: 'cat' },
  { id: 'beaver_dam', title: 'Beaver Building Dam', icon: '🪵', type: 'bear' },
  { id: 'skunk_flower', title: 'Friendly Skunk', icon: '🦨', type: 'cat' },
  { id: 'lemur_tail', title: 'Ring-Tailed Lemur', icon: '🌴', type: 'monkey' },
  { id: 'alpaca_wool', title: 'Fluffy Alpaca', icon: '🦙', type: 'sheep' },
  { id: 'goat_mountain', title: 'Mountain Goat', icon: '🐐', type: 'sheep' },
];

// -------------------------------------------------------------
// Category 2: Speedy Vehicles (36 Items)
// -------------------------------------------------------------
const VEHICLE_ITEMS = [
  { id: 'turbo_racecar', title: 'Turbo Racecar', icon: '🏎️', type: 'car' },
  { id: 'zoom_rocket', title: 'Zooming Rocket', icon: '🚀', type: 'rocket' },
  { id: 'steam_locomotive', title: 'Steam Locomotive', icon: '🚂', type: 'train' },
  { id: 'classic_school_bus', title: 'Classic School Bus', icon: '🚌', type: 'bus' },
  { id: 'rescue_firetruck', title: 'Rescue Firetruck', icon: '🚒', type: 'truck' },
  { id: 'police_patrol_car', title: 'Police Patrol Car', icon: '🚓', type: 'car' },
  { id: 'city_ambulance', title: 'City Ambulance', icon: '🚑', type: 'car' },
  { id: 'cargo_airplane', title: 'Cargo Airplane', icon: '✈️', type: 'plane' },
  { id: 'chopper_helicopter', title: 'Chopper Helicopter', icon: '🚁', type: 'plane' },
  { id: 'yellow_submarine', title: 'Yellow Submarine', icon: '🚢', type: 'sub' },
  { id: 'farm_tractor', title: 'Farm Tractor', icon: '🚜', type: 'truck' },
  { id: 'construction_bulldozer', title: 'Construction Bulldozer', icon: '🏗️', type: 'truck' },
  { id: 'dump_truck', title: 'Heavy Dump Truck', icon: '🛻', type: 'truck' },
  { id: 'cement_mixer', title: 'Cement Mixer Truck', icon: '🚚', type: 'truck' },
  { id: 'monster_truck', title: 'Big Wheel Monster Truck', icon: '🛞', type: 'car' },
  { id: 'electric_train', title: 'Bullet Express Train', icon: '🚄', type: 'train' },
  { id: 'city_tram', title: 'City Street Tram', icon: '🚋', type: 'bus' },
  { id: 'luxury_yacht', title: 'Cruising Ocean Yacht', icon: '🛥️', type: 'boat' },
  { id: 'pirate_sailboat', title: 'Pirate Sailboat', icon: '⛵', type: 'boat' },
  { id: 'speed_motorboat', title: 'Speed Motorboat', icon: '🚤', type: 'boat' },
  { id: 'hovercraft', title: 'Swift Hovercraft', icon: '🌊', type: 'boat' },
  { id: 'hot_air_balloon', title: 'Hot Air Balloon', icon: '🎈', type: 'balloon' },
  { id: 'delivery_van', title: 'Express Delivery Van', icon: '📦', type: 'bus' },
  { id: 'motor_scooter', title: 'Vintage Motor Scooter', icon: '🛵', type: 'bike' },
  { id: 'mountain_bicycle', title: 'Mountain Bicycle', icon: '🚲', type: 'bike' },
  { id: 'space_shuttle', title: 'Space Shuttle Orbiter', icon: '🛰️', type: 'rocket' },
  { id: 'lunar_rover', title: 'Moon Rover Buggy', icon: '🌖', type: 'car' },
  { id: 'cable_car', title: 'Mountain Cable Car', icon: '🚠', type: 'bus' },
  { id: 'forklift', title: 'Warehouse Forklift', icon: '📦', type: 'truck' },
  { id: 'street_sweeper', title: 'Street Sweeper Truck', icon: '🧹', type: 'truck' },
  { id: 'tow_truck', title: 'Tow Truck Hook', icon: '🪝', type: 'truck' },
  { id: 'fire_boat', title: 'Harbor Fire Boat', icon: '💦', type: 'boat' },
  { id: 'quad_bike', title: 'All-Terrain Quad Bike', icon: '🏜️', type: 'bike' },
  { id: 'seaplane', title: 'Island Seaplane', icon: '🏝️', type: 'plane' },
  { id: 'vintage_buggy', title: 'Beach Dune Buggy', icon: '🏖️', type: 'car' },
  { id: 'jet_fighter', title: 'Supersonic Jet Fighter', icon: '🛩️', type: 'plane' },
];

// -------------------------------------------------------------
// Category 3: Ocean Wonders (36 Items)
// -------------------------------------------------------------
const OCEAN_ITEMS = [
  { id: 'leaping_dolphin', title: 'Leaping Dolphin', icon: '🐬', type: 'dolphin' },
  { id: 'giant_blue_whale', title: 'Giant Blue Whale', icon: '🐋', type: 'whale' },
  { id: 'sea_turtle', title: 'Wise Sea Turtle', icon: '🐢', type: 'turtle' },
  { id: 'clownfish_anemone', title: 'Clownfish Nemo', icon: '🐠', type: 'fish' },
  { id: 'octopus_arms', title: 'Friendly Octopus', icon: '🐙', type: 'octopus' },
  { id: 'golden_starfish', title: 'Golden Starfish', icon: '⭐', type: 'starfish' },
  { id: 'glowing_jellyfish', title: 'Glowing Jellyfish', icon: '🪼', type: 'jellyfish' },
  { id: 'seahorse_coral', title: 'Baby Seahorse', icon: '🫧', type: 'seahorse' },
  { id: 'hammerhead_shark', title: 'Hammerhead Shark', icon: '🦈', type: 'shark' },
  { id: 'manta_ray', title: 'Gentle Manta Ray', icon: '🪸', type: 'ray' },
  { id: 'hermit_crab', title: 'Cute Hermit Crab', icon: '🦀', type: 'crab' },
  { id: 'blue_lobster', title: 'Ocean Blue Lobster', icon: '🦞', type: 'crab' },
  { id: 'pearl_oyster', title: 'Pearl Inside Oyster', icon: '🦪', type: 'oyster' },
  { id: 'electric_eel', title: 'Electric Eel Spark', icon: '⚡', type: 'fish' },
  { id: 'smiling_seal', title: 'Smiling Harbor Seal', icon: '🦭', type: 'seal' },
  { id: 'sea_otter_kelp', title: 'Sea Otter with Kelp', icon: '🦦', type: 'seal' },
  { id: 'narwhal_horn', title: 'Narwhal with Magic Horn', icon: '🦄', type: 'whale' },
  { id: 'pufferfish_spikes', title: 'Round Pufferfish', icon: '🐡', type: 'fish' },
  { id: 'anglerfish_lantern', title: 'Deep Sea Anglerfish', icon: '💡', type: 'fish' },
  { id: 'walrus_tusk', title: 'Walrus with Tusks', icon: '🧊', type: 'seal' },
  { id: 'sea_lion_ball', title: 'Sea Lion with Ball', icon: '⚽', type: 'seal' },
  { id: 'coral_reef_garden', title: 'Tropical Coral Garden', icon: '🪸', type: 'coral' },
  { id: 'giant_squid', title: 'Mystic Giant Squid', icon: '🦑', type: 'octopus' },
  { id: 'flying_fish', title: 'Gliding Flying Fish', icon: '🐟', type: 'fish' },
  { id: 'swordfish', title: 'Speedy Swordfish', icon: '🗡️', type: 'fish' },
  { id: 'stingray_sand', title: 'Stingray in Sand', icon: '🏖️', type: 'ray' },
  { id: 'moray_eel', title: 'Moray Eel Cave', icon: '🪨', type: 'fish' },
  { id: 'chambered_nautilus', title: 'Spiral Nautilus Shell', icon: '🐚', type: 'oyster' },
  { id: 'manatee_sea_cow', title: 'Gentle Sea Cow Manatee', icon: '🌿', type: 'seal' },
  { id: 'pelican_harbor', title: 'Harbor Pelican Bird', icon: '⚓', type: 'fish' },
  { id: 'beluga_whale', title: 'Smiling Beluga Whale', icon: '❄️', type: 'whale' },
  { id: 'king_crab', title: 'Alaskan King Crab', icon: '👑', type: 'crab' },
  { id: 'cleaner_shrimp', title: 'Cleaner Coral Shrimp', icon: '🦐', type: 'crab' },
  { id: 'deep_submarine', title: 'Explorer Submarine', icon: '🧭', type: 'sub' },
  { id: 'sunken_treasure', title: 'Sunken Gold Chest', icon: '💰', type: 'coral' },
  { id: 'ocean_sunfish', title: 'Giant Ocean Sunfish', icon: '☀️', type: 'fish' },
];

// -------------------------------------------------------------
// Category 4: Fairy Tales & Fantasy (36 Items)
// -------------------------------------------------------------
const FANTASY_ITEMS = [
  { id: 'royal_princess_castle', title: 'Royal Princess Castle', icon: '🏰', type: 'castle' },
  { id: 'magic_unicorn', title: 'Magic Sparkling Unicorn', icon: '🦄', type: 'unicorn' },
  { id: 'friendly_t_rex', title: 'Friendly T-Rex Dino', icon: '🦖', type: 'dino' },
  { id: 'flying_baby_dragon', title: 'Baby Dragon with Wings', icon: '🐲', type: 'dragon' },
  { id: 'fairy_with_wand', title: 'Sweet Garden Fairy', icon: '🧚', type: 'fairy' },
  { id: 'golden_crown', title: 'Jeweled King Crown', icon: '👑', type: 'crown' },
  { id: 'magic_potion_bottle', title: 'Glittering Magic Potion', icon: '🧪', type: 'bottle' },
  { id: 'treasure_chest', title: 'Pirate Treasure Chest', icon: '🪙', type: 'chest' },
  { id: 'flying_pegasus', title: 'Winged Pegasus Horse', icon: '🪽', type: 'unicorn' },
  { id: 'crystal_ball', title: 'Glowing Crystal Ball', icon: '🔮', type: 'bottle' },
  { id: 'ancient_wizard', title: 'Wise Wizard with Hat', icon: '🧙', type: 'fairy' },
  { id: 'magic_mirror', title: 'Fairy Tale Magic Mirror', icon: '🪞', type: 'crown' },
  { id: 'mermaid_lagoon', title: 'Mermaid in Lagoon', icon: '🧜‍♀️', type: 'fairy' },
  { id: 'gingerbread_house', title: 'Candy Gingerbread House', icon: '🍭', type: 'castle' },
  { id: 'magic_carpet', title: 'Flying Magic Carpet', icon: '✨', type: 'crown' },
  { id: 'enchanted_frog_prince', title: 'Frog Prince with Crown', icon: '🐸', type: 'crown' },
  { id: 'phoenix_firebird', title: 'Golden Phoenix Bird', icon: '🔥', type: 'dragon' },
  { id: 'mystical_gnome', title: 'Forest Mushroom Gnome', icon: '🍄', type: 'fairy' },
  { id: 'magic_spellbook', title: 'Ancient Spellbook', icon: '📖', type: 'chest' },
  { id: 'friendly_yeti', title: 'Snowy Mountain Yeti', icon: '❄️', type: 'dino' },
  { id: 'rainbow_bridge', title: 'Rainbow Clouds Bridge', icon: '🌈', type: 'castle' },
  { id: 'golden_trophy', title: 'Champion Star Trophy', icon: '🏆', type: 'crown' },
  { id: 'royal_carriage', title: 'Pumpkin Royal Carriage', icon: '🎃', type: 'castle' },
  { id: 'enchanted_rose', title: 'Glass Bell Enchanted Rose', icon: '🌹', type: 'bottle' },
  { id: 'centaur_archer', title: 'Centaur Forest Archer', icon: '🏹', type: 'unicorn' },
  { id: 'magic_lamp_genie', title: 'Golden Lamp Genie', icon: '🪔', type: 'bottle' },
  { id: 'brave_little_knight', title: 'Brave Little Knight', icon: '🛡️', type: 'fairy' },
  { id: 'forest_elf', title: 'Elf with Bow and Arrows', icon: '🧝', type: 'fairy' },
  { id: 'valkyrie_wings', title: 'Winged Shield Armor', icon: '⚔️', type: 'crown' },
  { id: 'candy_castle', title: 'Lollipop Sugar Castle', icon: '🍬', type: 'castle' },
  { id: 'royal_throne', title: 'Velvet Royal Throne', icon: '🪑', type: 'crown' },
  { id: 'mushroom_village', title: 'Fairy Mushroom Village', icon: '🏡', type: 'castle' },
  { id: 'griffin_guardian', title: 'Noble Griffin Guardian', icon: '🦅', type: 'dragon' },
  { id: 'pixie_dust_flower', title: 'Pixie Dust Blossom', icon: '🌺', type: 'fairy' },
  { id: 'slumbering_giant', title: 'Gentle Friendly Giant', icon: '🏔️', type: 'dino' },
  { id: 'wishing_well', title: 'Stone Wishing Well', icon: '🪙', type: 'castle' },
];

// -------------------------------------------------------------
// Category 5: Sweet Treats (32 Items)
// -------------------------------------------------------------
const FOOD_ITEMS = [
  { id: 'birthday_cake_candles', title: 'Birthday Cake & Candles', icon: '🎂', type: 'cake' },
  { id: 'sundae_ice_cream', title: 'Sundae Ice Cream Cone', icon: '🍦', type: 'icecream' },
  { id: 'fresh_strawberry', title: 'Sweet Garden Strawberry', icon: '🍓', type: 'fruit' },
  { id: 'glazed_donut', title: 'Sprinkle Glazed Donut', icon: '🍩', type: 'donut' },
  { id: 'watermelon_slice', title: 'Juicy Watermelon Slice', icon: '🍉', type: 'fruit' },
  { id: 'cupcake_sprinkles', title: 'Vanilla Cupcake Swirl', icon: '🧁', type: 'cake' },
  { id: 'pancakes_berries', title: 'Pancake Stack & Berries', icon: '🥞', type: 'cake' },
  { id: 'chocolate_cookie', title: 'Choco Chip Cookie', icon: '🍪', type: 'donut' },
  { id: 'lollipops_swirl', title: 'Rainbow Swirl Lollipop', icon: '🍭', type: 'candy' },
  { id: 'juicy_pineapple', title: 'Tropical Sweet Pineapple', icon: '🍍', type: 'fruit' },
  { id: 'sweet_red_apple', title: 'Crisp Red Apple', icon: '🍎', type: 'fruit' },
  { id: 'banana_peel', title: 'Ripe Banana Bunch', icon: '🍌', type: 'fruit' },
  { id: 'chocolate_bar', title: 'Golden Chocolate Bar', icon: '🍫', type: 'candy' },
  { id: 'popsicles_trio', title: 'Cool Summer Popsicle', icon: '🍧', type: 'icecream' },
  { id: 'waffle_berries', title: 'Belgian Honey Waffle', icon: '🧇', type: 'cake' },
  { id: 'cream_croissant', title: 'Golden Bakery Croissant', icon: '🥐', type: 'donut' },
  { id: 'gingerbread_man', title: 'Smiley Gingerbread Man', icon: '🤎', type: 'cake' },
  { id: 'macaron_tower', title: 'French Macaron Tower', icon: '🥮', type: 'cake' },
  { id: 'milkshake_cherry', title: 'Milkshake with Cherry', icon: '🥤', type: 'icecream' },
  { id: 'fruit_pie', title: 'Warm Cherry Fruit Pie', icon: '🥧', type: 'cake' },
  { id: 'honey_pot_dipper', title: 'Bear Honey Pot & Dipper', icon: '🍯', type: 'candy' },
  { id: 'cotton_candy', title: 'Pink Fluffy Cotton Candy', icon: '☁️', type: 'candy' },
  { id: 'gummy_bear_party', title: 'Giant Sweet Gummy Bear', icon: '🧸', type: 'candy' },
  { id: 'candy_cane', title: 'Peppermint Candy Cane', icon: '🦯', type: 'candy' },
  { id: 'shaved_ice_bowl', title: 'Rainbow Shaved Ice Bowl', icon: '🍧', type: 'icecream' },
  { id: 'cinnamon_roll', title: 'Iced Cinnamon Roll', icon: '🌀', type: 'donut' },
  { id: 'caramel_popcorn', title: 'Bucket of Caramel Popcorn', icon: '🍿', type: 'candy' },
  { id: 'fruit_popsicle', title: 'Triple Layer Ice Pop', icon: '🧊', type: 'icecream' },
  { id: 'jelly_bean_jar', title: 'Glass Jelly Bean Jar', icon: '🫙', type: 'candy' },
  { id: 'soft_pretzel', title: 'Warm Buttered Pretzel', icon: '🥨', type: 'donut' },
  { id: 'birthday_cupcake', title: 'Festive Star Cupcake', icon: '🧁', type: 'cake' },
  { id: 'chocolate_donut', title: 'Double Choco Frosted Donut', icon: '🍩', type: 'donut' },
];

// -------------------------------------------------------------
// Category 6: Space Cosmos (32 Items)
// -------------------------------------------------------------
const SPACE_ITEMS = [
  { id: 'ringed_saturn', title: 'Ringed Giant Saturn', icon: '🪐', type: 'planet' },
  { id: 'brave_astronaut', title: 'Astronaut Spacewalk', icon: '👨‍🚀', type: 'astronaut' },
  { id: 'cosmic_rocket', title: 'Blazing Star Rocket', icon: '🚀', type: 'rocket' },
  { id: 'flying_saucer_ufo', title: 'Smiling Alien UFO', icon: '🛸', type: 'ufo' },
  { id: 'cratered_moon', title: 'Crescent Moon & Star', icon: '🌙', type: 'moon' },
  { id: 'radiant_sun', title: 'Radiant Smiling Sun', icon: '☀️', type: 'sun' },
  { id: 'shooting_star_comet', title: 'Sparkling Comet Trail', icon: '☄️', type: 'comet' },
  { id: 'space_station', title: 'Orbital Space Station', icon: '🛰️', type: 'station' },
  { id: 'alien_friendly', title: 'Three-Eyed Baby Alien', icon: '👽', type: 'ufo' },
  { id: 'mars_rover', title: 'Curiosity Mars Rover', icon: '🚜', type: 'rover' },
  { id: 'deep_satellite', title: 'Solar Array Satellite', icon: '📡', type: 'station' },
  { id: 'spiral_galaxy', title: 'Swirling Spiral Galaxy', icon: '🌌', type: 'planet' },
  { id: 'meteor_shower', title: 'Shower of Meteors', icon: '🌠', type: 'comet' },
  { id: 'space_telescope', title: 'Giant Deep Telescope', icon: '🔭', type: 'station' },
  { id: 'solar_system', title: 'Sun & Orbiting Planets', icon: '🪐', type: 'planet' },
  { id: 'astronaut_helmet', title: 'Gold Visor Space Helmet', icon: '🪖', type: 'astronaut' },
  { id: 'space_capsule', title: 'Parachute Space Capsule', icon: '🪂', type: 'rocket' },
  { id: 'nebula_cloud', title: 'Stardust Nebula Cloud', icon: '☁️', type: 'planet' },
  { id: 'lunar_lander', title: 'Apollo Moon Lander', icon: '🚩', type: 'rover' },
  { id: 'cosmic_black_hole', title: 'Swirling Gravity Ring', icon: '🕳️', type: 'planet' },
  { id: 'constellation_bear', title: 'Big Dipper Star Map', icon: '✨', type: 'moon' },
  { id: 'space_probe', title: 'Voyager Golden Probe', icon: '📡', type: 'station' },
  { id: 'satellite_dish', title: 'Cosmic Radio Dish', icon: '🛰️', type: 'station' },
  { id: 'solar_eclipse', title: 'Corona Solar Eclipse', icon: '🌑', type: 'sun' },
  { id: 'rocket_launchpad', title: 'Tower Rocket Launchpad', icon: '🗼', type: 'rocket' },
  { id: 'asteroid_belt', title: 'Space Rocks Asteroid Belt', icon: '🪨', type: 'planet' },
  { id: 'spacesuit_backpack', title: 'Oxygen Jetpack Backpack', icon: '🎒', type: 'astronaut' },
  { id: 'orbital_shuttle', title: 'Shuttle in Earth Orbit', icon: '🌍', type: 'rocket' },
  { id: 'cosmic_supernova', title: 'Exploding Supernova Star', icon: '💥', type: 'sun' },
  { id: 'space_observatory', title: 'Mountain Top Observatory', icon: '🏛️', type: 'station' },
  { id: 'laser_satellite', title: 'Laser Communications Array', icon: '🔦', type: 'station' },
  { id: 'deep_space_beacon', title: 'Lighthouse Beacon in Stars', icon: '🚨', type: 'station' },
];

// -------------------------------------------------------------
// Category 7: Garden & Flora (32 Items)
// -------------------------------------------------------------
const NATURE_ITEMS = [
  { id: 'smiling_sunflower', title: 'Smiling Big Sunflower', icon: '🌻', type: 'sunflower' },
  { id: 'blooming_rose', title: 'Velvet Blooming Rose', icon: '🌹', type: 'rose' },
  { id: 'rainbow_and_clouds', title: 'Double Rainbow Sky', icon: '🌈', type: 'rainbow' },
  { id: 'mushroom_cottage', title: 'Spotted Mushroom House', icon: '🍄', type: 'mushroom' },
  { id: 'desert_cactus_pot', title: 'Happy Cactus in Pot', icon: '🌵', type: 'cactus' },
  { id: 'spring_tulips', title: 'Spring Tulip Trio', icon: '🌷', type: 'rose' },
  { id: 'watering_can_sprout', title: 'Watering Can & Sprout', icon: '🪴', type: 'cactus' },
  { id: 'ladybug_leaf', title: 'Little Ladybug on Leaf', icon: '🐞', type: 'bug' },
  { id: 'buzzing_honeybee', title: 'Honeybee with Honeycomb', icon: '🐝', type: 'bug' },
  { id: 'garden_snail', title: 'Spiral Shell Snail', icon: '🐌', type: 'bug' },
  { id: 'daisy_flower', title: 'Pretty Meadow Daisy', icon: '🌼', type: 'sunflower' },
  { id: 'potted_succulent', title: 'Cute Rosette Succulent', icon: '🪴', type: 'cactus' },
  { id: 'fluttering_butterfly', title: 'Magic Butterfly Wings', icon: '🦋', type: 'bug' },
  { id: 'pine_tree_forest', title: 'Evergreen Pine Tree', icon: '🌲', type: 'tree' },
  { id: 'autumn_oak_leaf', title: 'Acorn & Oak Leaves', icon: '🍂', type: 'tree' },
  { id: 'garden_spade_pot', title: 'Garden Trowel & Seeds', icon: '🌱', type: 'cactus' },
  { id: 'blooming_lotus', title: 'Pink Lotus on Water', icon: '🪷', type: 'rose' },
  { id: 'cherry_blossom', title: 'Cherry Blossom Branch', icon: '🌸', type: 'rose' },
  { id: 'cute_caterpillar', title: 'Striped Caterpillar Crawl', icon: '🐛', type: 'bug' },
  { id: 'orchid_stem', title: 'Elegant Orchid Blossom', icon: '💐', type: 'rose' },
  { id: 'pitcher_plant', title: 'Jungle Pitcher Plant', icon: '🌿', type: 'cactus' },
  { id: 'gnome_toadstool', title: 'Garden Gnome on Toadstool', icon: '🍄', type: 'mushroom' },
  { id: 'pumpkin_patch', title: 'Round Autumn Pumpkin', icon: '🎃', type: 'cactus' },
  { id: 'sweet_pea_vine', title: 'Climbing Sweet Pea Vine', icon: '🌱', type: 'rose' },
  { id: 'bamboo_grove', title: 'Zen Bamboo Stalks', icon: '🎋', type: 'tree' },
  { id: 'water_lily_pond', title: 'Water Lily & Pad', icon: '🪷', type: 'rose' },
  { id: 'dandelion_seeds', title: 'Dandelion Puff Floating', icon: '🌾', type: 'sunflower' },
  { id: 'clover_patch', title: 'Four-Leaf Lucky Clover', icon: '🍀', type: 'cactus' },
  { id: 'birdhouse_tree', title: 'Wooden Birdhouse in Tree', icon: '🏡', type: 'tree' },
  { id: 'tree_swing', title: 'Tire Swing on Big Tree', icon: '🌳', type: 'tree' },
  { id: 'sunhat_gardening', title: 'Straw Sunhat with Flowers', icon: '👒', type: 'sunflower' },
  { id: 'ivy_trellis', title: 'Ivy Vine Garden Trellis', icon: '🪴', type: 'tree' },
];

// -------------------------------------------------------------
// Category 8: Birds & Farm (19 Items)
// -------------------------------------------------------------
const BIRD_FARM_ITEMS = [
  { id: 'baby_chick_egg', title: 'Hatching Baby Chick', icon: '🐣', type: 'chick' },
  { id: 'crowing_rooster', title: 'Early Crowing Rooster', icon: '🐓', type: 'rooster' },
  { id: 'mother_hen', title: 'Mother Hen in Nest', icon: '🐔', type: 'hen' },
  { id: 'rubber_ducky', title: 'Yellow Rubber Ducky', icon: '🦆', type: 'duck' },
  { id: 'pond_goose', title: 'Honking Pond Goose', icon: '🪿', type: 'duck' },
  { id: 'fluffy_duckling', title: 'Fluffy Duckling Splash', icon: '🐥', type: 'duck' },
  { id: 'barn_owl', title: 'Wise Old Barn Owl', icon: '🦉', type: 'owl' },
  { id: 'singing_bluebird', title: 'Singing Little Bluebird', icon: '🐦', type: 'chick' },
  { id: 'proud_peacock', title: 'Peacock Fan Feathers', icon: '🦚', type: 'peacock' },
  { id: 'tropical_parrot', title: 'Rainbow Tropical Parrot', icon: '🦜', type: 'parrot' },
  { id: 'pink_flamingo', title: 'One-Leg Pink Flamingo', icon: '🦩', type: 'flamingo' },
  { id: 'king_penguin', title: 'Tuxedo King Penguin', icon: '🐧', type: 'penguin' },
  { id: 'humming_bird', title: 'Fast Little Hummingbird', icon: '🌸', type: 'chick' },
  { id: 'white_swan', title: 'Graceful Lake Swan', icon: '🦢', type: 'duck' },
  { id: 'friendly_toucan', title: 'Big-Beaked Toucan Bird', icon: '🌿', type: 'parrot' },
  { id: 'barn_windmill', title: 'Old Farm Windmill', icon: '🌾', type: 'farm' },
  { id: 'tractor_in_field', title: 'Tractor Harvesting Field', icon: '🚜', type: 'farm' },
  { id: 'cute_scarecrow', title: 'Friendly Garden Scarecrow', icon: '🌽', type: 'farm' },
  { id: 'red_barn_silo', title: 'Classic Red Barn & Silo', icon: '🏠', type: 'farm' },
];

// -------------------------------------------------------------
// 55+ Printed-Style Cartoon Coloring-Book Archetype Drawers
// Every single item.type across all 8 categories has its OWN cute cartoon illustration!
// -------------------------------------------------------------
const DRAW_ENGINES: Record<string, (ctx: CanvasRenderingContext2D, w: number, h: number) => void> = {
  // === ANIMALS ===
  elephant: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.27, h * 0.4, w * 0.17, h * 0.2, -0.18, true);
    ellipse(ctx, w * 0.73, h * 0.4, w * 0.17, h * 0.2, 0.18, true);
    ellipse(ctx, w * 0.27, h * 0.4, w * 0.1, h * 0.13, -0.18, true);
    ellipse(ctx, w * 0.73, h * 0.4, w * 0.1, h * 0.13, 0.18, true);
    ellipse(ctx, w * 0.5, h * 0.69, w * 0.25, h * 0.2, 0, true);
    ellipse(ctx, w * 0.36, h * 0.85, w * 0.08, h * 0.09, 0, true);
    ellipse(ctx, w * 0.64, h * 0.85, w * 0.08, h * 0.09, 0, true);
    circle(ctx, w * 0.5, h * 0.42, w * 0.21, true);
    drawBow(ctx, w * 0.62, h * 0.24, w * 0.06);
    cuteFace(ctx, w * 0.5, h * 0.4, w * 0.28);
    // Curled smiling trunk
    ctx.beginPath();
    ctx.moveTo(w * 0.44, h * 0.49);
    ctx.quadraticCurveTo(w * 0.41, h * 0.69, w * 0.53, h * 0.72);
    ctx.quadraticCurveTo(w * 0.63, h * 0.71, w * 0.59, h * 0.61);
    ctx.quadraticCurveTo(w * 0.54, h * 0.56, w * 0.56, h * 0.49);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.stroke();
  },
  lion: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    const cx = w * 0.5, cy = h * 0.42;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI * 2) / 16;
      const ro = w * 0.33, ri = w * 0.25;
      const ox = cx + Math.cos(a) * ro, oy = cy + Math.sin(a) * ro;
      const ix = cx + Math.cos(a + Math.PI / 16) * ri, iy = cy + Math.sin(a + Math.PI / 16) * ri;
      if (i === 0) ctx.moveTo(ox, oy); else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ellipse(ctx, cx, h * 0.72, w * 0.2, h * 0.18, 0, true);
    ellipse(ctx, cx, h * 0.73, w * 0.11, h * 0.11, 0, true);
    ellipse(ctx, w * 0.39, h * 0.86, w * 0.08, h * 0.07, 0, true);
    ellipse(ctx, w * 0.61, h * 0.86, w * 0.08, h * 0.07, 0, true);
    circle(ctx, cx, cy, w * 0.21, true);
    circle(ctx, w * 0.34, h * 0.27, w * 0.058, true);
    circle(ctx, w * 0.66, h * 0.27, w * 0.058, true);
    cuteFace(ctx, cx, cy - h * 0.01, w * 0.27);
    ellipse(ctx, cx, h * 0.45, w * 0.04, h * 0.028, 0, true);
  },
  panda: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    circle(ctx, w * 0.31, h * 0.25, w * 0.085, true);
    circle(ctx, w * 0.69, h * 0.25, w * 0.085, true);
    ellipse(ctx, w * 0.5, h * 0.7, w * 0.25, h * 0.21, 0, true);
    ellipse(ctx, w * 0.5, h * 0.72, w * 0.15, h * 0.13, 0, true);
    ellipse(ctx, w * 0.3, h * 0.66, w * 0.085, h * 0.12, 0.35, true);
    ellipse(ctx, w * 0.7, h * 0.66, w * 0.085, h * 0.12, -0.35, true);
    ellipse(ctx, w * 0.39, h * 0.86, w * 0.09, h * 0.075, 0, true);
    ellipse(ctx, w * 0.61, h * 0.86, w * 0.09, h * 0.075, 0, true);
    circle(ctx, w * 0.5, h * 0.42, w * 0.23, true);
    ellipse(ctx, w * 0.41, h * 0.39, w * 0.068, h * 0.05, -0.25, true);
    ellipse(ctx, w * 0.59, h * 0.39, w * 0.068, h * 0.05, 0.25, true);
    cuteFace(ctx, w * 0.5, h * 0.41, w * 0.28);
    ellipse(ctx, w * 0.5, h * 0.47, w * 0.036, h * 0.024, 0, true);
  },
  puppy: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.26, h * 0.44, w * 0.09, h * 0.19, -0.28, true);
    ellipse(ctx, w * 0.74, h * 0.44, w * 0.09, h * 0.19, 0.28, true);
    ellipse(ctx, w * 0.5, h * 0.71, w * 0.22, h * 0.19, 0, true);
    roundedBox(ctx, w * 0.37, h * 0.56, w * 0.26, h * 0.055, 16, true);
    circle(ctx, w * 0.5, h * 0.63, w * 0.036, true);
    ellipse(ctx, w * 0.4, h * 0.86, w * 0.075, h * 0.08, 0, true);
    ellipse(ctx, w * 0.6, h * 0.86, w * 0.075, h * 0.08, 0, true);
    circle(ctx, w * 0.5, h * 0.41, w * 0.22, true);
    ellipse(ctx, w * 0.5, h * 0.48, w * 0.1, h * 0.07, 0, true);
    cuteFace(ctx, w * 0.5, h * 0.39, w * 0.28);
    circle(ctx, w * 0.5, h * 0.46, w * 0.034, true);
  },
  cat: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    // Curled tail
    ctx.beginPath();
    ctx.moveTo(w * 0.68, h * 0.76);
    ctx.bezierCurveTo(w * 0.9, h * 0.76, w * 0.9, h * 0.5, w * 0.78, h * 0.52);
    ctx.stroke();
    // Pointy ears
    ctx.beginPath(); ctx.moveTo(w * 0.3, h * 0.36); ctx.lineTo(w * 0.24, h * 0.17); ctx.lineTo(w * 0.43, h * 0.24); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.7, h * 0.36); ctx.lineTo(w * 0.76, h * 0.17); ctx.lineTo(w * 0.57, h * 0.24); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ellipse(ctx, w * 0.5, h * 0.72, w * 0.22, h * 0.18, 0, true);
    drawBow(ctx, w * 0.5, h * 0.58, w * 0.075);
    ellipse(ctx, w * 0.4, h * 0.87, w * 0.07, h * 0.065, 0, true);
    ellipse(ctx, w * 0.6, h * 0.87, w * 0.07, h * 0.065, 0, true);
    circle(ctx, w * 0.5, h * 0.41, w * 0.22, true);
    cuteFace(ctx, w * 0.5, h * 0.4, w * 0.28);
    // Whiskers
    ctx.beginPath();
    ctx.moveTo(w * 0.33, h * 0.43); ctx.lineTo(w * 0.18, h * 0.4);
    ctx.moveTo(w * 0.33, h * 0.47); ctx.lineTo(w * 0.18, h * 0.5);
    ctx.moveTo(w * 0.67, h * 0.43); ctx.lineTo(w * 0.82, h * 0.4);
    ctx.moveTo(w * 0.67, h * 0.47); ctx.lineTo(w * 0.82, h * 0.5);
    ctx.stroke();
  },
  giraffe: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    // Long neck & body
    roundedBox(ctx, w * 0.43, h * 0.34, w * 0.14, h * 0.38, 22, true);
    ellipse(ctx, w * 0.5, h * 0.73, w * 0.22, h * 0.13, 0, true);
    roundedBox(ctx, w * 0.35, h * 0.76, w * 0.065, h * 0.16, 12, true);
    roundedBox(ctx, w * 0.585, h * 0.76, w * 0.065, h * 0.16, 12, true);
    // Spots on neck & body
    circle(ctx, w * 0.48, h * 0.48, w * 0.032, true);
    circle(ctx, w * 0.52, h * 0.58, w * 0.03, true);
    circle(ctx, w * 0.42, h * 0.72, w * 0.04, true);
    circle(ctx, w * 0.58, h * 0.74, w * 0.035, true);
    // Ossicones + ears
    ctx.beginPath(); ctx.moveTo(w * 0.44, h * 0.2); ctx.lineTo(w * 0.42, h * 0.13); ctx.moveTo(w * 0.56, h * 0.2); ctx.lineTo(w * 0.58, h * 0.13); ctx.stroke();
    circle(ctx, w * 0.42, h * 0.12, w * 0.028, true);
    circle(ctx, w * 0.58, h * 0.12, w * 0.028, true);
    ellipse(ctx, w * 0.32, h * 0.27, w * 0.08, h * 0.04, -0.3, true);
    ellipse(ctx, w * 0.68, h * 0.27, w * 0.08, h * 0.04, 0.3, true);
    ellipse(ctx, w * 0.5, h * 0.29, w * 0.16, h * 0.13, 0, true);
    cuteFace(ctx, w * 0.5, h * 0.28, w * 0.22);
  },
  bunny: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.39, h * 0.21, w * 0.068, h * 0.17, -0.15, true);
    ellipse(ctx, w * 0.61, h * 0.21, w * 0.068, h * 0.17, 0.15, true);
    ellipse(ctx, w * 0.39, h * 0.22, w * 0.036, h * 0.11, -0.15, true);
    ellipse(ctx, w * 0.61, h * 0.22, w * 0.036, h * 0.11, 0.15, true);
    circle(ctx, w * 0.72, h * 0.79, w * 0.065, true);
    ellipse(ctx, w * 0.5, h * 0.71, w * 0.22, h * 0.19, 0, true);
    ellipse(ctx, w * 0.5, h * 0.73, w * 0.13, h * 0.12, 0, true);
    ellipse(ctx, w * 0.4, h * 0.87, w * 0.085, h * 0.062, 0, true);
    ellipse(ctx, w * 0.6, h * 0.87, w * 0.085, h * 0.062, 0, true);
    circle(ctx, w * 0.5, h * 0.44, w * 0.2, true);
    cuteFace(ctx, w * 0.5, h * 0.43, w * 0.26);
    drawHeart(ctx, w * 0.5, h * 0.48, w * 0.045);
  },
  bear: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    circle(ctx, w * 0.31, h * 0.26, w * 0.082, true);
    circle(ctx, w * 0.69, h * 0.26, w * 0.082, true);
    circle(ctx, w * 0.31, h * 0.26, w * 0.042, true);
    circle(ctx, w * 0.69, h * 0.26, w * 0.042, true);
    ellipse(ctx, w * 0.5, h * 0.7, w * 0.25, h * 0.2, 0, true);
    ellipse(ctx, w * 0.5, h * 0.72, w * 0.15, h * 0.13, 0, true);
    ellipse(ctx, w * 0.29, h * 0.64, w * 0.08, h * 0.12, 0.35, true);
    ellipse(ctx, w * 0.71, h * 0.64, w * 0.08, h * 0.12, -0.35, true);
    ellipse(ctx, w * 0.39, h * 0.86, w * 0.09, h * 0.075, 0, true);
    ellipse(ctx, w * 0.61, h * 0.86, w * 0.09, h * 0.075, 0, true);
    circle(ctx, w * 0.5, h * 0.42, w * 0.22, true);
    ellipse(ctx, w * 0.5, h * 0.49, w * 0.1, h * 0.072, 0, true);
    cuteFace(ctx, w * 0.5, h * 0.4, w * 0.27);
    ellipse(ctx, w * 0.5, h * 0.46, w * 0.036, h * 0.025, 0, true);
  },
  monkey: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ctx.beginPath(); ctx.moveTo(w * 0.68, h * 0.75); ctx.bezierCurveTo(w * 0.9, h * 0.78, w * 0.88, h * 0.46, w * 0.75, h * 0.54); ctx.stroke();
    circle(ctx, w * 0.25, h * 0.4, w * 0.085, true);
    circle(ctx, w * 0.75, h * 0.4, w * 0.085, true);
    circle(ctx, w * 0.25, h * 0.4, w * 0.048, true);
    circle(ctx, w * 0.75, h * 0.4, w * 0.048, true);
    ellipse(ctx, w * 0.5, h * 0.71, w * 0.21, h * 0.19, 0, true);
    ellipse(ctx, w * 0.5, h * 0.72, w * 0.13, h * 0.12, 0, true);
    ellipse(ctx, w * 0.39, h * 0.87, w * 0.08, h * 0.065, 0, true);
    ellipse(ctx, w * 0.61, h * 0.87, w * 0.08, h * 0.065, 0, true);
    circle(ctx, w * 0.5, h * 0.42, w * 0.21, true);
    ellipse(ctx, w * 0.5, h * 0.45, w * 0.16, h * 0.12, 0, true);
    cuteFace(ctx, w * 0.5, h * 0.41, w * 0.26);
  },
  koala: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    circle(ctx, w * 0.26, h * 0.33, w * 0.125, true);
    circle(ctx, w * 0.74, h * 0.33, w * 0.125, true);
    circle(ctx, w * 0.26, h * 0.33, w * 0.068, true);
    circle(ctx, w * 0.74, h * 0.33, w * 0.068, true);
    ellipse(ctx, w * 0.5, h * 0.71, w * 0.22, h * 0.19, 0, true);
    ellipse(ctx, w * 0.5, h * 0.72, w * 0.13, h * 0.12, 0, true);
    circle(ctx, w * 0.5, h * 0.42, w * 0.22, true);
    cuteFace(ctx, w * 0.5, h * 0.4, w * 0.27);
    ellipse(ctx, w * 0.5, h * 0.46, w * 0.055, h * 0.068, 0, true);
  },
  fox: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    // Fluffy tail
    ellipse(ctx, w * 0.74, h * 0.76, w * 0.15, h * 0.09, -0.45, true);
    // Ears
    ctx.beginPath(); ctx.moveTo(w * 0.3, h * 0.34); ctx.lineTo(w * 0.23, h * 0.14); ctx.lineTo(w * 0.44, h * 0.25); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.7, h * 0.34); ctx.lineTo(w * 0.77, h * 0.14); ctx.lineTo(w * 0.56, h * 0.25); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ellipse(ctx, w * 0.5, h * 0.72, w * 0.21, h * 0.18, 0, true);
    ellipse(ctx, w * 0.5, h * 0.74, w * 0.12, h * 0.12, 0, true);
    // Pointy smiling fox head
    ctx.beginPath();
    ctx.moveTo(w * 0.24, h * 0.4);
    ctx.quadraticCurveTo(w * 0.5, h * 0.17, w * 0.76, h * 0.4);
    ctx.quadraticCurveTo(w * 0.68, h * 0.58, w * 0.5, h * 0.6);
    ctx.quadraticCurveTo(w * 0.32, h * 0.58, w * 0.24, h * 0.4);
    ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    cuteFace(ctx, w * 0.5, h * 0.4, w * 0.27);
    circle(ctx, w * 0.5, h * 0.53, w * 0.036, true);
  },
  tiger: (ctx, w, h) => {
    DRAW_ENGINES.lion(ctx, w, h);
    setInk(ctx, w, h, 7);
    // Cute forehead & cheek tiger stripes
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.24); ctx.lineTo(w * 0.5, h * 0.32);
    ctx.moveTo(w * 0.44, h * 0.26); ctx.lineTo(w * 0.46, h * 0.32);
    ctx.moveTo(w * 0.56, h * 0.26); ctx.lineTo(w * 0.54, h * 0.32);
    ctx.moveTo(w * 0.31, h * 0.42); ctx.lineTo(w * 0.37, h * 0.43);
    ctx.moveTo(w * 0.69, h * 0.42); ctx.lineTo(w * 0.63, h * 0.43);
    ctx.stroke();
  },
  zebra: (ctx, w, h) => {
    DRAW_ENGINES.horse(ctx, w, h);
    setInk(ctx, w, h, 6.5);
    for (let i = 0; i < 4; i++) {
      const y = h * (0.58 + i * 0.06);
      ctx.beginPath(); ctx.moveTo(w * 0.42, y); ctx.lineTo(w * 0.54, y + h * 0.02); ctx.stroke();
    }
  },
  deer: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    // Cute branching antlers
    ctx.beginPath();
    ctx.moveTo(w * 0.4, h * 0.24); ctx.lineTo(w * 0.32, h * 0.09);
    ctx.moveTo(w * 0.36, h * 0.16); ctx.lineTo(w * 0.27, h * 0.14);
    ctx.moveTo(w * 0.6, h * 0.24); ctx.lineTo(w * 0.68, h * 0.09);
    ctx.moveTo(w * 0.64, h * 0.16); ctx.lineTo(w * 0.73, h * 0.14);
    ctx.stroke();
    ellipse(ctx, w * 0.28, h * 0.34, w * 0.1, h * 0.048, -0.3, true);
    ellipse(ctx, w * 0.72, h * 0.34, w * 0.1, h * 0.048, 0.3, true);
    ellipse(ctx, w * 0.5, h * 0.72, w * 0.22, h * 0.17, 0, true);
    circle(ctx, w * 0.43, h * 0.71, w * 0.032, true);
    circle(ctx, w * 0.56, h * 0.74, w * 0.028, true);
    ellipse(ctx, w * 0.4, h * 0.87, w * 0.065, h * 0.068, 0, true);
    ellipse(ctx, w * 0.6, h * 0.87, w * 0.065, h * 0.068, 0, true);
    ellipse(ctx, w * 0.5, h * 0.4, w * 0.19, h * 0.18, 0, true);
    cuteFace(ctx, w * 0.5, h * 0.39, w * 0.24);
    circle(ctx, w * 0.5, h * 0.46, w * 0.036, true);
  },
  hippo: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    circle(ctx, w * 0.33, h * 0.24, w * 0.058, true);
    circle(ctx, w * 0.67, h * 0.24, w * 0.058, true);
    ellipse(ctx, w * 0.5, h * 0.72, w * 0.26, h * 0.19, 0, true);
    ellipse(ctx, w * 0.39, h * 0.87, w * 0.085, h * 0.072, 0, true);
    ellipse(ctx, w * 0.61, h * 0.87, w * 0.085, h * 0.072, 0, true);
    circle(ctx, w * 0.5, h * 0.39, w * 0.21, true);
    ellipse(ctx, w * 0.5, h * 0.52, w * 0.22, h * 0.13, 0, true);
    circle(ctx, w * 0.43, h * 0.49, w * 0.025, true);
    circle(ctx, w * 0.57, h * 0.49, w * 0.025, true);
    cuteFace(ctx, w * 0.5, h * 0.36, w * 0.25);
  },
  hamster: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    circle(ctx, w * 0.32, h * 0.27, w * 0.07, true);
    circle(ctx, w * 0.68, h * 0.27, w * 0.07, true);
    ellipse(ctx, w * 0.5, h * 0.61, w * 0.3, h * 0.28, 0, true);
    ellipse(ctx, w * 0.5, h * 0.69, w * 0.2, h * 0.16, 0, true);
    ellipse(ctx, w * 0.4, h * 0.87, w * 0.08, h * 0.055, 0, true);
    ellipse(ctx, w * 0.6, h * 0.87, w * 0.08, h * 0.055, 0, true);
    cuteFace(ctx, w * 0.5, h * 0.48, w * 0.32);
    ellipse(ctx, w * 0.5, h * 0.63, w * 0.07, h * 0.05, 0, true);
  },
  sheep: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.34, h * 0.72, w * 0.065, h * 0.18, 12, true);
    roundedBox(ctx, w * 0.59, h * 0.72, w * 0.065, h * 0.18, 12, true);
    // Fluffy wool cloud body
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI * 2) / 10;
      circle(ctx, w * 0.5 + Math.cos(a) * w * 0.23, h * 0.56 + Math.sin(a) * h * 0.18, w * 0.12, true);
    }
    ellipse(ctx, w * 0.5, h * 0.56, w * 0.24, h * 0.19, 0, true);
    ellipse(ctx, w * 0.28, h * 0.44, w * 0.08, h * 0.04, -0.35, true);
    ellipse(ctx, w * 0.72, h * 0.44, w * 0.08, h * 0.04, 0.35, true);
    ellipse(ctx, w * 0.5, h * 0.44, w * 0.16, h * 0.14, 0, true);
    cuteFace(ctx, w * 0.5, h * 0.44, w * 0.21);
  },
  pig: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ctx.beginPath(); ctx.moveTo(w * 0.3, h * 0.31); ctx.lineTo(w * 0.24, h * 0.16); ctx.lineTo(w * 0.42, h * 0.24); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.7, h * 0.31); ctx.lineTo(w * 0.76, h * 0.16); ctx.lineTo(w * 0.58, h * 0.24); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ellipse(ctx, w * 0.5, h * 0.71, w * 0.25, h * 0.19, 0, true);
    ellipse(ctx, w * 0.4, h * 0.87, w * 0.075, h * 0.065, 0, true);
    ellipse(ctx, w * 0.6, h * 0.87, w * 0.075, h * 0.065, 0, true);
    circle(ctx, w * 0.5, h * 0.42, w * 0.22, true);
    cuteFace(ctx, w * 0.5, h * 0.38, w * 0.26);
    ellipse(ctx, w * 0.5, h * 0.48, w * 0.095, h * 0.068, 0, true);
    ellipse(ctx, w * 0.465, h * 0.48, w * 0.018, h * 0.028, 0, true);
    ellipse(ctx, w * 0.535, h * 0.48, w * 0.018, h * 0.028, 0, true);
  },
  cow: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ctx.beginPath(); ctx.moveTo(w * 0.38, h * 0.25); ctx.quadraticCurveTo(w * 0.34, h * 0.14, w * 0.43, h * 0.22); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.62, h * 0.25); ctx.quadraticCurveTo(w * 0.66, h * 0.14, w * 0.57, h * 0.22); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ellipse(ctx, w * 0.26, h * 0.34, w * 0.095, h * 0.045, -0.25, true);
    ellipse(ctx, w * 0.74, h * 0.34, w * 0.095, h * 0.045, 0.25, true);
    ellipse(ctx, w * 0.5, h * 0.71, w * 0.25, h * 0.19, 0, true);
    ellipse(ctx, w * 0.41, h * 0.72, w * 0.075, h * 0.055, 0.2, true);
    ellipse(ctx, w * 0.6, h * 0.69, w * 0.06, h * 0.05, -0.2, true);
    circle(ctx, w * 0.5, h * 0.57, w * 0.04, true);
    ellipse(ctx, w * 0.39, h * 0.87, w * 0.075, h * 0.065, 0, true);
    ellipse(ctx, w * 0.61, h * 0.87, w * 0.075, h * 0.065, 0, true);
    ellipse(ctx, w * 0.5, h * 0.39, w * 0.2, h * 0.17, 0, true);
    cuteFace(ctx, w * 0.5, h * 0.35, w * 0.25);
    ellipse(ctx, w * 0.5, h * 0.47, w * 0.15, h * 0.088, 0, true);
    circle(ctx, w * 0.44, h * 0.46, w * 0.022, true);
    circle(ctx, w * 0.56, h * 0.46, w * 0.022, true);
  },
  horse: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.5, h * 0.71, w * 0.24, h * 0.16, 0, true);
    roundedBox(ctx, w * 0.35, h * 0.76, w * 0.065, h * 0.15, 10, true);
    roundedBox(ctx, w * 0.585, h * 0.76, w * 0.065, h * 0.15, 10, true);
    // Flowing mane
    ellipse(ctx, w * 0.64, h * 0.43, w * 0.09, h * 0.16, 0.35, true);
    ellipse(ctx, w * 0.77, h * 0.72, w * 0.09, h * 0.13, -0.35, true);
    // Ears
    ctx.beginPath(); ctx.moveTo(w * 0.36, h * 0.27); ctx.lineTo(w * 0.32, h * 0.13); ctx.lineTo(w * 0.46, h * 0.23); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.64, h * 0.27); ctx.lineTo(w * 0.68, h * 0.13); ctx.lineTo(w * 0.54, h * 0.23); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ellipse(ctx, w * 0.5, h * 0.4, w * 0.19, h * 0.2, 0, true);
    cuteFace(ctx, w * 0.5, h * 0.37, w * 0.24);
    ellipse(ctx, w * 0.5, h * 0.49, w * 0.13, h * 0.08, 0, true);
  },

  // === VEHICLES ===
  car: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.25, h * 0.31, w * 0.5, h * 0.24, 34, true);
    roundedBox(ctx, w * 0.31, h * 0.35, w * 0.17, h * 0.16, 14, true);
    roundedBox(ctx, w * 0.52, h * 0.35, w * 0.17, h * 0.16, 14, true);
    roundedBox(ctx, w * 0.12, h * 0.5, w * 0.76, h * 0.23, 30, true);
    circle(ctx, w * 0.85, h * 0.59, w * 0.04, true);
    circle(ctx, w * 0.15, h * 0.59, w * 0.036, true);
    circle(ctx, w * 0.29, h * 0.74, w * 0.115, true);
    circle(ctx, w * 0.29, h * 0.74, w * 0.055, true);
    circle(ctx, w * 0.71, h * 0.74, w * 0.115, true);
    circle(ctx, w * 0.71, h * 0.74, w * 0.055, true);
    // Cute racing stripe & smile
    roundedBox(ctx, w * 0.39, h * 0.58, w * 0.22, h * 0.055, 10, true);
  },
  bus: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.11, h * 0.34, w * 0.78, h * 0.39, 26, true);
    for (let i = 0; i < 4; i++) {
      roundedBox(ctx, w * (0.16 + i * 0.175), h * 0.4, w * 0.145, h * 0.16, 12, true);
    }
    roundedBox(ctx, w * 0.12, h * 0.61, w * 0.76, h * 0.05, 8, true);
    circle(ctx, w * 0.27, h * 0.74, w * 0.105, true);
    circle(ctx, w * 0.27, h * 0.74, w * 0.048, true);
    circle(ctx, w * 0.73, h * 0.74, w * 0.105, true);
    circle(ctx, w * 0.73, h * 0.74, w * 0.048, true);
  },
  train: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    // Steam puffs
    circle(ctx, w * 0.68, h * 0.2, w * 0.065, true);
    circle(ctx, w * 0.58, h * 0.14, w * 0.05, true);
    roundedBox(ctx, w * 0.63, h * 0.29, w * 0.11, h * 0.17, 10, true);
    roundedBox(ctx, w * 0.18, h * 0.32, w * 0.29, h * 0.39, 18, true);
    roundedBox(ctx, w * 0.24, h * 0.39, w * 0.17, h * 0.14, 10, true);
    roundedBox(ctx, w * 0.44, h * 0.44, w * 0.36, h * 0.27, 20, true);
    roundedBox(ctx, w * 0.14, h * 0.69, w * 0.7, h * 0.055, 8, true);
    circle(ctx, w * 0.29, h * 0.76, w * 0.095, true);
    circle(ctx, w * 0.29, h * 0.76, w * 0.042, true);
    circle(ctx, w * 0.54, h * 0.77, w * 0.075, true);
    circle(ctx, w * 0.72, h * 0.77, w * 0.075, true);
  },
  truck: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.12, h * 0.38, w * 0.44, h * 0.31, 16, true);
    roundedBox(ctx, w * 0.56, h * 0.45, w * 0.31, h * 0.24, 20, true);
    roundedBox(ctx, w * 0.62, h * 0.49, w * 0.18, h * 0.12, 10, true);
    roundedBox(ctx, w * 0.12, h * 0.67, w * 0.76, h * 0.07, 10, true);
    circle(ctx, w * 0.28, h * 0.75, w * 0.115, true);
    circle(ctx, w * 0.28, h * 0.75, w * 0.05, true);
    circle(ctx, w * 0.72, h * 0.75, w * 0.115, true);
    circle(ctx, w * 0.72, h * 0.75, w * 0.05, true);
    // Roof beacon
    roundedBox(ctx, w * 0.64, h * 0.39, w * 0.09, h * 0.06, 8, true);
  },
  plane: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    // Wings
    ctx.beginPath(); ctx.moveTo(w * 0.45, h * 0.48); ctx.lineTo(w * 0.34, h * 0.26); ctx.lineTo(w * 0.5, h * 0.26); ctx.lineTo(w * 0.58, h * 0.48); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.45, h * 0.54); ctx.lineTo(w * 0.35, h * 0.74); ctx.lineTo(w * 0.52, h * 0.74); ctx.lineTo(w * 0.59, h * 0.54); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    // Tail fin
    ctx.beginPath(); ctx.moveTo(w * 0.18, h * 0.48); ctx.lineTo(w * 0.1, h * 0.31); ctx.lineTo(w * 0.24, h * 0.31); ctx.lineTo(w * 0.31, h * 0.48); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    // Fuselage
    ellipse(ctx, w * 0.52, h * 0.5, w * 0.37, h * 0.11, 0, true);
    for (let i = 0; i < 4; i++) circle(ctx, w * (0.4 + i * 0.1), h * 0.49, w * 0.028, true);
    ellipse(ctx, w * 0.78, h * 0.48, w * 0.065, h * 0.04, 0.15, true);
  },
  sub: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.42, h * 0.25, w * 0.08, h * 0.16, 10, true);
    roundedBox(ctx, w * 0.38, h * 0.34, w * 0.2, h * 0.14, 16, true);
    ellipse(ctx, w * 0.52, h * 0.57, w * 0.33, h * 0.18, 0, true);
    circle(ctx, w * 0.38, h * 0.57, w * 0.068, true);
    circle(ctx, w * 0.54, h * 0.57, w * 0.068, true);
    circle(ctx, w * 0.7, h * 0.57, w * 0.058, true);
    ellipse(ctx, w * 0.17, h * 0.57, w * 0.045, h * 0.09, 0, true);
  },
  boat: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.47, h * 0.2, w * 0.05, h * 0.42, 6, true);
    ctx.beginPath(); ctx.moveTo(w * 0.52, h * 0.23); ctx.quadraticCurveTo(w * 0.79, h * 0.39, w * 0.76, h * 0.57); ctx.lineTo(w * 0.52, h * 0.57); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.47, h * 0.29); ctx.lineTo(w * 0.24, h * 0.57); ctx.lineTo(w * 0.47, h * 0.57); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.15, h * 0.6); ctx.lineTo(w * 0.85, h * 0.6); ctx.quadraticCurveTo(w * 0.76, h * 0.79, w * 0.5, h * 0.79); ctx.quadraticCurveTo(w * 0.24, h * 0.79, w * 0.15, h * 0.6); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    circle(ctx, w * 0.36, h * 0.69, w * 0.036, true);
    circle(ctx, w * 0.5, h * 0.69, w * 0.036, true);
    circle(ctx, w * 0.64, h * 0.69, w * 0.036, true);
  },
  balloon: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ctx.beginPath(); ctx.moveTo(w * 0.42, h * 0.62); ctx.lineTo(w * 0.44, h * 0.74); ctx.moveTo(w * 0.58, h * 0.62); ctx.lineTo(w * 0.56, h * 0.74); ctx.stroke();
    roundedBox(ctx, w * 0.41, h * 0.73, w * 0.18, h * 0.13, 12, true);
    ctx.beginPath(); ctx.moveTo(w * 0.39, h * 0.63); ctx.bezierCurveTo(w * 0.12, h * 0.36, w * 0.27, h * 0.14, w * 0.5, h * 0.14); ctx.bezierCurveTo(w * 0.73, h * 0.14, w * 0.88, h * 0.36, w * 0.61, h * 0.63); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ellipse(ctx, w * 0.5, h * 0.38, w * 0.13, h * 0.24, 0, true);
    ctx.beginPath(); ctx.moveTo(w * 0.22, h * 0.38); ctx.quadraticCurveTo(w * 0.5, h * 0.46, w * 0.78, h * 0.38); ctx.stroke();
  },
  bike: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    circle(ctx, w * 0.28, h * 0.67, w * 0.15, true);
    circle(ctx, w * 0.28, h * 0.67, w * 0.055, true);
    circle(ctx, w * 0.72, h * 0.67, w * 0.15, true);
    circle(ctx, w * 0.72, h * 0.67, w * 0.055, true);
    ctx.beginPath();
    ctx.moveTo(w * 0.28, h * 0.67); ctx.lineTo(w * 0.45, h * 0.45); ctx.lineTo(w * 0.66, h * 0.45); ctx.lineTo(w * 0.51, h * 0.67); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.66, h * 0.45); ctx.lineTo(w * 0.72, h * 0.67); ctx.moveTo(w * 0.64, h * 0.36); ctx.lineTo(w * 0.72, h * 0.36); ctx.moveTo(w * 0.4, h * 0.41); ctx.lineTo(w * 0.5, h * 0.41); ctx.stroke();
  },
  rocket: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    // Exhaust flame
    ctx.beginPath(); ctx.moveTo(w * 0.4, h * 0.69); ctx.quadraticCurveTo(w * 0.5, h * 0.94, w * 0.6, h * 0.69); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    // Fins
    ctx.beginPath(); ctx.moveTo(w * 0.35, h * 0.52); ctx.quadraticCurveTo(w * 0.16, h * 0.62, w * 0.2, h * 0.77); ctx.lineTo(w * 0.36, h * 0.68); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.65, h * 0.52); ctx.quadraticCurveTo(w * 0.84, h * 0.62, w * 0.8, h * 0.77); ctx.lineTo(w * 0.64, h * 0.68); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    // Body
    ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.12); ctx.quadraticCurveTo(w * 0.72, h * 0.38, w * 0.65, h * 0.69); ctx.lineTo(w * 0.35, h * 0.69); ctx.quadraticCurveTo(w * 0.28, h * 0.38, w * 0.5, h * 0.12); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.39, h * 0.3); ctx.quadraticCurveTo(w * 0.5, h * 0.34, w * 0.61, h * 0.3); ctx.stroke();
    circle(ctx, w * 0.5, h * 0.47, w * 0.12, true);
    circle(ctx, w * 0.5, h * 0.47, w * 0.08, true);
    cuteFace(ctx, w * 0.5, h * 0.47, w * 0.12);
  },

  // === OCEAN ===
  dolphin: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ctx.beginPath(); ctx.moveTo(w * 0.46, h * 0.34); ctx.quadraticCurveTo(w * 0.51, h * 0.16, w * 0.6, h * 0.34); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.17, h * 0.64); ctx.quadraticCurveTo(w * 0.39, h * 0.19, w * 0.79, h * 0.37); ctx.quadraticCurveTo(w * 0.9, h * 0.43, w * 0.85, h * 0.5); ctx.quadraticCurveTo(w * 0.54, h * 0.54, w * 0.24, h * 0.7); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ellipse(ctx, w * 0.57, h * 0.54, w * 0.09, h * 0.045, 0.5, true);
    filledEye(ctx, w * 0.73, h * 0.4, w * 0.02);
    ctx.beginPath(); ctx.arc(w * 0.79, h * 0.46, w * 0.04, 0.2, Math.PI - 0.5); ctx.stroke();
  },
  whale: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    // Water spout
    ctx.beginPath(); ctx.moveTo(w * 0.52, h * 0.33); ctx.quadraticCurveTo(w * 0.4, h * 0.15, w * 0.44, h * 0.18); ctx.quadraticCurveTo(w * 0.52, h * 0.11, w * 0.56, h * 0.22); ctx.quadraticCurveTo(w * 0.64, h * 0.15, w * 0.62, h * 0.25); ctx.quadraticCurveTo(w * 0.57, h * 0.25, w * 0.56, h * 0.33); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    // Tail & chunky smiling body
    ctx.beginPath(); ctx.moveTo(w * 0.24, h * 0.57); ctx.quadraticCurveTo(w * 0.09, h * 0.39, w * 0.16, h * 0.34); ctx.quadraticCurveTo(w * 0.23, h * 0.41, w * 0.26, h * 0.47); ctx.quadraticCurveTo(w * 0.32, h * 0.36, w * 0.38, h * 0.42); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ellipse(ctx, w * 0.53, h * 0.55, w * 0.32, h * 0.21, 0, true);
    ellipse(ctx, w * 0.54, h * 0.65, w * 0.22, h * 0.09, 0, true);
    ellipse(ctx, w * 0.46, h * 0.67, w * 0.1, h * 0.05, 0.3, true);
    cuteFace(ctx, w * 0.66, h * 0.53, w * 0.21);
  },
  turtle: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.3, h * 0.43, w * 0.14, h * 0.06, -0.45, true);
    ellipse(ctx, w * 0.7, h * 0.43, w * 0.14, h * 0.06, 0.45, true);
    ellipse(ctx, w * 0.33, h * 0.71, w * 0.1, h * 0.055, 0.5, true);
    ellipse(ctx, w * 0.67, h * 0.71, w * 0.1, h * 0.055, -0.5, true);
    circle(ctx, w * 0.5, h * 0.28, w * 0.11, true);
    cuteFace(ctx, w * 0.5, h * 0.28, w * 0.15);
    ellipse(ctx, w * 0.5, h * 0.57, w * 0.25, h * 0.2, 0, true);
    // Cute hexagon shell pattern
    ellipse(ctx, w * 0.5, h * 0.57, w * 0.13, h * 0.11, 0, true);
    ellipse(ctx, w * 0.37, h * 0.54, w * 0.06, h * 0.05, 0, true);
    ellipse(ctx, w * 0.63, h * 0.54, w * 0.06, h * 0.05, 0, true);
  },
  fish: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ctx.beginPath(); ctx.moveTo(w * 0.26, h * 0.5); ctx.lineTo(w * 0.09, h * 0.33); ctx.quadraticCurveTo(w * 0.15, h * 0.5, w * 0.09, h * 0.67); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ellipse(ctx, w * 0.5, h * 0.33, w * 0.14, h * 0.08, 0.1, true);
    ellipse(ctx, w * 0.52, h * 0.52, w * 0.3, h * 0.2, 0, true);
    ctx.beginPath(); ctx.moveTo(w * 0.45, h * 0.33); ctx.quadraticCurveTo(w * 0.5, h * 0.52, w * 0.45, h * 0.71); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.58, h * 0.34); ctx.quadraticCurveTo(w * 0.62, h * 0.52, w * 0.58, h * 0.7); ctx.stroke();
    ellipse(ctx, w * 0.52, h * 0.56, w * 0.08, h * 0.048, 0.2, true);
    filledEye(ctx, w * 0.71, h * 0.48, w * 0.025);
    ctx.beginPath(); ctx.arc(w * 0.75, h * 0.54, w * 0.045, 0.3, Math.PI - 0.5); ctx.stroke();
  },
  octopus: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    for (let i = 0; i < 6; i++) {
      const tx = w * (0.2 + i * 0.12);
      ellipse(ctx, tx, h * 0.72, w * 0.055, h * 0.16, (i - 2.5) * 0.28, true);
    }
    circle(ctx, w * 0.5, h * 0.42, w * 0.25, true);
    circle(ctx, w * 0.36, h * 0.27, w * 0.036, true);
    circle(ctx, w * 0.65, h * 0.3, w * 0.044, true);
    cuteFace(ctx, w * 0.5, h * 0.44, w * 0.3);
  },
  starfish: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    drawStar5(ctx, w * 0.5, h * 0.5, w * 0.34);
    cuteFace(ctx, w * 0.5, h * 0.5, w * 0.24);
  },
  jellyfish: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    for (let i = 0; i < 5; i++) {
      const x = w * (0.3 + i * 0.1);
      ctx.beginPath(); ctx.moveTo(x, h * 0.52); ctx.quadraticCurveTo(x + (i % 2 === 0 ? -18 : 18) * (w / 800), h * 0.68, x, h * 0.84); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.47, w * 0.26, Math.PI, 0); ctx.quadraticCurveTo(w * 0.62, h * 0.58, w * 0.5, h * 0.53); ctx.quadraticCurveTo(w * 0.38, h * 0.58, w * 0.24, h * 0.47); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    cuteFace(ctx, w * 0.5, h * 0.4, w * 0.28);
  },
  seahorse: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.36, h * 0.49, w * 0.09, h * 0.055, -0.3, true);
    ellipse(ctx, w * 0.51, h * 0.55, w * 0.15, h * 0.22, 0.08, true);
    circle(ctx, w * 0.5, h * 0.3, w * 0.14, true);
    roundedBox(ctx, w * 0.58, h * 0.28, w * 0.15, h * 0.06, 12, true);
    circle(ctx, w * 0.48, h * 0.81, w * 0.09, true);
    circle(ctx, w * 0.48, h * 0.81, w * 0.04, true);
    filledEye(ctx, w * 0.54, h * 0.28, w * 0.022);
  },
  shark: (ctx, w, h) => {
    DRAW_ENGINES.dolphin(ctx, w, h);
    setInk(ctx, w, h, 7);
    ctx.beginPath(); ctx.moveTo(w * 0.72, h * 0.51); ctx.lineTo(w * 0.76, h * 0.55); ctx.lineTo(w * 0.8, h * 0.51); ctx.stroke();
  },
  ray: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.68); ctx.quadraticCurveTo(w * 0.54, h * 0.82, w * 0.48, h * 0.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.22); ctx.quadraticCurveTo(w * 0.88, h * 0.44, w * 0.78, h * 0.57); ctx.quadraticCurveTo(w * 0.62, h * 0.65, w * 0.5, h * 0.72); ctx.quadraticCurveTo(w * 0.38, h * 0.65, w * 0.22, h * 0.57); ctx.quadraticCurveTo(w * 0.12, h * 0.44, w * 0.5, h * 0.22); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    cuteFace(ctx, w * 0.5, h * 0.47, w * 0.28);
  },
  crab: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    // Claws
    circle(ctx, w * 0.23, h * 0.31, w * 0.095, true);
    circle(ctx, w * 0.77, h * 0.31, w * 0.095, true);
    ctx.beginPath(); ctx.moveTo(w * 0.3, h * 0.37); ctx.lineTo(w * 0.37, h * 0.49); ctx.moveTo(w * 0.7, h * 0.37); ctx.lineTo(w * 0.63, h * 0.49); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ellipse(ctx, w * 0.22, h * (0.59 + i * 0.085), w * 0.09, h * 0.032, -0.25, true);
      ellipse(ctx, w * 0.78, h * (0.59 + i * 0.085), w * 0.09, h * 0.032, 0.25, true);
    }
    ellipse(ctx, w * 0.5, h * 0.59, w * 0.27, h * 0.19, 0, true);
    cuteFace(ctx, w * 0.5, h * 0.56, w * 0.3);
  },
  oyster: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.5, h * 0.39, w * 0.3, h * 0.22, 0, true);
    ellipse(ctx, w * 0.5, h * 0.64, w * 0.31, h * 0.19, 0, true);
    circle(ctx, w * 0.5, h * 0.52, w * 0.13, true);
    cuteFace(ctx, w * 0.5, h * 0.52, w * 0.17);
  },
  seal: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.5, h * 0.69, w * 0.28, h * 0.18, 0, true);
    ellipse(ctx, w * 0.27, h * 0.74, w * 0.11, h * 0.05, 0.3, true);
    ellipse(ctx, w * 0.73, h * 0.74, w * 0.11, h * 0.05, -0.3, true);
    circle(ctx, w * 0.5, h * 0.43, w * 0.2, true);
    cuteFace(ctx, w * 0.5, h * 0.42, w * 0.25);
    ellipse(ctx, w * 0.5, h * 0.48, w * 0.04, h * 0.025, 0, true);
  },
  coral: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.44, h * 0.33, w * 0.12, h * 0.47, 28, true);
    ellipse(ctx, w * 0.31, h * 0.49, w * 0.075, h * 0.18, -0.5, true);
    ellipse(ctx, w * 0.69, h * 0.49, w * 0.075, h * 0.18, 0.5, true);
    circle(ctx, w * 0.31, h * 0.68, w * 0.055, true);
    circle(ctx, w * 0.69, h * 0.68, w * 0.055, true);
    cuteFace(ctx, w * 0.5, h * 0.47, w * 0.11);
  },

  // === FANTASY ===
  castle: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.31, h * 0.45, w * 0.38, h * 0.42, 12, true);
    roundedBox(ctx, w * 0.16, h * 0.31, w * 0.18, h * 0.56, 10, true);
    roundedBox(ctx, w * 0.66, h * 0.31, w * 0.18, h * 0.56, 10, true);
    ctx.beginPath(); ctx.moveTo(w * 0.13, h * 0.32); ctx.lineTo(w * 0.25, h * 0.13); ctx.lineTo(w * 0.37, h * 0.32); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.63, h * 0.32); ctx.lineTo(w * 0.75, h * 0.13); ctx.lineTo(w * 0.87, h * 0.32); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.36, h * 0.45); ctx.lineTo(w * 0.5, h * 0.23); ctx.lineTo(w * 0.64, h * 0.45); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    // Gate
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.7, w * 0.1, Math.PI, 0); ctx.lineTo(w * 0.6, h * 0.87); ctx.lineTo(w * 0.4, h * 0.87); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    drawHeart(ctx, w * 0.5, h * 0.37, w * 0.045);
  },
  unicorn: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.5, h * 0.71, w * 0.23, h * 0.16, 0, true);
    ellipse(ctx, w * 0.73, h * 0.69, w * 0.11, h * 0.14, -0.3, true);
    roundedBox(ctx, w * 0.36, h * 0.75, w * 0.068, h * 0.15, 10, true);
    roundedBox(ctx, w * 0.57, h * 0.75, w * 0.068, h * 0.15, 10, true);
    // Magic spiral horn
    ctx.beginPath(); ctx.moveTo(w * 0.44, h * 0.24); ctx.lineTo(w * 0.5, h * 0.08); ctx.lineTo(w * 0.56, h * 0.24); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ellipse(ctx, w * 0.34, h * 0.33, w * 0.075, h * 0.13, -0.3, true);
    ellipse(ctx, w * 0.5, h * 0.4, w * 0.2, h * 0.19, 0, true);
    cuteFace(ctx, w * 0.5, h * 0.39, w * 0.25);
    drawStar5(ctx, w * 0.5, h * 0.71, w * 0.045);
  },
  dino: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    for (let i = 0; i < 5; i++) {
      const sx = w * (0.28 + i * 0.085);
      const sy = h * (0.43 - Math.sin((i / 4) * Math.PI) * 0.1);
      ctx.beginPath(); ctx.moveTo(sx - w * 0.025, sy); ctx.lineTo(sx, sy - h * 0.06); ctx.lineTo(sx + w * 0.025, sy); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    }
    ellipse(ctx, w * 0.45, h * 0.65, w * 0.24, h * 0.2, 0, true);
    ellipse(ctx, w * 0.46, h * 0.68, w * 0.14, h * 0.12, 0, true);
    ellipse(ctx, w * 0.39, h * 0.85, w * 0.085, h * 0.08, 0, true);
    ellipse(ctx, w * 0.57, h * 0.85, w * 0.085, h * 0.08, 0, true);
    roundedBox(ctx, w * 0.38, h * 0.24, w * 0.38, h * 0.24, 38, true);
    cuteFace(ctx, w * 0.57, h * 0.35, w * 0.26);
  },
  dragon: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    // Cute baby wings
    ellipse(ctx, w * 0.27, h * 0.54, w * 0.14, h * 0.09, -0.5, true);
    ellipse(ctx, w * 0.73, h * 0.54, w * 0.14, h * 0.09, 0.5, true);
    DRAW_ENGINES.dino(ctx, w, h);
  },
  fairy: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    // Wings
    ellipse(ctx, w * 0.29, h * 0.48, w * 0.15, h * 0.12, -0.35, true);
    ellipse(ctx, w * 0.71, h * 0.48, w * 0.15, h * 0.12, 0.35, true);
    ellipse(ctx, w * 0.33, h * 0.65, w * 0.11, h * 0.09, 0.3, true);
    ellipse(ctx, w * 0.67, h * 0.65, w * 0.11, h * 0.09, -0.3, true);
    // Dress triangle
    ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.46); ctx.lineTo(w * 0.69, h * 0.82); ctx.lineTo(w * 0.31, h * 0.82); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    // Magic wand
    ctx.beginPath(); ctx.moveTo(w * 0.66, h * 0.56); ctx.lineTo(w * 0.8, h * 0.36); ctx.stroke();
    drawStar5(ctx, w * 0.81, h * 0.34, w * 0.055);
    circle(ctx, w * 0.5, h * 0.33, w * 0.16, true);
    cuteFace(ctx, w * 0.5, h * 0.33, w * 0.22);
    drawHeart(ctx, w * 0.5, h * 0.65, w * 0.05);
  },
  crown: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ctx.beginPath(); ctx.moveTo(w * 0.16, h * 0.72); ctx.lineTo(w * 0.19, h * 0.31); ctx.lineTo(w * 0.36, h * 0.52); ctx.lineTo(w * 0.5, h * 0.24); ctx.lineTo(w * 0.64, h * 0.52); ctx.lineTo(w * 0.81, h * 0.31); ctx.lineTo(w * 0.84, h * 0.72); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    circle(ctx, w * 0.19, h * 0.29, w * 0.04, true);
    circle(ctx, w * 0.5, h * 0.21, w * 0.048, true);
    circle(ctx, w * 0.81, h * 0.29, w * 0.04, true);
    drawHeart(ctx, w * 0.5, h * 0.57, w * 0.055);
    circle(ctx, w * 0.31, h * 0.61, w * 0.036, true);
    circle(ctx, w * 0.69, h * 0.61, w * 0.036, true);
  },
  bottle: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.42, h * 0.19, w * 0.16, h * 0.1, 10, true);
    roundedBox(ctx, w * 0.38, h * 0.27, w * 0.24, h * 0.13, 12, true);
    circle(ctx, w * 0.5, h * 0.59, w * 0.26, true);
    ctx.beginPath(); ctx.moveTo(w * 0.26, h * 0.59); ctx.quadraticCurveTo(w * 0.5, h * 0.52, w * 0.74, h * 0.59); ctx.stroke();
    drawHeart(ctx, w * 0.5, h * 0.67, w * 0.068);
    drawStar5(ctx, w * 0.5, h * 0.47, w * 0.045);
  },
  chest: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.18, h * 0.31, w * 0.64, h * 0.22, 24, true);
    roundedBox(ctx, w * 0.16, h * 0.49, w * 0.68, h * 0.3, 16, true);
    roundedBox(ctx, w * 0.43, h * 0.44, w * 0.14, h * 0.15, 10, true);
    circle(ctx, w * 0.5, h * 0.51, w * 0.028, true);
    drawStar5(ctx, w * 0.32, h * 0.22, w * 0.045);
    drawStar5(ctx, w * 0.68, h * 0.22, w * 0.045);
  },

  // === SWEET TREATS ===
  cake: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.5, h * 0.85, w * 0.38, h * 0.065, 0, true);
    roundedBox(ctx, w * 0.22, h * 0.58, w * 0.56, h * 0.24, 18, true);
    roundedBox(ctx, w * 0.3, h * 0.38, w * 0.4, h * 0.2, 16, true);
    for (let i = 0; i < 3; i++) {
      const cx = w * (0.39 + i * 0.11);
      roundedBox(ctx, cx - w * 0.022, h * 0.23, w * 0.044, h * 0.15, 8, true);
      ellipse(ctx, cx, h * 0.18, w * 0.026, h * 0.042, 0, true);
    }
    cuteFace(ctx, w * 0.5, h * 0.7, w * 0.24);
  },
  icecream: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ctx.beginPath(); ctx.moveTo(w * 0.33, h * 0.53); ctx.lineTo(w * 0.5, h * 0.88); ctx.lineTo(w * 0.67, h * 0.53); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w * 0.39, h * 0.64); ctx.lineTo(w * 0.61, h * 0.64); ctx.moveTo(w * 0.43, h * 0.74); ctx.lineTo(w * 0.57, h * 0.74); ctx.stroke();
    circle(ctx, w * 0.5, h * 0.43, w * 0.18, true);
    circle(ctx, w * 0.5, h * 0.26, w * 0.12, true);
    circle(ctx, w * 0.5, h * 0.13, w * 0.048, true);
    cuteFace(ctx, w * 0.5, h * 0.44, w * 0.21);
  },
  fruit: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.59, h * 0.21, w * 0.11, h * 0.05, -0.4, true);
    ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.29); ctx.lineTo(w * 0.5, h * 0.16); ctx.stroke();
    circle(ctx, w * 0.5, h * 0.54, w * 0.27, true);
    cuteFace(ctx, w * 0.5, h * 0.54, w * 0.3);
  },
  donut: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    circle(ctx, w * 0.5, h * 0.5, w * 0.3, true);
    circle(ctx, w * 0.5, h * 0.5, w * 0.11, true);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      roundedBox(ctx, w * 0.5 + Math.cos(a) * w * 0.21 - w * 0.03, h * 0.5 + Math.sin(a) * h * 0.21 - h * 0.015, w * 0.06, h * 0.025, 6, true);
    }
  },
  candy: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.47, h * 0.58, w * 0.06, h * 0.29, 8, true);
    circle(ctx, w * 0.5, h * 0.41, w * 0.23, true);
    circle(ctx, w * 0.5, h * 0.41, w * 0.15, true);
    circle(ctx, w * 0.5, h * 0.41, w * 0.075, true);
    cuteFace(ctx, w * 0.5, h * 0.41, w * 0.22);
  },

  // === SPACE ===
  planet: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.5, h * 0.5, w * 0.41, h * 0.11, -0.25, true);
    circle(ctx, w * 0.5, h * 0.5, w * 0.23, true);
    cuteFace(ctx, w * 0.5, h * 0.49, w * 0.26);
  },
  astronaut: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.31, h * 0.52, w * 0.38, h * 0.31, 24, true);
    circle(ctx, w * 0.5, h * 0.33, w * 0.2, true);
    roundedBox(ctx, w * 0.36, h * 0.22, w * 0.28, h * 0.2, 22, true);
    cuteFace(ctx, w * 0.5, h * 0.32, w * 0.2);
    roundedBox(ctx, w * 0.41, h * 0.61, w * 0.18, h * 0.11, 10, true);
  },
  ufo: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.49, w * 0.19, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    cuteFace(ctx, w * 0.5, h * 0.41, w * 0.21);
    ellipse(ctx, w * 0.5, h * 0.55, w * 0.38, h * 0.11, 0, true);
    for (let i = -2; i <= 2; i++) circle(ctx, w * 0.5 + i * w * 0.12, h * 0.56, w * 0.028, true);
  },
  moon: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ctx.beginPath(); ctx.arc(w * 0.52, h * 0.49, w * 0.28, 0.55, Math.PI * 1.45, false); ctx.quadraticCurveTo(w * 0.44, h * 0.49, w * 0.76, h * 0.64); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    drawStar5(ctx, w * 0.69, h * 0.38, w * 0.08);
    cuteFace(ctx, w * 0.39, h * 0.49, w * 0.17);
  },
  sun: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    drawSmilingSun(ctx, w * 0.5, h * 0.5, w * 0.22);
  },
  comet: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ctx.beginPath(); ctx.moveTo(w * 0.58, h * 0.35); ctx.lineTo(w * 0.16, h * 0.72); ctx.lineTo(w * 0.46, h * 0.66); ctx.lineTo(w * 0.3, h * 0.84); ctx.lineTo(w * 0.67, h * 0.54); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    drawStar5(ctx, w * 0.67, h * 0.38, w * 0.18);
  },
  station: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.12, h * 0.37, w * 0.22, h * 0.26, 10, true);
    roundedBox(ctx, w * 0.66, h * 0.37, w * 0.22, h * 0.26, 10, true);
    roundedBox(ctx, w * 0.36, h * 0.41, w * 0.28, h * 0.18, 22, true);
    circle(ctx, w * 0.5, h * 0.5, w * 0.06, true);
  },
  rover: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.26, h * 0.42, w * 0.48, h * 0.22, 16, true);
    roundedBox(ctx, w * 0.56, h * 0.25, w * 0.12, h * 0.17, 8, true);
    circle(ctx, w * 0.62, h * 0.31, w * 0.036, true);
    circle(ctx, w * 0.28, h * 0.71, w * 0.09, true);
    circle(ctx, w * 0.5, h * 0.71, w * 0.09, true);
    circle(ctx, w * 0.72, h * 0.71, w * 0.09, true);
  },

  // === GARDEN & FLORA ===
  sunflower: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.54); ctx.lineTo(w * 0.5, h * 0.87); ctx.stroke();
    ellipse(ctx, w * 0.35, h * 0.7, w * 0.12, h * 0.06, -0.35, true);
    ellipse(ctx, w * 0.65, h * 0.73, w * 0.12, h * 0.06, 0.35, true);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      ellipse(ctx, w * 0.5 + Math.cos(a) * w * 0.22, h * 0.4 + Math.sin(a) * h * 0.22, w * 0.075, h * 0.045, a, true);
    }
    circle(ctx, w * 0.5, h * 0.4, w * 0.16, true);
    cuteFace(ctx, w * 0.5, h * 0.4, w * 0.2);
  },
  rose: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.53); ctx.lineTo(w * 0.5, h * 0.87); ctx.stroke();
    ellipse(ctx, w * 0.36, h * 0.69, w * 0.11, h * 0.055, -0.4, true);
    ellipse(ctx, w * 0.64, h * 0.69, w * 0.11, h * 0.055, 0.4, true);
    circle(ctx, w * 0.5, h * 0.39, w * 0.22, true);
    circle(ctx, w * 0.5, h * 0.39, w * 0.15, true);
    circle(ctx, w * 0.5, h * 0.39, w * 0.085, true);
  },
  rainbow: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.66, w * (0.37 - i * 0.055), Math.PI, 0); ctx.stroke();
    }
    drawCloud(ctx, w * 0.2, h * 0.68, w * 0.12);
    drawCloud(ctx, w * 0.8, h * 0.68, w * 0.12);
  },
  mushroom: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.36, h * 0.49, w * 0.28, h * 0.34, 24, true);
    roundedBox(ctx, w * 0.44, h * 0.66, w * 0.12, h * 0.17, 16, true);
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.52, w * 0.31, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    circle(ctx, w * 0.36, h * 0.39, w * 0.052, true);
    circle(ctx, w * 0.53, h * 0.33, w * 0.062, true);
    circle(ctx, w * 0.68, h * 0.42, w * 0.045, true);
  },
  cactus: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.25, h * 0.39, w * 0.13, h * 0.2, 22, true);
    roundedBox(ctx, w * 0.62, h * 0.34, w * 0.13, h * 0.21, 22, true);
    roundedBox(ctx, w * 0.39, h * 0.22, w * 0.22, h * 0.44, 48, true);
    cuteFace(ctx, w * 0.5, h * 0.41, w * 0.2);
    roundedBox(ctx, w * 0.33, h * 0.63, w * 0.34, h * 0.22, 16, true);
    roundedBox(ctx, w * 0.3, h * 0.61, w * 0.4, h * 0.07, 10, true);
  },
  bug: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    // Cute cartoon butterfly / garden bug
    ellipse(ctx, w * 0.28, h * 0.4, w * 0.18, h * 0.16, -0.35, true);
    ellipse(ctx, w * 0.72, h * 0.4, w * 0.18, h * 0.16, 0.35, true);
    ellipse(ctx, w * 0.32, h * 0.64, w * 0.14, h * 0.13, 0.3, true);
    ellipse(ctx, w * 0.68, h * 0.64, w * 0.14, h * 0.13, -0.3, true);
    circle(ctx, w * 0.27, h * 0.4, w * 0.055, true);
    circle(ctx, w * 0.73, h * 0.4, w * 0.055, true);
    ellipse(ctx, w * 0.5, h * 0.54, w * 0.068, h * 0.2, 0, true);
    circle(ctx, w * 0.5, h * 0.31, w * 0.095, true);
    cuteFace(ctx, w * 0.5, h * 0.31, w * 0.13);
  },
  tree: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.42, h * 0.54, w * 0.16, h * 0.32, 12, true);
    circle(ctx, w * 0.34, h * 0.47, w * 0.17, true);
    circle(ctx, w * 0.66, h * 0.47, w * 0.17, true);
    circle(ctx, w * 0.5, h * 0.34, w * 0.21, true);
    circle(ctx, w * 0.4, h * 0.4, w * 0.04, true);
    circle(ctx, w * 0.6, h * 0.44, w * 0.04, true);
    circle(ctx, w * 0.5, h * 0.3, w * 0.04, true);
  },

  // === BIRDS & FARM ===
  chick: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.5, h * 0.64, w * 0.24, h * 0.19, 0, true);
    circle(ctx, w * 0.5, h * 0.4, w * 0.19, true);
    cuteFace(ctx, w * 0.5, h * 0.38, w * 0.24);
    ctx.beginPath(); ctx.moveTo(w * 0.46, h * 0.44); ctx.lineTo(w * 0.54, h * 0.44); ctx.lineTo(w * 0.5, h * 0.51); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    // Cracked eggshell bottom
    ctx.beginPath(); ctx.moveTo(w * 0.25, h * 0.69); ctx.lineTo(w * 0.35, h * 0.62); ctx.lineTo(w * 0.45, h * 0.69); ctx.lineTo(w * 0.55, h * 0.62); ctx.lineTo(w * 0.65, h * 0.69); ctx.lineTo(w * 0.75, h * 0.62); ctx.lineTo(w * 0.71, h * 0.87); ctx.lineTo(w * 0.29, h * 0.87); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
  },
  rooster: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    // Big fan tail
    for (let i = 0; i < 4; i++) ellipse(ctx, w * 0.28, h * (0.4 + i * 0.08), w * 0.16, h * 0.055, -0.6 + i * 0.3, true);
    ellipse(ctx, w * 0.53, h * 0.62, w * 0.21, h * 0.17, 0, true);
    circle(ctx, w * 0.61, h * 0.35, w * 0.14, true);
    circle(ctx, w * 0.58, h * 0.19, w * 0.045, true);
    circle(ctx, w * 0.65, h * 0.2, w * 0.045, true);
    filledEye(ctx, w * 0.64, h * 0.33, w * 0.022);
    ctx.beginPath(); ctx.moveTo(w * 0.73, h * 0.33); ctx.lineTo(w * 0.85, h * 0.37); ctx.lineTo(w * 0.73, h * 0.41); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
  },
  hen: (ctx, w, h) => {
    DRAW_ENGINES.rooster(ctx, w, h);
    setInk(ctx, w, h, 7);
    ellipse(ctx, w * 0.53, h * 0.78, w * 0.29, h * 0.09, 0, true);
  },
  duck: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.48, h * 0.65, w * 0.27, h * 0.17, 0, true);
    ellipse(ctx, w * 0.45, h * 0.63, w * 0.13, h * 0.08, -0.1, true);
    circle(ctx, w * 0.6, h * 0.37, w * 0.15, true);
    ellipse(ctx, w * 0.76, h * 0.4, w * 0.095, h * 0.042, 0.1, true);
    filledEye(ctx, w * 0.64, h * 0.35, w * 0.022);
  },
  owl: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.5, h * 0.58, w * 0.26, h * 0.27, 0, true);
    ellipse(ctx, w * 0.24, h * 0.57, w * 0.085, h * 0.16, 0.25, true);
    ellipse(ctx, w * 0.76, h * 0.57, w * 0.085, h * 0.16, -0.25, true);
    circle(ctx, w * 0.4, h * 0.42, w * 0.09, true);
    circle(ctx, w * 0.6, h * 0.42, w * 0.09, true);
    filledEye(ctx, w * 0.4, h * 0.42, w * 0.036);
    filledEye(ctx, w * 0.6, h * 0.42, w * 0.036);
    ctx.beginPath(); ctx.moveTo(w * 0.46, h * 0.49); ctx.lineTo(w * 0.54, h * 0.49); ctx.lineTo(w * 0.5, h * 0.56); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    ellipse(ctx, w * 0.5, h * 0.7, w * 0.16, h * 0.12, 0, true);
  },
  peacock: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    // Gorgeous fan feathers
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i * Math.PI) / 8;
      ellipse(ctx, w * 0.5 + Math.cos(a) * w * 0.22, h * 0.53 + Math.sin(a) * h * 0.24, w * 0.13, h * 0.055, a, true);
      circle(ctx, w * 0.5 + Math.cos(a) * w * 0.3, h * 0.53 + Math.sin(a) * h * 0.31, w * 0.035, true);
    }
    ellipse(ctx, w * 0.5, h * 0.67, w * 0.13, h * 0.18, 0, true);
    circle(ctx, w * 0.5, h * 0.43, w * 0.1, true);
    cuteFace(ctx, w * 0.5, h * 0.43, w * 0.13);
  },
  parrot: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.48, h * 0.56, w * 0.18, h * 0.26, 0.1, true);
    ellipse(ctx, w * 0.37, h * 0.58, w * 0.1, h * 0.17, 0.25, true);
    circle(ctx, w * 0.5, h * 0.3, w * 0.15, true);
    ctx.beginPath(); ctx.moveTo(w * 0.62, h * 0.28); ctx.quadraticCurveTo(w * 0.8, h * 0.3, w * 0.72, h * 0.44); ctx.lineTo(w * 0.6, h * 0.37); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    filledEye(ctx, w * 0.54, h * 0.29, w * 0.024);
  },
  flamingo: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ctx.beginPath(); ctx.moveTo(w * 0.46, h * 0.69); ctx.lineTo(w * 0.46, h * 0.88); ctx.moveTo(w * 0.55, h * 0.69); ctx.lineTo(w * 0.64, h * 0.76); ctx.lineTo(w * 0.55, h * 0.82); ctx.stroke();
    ellipse(ctx, w * 0.5, h * 0.57, w * 0.21, h * 0.14, 0, true);
    ctx.beginPath(); ctx.moveTo(w * 0.6, h * 0.48); ctx.bezierCurveTo(w * 0.64, h * 0.3, w * 0.46, h * 0.22, w * 0.52, h * 0.24); ctx.stroke();
    circle(ctx, w * 0.55, h * 0.25, w * 0.09, true);
    ctx.beginPath(); ctx.moveTo(w * 0.62, h * 0.25); ctx.lineTo(w * 0.74, h * 0.32); ctx.lineTo(w * 0.62, h * 0.31); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    filledEye(ctx, w * 0.58, h * 0.24, w * 0.018);
  },
  penguin: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    ellipse(ctx, w * 0.28, h * 0.61, w * 0.085, h * 0.16, 0.35, true);
    ellipse(ctx, w * 0.72, h * 0.61, w * 0.085, h * 0.16, -0.35, true);
    ellipse(ctx, w * 0.5, h * 0.56, w * 0.25, h * 0.3, 0, true);
    ellipse(ctx, w * 0.5, h * 0.62, w * 0.17, h * 0.21, 0, true);
    ellipse(ctx, w * 0.39, h * 0.87, w * 0.085, h * 0.045, 0, true);
    ellipse(ctx, w * 0.61, h * 0.87, w * 0.085, h * 0.045, 0, true);
    cuteFace(ctx, w * 0.5, h * 0.39, w * 0.24);
    ctx.beginPath(); ctx.moveTo(w * 0.45, h * 0.45); ctx.lineTo(w * 0.55, h * 0.45); ctx.lineTo(w * 0.5, h * 0.51); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
  },
  farm: (ctx, w, h) => {
    setInk(ctx, w, h, 8.5);
    roundedBox(ctx, w * 0.68, h * 0.34, w * 0.17, h * 0.52, 16, true);
    roundedBox(ctx, w * 0.17, h * 0.48, w * 0.53, h * 0.38, 12, true);
    ctx.beginPath(); ctx.moveTo(w * 0.14, h * 0.49); ctx.lineTo(w * 0.435, h * 0.24); ctx.lineTo(w * 0.73, h * 0.49); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
    roundedBox(ctx, w * 0.32, h * 0.61, w * 0.23, h * 0.25, 8, true);
    ctx.beginPath(); ctx.moveTo(w * 0.32, h * 0.61); ctx.lineTo(w * 0.55, h * 0.86); ctx.moveTo(w * 0.55, h * 0.61); ctx.lineTo(w * 0.32, h * 0.86); ctx.stroke();
  },
};

function renderPageWithScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  category: ColoringPageData['category'],
  type: string,
  seed: number,
  fallback: string
) {
  ctx.save();
  drawCartoonSceneBackdrop(ctx, w, h, category, seed);
  const drawFn = DRAW_ENGINES[type] || DRAW_ENGINES[fallback];
  drawFn(ctx, w, h);
  drawVariationProp(ctx, w, h, seed);
  ctx.restore();
}

// Builder function to build the complete 265 distinct printed-style cartoon pages
function buildAll265Pages(): ColoringPageData[] {
  const list: ColoringPageData[] = [];

  // 1. Animals (42)
  ANIMAL_ITEMS.forEach((item, i) => {
    list.push({
      id: `animal_${i + 1}_${item.id}`,
      title: item.title,
      category: 'animals',
      character: item.id,
      icon: item.icon,
      difficulty: i < 15 ? 'easy' : i < 30 ? 'medium' : 'hard',
      description: `Cute cartoon ${item.title} coloring book page with friendly meadow scene.`,
      renderOutline: (ctx, w, h) => renderPageWithScene(ctx, w, h, 'animals', item.type, i + 1, 'elephant'),
    });
  });

  // 2. Vehicles (36)
  VEHICLE_ITEMS.forEach((item, i) => {
    list.push({
      id: `veh_${i + 1}_${item.id}`,
      title: item.title,
      category: 'vehicles',
      character: item.id,
      icon: item.icon,
      difficulty: i < 15 ? 'easy' : i < 28 ? 'medium' : 'hard',
      description: `Printed-style cartoon ${item.title} coloring page with bold clean outlines.`,
      renderOutline: (ctx, w, h) => renderPageWithScene(ctx, w, h, 'vehicles', item.type, i + 43, 'car'),
    });
  });

  // 3. Ocean (36)
  OCEAN_ITEMS.forEach((item, i) => {
    list.push({
      id: `ocean_${i + 1}_${item.id}`,
      title: item.title,
      category: 'ocean',
      character: item.id,
      icon: item.icon,
      difficulty: i < 15 ? 'easy' : 'medium',
      description: `Undersea cartoon ${item.title} coloring page with bubbles and waving seaweed.`,
      renderOutline: (ctx, w, h) => renderPageWithScene(ctx, w, h, 'ocean', item.type, i + 79, 'dolphin'),
    });
  });

  // 4. Fantasy (36)
  FANTASY_ITEMS.forEach((item, i) => {
    list.push({
      id: `fan_${i + 1}_${item.id}`,
      title: item.title,
      category: 'fantasy',
      character: item.id,
      icon: item.icon,
      difficulty: 'medium',
      description: `Magical cartoon ${item.title} coloring page with clouds, stars, and hearts.`,
      renderOutline: (ctx, w, h) => renderPageWithScene(ctx, w, h, 'fantasy', item.type, i + 115, 'castle'),
    });
  });

  // 5. Food & Treats (32)
  FOOD_ITEMS.forEach((item, i) => {
    list.push({
      id: `food_${i + 1}_${item.id}`,
      title: item.title,
      category: 'food',
      character: item.id,
      icon: item.icon,
      difficulty: 'easy',
      description: `Kawaii cartoon ${item.title} coloring page with sparkles and sweet hearts.`,
      renderOutline: (ctx, w, h) => renderPageWithScene(ctx, w, h, 'food', item.type, i + 151, 'cake'),
    });
  });

  // 6. Space (32)
  SPACE_ITEMS.forEach((item, i) => {
    list.push({
      id: `space_${i + 1}_${item.id}`,
      title: item.title,
      category: 'space',
      character: item.id,
      icon: item.icon,
      difficulty: 'medium',
      description: `Outer space cartoon ${item.title} coloring page with stars and ringed planets.`,
      renderOutline: (ctx, w, h) => renderPageWithScene(ctx, w, h, 'space', item.type, i + 183, 'planet'),
    });
  });

  // 7. Nature (32)
  NATURE_ITEMS.forEach((item, i) => {
    list.push({
      id: `nat_${i + 1}_${item.id}`,
      title: item.title,
      category: 'nature',
      character: item.id,
      icon: item.icon,
      difficulty: 'easy',
      description: `Sunny garden cartoon ${item.title} coloring page with daisies and clouds.`,
      renderOutline: (ctx, w, h) => renderPageWithScene(ctx, w, h, 'nature', item.type, i + 215, 'sunflower'),
    });
  });

  // 8. Birds & Farm (19)
  BIRD_FARM_ITEMS.forEach((item, i) => {
    list.push({
      id: `bird_${i + 1}_${item.id}`,
      title: item.title,
      category: 'birds',
      character: item.id,
      icon: item.icon,
      difficulty: 'easy',
      description: `Cheerful farm cartoon ${item.title} coloring page with clouds and daisies.`,
      renderOutline: (ctx, w, h) => renderPageWithScene(ctx, w, h, 'birds', item.type, i + 247, 'chick'),
    });
  });

  return list;
}

export const ALL_265_COLORING_PAGES: ColoringPageData[] = buildAll265Pages();
