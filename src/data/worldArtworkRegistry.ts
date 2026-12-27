import heroHomePromax from '../assets/images/hero_home_promax_1797685373133.jpg';
import proMaxStorybookTexture from '../assets/images/pro_max_storybook_texture_1797685375133.jpg';
import partyDecorStudioHero from '../assets/images/party_decor_studio_hero_1797685375063.jpg';
import dailyMissionsQuestHero from '../assets/images/daily_missions_quest_hero_1797685371222.jpg';
import progressReportHero from '../assets/images/progress_report_hero_1797685374350.jpg';

import ui8dSplashHero from '../assets/images/ui_8d_splash_hero_1797424018653.jpg';
import coloringStudioHero from '../assets/images/coloring_book_clear_1798355140817.jpg';
import abcWorldHero from '../assets/images/abc_world_hero_promax_1798031198059.jpg';
import numbersWorldHero from '../assets/images/numbers_100_promax_1798355166496.jpg';
import barakhadi8dPromax from '../assets/images/barakhadi_8d_promax_1798207480006.jpg';
import storiesWorldHero from '../assets/images/stories_world_hero_promax_1798031200978.jpg';
import ui8dStoryMaker from '../assets/images/ui_8d_story_maker_1797501859360.jpg';

import jigsawHero from '../assets/images/puzzle_world_clear_1798355143720.jpg';
import shapesColorsHero from '../assets/images/shapes_colors_hero_promax_1798030792209.jpg';
import matchingGameHero from '../assets/images/matching_game_hero_promax_1798030794168.jpg';
import memoryGameHero from '../assets/images/memory_game_hero_promax_1798030794937.jpg';
import wordBuilderOwl from '../assets/images/word_builder_owl_1797506431063.jpg';
import patternTrain8dPromax from '../assets/images/pattern_train_8d_promax_1798207481780.jpg';
import clockTimeHeroBuddy from '../assets/images/clock_time_hero_buddy_1797584555004.jpg';
import balloonPop8dPromax from '../assets/images/balloon_pop_8d_promax_1798207480348.jpg';
import voiceQuiz8dPromax from '../assets/images/voice_quiz_8d_promax_1798207481918.jpg';
import animalSoundQuizStage from '../assets/images/animal_sound_quiz_stage_1797584898375.jpg';
import minigamesArcade8dPromax from '../assets/images/minigames_arcade_8d_promax_1798207482009.jpg';

import magicStickerBook from '../assets/images/magic_sticker_book_1797506431542.jpg';
import pianoBandHero from '../assets/images/piano_band_hero_promax_1798030794148.jpg';
import soundboardSongbirdStudio from '../assets/images/soundboard_songbird_studio_1797506430263.jpg';
import ui8dVoiceStudio from '../assets/images/ui_8d_voice_studio_1797424479983.jpg';
import voiceAnimalGuessStudio from '../assets/images/voice_animal_guess_studio_1797584554652.jpg';
import spaceDinoHero from '../assets/images/space_dino_hero_promax_1798030796747.jpg';
import scienceLabHero from '../assets/images/science_lab_hero_promax_1798030796821.jpg';
import stickerMaker8dPromax from '../assets/images/sticker_maker_8d_promax_1798207480322.jpg';

import myArtworkGalleryEasel from '../assets/images/my_artwork_gallery_easel_1797507938144.jpg';
import rewardsHero from '../assets/images/rewards_hero_promax_1797763056974.jpg';
import dailyRewardsTreasureBox from '../assets/images/daily_rewards_treasure_box_1797507938144.jpg';
import stickerAlbumBook from '../assets/images/sticker_album_book_1797584553814.jpg';
import stickerStorePastelShop from '../assets/images/sticker_store_pastel_shop_1797507938956.jpg';
import luckyPrizeWheel from '../assets/images/lucky_prize_wheel_1797584554261.jpg';
import petBuddyRoomHero from '../assets/images/pet_buddy_room_hero_1797675678372.jpg';

export interface WorldArtworkAsset {
  src: string;
  alt: string;
}

export const PRO_MAX_MEDIA = {
  heroHomePromax,
  splashHero: ui8dSplashHero,
  storybookTexture: proMaxStorybookTexture,
  partyDecorStudioHero,
  dailyMissionsQuestHero,
  progressReportHero,
  luckyPrizeWheel,
  petBuddyRoomHero,
} as const;

export const WORLD_ARTWORK_BY_ID: Record<string, WorldArtworkAsset> = {
  abc: {
    src: abcWorldHero,
    alt: '8D 3D Cartoon ABC Wooden Blocks with Smiling Red Apple',
  },
  numbers: {
    src: numbersWorldHero,
    alt: '8D 3D Baby Elephant with Rainbow Abacus and 1 2 3 and 100 Toy Blocks',
  },
  barakhadi: {
    src: barakhadi8dPromax,
    alt: '8D 3D Hindi Letter Blocks with Baby Peacock and Smiling Lotus',
  },
  coloring: {
    src: coloringStudioHero,
    alt: '8D 3D Open Spiral Coloring Book Half Rainbow Painted Butterfly and Crayons',
  },
  stories_poems: {
    src: storiesWorldHero,
    alt: '8D 3D Magical Open Storybook with Sleeping Bear and Starry Moon',
  },
  kid_story_maker: {
    src: ui8dStoryMaker,
    alt: '8D 3D Panda and Bunny Making a Pop-Up Castle Storybook',
  },
  jigsaw: {
    src: jigsawHero,
    alt: '8D 3D Colorful Jigsaw Puzzle of Smiling Puppy and Rainbow with Kitten Snapping Last Piece',
  },
  shapes: {
    src: shapesColorsHero,
    alt: '8D 3D Smiling Rainbow Cartoon Geometric Shapes on Clouds',
  },
  matching: {
    src: matchingGameHero,
    alt: '8D 3D Cartoon Puppy and Duckling Matching Picture Cards',
  },
  memory: {
    src: memoryGameHero,
    alt: '8D 3D Floating Cartoon Memory Flip Cards',
  },
  word_builder: {
    src: wordBuilderOwl,
    alt: '8D 3D Cartoon Owl Spelling C A T Words with Blocks',
  },
  pattern_train: {
    src: patternTrain8dPromax,
    alt: '8D 3D Toy Train Carrying Alternating Red Circle and Yellow Star Pattern Blocks',
  },
  clock_game: {
    src: clockTimeHeroBuddy,
    alt: '8D 3D Smiling Cartoon Toy Clock Character with Wooden Number Blocks',
  },
  balloon_counting: {
    src: balloonPop8dPromax,
    alt: '8D 3D Glossy 1 2 3 Balloons with Bunny Popping Sparkle Bubble',
  },
  animal_sound_quiz: {
    src: animalSoundQuizStage,
    alt: '8D 3D Cartoon Lion Cub, Puppy, Frog and Duckling Listening to Sound Button',
  },
  quiz_mode: {
    src: voiceQuiz8dPromax,
    alt: '8D 3D Baby Owl Pressing Glowing Quiz Buzzer with A and B Buttons',
  },
  minigames: {
    src: minigamesArcade8dPromax,
    alt: '8D 3D Kids Toy Arcade Machine with Fox Playing Tic Tac Toe and Mini Games',
  },
  music_piano: {
    src: pianoBandHero,
    alt: '8D 3D Cartoon Bunny Playing Rainbow Toy Piano',
  },
  magical_sticker_book: {
    src: magicStickerBook,
    alt: '8D 3D Open Magic Sticker Book with Unicorn and Rocket',
  },
  soundboard: {
    src: soundboardSongbirdStudio,
    alt: '8D 3D Cartoon Blue Songbird with Rainbow Sound Buttons',
  },
  voice_studio: {
    src: ui8dVoiceStudio,
    alt: '8D 3D Cartoon Lion Cub Singing at Golden Microphone',
  },
  voice_animal_guess: {
    src: voiceAnimalGuessStudio,
    alt: '8D 3D Baby Lion Cub and Frog Singing at Golden Microphone',
  },
  space_dino: {
    src: spaceDinoHero,
    alt: '8D 3D Cartoon Space Rocket and Friendly Dinosaur Adventure',
  },
  science_lab: {
    src: scienceLabHero,
    alt: '8D 3D Cartoon Plant Sprout Science Discovery Lab',
  },
  sticker_designer: {
    src: stickerMaker8dPromax,
    alt: '8D 3D Baby Panda Crafting Holographic Crown, Rocket and Rainbow Stickers',
  },
  party_decor: {
    src: partyDecorStudioHero,
    alt: '8D 3D Cartoon Rainbow Birthday Cake, Balloons and Teddy Bear Party Room',
  },
  pet_buddy: {
    src: petBuddyRoomHero,
    alt: '8D 3D Smiling Baby Lion Cub Wearing Crown and Bowtie with Apple and Cupcake',
  },
  my_artwork: {
    src: myArtworkGalleryEasel,
    alt: '8D 3D Kids Art Gallery Easel with Pastel Paintings',
  },
  rewards: {
    src: rewardsHero,
    alt: '8D 3D Golden Star Trophy and Treasure Chest',
  },
  trophy_room: {
    src: rewardsHero,
    alt: '8D 3D Golden Star Trophy and Treasure Chest',
  },
  daily_rewards: {
    src: dailyRewardsTreasureBox,
    alt: '8D 3D Golden Treasure Chest Overflowing with Star Coins',
  },
  daily_missions: {
    src: dailyMissionsQuestHero,
    alt: '8D 3D Cartoon Fox Explorer Holding Golden Star Compass and Treasure Map',
  },
  sticker_album: {
    src: stickerAlbumBook,
    alt: '8D 3D Open Pastel Sticker Album with Unicorn and Rocket Stickers',
  },
  sticker_store: {
    src: stickerStorePastelShop,
    alt: '8D 3D Baby Panda at Pastel Sticker Toy Shop',
  },
  progress: {
    src: progressReportHero,
    alt: '8D 3D Cartoon Baby Owl Teacher with Colorful Star Progress Board',
  },
  spin_wheel: {
    src: luckyPrizeWheel,
    alt: '8D 3D Vibrant Rainbow Prize Wheel with Golden Stars',
  },
};
