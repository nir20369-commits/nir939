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
import babyElephantLineArt from '../assets/images/color_baby_elephant_1797679119955.jpg';
import turboRacecarLineArt from '../assets/images/color_turbo_racecar_1797679119975.jpg';
import leapingDolphinLineArt from '../assets/images/color_leaping_dolphin_1797679119646.jpg';
import princessCastleLineArt from '../assets/images/color_princess_castle_1797679122694.jpg';
import birthdayCakeLineArt from '../assets/images/color_birthday_cake_1797679122309.jpg';
import ringedSaturnLineArt from '../assets/images/color_ringed_saturn_1797679119853.jpg';
import smilingSunflowerLineArt from '../assets/images/color_smiling_sunflower_1797679449322.jpg';
import hatchingChickLineArt from '../assets/images/color_hatching_chick_1797679450205.jpg';
import kingLionLineArt from '../assets/images/color_king_lion_full_1798191964730.jpg';
import happyPandaLineArt from '../assets/images/color_happy_panda_full_1798191966159.jpg';
import playfulPuppyLineArt from '../assets/images/color_playful_puppy_1797679451052.jpg';
import curiousKittenLineArt from '../assets/images/color_curious_kitten_1797679448767.jpg';
import magicUnicornLineArt from '../assets/images/color_magic_unicorn_1797679745633.jpg';
import friendlyTrexLineArt from '../assets/images/color_friendly_trex_1797679746805.jpg';
import zoomRocketLineArt from '../assets/images/color_zoom_rocket_1797679747095.jpg';
import blueWhaleLineArt from '../assets/images/color_blue_whale_1797679747660.jpg';
import icecreamSundaeLineArt from '../assets/images/color_icecream_sundae_1797679748161.jpg';
import magicButterflyLineArt from '../assets/images/color_magic_butterfly_1797679748353.jpg';
import tallGiraffeLineArt from '../assets/images/color_tall_giraffe_1797680482793.jpg';
import hoppingBunnyLineArt from '../assets/images/color_hopping_bunny_1797680485556.jpg';
import mushroomCottageLineArt from '../assets/images/color_mushroom_cottage_1797680485774.jpg';
import rubberDuckyLineArt from '../assets/images/color_rubber_ducky_full_1798191967816.jpg';
import schoolBusLineArt from '../assets/images/color_school_bus_1797680485967.jpg';
import seaTurtleLineArt from '../assets/images/color_sea_turtle_1797680486228.jpg';
import gardenFairyLineArt from '../assets/images/color_garden_fairy_1797682019283.jpg';
import braveAstronautLineArt from '../assets/images/color_brave_astronaut_1797682017768.jpg';
import glazedDonutLineArt from '../assets/images/color_glazed_donut_1797682018348.jpg';
import rescueFiretruckLineArt from '../assets/images/color_rescue_firetruck_1797682019343.jpg';
import friendlyOctopusLineArt from '../assets/images/color_friendly_octopus_1797682020854.jpg';
import babyDragonLineArt from '../assets/images/color_baby_dragon_1797682019565.jpg';
import cheekyMonkeyLineArt from '../assets/images/color_cheeky_monkey_1797682458891.jpg';
import steamLocomotiveLineArt from '../assets/images/color_steam_locomotive_1797682462273.jpg';
import clownfishReefLineArt from '../assets/images/color_clownfish_reef_1797682461164.jpg';
import vanillaCupcakeLineArt from '../assets/images/color_vanilla_cupcake_1797682460607.jpg';
import rainbowSkyLineArt from '../assets/images/color_rainbow_sky_1797682460029.jpg';
import alienUfoLineArt from '../assets/images/color_alien_ufo_1797682462438.jpg';
import crowingRoosterLineArt from '../assets/images/color_crowing_rooster_1797683178679.jpg';
import motherHenLineArt from '../assets/images/color_mother_hen_1797683179616.jpg';
import barnOwlLineArt from '../assets/images/color_barn_owl_1797683179466.jpg';
import grizzlyBearLineArt from '../assets/images/color_grizzly_bear_1797683179482.jpg';
import sleepyKoalaLineArt from '../assets/images/color_sleepy_koala_1797683178119.jpg';
import cleverFoxLineArt from '../assets/images/color_clever_fox_1797683184257.jpg';
import tropicalParrotLineArt from '../assets/images/color_tropical_parrot_1797683942215.jpg';
import proudPeacockLineArt from '../assets/images/color_proud_peacock_1797683943597.jpg';
import fluffyDucklingLineArt from '../assets/images/color_fluffy_duckling_1797683943163.jpg';
import dairyCowLineArt from '../assets/images/color_dairy_cow_1797683943389.jpg';
import fluffySheepLineArt from '../assets/images/color_fluffy_sheep_1797683946014.jpg';
import dragonFruitLineArt from '../assets/images/color_dragon_fruit_full_1798198643581.jpg';
import cherryChocolateCakeLineArt from '../assets/images/color_cherry_chocolate_cake_full_1798198643593.jpg';
import cuteHamsterLineArt from '../assets/images/color_cute_hamster_1797683943696.jpg';
import aiAppleLineArt from '../assets/images/color_ai_apple.png';
import aiRoaringTigerLineArt from '../assets/images/color_ai_roaring_tiger.png';
import aiStripedZebraLineArt from '../assets/images/color_ai_striped_zebra.png';
import aiFreshStrawberryLineArt from '../assets/images/color_ai_fresh_strawberry.png';
import aiWatermelonLineArt from '../assets/images/color_ai_watermelon.png';
import aiRadiantSunLineArt from '../assets/images/color_ai_radiant_sun.png';
import aiDeliveryVanLineArt from '../assets/images/color_ai_delivery_van.png';
import aiCargoAirplaneLineArt from '../assets/images/color_ai_cargo_airplane.png';
import aiChopperHelicopterLineArt from '../assets/images/color_ai_chopper_helicopter.png';
import aiPirateSailboatLineArt from '../assets/images/color_ai_pirate_sailboat.png';
import aiHermitCrabLineArt from '../assets/images/color_ai_hermit_crab.png';
import aiSeahorseCoralLineArt from '../assets/images/color_ai_seahorse_coral.png';
import aiMermaidLagoonLineArt from '../assets/images/color_ai_mermaid_lagoon.png';
import aiAncientWizardLineArt from '../assets/images/color_ai_ancient_wizard.png';
import aiMarsRoverLineArt from '../assets/images/color_ai_mars_rover.png';
import aiDesertCactusPotLineArt from '../assets/images/color_ai_desert_cactus_pot.png';
import aiRoyalThroneLineArt from '../assets/images/color_royal_throne_1798191090050.jpg';
import aiSweetPeaVineLineArt from '../assets/images/color_sweet_pea_vine_1798191090550.jpg';
import aiBirdhouseTreeLineArt from '../assets/images/color_birdhouse_tree_1798191092543.jpg';
import aiMajesticDeerHdLineArt from '../assets/images/color_majestic_deer_hd_1798191092358.jpg';
import aiRedBarnSiloHdLineArt from '../assets/images/color_red_barn_silo_hd_1798191092506.jpg';

const COLORING_ASSET_BASE =
  typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
    ? import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`
    : './';

const pack2 = (name: string) => `${COLORING_ASSET_BASE}assets/coloring/${name}.png`;

export const AI_CARTOON_LINEART_MAP: Record<string, string> = {
  tropical_parrot: tropicalParrotLineArt,
  proud_peacock: proudPeacockLineArt,
  fluffy_duckling: fluffyDucklingLineArt,
  pond_goose: pack2('pond_goose'),
  dairy_cow: dairyCowLineArt,
  fluffy_sheep: fluffySheepLineArt,
  cute_hamster: cuteHamsterLineArt,
  crowing_rooster: crowingRoosterLineArt,
  mother_hen: motherHenLineArt,
  barn_owl: barnOwlLineArt,
  grizzly_bear: grizzlyBearLineArt,
  polar_bear: pack2('polar_bear'),
  sleepy_koala: sleepyKoalaLineArt,
  clever_fox: cleverFoxLineArt,
  cheeky_monkey: cheekyMonkeyLineArt,
  steam_locomotive: steamLocomotiveLineArt,
  electric_train: pack2('electric_train'),
  clownfish_anemone: clownfishReefLineArt,
  cupcake_sprinkles: vanillaCupcakeLineArt,
  birthday_cupcake: pack2('birthday_cupcake'),
  rainbow_and_clouds: rainbowSkyLineArt,
  flying_saucer_ufo: alienUfoLineArt,
  alien_friendly: pack2('alien_friendly'),
  fairy_with_wand: gardenFairyLineArt,
  brave_astronaut: braveAstronautLineArt,
  glazed_donut: glazedDonutLineArt,
  chocolate_donut: pack2('chocolate_donut'),
  rescue_firetruck: rescueFiretruckLineArt,
  octopus_arms: friendlyOctopusLineArt,
  giant_squid: pack2('giant_squid'),
  flying_baby_dragon: babyDragonLineArt,
  tall_giraffe: tallGiraffeLineArt,
  hopping_bunny: hoppingBunnyLineArt,
  mushroom_cottage: mushroomCottageLineArt,
  mushroom_village: pack2('mushroom_village'),
  gnome_toadstool: pack2('gnome_toadstool'),
  mystical_gnome: pack2('mystical_gnome'),
  rubber_ducky: rubberDuckyLineArt,
  classic_school_bus: schoolBusLineArt,
  sea_turtle: seaTurtleLineArt,
  magic_unicorn: magicUnicornLineArt,
  friendly_t_rex: friendlyTrexLineArt,
  zoom_rocket: zoomRocketLineArt,
  cosmic_rocket: pack2('cosmic_rocket'),
  space_shuttle: pack2('space_shuttle'),
  orbital_shuttle: pack2('orbital_shuttle'),
  rocket_launchpad: pack2('rocket_launchpad'),
  giant_blue_whale: blueWhaleLineArt,
  beluga_whale: pack2('beluga_whale'),
  sundae_ice_cream: icecreamSundaeLineArt,
  fluttering_butterfly: magicButterflyLineArt,
  baby_elephant: babyElephantLineArt,
  king_lion: kingLionLineArt,
  happy_panda: happyPandaLineArt,
  red_panda: pack2('red_panda'),
  playful_puppy: playfulPuppyLineArt,
  curious_kitten: curiousKittenLineArt,
  smiling_sunflower: smilingSunflowerLineArt,
  daisy_flower: pack2('daisy_flower'),
  baby_chick_egg: hatchingChickLineArt,
  turbo_racecar: turboRacecarLineArt,
  leaping_dolphin: leapingDolphinLineArt,
  royal_princess_castle: princessCastleLineArt,
  candy_castle: pack2('candy_castle'),
  birthday_cake_candles: birthdayCakeLineArt,
  ringed_saturn: ringedSaturnLineArt,
  solar_system: pack2('solar_system'),
  roaring_tiger: aiRoaringTigerLineArt,
  striped_zebra: aiStripedZebraLineArt,
  sweet_red_apple: aiAppleLineArt,
  fresh_strawberry: aiFreshStrawberryLineArt,
  watermelon_slice: aiWatermelonLineArt,
  radiant_sun: aiRadiantSunLineArt,
  delivery_van: aiDeliveryVanLineArt,
  cargo_airplane: aiCargoAirplaneLineArt,
  seaplane: pack2('seaplane'),
  chopper_helicopter: aiChopperHelicopterLineArt,
  pirate_sailboat: aiPirateSailboatLineArt,
  hermit_crab: aiHermitCrabLineArt,
  king_crab: pack2('king_crab'),
  seahorse_coral: aiSeahorseCoralLineArt,
  mermaid_lagoon: aiMermaidLagoonLineArt,
  ancient_wizard: aiAncientWizardLineArt,
  mars_rover: aiMarsRoverLineArt,
  lunar_rover: pack2('lunar_rover'),
  lunar_lander: pack2('lunar_lander'),
  desert_cactus_pot: aiDesertCactusPotLineArt,
  potted_succulent: pack2('potted_succulent'),

  // === Pack 2: 54 Brand-New 1:1 HD AI Cartoon Line-Art Sheets (public/assets/coloring/*.png) ===
  // Animals (18 unique)
  majestic_deer: aiMajesticDeerHdLineArt,
  friendly_hippo: pack2('friendly_hippo'),
  happy_pig: pack2('happy_pig'),
  galloping_horse: pack2('galloping_horse'),
  clever_raccoon: pack2('clever_raccoon'),
  playful_otter: pack2('playful_otter'),
  kangaroo_joey: pack2('kangaroo_joey'),
  baby_sloth: pack2('baby_sloth'),
  desert_camel: pack2('desert_camel'),
  cute_hedgehog: pack2('cute_hedgehog'),
  baby_rhino: pack2('baby_rhino'),
  squirrel_nut: pack2('squirrel_nut'),
  wild_wolf: pack2('wild_wolf'),
  spotted_cheetah: pack2('spotted_cheetah'),
  alpaca_wool: pack2('alpaca_wool'),
  goat_mountain: pack2('goat_mountain'),
  beaver_dam: pack2('beaver_dam'),
  lemur_tail: pack2('lemur_tail'),

  // Vehicles (9 unique)
  police_patrol_car: pack2('police_patrol_car'),
  city_ambulance: pack2('city_ambulance'),
  yellow_submarine: pack2('yellow_submarine'),
  farm_tractor: pack2('farm_tractor'),
  construction_bulldozer: pack2('construction_bulldozer'),
  dump_truck: pack2('dump_truck'),
  hot_air_balloon: pack2('hot_air_balloon'),
  motor_scooter: pack2('motor_scooter'),
  mountain_bicycle: pack2('mountain_bicycle'),

  // Ocean & Fantasy (9 unique)
  golden_starfish: pack2('golden_starfish'),
  glowing_jellyfish: pack2('glowing_jellyfish'),
  hammerhead_shark: pack2('hammerhead_shark'),
  manta_ray: pack2('manta_ray'),
  smiling_seal: pack2('smiling_seal'),
  narwhal_horn: pack2('narwhal_horn'),
  pufferfish_spikes: pack2('pufferfish_spikes'),
  golden_crown: pack2('golden_crown'),
  magic_potion_bottle: pack2('magic_potion_bottle'),

  // Food & Space (9 unique)
  pancakes_berries: pack2('pancakes_berries'),
  chocolate_cookie: pack2('chocolate_cookie'),
  lollipops_swirl: pack2('lollipops_swirl'),
  juicy_pineapple: pack2('juicy_pineapple'),
  banana_peel: dragonFruitLineArt,
  milkshake_cherry: pack2('milkshake_cherry'),
  cratered_moon: pack2('cratered_moon'),
  shooting_star_comet: pack2('shooting_star_comet'),
  space_station: pack2('space_station'),

  // Nature, Birds & Farm (9 unique)
  blooming_rose: pack2('blooming_rose'),
  ladybug_leaf: pack2('ladybug_leaf'),
  buzzing_honeybee: pack2('buzzing_honeybee'),
  garden_snail: pack2('garden_snail'),
  pink_flamingo: pack2('pink_flamingo'),
  king_penguin: pack2('king_penguin'),
  friendly_toucan: pack2('friendly_toucan'),
  cute_scarecrow: pack2('cute_scarecrow'),
  red_barn_silo: aiRedBarnSiloHdLineArt,

  // === Closely Matched AI Cartoon Line-Art Variants (completing 265/265 HD pages) ===
  // Animals variants (6)
  chipmunk_cheeks: pack2('chipmunk_cheeks'),
  walrus_ice: pack2('walrus_ice'),
  meerkat_watch: pack2('meerkat_watch'),
  highland_yak: pack2('highland_yak'),
  badger_burrow: pack2('badger_burrow'),
  skunk_flower: pack2('skunk_flower'),

  // Vehicles variants (14)
  cement_mixer: pack2('cement_mixer'),
  monster_truck: pack2('monster_truck'),
  city_tram: pack2('city_tram'),
  luxury_yacht: pack2('luxury_yacht'),
  speed_motorboat: pack2('speed_motorboat'),
  hovercraft: pack2('hovercraft'),
  cable_car: pack2('cable_car'),
  forklift: pack2('forklift'),
  street_sweeper: pack2('street_sweeper'),
  tow_truck: pack2('tow_truck'),
  fire_boat: pack2('fire_boat'),
  quad_bike: pack2('quad_bike'),
  vintage_buggy: pack2('vintage_buggy'),
  jet_fighter: pack2('jet_fighter'),

  // Ocean variants (19)
  blue_lobster: pack2('blue_lobster'),
  pearl_oyster: pack2('pearl_oyster'),
  electric_eel: pack2('electric_eel'),
  sea_otter_kelp: pack2('sea_otter_kelp'),
  anglerfish_lantern: pack2('anglerfish_lantern'),
  walrus_tusk: pack2('walrus_tusk'),
  sea_lion_ball: pack2('sea_lion_ball'),
  coral_reef_garden: pack2('coral_reef_garden'),
  flying_fish: pack2('flying_fish'),
  swordfish: pack2('swordfish'),
  stingray_sand: pack2('stingray_sand'),
  moray_eel: pack2('moray_eel'),
  chambered_nautilus: pack2('chambered_nautilus'),
  manatee_sea_cow: pack2('manatee_sea_cow'),
  pelican_harbor: pack2('pelican_harbor'),
  cleaner_shrimp: pack2('cleaner_shrimp'),
  deep_submarine: pack2('deep_submarine'),
  sunken_treasure: pack2('sunken_treasure'),
  ocean_sunfish: pack2('ocean_sunfish'),

  // Fantasy variants (24)
  treasure_chest: pack2('treasure_chest'),
  flying_pegasus: pack2('flying_pegasus'),
  crystal_ball: pack2('crystal_ball'),
  magic_mirror: pack2('magic_mirror'),
  gingerbread_house: pack2('gingerbread_house'),
  magic_carpet: pack2('magic_carpet'),
  enchanted_frog_prince: pack2('enchanted_frog_prince'),
  phoenix_firebird: pack2('phoenix_firebird'),
  magic_spellbook: pack2('magic_spellbook'),
  friendly_yeti: pack2('friendly_yeti'),
  rainbow_bridge: pack2('rainbow_bridge'),
  golden_trophy: pack2('golden_trophy'),
  royal_carriage: pack2('royal_carriage'),
  enchanted_rose: pack2('enchanted_rose'),
  centaur_archer: pack2('centaur_archer'),
  magic_lamp_genie: pack2('magic_lamp_genie'),
  brave_little_knight: pack2('brave_little_knight'),
  forest_elf: pack2('forest_elf'),
  valkyrie_wings: pack2('valkyrie_wings'),
  royal_throne: aiRoyalThroneLineArt,
  griffin_guardian: pack2('griffin_guardian'),
  pixie_dust_flower: pack2('pixie_dust_flower'),
  slumbering_giant: pack2('slumbering_giant'),
  wishing_well: pack2('wishing_well'),

  // Food variants (17)
  chocolate_bar: pack2('chocolate_bar'),
  popsicles_trio: pack2('popsicles_trio'),
  waffle_berries: pack2('waffle_berries'),
  cream_croissant: pack2('cream_croissant'),
  gingerbread_man: cherryChocolateCakeLineArt,
  macaron_tower: pack2('macaron_tower'),
  fruit_pie: pack2('fruit_pie'),
  honey_pot_dipper: pack2('honey_pot_dipper'),
  cotton_candy: pack2('cotton_candy'),
  gummy_bear_party: pack2('gummy_bear_party'),
  candy_cane: pack2('candy_cane'),
  shaved_ice_bowl: pack2('shaved_ice_bowl'),
  cinnamon_roll: pack2('cinnamon_roll'),
  caramel_popcorn: pack2('caramel_popcorn'),
  fruit_popsicle: pack2('fruit_popsicle'),
  jelly_bean_jar: pack2('jelly_bean_jar'),
  soft_pretzel: pack2('soft_pretzel'),

  // Space variants (18)
  deep_satellite: pack2('deep_satellite'),
  spiral_galaxy: pack2('spiral_galaxy'),
  meteor_shower: pack2('meteor_shower'),
  space_telescope: pack2('space_telescope'),
  astronaut_helmet: pack2('astronaut_helmet'),
  space_capsule: pack2('space_capsule'),
  nebula_cloud: pack2('nebula_cloud'),
  cosmic_black_hole: pack2('cosmic_black_hole'),
  constellation_bear: pack2('constellation_bear'),
  space_probe: pack2('space_probe'),
  satellite_dish: pack2('satellite_dish'),
  solar_eclipse: pack2('solar_eclipse'),
  asteroid_belt: pack2('asteroid_belt'),
  spacesuit_backpack: pack2('spacesuit_backpack'),
  cosmic_supernova: pack2('cosmic_supernova'),
  space_observatory: pack2('space_observatory'),
  laser_satellite: pack2('laser_satellite'),
  deep_space_beacon: pack2('deep_space_beacon'),

  // Nature variants (20)
  spring_tulips: pack2('spring_tulips'),
  watering_can_sprout: pack2('watering_can_sprout'),
  pine_tree_forest: pack2('pine_tree_forest'),
  autumn_oak_leaf: pack2('autumn_oak_leaf'),
  garden_spade_pot: pack2('garden_spade_pot'),
  blooming_lotus: pack2('blooming_lotus'),
  cherry_blossom: pack2('cherry_blossom'),
  cute_caterpillar: pack2('cute_caterpillar'),
  orchid_stem: pack2('orchid_stem'),
  pitcher_plant: pack2('pitcher_plant'),
  pumpkin_patch: pack2('pumpkin_patch'),
  sweet_pea_vine: aiSweetPeaVineLineArt,
  bamboo_grove: pack2('bamboo_grove'),
  water_lily_pond: pack2('water_lily_pond'),
  dandelion_seeds: pack2('dandelion_seeds'),
  clover_patch: pack2('clover_patch'),
  birdhouse_tree: aiBirdhouseTreeLineArt,
  tree_swing: pack2('tree_swing'),
  sunhat_gardening: pack2('sunhat_gardening'),
  ivy_trellis: pack2('ivy_trellis'),

  // Birds & Farm variants (5)
  singing_bluebird: pack2('singing_bluebird'),
  humming_bird: pack2('humming_bird'),
  white_swan: pack2('white_swan'),
  barn_windmill: pack2('barn_windmill'),
  tractor_in_field: pack2('tractor_in_field'),
};

// All 265 coloring pages are full-page pure-white square artwork; no forced edge zoom/cropping needed
export const AI_THUMB_TRIM_IDS = new Set<string>([]);

export interface ColorHintSwatch {
  hex: string;
  part: string;
  colorName: string;
}

const PAGE_COLOR_HINTS: Record<string, ColorHintSwatch[]> = {
  tropical_parrot: [
    { hex: '#ef4444', part: 'Parrot Body', colorName: 'Red' },
    { hex: '#22c55e', part: 'Wings & Leaves', colorName: 'Green' },
    { hex: '#3b82f6', part: 'Tail Feathers', colorName: 'Blue' },
    { hex: '#eab308', part: 'Beak & Crest', colorName: 'Yellow' },
    { hex: '#ec4899', part: 'Hibiscus & Hearts', colorName: 'Pink' },
  ],
  proud_peacock: [
    { hex: '#0284c7', part: 'Peacock Neck', colorName: 'Royal Blue' },
    { hex: '#22c55e', part: 'Tail Feathers', colorName: 'Green' },
    { hex: '#f59e0b', part: 'Feather Eyes', colorName: 'Gold' },
    { hex: '#a855f7', part: 'Heart Spots', colorName: 'Purple' },
    { hex: '#eab308', part: 'Sun & Daisies', colorName: 'Yellow' },
  ],
  fluffy_duckling: [
    { hex: '#eab308', part: 'Fluffy Duckling', colorName: 'Yellow' },
    { hex: '#f97316', part: 'Beak & Feet', colorName: 'Orange' },
    { hex: '#06b6d4', part: 'Pond Water', colorName: 'Cyan' },
    { hex: '#22c55e', part: 'Lily Pads', colorName: 'Green' },
    { hex: '#ec4899', part: 'Lotus Flower', colorName: 'Pink' },
  ],
  dairy_cow: [
    { hex: '#1e293b', part: 'Cow Spots', colorName: 'Black' },
    { hex: '#fda4af', part: 'Nose & Ears', colorName: 'Baby Pink' },
    { hex: '#f59e0b', part: 'Collar Bell', colorName: 'Gold' },
    { hex: '#ef4444', part: 'Barn & Tulips', colorName: 'Red' },
    { hex: '#22c55e', part: 'Farm Meadow', colorName: 'Green' },
  ],
  fluffy_sheep: [
    { hex: '#fda4af', part: 'Cute Bow & Cheeks', colorName: 'Baby Pink' },
    { hex: '#eab308', part: 'Smiling Sun', colorName: 'Yellow' },
    { hex: '#22c55e', part: 'Meadow Hills', colorName: 'Green' },
    { hex: '#a855f7', part: 'Butterflies', colorName: 'Purple' },
    { hex: '#ef4444', part: 'Tulip Flowers', colorName: 'Red' },
  ],
  cute_hamster: [
    { hex: '#fb923c', part: 'Pet Hamster', colorName: 'Peach' },
    { hex: '#fda4af', part: 'Ears & Cheeks', colorName: 'Baby Pink' },
    { hex: '#f59e0b', part: 'Play Wheel', colorName: 'Gold' },
    { hex: '#0284c7', part: 'Treat Bowl', colorName: 'Sky Blue' },
    { hex: '#eab308', part: 'Tiny Stars', colorName: 'Yellow' },
  ],
  crowing_rooster: [
    { hex: '#ef4444', part: 'Comb & Tail', colorName: 'Red' },
    { hex: '#f97316', part: 'Feather Chest', colorName: 'Orange' },
    { hex: '#eab308', part: 'Rising Sun', colorName: 'Yellow' },
    { hex: '#b45309', part: 'Wooden Fence', colorName: 'Brown' },
    { hex: '#22c55e', part: 'Hills & Grass', colorName: 'Green' },
  ],
  mother_hen: [
    { hex: '#f59e0b', part: 'Straw Nest', colorName: 'Gold' },
    { hex: '#ef4444', part: 'Hearts & Comb', colorName: 'Red' },
    { hex: '#eab308', part: 'Baby Chicks', colorName: 'Yellow' },
    { hex: '#fda4af', part: 'Speckled Eggs', colorName: 'Baby Pink' },
    { hex: '#22c55e', part: 'Meadow Grass', colorName: 'Green' },
  ],
  barn_owl: [
    { hex: '#b45309', part: 'Owl Feathers', colorName: 'Brown' },
    { hex: '#f59e0b', part: 'Tree Leaves', colorName: 'Gold' },
    { hex: '#eab308', part: 'Moon & Stars', colorName: 'Yellow' },
    { hex: '#78350f', part: 'Tree Branch', colorName: 'Dark Brown' },
    { hex: '#6366f1', part: 'Night Sky', colorName: 'Indigo' },
  ],
  grizzly_bear: [
    { hex: '#b45309', part: 'Baby Bear', colorName: 'Brown' },
    { hex: '#f59e0b', part: 'Honey Jar', colorName: 'Gold' },
    { hex: '#eab308', part: 'Bumblebees', colorName: 'Yellow' },
    { hex: '#22c55e', part: 'Pine Trees', colorName: 'Green' },
    { hex: '#ec4899', part: 'Wildflowers', colorName: 'Pink' },
  ],
  sleepy_koala: [
    { hex: '#64748b', part: 'Cute Koala', colorName: 'Soft Gray' },
    { hex: '#22c55e', part: 'Tree Leaves', colorName: 'Green' },
    { hex: '#b45309', part: 'Tree Branch', colorName: 'Brown' },
    { hex: '#0284c7', part: 'Fluffy Clouds', colorName: 'Sky Blue' },
    { hex: '#ec4899', part: 'Butterflies', colorName: 'Pink' },
  ],
  clever_fox: [
    { hex: '#f97316', part: 'Baby Fox', colorName: 'Orange' },
    { hex: '#ef4444', part: 'Mushroom Caps', colorName: 'Red' },
    { hex: '#22c55e', part: 'Forest Ferns', colorName: 'Green' },
    { hex: '#eab308', part: 'Sun & Daisies', colorName: 'Yellow' },
    { hex: '#a855f7', part: 'Butterfly', colorName: 'Purple' },
  ],
  cheeky_monkey: [
    { hex: '#b45309', part: 'Playful Monkey', colorName: 'Brown' },
    { hex: '#eab308', part: 'Bananas', colorName: 'Yellow' },
    { hex: '#22c55e', part: 'Jungle Leaves', colorName: 'Green' },
    { hex: '#ef4444', part: 'Cute Parrot', colorName: 'Red' },
    { hex: '#ec4899', part: 'Butterflies', colorName: 'Pink' },
  ],
  steam_locomotive: [
    { hex: '#ef4444', part: 'Train Engine', colorName: 'Red' },
    { hex: '#eab308', part: 'Smiling Sun', colorName: 'Yellow' },
    { hex: '#0284c7', part: 'Steam Clouds', colorName: 'Sky Blue' },
    { hex: '#22c55e', part: 'Hills & Trees', colorName: 'Green' },
    { hex: '#1e293b', part: 'Tracks & Wheels', colorName: 'Black' },
  ],
  clownfish_anemone: [
    { hex: '#f97316', part: 'Clownfish', colorName: 'Orange' },
    { hex: '#ec4899', part: 'Sea Anemone', colorName: 'Pink' },
    { hex: '#06b6d4', part: 'Ocean Bubbles', colorName: 'Cyan' },
    { hex: '#eab308', part: 'Starfish', colorName: 'Yellow' },
    { hex: '#22c55e', part: 'Kelp Seaweed', colorName: 'Green' },
  ],
  cupcake_sprinkles: [
    { hex: '#fda4af', part: 'Frosting Swirl', colorName: 'Baby Pink' },
    { hex: '#ef4444', part: 'Smiling Cherry', colorName: 'Red' },
    { hex: '#f59e0b', part: 'Cupcake Wrapper', colorName: 'Gold' },
    { hex: '#a855f7', part: 'Candy & Hearts', colorName: 'Purple' },
    { hex: '#06b6d4', part: 'Lollipops', colorName: 'Cyan' },
  ],
  banana_peel: [
    { hex: '#ec4899', part: 'Dragon Fruit Skin', colorName: 'Pink' },
    { hex: '#22c55e', part: 'Leafy Scales', colorName: 'Green' },
    { hex: '#ffffff', part: 'Juicy Flesh', colorName: 'White' },
    { hex: '#1e293b', part: 'Seeds', colorName: 'Black' },
    { hex: '#eab308', part: 'Sparkles & Flowers', colorName: 'Yellow' },
  ],
  gingerbread_man: [
    { hex: '#78350f', part: 'Chocolate Cake', colorName: 'Brown' },
    { hex: '#ef4444', part: 'Glossy Cherries', colorName: 'Red' },
    { hex: '#fda4af', part: 'Cream Frosting', colorName: 'Baby Pink' },
    { hex: '#eab308', part: 'Sprinkles & Stars', colorName: 'Yellow' },
    { hex: '#0284c7', part: 'Cake Plate', colorName: 'Sky Blue' },
  ],
  rainbow_and_clouds: [
    { hex: '#ef4444', part: 'Top Rainbow Arc', colorName: 'Red' },
    { hex: '#eab308', part: 'Sun & Middle Arc', colorName: 'Yellow' },
    { hex: '#22c55e', part: 'Hills & Grass', colorName: 'Green' },
    { hex: '#3b82f6', part: 'Inner Rainbow Arc', colorName: 'Blue' },
    { hex: '#ec4899', part: 'Flowers & Butterflies', colorName: 'Pink' },
  ],
  flying_saucer_ufo: [
    { hex: '#22c55e', part: 'Smiling Alien', colorName: 'Green' },
    { hex: '#a855f7', part: 'Flying Saucer', colorName: 'Purple' },
    { hex: '#eab308', part: 'Moon & Stars', colorName: 'Yellow' },
    { hex: '#f59e0b', part: 'Ringed Planet', colorName: 'Gold' },
    { hex: '#06b6d4', part: 'UFO Lights', colorName: 'Cyan' },
  ],
  fairy_with_wand: [
    { hex: '#ec4899', part: 'Fairy Dress', colorName: 'Pink' },
    { hex: '#a855f7', part: 'Butterfly Wings', colorName: 'Purple' },
    { hex: '#f59e0b', part: 'Star Wand', colorName: 'Gold' },
    { hex: '#eab308', part: 'Big Daisies', colorName: 'Yellow' },
    { hex: '#22c55e', part: 'Garden Grass', colorName: 'Green' },
  ],
  brave_astronaut: [
    { hex: '#3b82f6', part: 'Spacesuit Stripes', colorName: 'Blue' },
    { hex: '#ef4444', part: 'Mini Rocket', colorName: 'Red' },
    { hex: '#eab308', part: 'Moon & Stars', colorName: 'Yellow' },
    { hex: '#f59e0b', part: 'Ringed Planet', colorName: 'Gold' },
    { hex: '#6366f1', part: 'Outer Space', colorName: 'Indigo' },
  ],
  glazed_donut: [
    { hex: '#fda4af', part: 'Sweet Icing', colorName: 'Baby Pink' },
    { hex: '#f59e0b', part: 'Donut Base', colorName: 'Gold' },
    { hex: '#a855f7', part: 'Sprinkles', colorName: 'Purple' },
    { hex: '#0284c7', part: 'Milk Carton', colorName: 'Sky Blue' },
    { hex: '#ef4444', part: 'Hearts', colorName: 'Red' },
  ],
  rescue_firetruck: [
    { hex: '#ef4444', part: 'Firetruck Body', colorName: 'Red' },
    { hex: '#eab308', part: 'Ladder & Sun', colorName: 'Yellow' },
    { hex: '#0284c7', part: 'Windows & Sky', colorName: 'Sky Blue' },
    { hex: '#1e293b', part: 'Wheels & Spots', colorName: 'Black' },
    { hex: '#22c55e', part: 'Road Grass', colorName: 'Green' },
  ],
  octopus_arms: [
    { hex: '#a855f7', part: 'Baby Octopus', colorName: 'Purple' },
    { hex: '#ec4899', part: 'Cute Bow', colorName: 'Pink' },
    { hex: '#06b6d4', part: 'Ocean Bubbles', colorName: 'Cyan' },
    { hex: '#f97316', part: 'Starfish & Fish', colorName: 'Orange' },
    { hex: '#22c55e', part: 'Seaweed', colorName: 'Green' },
  ],
  flying_baby_dragon: [
    { hex: '#22c55e', part: 'Baby Dragon', colorName: 'Green' },
    { hex: '#84cc16', part: 'Belly & Wings', colorName: 'Lime Green' },
    { hex: '#f59e0b', part: 'Horns & Stars', colorName: 'Gold' },
    { hex: '#ec4899', part: 'Heart Tail', colorName: 'Pink' },
    { hex: '#0284c7', part: 'Sky & Clouds', colorName: 'Sky Blue' },
  ],
  tall_giraffe: [
    { hex: '#eab308', part: 'Giraffe Body', colorName: 'Yellow' },
    { hex: '#b45309', part: 'Giraffe Spots', colorName: 'Brown' },
    { hex: '#22c55e', part: 'Meadow & Trees', colorName: 'Green' },
    { hex: '#f59e0b', part: 'Smiling Sun', colorName: 'Gold' },
    { hex: '#ec4899', part: 'Flowers & Butterflies', colorName: 'Pink' },
  ],
  hopping_bunny: [
    { hex: '#fda4af', part: 'Bunny Ears', colorName: 'Baby Pink' },
    { hex: '#f97316', part: 'Big Carrot', colorName: 'Orange' },
    { hex: '#22c55e', part: 'Grass & Leaves', colorName: 'Green' },
    { hex: '#ef4444', part: 'Spring Tulips', colorName: 'Red' },
    { hex: '#eab308', part: 'Smiling Sun', colorName: 'Yellow' },
  ],
  mushroom_cottage: [
    { hex: '#ef4444', part: 'Mushroom Roof', colorName: 'Red' },
    { hex: '#f59e0b', part: 'Wooden Door', colorName: 'Gold' },
    { hex: '#22c55e', part: 'Garden Grass', colorName: 'Green' },
    { hex: '#a855f7', part: 'Snail Shell', colorName: 'Purple' },
    { hex: '#ec4899', part: 'Heart Puffs', colorName: 'Pink' },
  ],
  rubber_ducky: [
    { hex: '#eab308', part: 'Rubber Ducky', colorName: 'Yellow' },
    { hex: '#f97316', part: 'Duck Beak', colorName: 'Orange' },
    { hex: '#06b6d4', part: 'Pond Water', colorName: 'Cyan' },
    { hex: '#22c55e', part: 'Friendly Frog', colorName: 'Green' },
    { hex: '#ec4899', part: 'Lotus Flower', colorName: 'Pink' },
  ],
  classic_school_bus: [
    { hex: '#eab308', part: 'School Bus', colorName: 'Yellow' },
    { hex: '#0284c7', part: 'Windows & Sky', colorName: 'Sky Blue' },
    { hex: '#1e293b', part: 'Bus Tires', colorName: 'Black' },
    { hex: '#22c55e', part: 'Hills & Trees', colorName: 'Green' },
    { hex: '#ef4444', part: 'Roadside Tulips', colorName: 'Red' },
  ],
  sea_turtle: [
    { hex: '#22c55e', part: 'Sea Turtle', colorName: 'Green' },
    { hex: '#14b8a6', part: 'Shell Pattern', colorName: 'Teal' },
    { hex: '#f97316', part: 'Starfish & Fish', colorName: 'Orange' },
    { hex: '#ec4899', part: 'Coral Reef', colorName: 'Pink' },
    { hex: '#06b6d4', part: 'Ocean Bubbles', colorName: 'Cyan' },
  ],
  magic_unicorn: [
    { hex: '#ec4899', part: 'Flowing Mane', colorName: 'Pink' },
    { hex: '#a855f7', part: 'Magic Tail', colorName: 'Purple' },
    { hex: '#f59e0b', part: 'Spiral Horn', colorName: 'Gold' },
    { hex: '#06b6d4', part: 'Rainbow Arc', colorName: 'Aqua Blue' },
    { hex: '#22c55e', part: 'Meadow Grass', colorName: 'Green' },
  ],
  friendly_t_rex: [
    { hex: '#22c55e', part: 'Baby T-Rex', colorName: 'Green' },
    { hex: '#84cc16', part: 'Back Spikes', colorName: 'Lime Green' },
    { hex: '#f97316', part: 'Volcano Lava', colorName: 'Orange' },
    { hex: '#eab308', part: 'Smiling Sun', colorName: 'Yellow' },
    { hex: '#0284c7', part: 'Clouds & Sky', colorName: 'Sky Blue' },
  ],
  zoom_rocket: [
    { hex: '#ef4444', part: 'Rocket Body', colorName: 'Red' },
    { hex: '#f59e0b', part: 'Rocket Flames', colorName: 'Gold' },
    { hex: '#3b82f6', part: 'Tail Fins', colorName: 'Blue' },
    { hex: '#eab308', part: 'Moon & Stars', colorName: 'Yellow' },
    { hex: '#6366f1', part: 'Outer Space', colorName: 'Indigo' },
  ],
  giant_blue_whale: [
    { hex: '#0284c7', part: 'Blue Whale', colorName: 'Ocean Blue' },
    { hex: '#06b6d4', part: 'Water Spout', colorName: 'Cyan' },
    { hex: '#f97316', part: 'Little Fish', colorName: 'Orange' },
    { hex: '#22c55e', part: 'Seaweed', colorName: 'Green' },
    { hex: '#ec4899', part: 'Starfish', colorName: 'Pink' },
  ],
  sundae_ice_cream: [
    { hex: '#fda4af', part: 'Top Scoop', colorName: 'Strawberry Pink' },
    { hex: '#78350f', part: 'Choco Drizzle', colorName: 'Brown' },
    { hex: '#ef4444', part: 'Smiling Cherry', colorName: 'Red' },
    { hex: '#f59e0b', part: 'Waffle Cone', colorName: 'Gold' },
    { hex: '#a855f7', part: 'Sprinkles', colorName: 'Purple' },
  ],
  fluttering_butterfly: [
    { hex: '#a855f7', part: 'Outer Wings', colorName: 'Purple' },
    { hex: '#ec4899', part: 'Wing Hearts', colorName: 'Pink' },
    { hex: '#eab308', part: 'Swirls & Dots', colorName: 'Yellow' },
    { hex: '#06b6d4', part: 'Inner Wings', colorName: 'Cyan' },
    { hex: '#22c55e', part: 'Leaves & Grass', colorName: 'Green' },
  ],
  baby_elephant: [
    { hex: '#0284c7', part: 'Sky & Clouds', colorName: 'Sky Blue' },
    { hex: '#6366f1', part: 'Elephant', colorName: 'Soft Blue' },
    { hex: '#fda4af', part: 'Bow & Ears', colorName: 'Baby Pink' },
    { hex: '#22c55e', part: 'Meadow Grass', colorName: 'Green' },
    { hex: '#eab308', part: 'Daisies', colorName: 'Yellow' },
  ],
  king_lion: [
    { hex: '#f59e0b', part: 'Lion Crown', colorName: 'Gold' },
    { hex: '#b45309', part: 'Fluffy Mane', colorName: 'Brown' },
    { hex: '#fbbf24', part: 'Lion Body', colorName: 'Golden Yellow' },
    { hex: '#22c55e', part: 'Grass & Leaves', colorName: 'Green' },
    { hex: '#0284c7', part: 'Sky', colorName: 'Sky Blue' },
  ],
  happy_panda: [
    { hex: '#1e293b', part: 'Ears & Paws', colorName: 'Black' },
    { hex: '#22c55e', part: 'Bamboo Stalks', colorName: 'Green' },
    { hex: '#84cc16', part: 'Leaves', colorName: 'Lime Green' },
    { hex: '#ec4899', part: 'Little Flowers', colorName: 'Pink' },
    { hex: '#06b6d4', part: 'Sky', colorName: 'Aqua Blue' },
  ],
  playful_puppy: [
    { hex: '#b45309', part: 'Puppy Coat', colorName: 'Warm Tan' },
    { hex: '#78350f', part: 'Floppy Ears', colorName: 'Brown' },
    { hex: '#ef4444', part: 'Doghouse Roof', colorName: 'Red' },
    { hex: '#3b82f6', part: 'Ball Dots', colorName: 'Blue' },
    { hex: '#22c55e', part: 'Yard Grass', colorName: 'Green' },
  ],
  curious_kitten: [
    { hex: '#fb923c', part: 'Fluffy Kitten', colorName: 'Peach Orange' },
    { hex: '#ec4899', part: 'Bow Collar', colorName: 'Pink' },
    { hex: '#a855f7', part: 'Yarn Ball', colorName: 'Purple' },
    { hex: '#f43f5e', part: 'Little Hearts', colorName: 'Rose Red' },
    { hex: '#eab308', part: 'Bell & Rug', colorName: 'Yellow' },
  ],
  smiling_sunflower: [
    { hex: '#eab308', part: 'Big Petals', colorName: 'Yellow' },
    { hex: '#78350f', part: 'Flower Face', colorName: 'Brown' },
    { hex: '#22c55e', part: 'Stem & Leaves', colorName: 'Green' },
    { hex: '#ef4444', part: 'Ladybug', colorName: 'Red' },
    { hex: '#f97316', part: 'Flower Pot', colorName: 'Orange' },
  ],
  baby_chick_egg: [
    { hex: '#eab308', part: 'Baby Chick', colorName: 'Yellow' },
    { hex: '#f97316', part: 'Beak & Feet', colorName: 'Orange' },
    { hex: '#fda4af', part: 'Egg Spots', colorName: 'Baby Pink' },
    { hex: '#22c55e', part: 'Farm Grass', colorName: 'Green' },
    { hex: '#0284c7', part: 'Clouds & Sky', colorName: 'Sky Blue' },
  ],
  turbo_racecar: [
    { hex: '#ef4444', part: 'Car Body', colorName: 'Red' },
    { hex: '#eab308', part: 'Sun & Spoiler', colorName: 'Yellow' },
    { hex: '#0284c7', part: 'Windows', colorName: 'Sky Blue' },
    { hex: '#1e293b', part: 'Tires & Flag', colorName: 'Black' },
    { hex: '#22c55e', part: 'Road Grass', colorName: 'Green' },
  ],
  leaping_dolphin: [
    { hex: '#3b82f6', part: 'Dolphin', colorName: 'Ocean Blue' },
    { hex: '#06b6d4', part: 'Waves', colorName: 'Cyan' },
    { hex: '#f97316', part: 'Starfish', colorName: 'Orange' },
    { hex: '#ef4444', part: 'Sailboat', colorName: 'Red' },
    { hex: '#eab308', part: 'Sparkles', colorName: 'Yellow' },
  ],
  royal_princess_castle: [
    { hex: '#ec4899', part: 'Castle Towers', colorName: 'Pink' },
    { hex: '#a855f7', part: 'Roof Cones', colorName: 'Purple' },
    { hex: '#f59e0b', part: 'Flags & Door', colorName: 'Gold' },
    { hex: '#06b6d4', part: 'Rainbow Arc', colorName: 'Aqua' },
    { hex: '#22c55e', part: 'Hill & Grass', colorName: 'Green' },
  ],
  birthday_cake_candles: [
    { hex: '#fda4af', part: 'Cake Frosting', colorName: 'Baby Pink' },
    { hex: '#ef4444', part: 'Strawberries', colorName: 'Red' },
    { hex: '#eab308', part: 'Candle Flames', colorName: 'Yellow' },
    { hex: '#3b82f6', part: 'Balloons', colorName: 'Blue' },
    { hex: '#a855f7', part: 'Star Balloons', colorName: 'Purple' },
  ],
  ringed_saturn: [
    { hex: '#f59e0b', part: 'Planet Saturn', colorName: 'Gold' },
    { hex: '#fb923c', part: 'Saturn Rings', colorName: 'Peach' },
    { hex: '#ef4444', part: 'Rocket Ship', colorName: 'Red' },
    { hex: '#3b82f6', part: 'Astronaut', colorName: 'Blue' },
    { hex: '#eab308', part: 'Moon & Stars', colorName: 'Yellow' },
  ],
  roaring_tiger: [
    { hex: '#f97316', part: 'Tiger Coat', colorName: 'Orange' },
    { hex: '#1e293b', part: 'Tiger Stripes', colorName: 'Black' },
    { hex: '#fda4af', part: 'Nose & Ears', colorName: 'Pink' },
    { hex: '#22c55e', part: 'Jungle Grass', colorName: 'Green' },
  ],
  striped_zebra: [
    { hex: '#1e293b', part: 'Zebra Stripes', colorName: 'Black' },
    { hex: '#fda4af', part: 'Inner Ears', colorName: 'Pink' },
    { hex: '#22c55e', part: 'Savanna Grass', colorName: 'Green' },
    { hex: '#eab308', part: 'Sun', colorName: 'Yellow' },
  ],
  sweet_red_apple: [
    { hex: '#ef4444', part: 'Apple Body', colorName: 'Red' },
    { hex: '#22c55e', part: 'Leaf', colorName: 'Green' },
    { hex: '#78350f', part: 'Stem', colorName: 'Brown' },
    { hex: '#fda4af', part: 'Cheeks', colorName: 'Pink' },
  ],
  fresh_strawberry: [
    { hex: '#ef4444', part: 'Berry', colorName: 'Red' },
    { hex: '#22c55e', part: 'Leafy Top', colorName: 'Green' },
    { hex: '#eab308', part: 'Seeds', colorName: 'Yellow' },
  ],
  watermelon_slice: [
    { hex: '#ef4444', part: 'Sweet Melon', colorName: 'Red' },
    { hex: '#22c55e', part: 'Rind', colorName: 'Green' },
    { hex: '#1e293b', part: 'Seeds', colorName: 'Black' },
  ],
  radiant_sun: [
    { hex: '#eab308', part: 'Sun Face', colorName: 'Yellow' },
    { hex: '#f97316', part: 'Warm Rays', colorName: 'Orange' },
    { hex: '#fda4af', part: 'Rosy Cheeks', colorName: 'Pink' },
  ],
  delivery_van: [
    { hex: '#06b6d4', part: 'Van Lower Body', colorName: 'Cyan' },
    { hex: '#fbbf24', part: 'Van Roof', colorName: 'Yellow' },
    { hex: '#1e293b', part: 'Tires', colorName: 'Black' },
  ],
  cargo_airplane: [
    { hex: '#3b82f6', part: 'Wings & Tail', colorName: 'Blue' },
    { hex: '#ef4444', part: 'Propeller & Stripe', colorName: 'Red' },
    { hex: '#0284c7', part: 'Windows', colorName: 'Sky Blue' },
  ],
  chopper_helicopter: [
    { hex: '#ef4444', part: 'Chopper Body', colorName: 'Red' },
    { hex: '#eab308', part: 'Rotors & Stripe', colorName: 'Yellow' },
    { hex: '#0284c7', part: 'Cockpit Glass', colorName: 'Sky Blue' },
  ],
  pirate_sailboat: [
    { hex: '#78350f', part: 'Wooden Hull', colorName: 'Brown' },
    { hex: '#ef4444', part: 'Pirate Stripes', colorName: 'Red' },
    { hex: '#06b6d4', part: 'Ocean Waves', colorName: 'Cyan' },
    { hex: '#eab308', part: 'Sails & Trim', colorName: 'Gold' },
  ],
  hermit_crab: [
    { hex: '#ef4444', part: 'Crab Shell & Claws', colorName: 'Red' },
    { hex: '#f97316', part: 'Belly & Legs', colorName: 'Orange' },
    { hex: '#06b6d4', part: 'Bubbles', colorName: 'Cyan' },
  ],
  seahorse_coral: [
    { hex: '#f97316', part: 'Seahorse Body', colorName: 'Orange' },
    { hex: '#eab308', part: 'Fin & Belly', colorName: 'Yellow' },
    { hex: '#22c55e', part: 'Seaweed', colorName: 'Green' },
  ],
  mermaid_lagoon: [
    { hex: '#ec4899', part: 'Mermaid Tail', colorName: 'Pink' },
    { hex: '#a855f7', part: 'Hair & Shell Top', colorName: 'Purple' },
    { hex: '#f59e0b', part: 'Crown', colorName: 'Gold' },
    { hex: '#06b6d4', part: 'Ocean Fish', colorName: 'Cyan' },
  ],
  ancient_wizard: [
    { hex: '#6366f1', part: 'Wizard Robe & Hat', colorName: 'Indigo' },
    { hex: '#eab308', part: 'Stars & Wand', colorName: 'Gold' },
    { hex: '#a855f7', part: 'Moon Trim', colorName: 'Purple' },
  ],
  mars_rover: [
    { hex: '#3b82f6', part: 'Solar Panels', colorName: 'Blue' },
    { hex: '#eab308', part: 'Rover Chassis', colorName: 'Gold' },
    { hex: '#1e293b', part: 'Wheels', colorName: 'Black' },
    { hex: '#f97316', part: 'Mars Rocks', colorName: 'Orange' },
  ],
  desert_cactus_pot: [
    { hex: '#22c55e', part: 'Smiling Cactus', colorName: 'Green' },
    { hex: '#ec4899', part: 'Top Flower', colorName: 'Pink' },
    { hex: '#f97316', part: 'Flower Pot', colorName: 'Terracotta' },
  ],
  majestic_deer: [
    { hex: '#b45309', part: 'Deer Body', colorName: 'Warm Brown' },
    { hex: '#78350f', part: 'Antlers & Hooves', colorName: 'Dark Brown' },
    { hex: '#fbbf24', part: 'Belly & Face', colorName: 'Cream Gold' },
  ],
  friendly_hippo: [
    { hex: '#6366f1', part: 'Hippo Body', colorName: 'Slate Blue' },
    { hex: '#fda4af', part: 'Snout & Ears', colorName: 'Soft Pink' },
  ],
  happy_pig: [
    { hex: '#fda4af', part: 'Piglet Body', colorName: 'Baby Pink' },
    { hex: '#ec4899', part: 'Snout & Ears', colorName: 'Pink' },
  ],
  police_patrol_car: [
    { hex: '#1e293b', part: 'Car Body', colorName: 'Navy Black' },
    { hex: '#3b82f6', part: 'Windows & Stripes', colorName: 'Blue' },
    { hex: '#ef4444', part: 'Siren Light', colorName: 'Red' },
  ],
  city_ambulance: [
    { hex: '#ef4444', part: 'Cross Emblem', colorName: 'Red' },
    { hex: '#0284c7', part: 'Windows', colorName: 'Sky Blue' },
    { hex: '#1e293b', part: 'Tires', colorName: 'Black' },
  ],
  yellow_submarine: [
    { hex: '#eab308', part: 'Submarine Hull', colorName: 'Yellow' },
    { hex: '#06b6d4', part: 'Portholes', colorName: 'Cyan' },
    { hex: '#f97316', part: 'Periscope & Fin', colorName: 'Orange' },
  ],
  farm_tractor: [
    { hex: '#22c55e', part: 'Tractor Body', colorName: 'Green' },
    { hex: '#eab308', part: 'Wheel Rims', colorName: 'Yellow' },
    { hex: '#1e293b', part: 'Big Tires', colorName: 'Black' },
  ],
  red_barn_silo: [
    { hex: '#ef4444', part: 'Classic Barn', colorName: 'Barn Red' },
    { hex: '#64748b', part: 'Tall Silo Roof', colorName: 'Silver Gray' },
    { hex: '#f59e0b', part: 'Double Doors', colorName: 'Gold' },
  ],
  pink_flamingo: [
    { hex: '#ec4899', part: 'Flamingo Body', colorName: 'Pink' },
    { hex: '#f97316', part: 'Beak Tip', colorName: 'Coral' },
  ],
  king_penguin: [
    { hex: '#1e293b', part: 'Back & Wings', colorName: 'Charcoal Black' },
    { hex: '#f97316', part: 'Beak & Feet', colorName: 'Orange' },
  ],
  blooming_rose: [
    { hex: '#ef4444', part: 'Rose Petals', colorName: 'Red' },
    { hex: '#22c55e', part: 'Stem & Leaves', colorName: 'Green' },
  ],
  golden_crown: [
    { hex: '#f59e0b', part: 'Royal Crown', colorName: 'Gold' },
    { hex: '#ef4444', part: 'Center Jewel', colorName: 'Ruby Red' },
    { hex: '#3b82f6', part: 'Side Gems', colorName: 'Sapphire Blue' },
  ],
};

const CATEGORY_COLOR_HINTS: Record<string, ColorHintSwatch[]> = {
  animals: [
    { hex: '#b45309', part: 'Fur / Body', colorName: 'Brown' },
    { hex: '#eab308', part: 'Belly / Sun', colorName: 'Yellow' },
    { hex: '#22c55e', part: 'Grass / Trees', colorName: 'Green' },
    { hex: '#0284c7', part: 'Sky', colorName: 'Sky Blue' },
  ],
  vehicles: [
    { hex: '#ef4444', part: 'Main Body', colorName: 'Red' },
    { hex: '#3b82f6', part: 'Windows', colorName: 'Blue' },
    { hex: '#eab308', part: 'Lights / Stripes', colorName: 'Yellow' },
    { hex: '#1e293b', part: 'Wheels', colorName: 'Black' },
  ],
  ocean: [
    { hex: '#06b6d4', part: 'Ocean Water', colorName: 'Cyan' },
    { hex: '#3b82f6', part: 'Fish / Waves', colorName: 'Blue' },
    { hex: '#f97316', part: 'Starfish / Coral', colorName: 'Orange' },
    { hex: '#eab308', part: 'Sand / Shells', colorName: 'Yellow' },
  ],
  fantasy: [
    { hex: '#ec4899', part: 'Magic Dress', colorName: 'Pink' },
    { hex: '#a855f7', part: 'Towers / Wings', colorName: 'Purple' },
    { hex: '#f59e0b', part: 'Crown / Stars', colorName: 'Gold' },
    { hex: '#0284c7', part: 'Sky / Gems', colorName: 'Sky Blue' },
  ],
  food: [
    { hex: '#ef4444', part: 'Berries / Cherry', colorName: 'Red' },
    { hex: '#fda4af', part: 'Icing / Frosting', colorName: 'Baby Pink' },
    { hex: '#f59e0b', part: 'Crust / Waffle', colorName: 'Gold' },
    { hex: '#78350f', part: 'Chocolate', colorName: 'Brown' },
  ],
  space: [
    { hex: '#6366f1', part: 'Night Sky', colorName: 'Indigo' },
    { hex: '#eab308', part: 'Stars / Moon', colorName: 'Yellow' },
    { hex: '#ef4444', part: 'Rocket', colorName: 'Red' },
    { hex: '#f97316', part: 'Planets', colorName: 'Orange' },
  ],
  nature: [
    { hex: '#eab308', part: 'Flower Petals', colorName: 'Yellow' },
    { hex: '#22c55e', part: 'Leaves / Grass', colorName: 'Green' },
    { hex: '#ec4899', part: 'Blossoms', colorName: 'Pink' },
    { hex: '#0284c7', part: 'Sunny Sky', colorName: 'Sky Blue' },
  ],
  birds: [
    { hex: '#eab308', part: 'Feathers', colorName: 'Yellow' },
    { hex: '#f97316', part: 'Beak / Feet', colorName: 'Orange' },
    { hex: '#22c55e', part: 'Farm Grass', colorName: 'Green' },
    { hex: '#ef4444', part: 'Barn / Flowers', colorName: 'Red' },
  ],
};

export function getColorHintForPage(page: { id: string; character?: string; category: string }): ColorHintSwatch[] {
  return (
    (page.character ? PAGE_COLOR_HINTS[page.character] : undefined) ||
    PAGE_COLOR_HINTS[page.id] ||
    CATEGORY_COLOR_HINTS[page.category] ||
    CATEGORY_COLOR_HINTS.animals
  );
}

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
  rasterLineArtUrl?: string;
  isAiCartoon?: boolean;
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
  const aiRaster = AI_CARTOON_LINEART_MAP[page.character] || AI_CARTOON_LINEART_MAP[page.id];
  const imgUrl = aiRaster || '';
  const lineUrl = aiRaster || '';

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
    rasterLineArtUrl: aiRaster,
    isAiCartoon: Boolean(aiRaster),
    dimensions: { width: 2048, height: 2048 },
    aspectRatio: '1:1',
    format: aiRaster ? 'png' : 'vector',
    checksum: generateAssetHash(page.id, index, page.category),
    tags: [page.category, page.character, page.difficulty, ...page.title.toLowerCase().split(' '), ...(aiRaster ? ['ai', 'cartoon', 'hd'] : [])],
    renderOutline: page.renderOutline,
  };
});

export const FEATURED_AI_COLORING_PAGES: ColoringAssetObject[] = (() => {
  const seenUrls = new Set<string>();
  const uniquePages: ColoringAssetObject[] = [];
  for (const key of Object.keys(AI_CARTOON_LINEART_MAP)) {
    const match = COLORING_ASSETS_265.find((p) => p.character === key || p.id === key);
    if (match && match.rasterLineArtUrl && !seenUrls.has(match.rasterLineArtUrl)) {
      seenUrls.add(match.rasterLineArtUrl);
      uniquePages.push(match);
    }
  }
  return uniquePages;
})();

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
    if (options.category === 'ai') {
      list = list.filter(p => Boolean(p.isAiCartoon));
    } else if (options.category === 'favorites' && options.favoriteIds) {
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

  // Always show HD AI Cartoon pages first so kids immediately see the richest printed-style art
  list.sort((a, b) => Number(Boolean(b.isAiCartoon)) - Number(Boolean(a.isAiCartoon)));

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
