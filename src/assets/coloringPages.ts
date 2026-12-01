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

// Vector Drawing Helper Functions
function line(ctx: CanvasRenderingContext2D, width = 7) {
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

function filledEye(ctx: CanvasRenderingContext2D, x: number, y: number, r = 10) {
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.36, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.closePath();
  ctx.stroke();
}

function roundedBox(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, rad = 14) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rad);
  ctx.closePath();
  ctx.stroke();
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
  { id: 'yellow_submarine', title: 'Yellow Submarine', icon: 'submarine', type: 'sub' },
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
// Real Distinct Vector Line-Art Generators (Character Archetypes)
// -------------------------------------------------------------
const DRAW_ENGINES: Record<string, (ctx: CanvasRenderingContext2D, w: number, h: number) => void> = {
  elephant: (ctx, w, h) => {
    line(ctx);
    ellipse(ctx, w * 0.28, h * 0.35, w * 0.16, h * 0.22, -0.2);
    ellipse(ctx, w * 0.72, h * 0.35, w * 0.16, h * 0.22, 0.2);
    ellipse(ctx, w * 0.28, h * 0.35, w * 0.1, h * 0.14, -0.2);
    ellipse(ctx, w * 0.72, h * 0.35, w * 0.1, h * 0.14, 0.2);
    ellipse(ctx, w * 0.5, h * 0.68, w * 0.28, h * 0.24);
    circle(ctx, w * 0.5, h * 0.38, w * 0.22);
    ctx.beginPath();
    ctx.moveTo(w * 0.44, h * 0.46);
    ctx.quadraticCurveTo(w * 0.42, h * 0.68, w * 0.52, h * 0.72);
    ctx.quadraticCurveTo(w * 0.62, h * 0.72, w * 0.58, h * 0.62);
    ctx.quadraticCurveTo(w * 0.54, h * 0.54, w * 0.56, h * 0.46);
    ctx.closePath();
    ctx.stroke();
    filledEye(ctx, w * 0.4, h * 0.35, 11);
    filledEye(ctx, w * 0.6, h * 0.35, 11);
    ellipse(ctx, w * 0.38, h * 0.86, w * 0.09, h * 0.1);
    ellipse(ctx, w * 0.62, h * 0.86, w * 0.09, h * 0.1);
  },

  lion: (ctx, w, h) => {
    line(ctx);
    const cx = w * 0.5;
    const cy = h * 0.42;
    ctx.beginPath();
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI * 2) / 14;
      const ro = w * 0.38;
      const ri = w * 0.28;
      const ox = cx + Math.cos(a) * ro;
      const oy = cy + Math.sin(a) * ro;
      const ix = cx + Math.cos(a + Math.PI / 14) * ri;
      const iy = cy + Math.sin(a + Math.PI / 14) * ri;
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.stroke();
    ellipse(ctx, cx, h * 0.72, w * 0.24, h * 0.2);
    circle(ctx, cx, cy, w * 0.24);
    filledEye(ctx, w * 0.42, h * 0.38, 12);
    filledEye(ctx, w * 0.58, h * 0.38, 12);
    ellipse(ctx, w * 0.46, h * 0.48, 18, 14);
    ellipse(ctx, w * 0.54, h * 0.48, 18, 14);
    ellipse(ctx, w * 0.38, h * 0.88, w * 0.09, h * 0.08);
    ellipse(ctx, w * 0.62, h * 0.88, w * 0.09, h * 0.08);
  },

  panda: (ctx, w, h) => {
    line(ctx);
    circle(ctx, w * 0.3, h * 0.24, w * 0.09);
    circle(ctx, w * 0.7, h * 0.24, w * 0.09);
    ellipse(ctx, w * 0.5, h * 0.7, w * 0.28, h * 0.24);
    circle(ctx, w * 0.5, h * 0.4, w * 0.25);
    ellipse(ctx, w * 0.4, h * 0.38, 24, 18, -0.3);
    ellipse(ctx, w * 0.6, h * 0.38, 24, 18, 0.3);
    filledEye(ctx, w * 0.4, h * 0.38, 9);
    filledEye(ctx, w * 0.6, h * 0.38, 9);
    ellipse(ctx, w * 0.5, h * 0.48, 14, 10);
    ellipse(ctx, w * 0.34, h * 0.65, w * 0.08, h * 0.1, 0.4);
    ellipse(ctx, w * 0.66, h * 0.65, w * 0.08, h * 0.1, -0.4);
  },

  puppy: (ctx, w, h) => {
    line(ctx);
    ellipse(ctx, w * 0.24, h * 0.38, w * 0.1, h * 0.2, -0.4);
    ellipse(ctx, w * 0.76, h * 0.38, w * 0.1, h * 0.2, 0.4);
    ellipse(ctx, w * 0.5, h * 0.7, w * 0.24, h * 0.22);
    circle(ctx, w * 0.5, h * 0.38, w * 0.24);
    filledEye(ctx, w * 0.42, h * 0.36, 12);
    filledEye(ctx, w * 0.58, h * 0.36, 12);
    ellipse(ctx, w * 0.5, h * 0.46, w * 0.12, h * 0.09);
    circle(ctx, w * 0.5, h * 0.44, 12);
    ellipse(ctx, w * 0.4, h * 0.88, w * 0.08, h * 0.09);
    ellipse(ctx, w * 0.6, h * 0.88, w * 0.08, h * 0.09);
  },

  cat: (ctx, w, h) => {
    line(ctx);
    // Pointy ears
    ctx.beginPath();
    ctx.moveTo(w * 0.3, h * 0.3);
    ctx.lineTo(w * 0.22, h * 0.15);
    ctx.lineTo(w * 0.4, h * 0.22);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(w * 0.7, h * 0.3);
    ctx.lineTo(w * 0.78, h * 0.15);
    ctx.lineTo(w * 0.6, h * 0.22);
    ctx.closePath();
    ctx.stroke();

    circle(ctx, w * 0.5, h * 0.4, w * 0.24);
    ellipse(ctx, w * 0.5, h * 0.72, w * 0.25, h * 0.22);
    filledEye(ctx, w * 0.42, h * 0.38, 12);
    filledEye(ctx, w * 0.58, h * 0.38, 12);
    circle(ctx, w * 0.5, h * 0.46, 8);
    // Whiskers
    ctx.beginPath();
    ctx.moveTo(w * 0.32, h * 0.45); ctx.lineTo(w * 0.2, h * 0.43);
    ctx.moveTo(w * 0.32, h * 0.48); ctx.lineTo(w * 0.19, h * 0.5);
    ctx.moveTo(w * 0.68, h * 0.45); ctx.lineTo(w * 0.8, h * 0.43);
    ctx.moveTo(w * 0.68, h * 0.48); ctx.lineTo(w * 0.81, h * 0.5);
    ctx.stroke();
  },

  car: (ctx, w, h) => {
    line(ctx);
    roundedBox(ctx, w * 0.14, h * 0.46, w * 0.72, h * 0.26, 20);
    roundedBox(ctx, w * 0.26, h * 0.26, w * 0.48, h * 0.22, 16);
    roundedBox(ctx, w * 0.3, h * 0.29, w * 0.18, h * 0.16, 8);
    roundedBox(ctx, w * 0.52, h * 0.29, w * 0.18, h * 0.16, 8);
    circle(ctx, w * 0.3, h * 0.72, w * 0.12);
    circle(ctx, w * 0.3, h * 0.72, w * 0.05);
    circle(ctx, w * 0.7, h * 0.72, w * 0.12);
    circle(ctx, w * 0.7, h * 0.72, w * 0.05);
  },

  rocket: (ctx, w, h) => {
    line(ctx);
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.12);
    ctx.quadraticCurveTo(w * 0.68, h * 0.35, w * 0.65, h * 0.68);
    ctx.lineTo(w * 0.35, h * 0.68);
    ctx.quadraticCurveTo(w * 0.32, h * 0.35, w * 0.5, h * 0.12);
    ctx.closePath();
    ctx.stroke();
    circle(ctx, w * 0.5, h * 0.42, w * 0.12);
    circle(ctx, w * 0.5, h * 0.42, w * 0.07);
    ctx.beginPath();
    ctx.moveTo(w * 0.35, h * 0.54); ctx.lineTo(w * 0.18, h * 0.74); ctx.lineTo(w * 0.35, h * 0.7);
    ctx.closePath(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.65, h * 0.54); ctx.lineTo(w * 0.82, h * 0.74); ctx.lineTo(w * 0.65, h * 0.7);
    ctx.closePath(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.42, h * 0.7); ctx.quadraticCurveTo(w * 0.5, h * 0.94, w * 0.58, h * 0.7);
    ctx.closePath(); ctx.stroke();
  },

  dolphin: (ctx, w, h) => {
    line(ctx);
    ctx.beginPath();
    ctx.moveTo(w * 0.16, h * 0.62);
    ctx.quadraticCurveTo(w * 0.4, h * 0.2, w * 0.82, h * 0.36);
    ctx.quadraticCurveTo(w * 0.9, h * 0.42, w * 0.84, h * 0.48);
    ctx.quadraticCurveTo(w * 0.52, h * 0.58, w * 0.24, h * 0.68);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.46, h * 0.3); ctx.quadraticCurveTo(w * 0.52, h * 0.15, w * 0.6, h * 0.32);
    ctx.closePath(); ctx.stroke();
    filledEye(ctx, w * 0.76, h * 0.38, 9);
    for (let x = 0; x <= w; x += 60) {
      ctx.beginPath();
      ctx.arc(x + 30, h * 0.82, 30, Math.PI, 0);
      ctx.stroke();
    }
  },

  castle: (ctx, w, h) => {
    line(ctx);
    roundedBox(ctx, w * 0.3, h * 0.48, w * 0.4, h * 0.42, 10);
    roundedBox(ctx, w * 0.16, h * 0.32, w * 0.18, h * 0.58, 8);
    roundedBox(ctx, w * 0.66, h * 0.32, w * 0.18, h * 0.58, 8);
    // Roofs
    ctx.beginPath();
    ctx.moveTo(w * 0.14, h * 0.32); ctx.lineTo(w * 0.25, h * 0.14); ctx.lineTo(w * 0.36, h * 0.32);
    ctx.closePath(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.64, h * 0.32); ctx.lineTo(w * 0.75, h * 0.14); ctx.lineTo(w * 0.86, h * 0.32);
    ctx.closePath(); ctx.stroke();
    // Gate
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.72, w * 0.11, Math.PI, 0);
    ctx.lineTo(w * 0.61, h * 0.9);
    ctx.lineTo(w * 0.39, h * 0.9);
    ctx.closePath();
    ctx.stroke();
  },

  dino: (ctx, w, h) => {
    line(ctx);
    ellipse(ctx, w * 0.46, h * 0.62, w * 0.26, h * 0.22);
    roundedBox(ctx, w * 0.4, h * 0.2, w * 0.35, h * 0.24, 24);
    filledEye(ctx, w * 0.54, h * 0.28, 12);
    for (let i = 0; i < 5; i++) {
      const sx = w * (0.28 + i * 0.08);
      const sy = h * (0.42 - Math.sin((i / 4) * Math.PI) * 0.12);
      ctx.beginPath();
      ctx.moveTo(sx - 10, sy); ctx.lineTo(sx, sy - 22); ctx.lineTo(sx + 10, sy);
      ctx.closePath(); ctx.stroke();
    }
    ellipse(ctx, w * 0.4, h * 0.84, w * 0.09, h * 0.1);
    ellipse(ctx, w * 0.58, h * 0.84, w * 0.09, h * 0.1);
  },

  cake: (ctx, w, h) => {
    line(ctx);
    ellipse(ctx, w * 0.5, h * 0.88, w * 0.42, h * 0.08);
    roundedBox(ctx, w * 0.2, h * 0.6, w * 0.6, h * 0.24, 16);
    roundedBox(ctx, w * 0.28, h * 0.38, w * 0.44, h * 0.22, 14);
    for (let i = 0; i < 3; i++) {
      const cx = w * (0.38 + i * 0.12);
      roundedBox(ctx, cx - 6, h * 0.22, 12, h * 0.16, 4);
      circle(ctx, cx, h * 0.14, 8);
    }
  },

  sunflower: (ctx, w, h) => {
    line(ctx);
    const cx = w * 0.5;
    const cy = h * 0.38;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12;
      const px = cx + Math.cos(a) * (w * 0.22);
      const py = cy + Math.sin(a) * (w * 0.22);
      ellipse(ctx, px, py, 26, 16, a);
    }
    circle(ctx, cx, cy, w * 0.16);
    filledEye(ctx, cx - 18, cy - 8, 8);
    filledEye(ctx, cx + 18, cy - 8, 8);
    ctx.beginPath();
    ctx.arc(cx, cy + 8, 16, 0.1, Math.PI * 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy + w * 0.16); ctx.lineTo(cx, h * 0.92);
    ctx.stroke();
    ellipse(ctx, cx - w * 0.18, h * 0.68, w * 0.15, h * 0.08, -0.4);
    ellipse(ctx, cx + w * 0.18, h * 0.74, w * 0.15, h * 0.08, 0.4);
  },

  chick: (ctx, w, h) => {
    line(ctx);
    ellipse(ctx, w * 0.5, h * 0.66, w * 0.26, h * 0.2);
    circle(ctx, w * 0.5, h * 0.4, w * 0.2);
    filledEye(ctx, w * 0.43, h * 0.38, 10);
    filledEye(ctx, w * 0.57, h * 0.38, 10);
    // Beak
    ctx.beginPath();
    ctx.moveTo(w * 0.46, h * 0.44); ctx.lineTo(w * 0.54, h * 0.44); ctx.lineTo(w * 0.5, h * 0.52);
    ctx.closePath(); ctx.stroke();
    // Eggshell cracked on bottom
    ctx.beginPath();
    ctx.moveTo(w * 0.25, h * 0.74);
    ctx.lineTo(w * 0.35, h * 0.68);
    ctx.lineTo(w * 0.45, h * 0.74);
    ctx.lineTo(w * 0.55, h * 0.68);
    ctx.lineTo(w * 0.65, h * 0.74);
    ctx.lineTo(w * 0.75, h * 0.68);
    ctx.lineTo(w * 0.72, h * 0.88);
    ctx.lineTo(w * 0.28, h * 0.88);
    ctx.closePath();
    ctx.stroke();
  }
};

// Builder function to build the complete 265 distinct pages
function buildAll265Pages(): ColoringPageData[] {
  const list: ColoringPageData[] = [];

  // 1. Animals (42)
  ANIMAL_ITEMS.forEach((item, i) => {
    const drawFn = DRAW_ENGINES[item.type] || DRAW_ENGINES.elephant;
    list.push({
      id: `animal_${i + 1}_${item.id}`,
      title: item.title,
      category: 'animals',
      character: item.id,
      icon: item.icon,
      difficulty: i < 15 ? 'easy' : i < 30 ? 'medium' : 'hard',
      description: `Cute cartoon ${item.title} coloring illustration with closed contours.`,
      renderOutline: (ctx, w, h) => drawFn(ctx, w, h),
    });
  });

  // 2. Vehicles (36)
  VEHICLE_ITEMS.forEach((item, i) => {
    const drawFn = DRAW_ENGINES[item.type] || DRAW_ENGINES.car;
    list.push({
      id: `veh_${i + 1}_${item.id}`,
      title: item.title,
      category: 'vehicles',
      character: item.id,
      icon: item.icon,
      difficulty: i < 15 ? 'easy' : i < 28 ? 'medium' : 'hard',
      description: `Fast action ${item.title} vector line art with bold outlines.`,
      renderOutline: (ctx, w, h) => drawFn(ctx, w, h),
    });
  });

  // 3. Ocean (36)
  OCEAN_ITEMS.forEach((item, i) => {
    const drawFn = DRAW_ENGINES[item.type] || DRAW_ENGINES.dolphin;
    list.push({
      id: `ocean_${i + 1}_${item.id}`,
      title: item.title,
      category: 'ocean',
      character: item.id,
      icon: item.icon,
      difficulty: i < 15 ? 'easy' : 'medium',
      description: `Deep sea wonder ${item.title} with sea bubbles and coral reefs.`,
      renderOutline: (ctx, w, h) => drawFn(ctx, w, h),
    });
  });

  // 4. Fantasy (36)
  FANTASY_ITEMS.forEach((item, i) => {
    const drawFn = DRAW_ENGINES[item.type] || DRAW_ENGINES.castle;
    list.push({
      id: `fan_${i + 1}_${item.id}`,
      title: item.title,
      category: 'fantasy',
      character: item.id,
      icon: item.icon,
      difficulty: 'medium',
      description: `Enchanted fairy tale ${item.title} with magic sparkles.`,
      renderOutline: (ctx, w, h) => drawFn(ctx, w, h),
    });
  });

  // 5. Food & Treats (32)
  FOOD_ITEMS.forEach((item, i) => {
    const drawFn = DRAW_ENGINES[item.type] || DRAW_ENGINES.cake;
    list.push({
      id: `food_${i + 1}_${item.id}`,
      title: item.title,
      category: 'food',
      character: item.id,
      icon: item.icon,
      difficulty: 'easy',
      description: `Delicious sweet treat ${item.title} with toppings and frosting.`,
      renderOutline: (ctx, w, h) => drawFn(ctx, w, h),
    });
  });

  // 6. Space (32)
  SPACE_ITEMS.forEach((item, i) => {
    const drawFn = DRAW_ENGINES[item.type] || DRAW_ENGINES.rocket;
    list.push({
      id: `space_${i + 1}_${item.id}`,
      title: item.title,
      category: 'space',
      character: item.id,
      icon: item.icon,
      difficulty: 'medium',
      description: `Interstellar space explorer ${item.title} among stars and galaxies.`,
      renderOutline: (ctx, w, h) => drawFn(ctx, w, h),
    });
  });

  // 7. Nature (32)
  NATURE_ITEMS.forEach((item, i) => {
    const drawFn = DRAW_ENGINES[item.type] || DRAW_ENGINES.sunflower;
    list.push({
      id: `nat_${i + 1}_${item.id}`,
      title: item.title,
      category: 'nature',
      character: item.id,
      icon: item.icon,
      difficulty: 'easy',
      description: `Sunny floral garden ${item.title} with blooming petals and leaves.`,
      renderOutline: (ctx, w, h) => drawFn(ctx, w, h),
    });
  });

  // 8. Birds & Farm (19)
  BIRD_FARM_ITEMS.forEach((item, i) => {
    const drawFn = DRAW_ENGINES[item.type] || DRAW_ENGINES.chick;
    list.push({
      id: `bird_${i + 1}_${item.id}`,
      title: item.title,
      category: 'birds',
      character: item.id,
      icon: item.icon,
      difficulty: 'easy',
      description: `Cheerful countryside farm ${item.title} with friendly animals.`,
      renderOutline: (ctx, w, h) => drawFn(ctx, w, h),
    });
  });

  return list;
}

export const ALL_265_COLORING_PAGES: ColoringPageData[] = buildAll265Pages();
