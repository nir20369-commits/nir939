import { CanvasSticker } from '../types';

export interface StickerItemDef {
  id: string;
  name: string;
  emoji: string;
  category: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  packId: string;
  packName: string;
  costStars: number;
  description: string;
}

export interface StickerPackDef {
  id: string;
  name: string;
  emoji: string;
  description: string;
  priceStars: number;
  badgeColor: string;
  stickers: StickerItemDef[];
}

export const STICKER_PACKS: StickerPackDef[] = [
  {
    id: 'dino_kingdom',
    name: 'Dino Kingdom',
    emoji: '🦖',
    description: 'Roar! Collect friendly T-Rex, Triceratops, and Jurassic pals!',
    priceStars: 25,
    badgeColor: 'bg-emerald-500 text-white',
    stickers: [
      { id: 'dino_trex', name: 'Friendly T-Rex', emoji: '🦖', category: 'dino', rarity: 'epic', packId: 'dino_kingdom', packName: 'Dino Kingdom', costStars: 10, description: 'King of the Cretaceous Valley!' },
      { id: 'dino_stego', name: 'Spiky Stego', emoji: '🦕', category: 'dino', rarity: 'common', packId: 'dino_kingdom', packName: 'Dino Kingdom', costStars: 5, description: 'Loves eating fresh leafy tops!' },
      { id: 'dino_egg', name: 'Dino Egg', emoji: '🥚', category: 'dino', rarity: 'common', packId: 'dino_kingdom', packName: 'Dino Kingdom', costStars: 5, description: 'Hatching soon with a baby dino!' },
      { id: 'dino_volcano', name: 'Prehistoric Volcano', emoji: '🌋', category: 'dino', rarity: 'rare', packId: 'dino_kingdom', packName: 'Dino Kingdom', costStars: 8, description: 'Bubble rumble ancient volcano!' },
    ],
  },
  {
    id: 'cosmic_space',
    name: 'Cosmic Galaxy',
    emoji: '🚀',
    description: 'Blast off! Rockets, alien friends, and shining planets!',
    priceStars: 30,
    badgeColor: 'bg-purple-600 text-white',
    stickers: [
      { id: 'space_rocket', name: 'Super Rocket', emoji: '🚀', category: 'space', rarity: 'rare', packId: 'cosmic_space', packName: 'Cosmic Galaxy', costStars: 8, description: 'Zooming to distant stars!' },
      { id: 'space_alien', name: 'Friendly Alien', emoji: '👾', category: 'space', rarity: 'epic', packId: 'cosmic_space', packName: 'Cosmic Galaxy', costStars: 10, description: 'Beep boop! Waves hello from Mars!' },
      { id: 'space_saturn', name: 'Ringed Saturn', emoji: '🪐', category: 'space', rarity: 'common', packId: 'cosmic_space', packName: 'Cosmic Galaxy', costStars: 5, description: 'Planet with shiny cosmic rings!' },
      { id: 'space_ufo', name: 'Flying Saucer', emoji: '🛸', category: 'space', rarity: 'legendary', packId: 'cosmic_space', packName: 'Cosmic Galaxy', costStars: 15, description: 'Glides smoothly through outer space!' },
    ],
  },
  {
    id: 'magic_fairytale',
    name: 'Magic Fairytale',
    emoji: '🦄',
    description: 'Unicorns, magic wands, crystal castles, and fairies!',
    priceStars: 35,
    badgeColor: 'bg-pink-500 text-white',
    stickers: [
      { id: 'fairy_unicorn', name: 'Sparkle Unicorn', emoji: '🦄', category: 'magic', rarity: 'legendary', packId: 'magic_fairytale', packName: 'Magic Fairytale', costStars: 15, description: 'Rainbow mane and magical horn!' },
      { id: 'fairy_wand', name: 'Magic Star Wand', emoji: '🪄', category: 'magic', rarity: 'common', packId: 'magic_fairytale', packName: 'Magic Fairytale', costStars: 5, description: 'Grants three magical wishes!' },
      { id: 'fairy_castle', name: 'Crystal Castle', emoji: '🏰', category: 'magic', rarity: 'epic', packId: 'magic_fairytale', packName: 'Magic Fairytale', costStars: 10, description: 'Home of royal kings and queens!' },
      { id: 'fairy_dragon', name: 'Baby Dragon', emoji: '🐉', category: 'magic', rarity: 'rare', packId: 'magic_fairytale', packName: 'Magic Fairytale', costStars: 8, description: 'Friendly little dragon friend!' },
    ],
  },
  {
    id: 'ocean_adventure',
    name: 'Ocean Adventure',
    emoji: '🐬',
    description: 'Splash! Playful dolphins, clownfish, and sea turtles!',
    priceStars: 30,
    badgeColor: 'bg-cyan-500 text-white',
    stickers: [
      { id: 'ocean_dolphin', name: 'Happy Dolphin', emoji: '🐬', category: 'ocean', rarity: 'epic', packId: 'ocean_adventure', packName: 'Ocean Adventure', costStars: 10, description: 'Leaps high above blue ocean waves!' },
      { id: 'ocean_turtle', name: 'Sea Turtle', emoji: '🐢', category: 'ocean', rarity: 'rare', packId: 'ocean_adventure', packName: 'Ocean Adventure', costStars: 8, description: 'Swims gracefully near coral reefs!' },
      { id: 'ocean_octopus', name: '8-Leg Octopus', emoji: '🐙', category: 'ocean', rarity: 'common', packId: 'ocean_adventure', packName: 'Ocean Adventure', costStars: 5, description: 'Waves eight arms in the deep blue!' },
      { id: 'ocean_shell', name: 'Pearl Shell', emoji: '🐚', category: 'ocean', rarity: 'common', packId: 'ocean_adventure', packName: 'Ocean Adventure', costStars: 5, description: 'Shiny shell with a hidden pearl!' },
    ],
  },
  {
    id: 'sweet_desserts',
    name: 'Sweet Treats',
    emoji: '🧁',
    description: 'Yum! Cupcakes, ice cream sundaes, donuts, and candy!',
    priceStars: 25,
    badgeColor: 'bg-rose-400 text-white',
    stickers: [
      { id: 'sweet_cupcake', name: 'Berry Cupcake', emoji: '🧁', category: 'food', rarity: 'common', packId: 'sweet_desserts', packName: 'Sweet Treats', costStars: 5, description: 'Topped with pink frosting and sprinkles!' },
      { id: 'sweet_icecream', name: 'Sundae Cone', emoji: '🍦', category: 'food', rarity: 'common', packId: 'sweet_desserts', packName: 'Sweet Treats', costStars: 5, description: 'Double scoop of vanilla & strawberry!' },
      { id: 'sweet_donut', name: 'Rainbow Donut', emoji: '🍩', category: 'food', rarity: 'rare', packId: 'sweet_desserts', packName: 'Sweet Treats', costStars: 8, description: 'Crispy glazed donut with colorful stars!' },
      { id: 'sweet_candy', name: 'Swirl Lollipop', emoji: '🍭', category: 'food', rarity: 'common', packId: 'sweet_desserts', packName: 'Sweet Treats', costStars: 5, description: 'Sweet rainbow swirl on a stick!' },
    ],
  },
  {
    id: 'royal_kingdom',
    name: 'Royal Kingdom',
    emoji: '👑',
    description: 'Fit for Royalty! Golden crowns, scepters, and trophies!',
    priceStars: 40,
    badgeColor: 'bg-amber-500 text-amber-950',
    stickers: [
      { id: 'royal_crown', name: 'Diamond Crown', emoji: '👑', category: 'royal', rarity: 'legendary', packId: 'royal_kingdom', packName: 'Royal Kingdom', costStars: 15, description: 'Sparkling diamond crown for champions!' },
      { id: 'royal_trophy', name: 'Grand Trophy', emoji: '🏆', category: 'royal', rarity: 'epic', packId: 'royal_kingdom', packName: 'Royal Kingdom', costStars: 12, description: 'Golden award cup for learning stars!' },
      { id: 'royal_shield', name: 'Golden Shield', emoji: '🛡️', category: 'royal', rarity: 'rare', packId: 'royal_kingdom', packName: 'Royal Kingdom', costStars: 8, description: 'Protects the realm with courage!' },
      { id: 'royal_medal', name: 'Gold Star Medal', emoji: '🥇', category: 'royal', rarity: 'common', packId: 'royal_kingdom', packName: 'Royal Kingdom', costStars: 5, description: 'First place medal of honor!' },
    ],
  },
];

export function getAllStickersCatalog(): StickerItemDef[] {
  const list: StickerItemDef[] = [];
  STICKER_PACKS.forEach((pack) => {
    pack.stickers.forEach((st) => list.push(st));
  });
  return list;
}
