import heroHomePromax from '../assets/images/hero_home_promax_1797685373133.jpg';
import proMaxStorybookTexture from '../assets/images/pro_max_storybook_texture_1797685375133.jpg';
import partyDecorStudioHero from '../assets/images/party_decor_studio_hero_1797685375063.jpg';
import dailyMissionsQuestHero from '../assets/images/daily_missions_quest_hero_1797685371222.jpg';
import progressReportHero from '../assets/images/progress_report_hero_1797685374350.jpg';

import ui8dSplashHero from '../assets/images/ui_8d_splash_hero_1797424018653.jpg';
import ui8dColoringStudio from '../assets/images/ui_8d_coloring_studio_1797424018770.jpg';
import ui8dAbcNumbers from '../assets/images/ui_8d_abc_numbers_1797424019147.jpg';
import numbersCountingWorld from '../assets/images/numbers_counting_world_1797506428424.jpg';
import barakhadiLotusStudio from '../assets/images/barakhadi_lotus_studio_1797507938160.jpg';
import ui8dStoriesMagic from '../assets/images/ui_8d_stories_magic_1797424019757.jpg';
import ui8dStoryMaker from '../assets/images/ui_8d_story_maker_1797501859360.jpg';

import ui8dPuzzlesArcade from '../assets/images/ui_8d_puzzles_arcade_1797424020016.jpg';
import ui8dShapesMatching from '../assets/images/ui_8d_shapes_matching_1797424481267.jpg';
import animalMatchingGame from '../assets/images/animal_matching_game_1797506430986.jpg';
import memoryFlipCards from '../assets/images/memory_flip_cards_1797506431964.jpg';
import wordBuilderOwl from '../assets/images/word_builder_owl_1797506431063.jpg';
import ui8dWordPattern from '../assets/images/ui_8d_word_pattern_1797424483206.jpg';
import clockTimeHeroBuddy from '../assets/images/clock_time_hero_buddy_1797584555004.jpg';
import ui8dBalloonPop from '../assets/images/ui_8d_balloon_pop_1797424483228.jpg';
import quizOwlStarStage from '../assets/images/quiz_owl_star_stage_1797507937319.jpg';
import animalSoundQuizStage from '../assets/images/animal_sound_quiz_stage_1797584898375.jpg';
import miniGamesToyArcade from '../assets/images/mini_games_toy_arcade_1797507937568.jpg';

import magicStickerBook from '../assets/images/magic_sticker_book_1797506431542.jpg';
import ui8dPianoMusic from '../assets/images/ui_8d_piano_music_1797424479107.jpg';
import soundboardSongbirdStudio from '../assets/images/soundboard_songbird_studio_1797506430263.jpg';
import ui8dVoiceStudio from '../assets/images/ui_8d_voice_studio_1797424479983.jpg';
import voiceAnimalGuessStudio from '../assets/images/voice_animal_guess_studio_1797584554652.jpg';
import storySpaceRocket from '../assets/images/story_space_rocket_1797418902149.jpg';
import scienceNatureSprout from '../assets/images/science_nature_sprout_1797584555884.jpg';
import ui8dStickerStudio from '../assets/images/ui_8d_sticker_studio_1797424482538.jpg';

import myArtworkGalleryEasel from '../assets/images/my_artwork_gallery_easel_1797507938144.jpg';
import ui8dRewardsTrophy from '../assets/images/ui_8d_rewards_trophy_1797424020514.jpg';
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
    src: ui8dAbcNumbers,
    alt: '3D Cartoon ABC Wooden Blocks',
  },
  numbers: {
    src: numbersCountingWorld,
    alt: '3D Baby Elephant Counting 1 2 3 Wooden Blocks',
  },
  barakhadi: {
    src: barakhadiLotusStudio,
    alt: '3D Smiling Pink Lotus with Hindi Wooden Blocks',
  },
  coloring: {
    src: ui8dColoringStudio,
    alt: '3D Cartoon Art Easel and Rainbow Paintbrush',
  },
  stories_poems: {
    src: ui8dStoriesMagic,
    alt: '3D Magical Open Storybook with Cute Owl and Castle',
  },
  kid_story_maker: {
    src: ui8dStoryMaker,
    alt: '3D Panda and Bunny Making a Pop-Up Storybook',
  },
  jigsaw: {
    src: ui8dPuzzlesArcade,
    alt: '3D Cartoon Jigsaw Puzzle Pieces',
  },
  shapes: {
    src: ui8dShapesMatching,
    alt: '3D Smiling Cartoon Geometric Shapes',
  },
  matching: {
    src: animalMatchingGame,
    alt: '3D Cartoon Puppy and Duckling Matching Picture Cards',
  },
  memory: {
    src: memoryFlipCards,
    alt: '3D Floating Cartoon Memory Flip Cards',
  },
  word_builder: {
    src: wordBuilderOwl,
    alt: '3D Cartoon Owl Spelling Words with Blocks',
  },
  pattern_train: {
    src: ui8dWordPattern,
    alt: '3D Cartoon Express Train on Rainbow Clouds',
  },
  clock_game: {
    src: clockTimeHeroBuddy,
    alt: '3D Smiling Cartoon Toy Clock Character with Wooden Number Blocks',
  },
  balloon_counting: {
    src: ui8dBalloonPop,
    alt: '3D Cartoon Iridescent Bubbles and Balloons',
  },
  animal_sound_quiz: {
    src: animalSoundQuizStage,
    alt: '3D Cartoon Lion Cub, Puppy, Frog and Duckling Listening to Sound Button',
  },
  quiz_mode: {
    src: quizOwlStarStage,
    alt: '3D Baby Owl Quiz Stage with Golden Star Buttons',
  },
  minigames: {
    src: miniGamesToyArcade,
    alt: '3D Colorful Toy Arcade Chest with Bunny and Bubbles',
  },
  music_piano: {
    src: ui8dPianoMusic,
    alt: '3D Cartoon Bunny Playing Rainbow Toy Piano',
  },
  magical_sticker_book: {
    src: magicStickerBook,
    alt: '3D Open Magic Sticker Book with Unicorn and Rocket',
  },
  soundboard: {
    src: soundboardSongbirdStudio,
    alt: '3D Cartoon Blue Songbird with Rainbow Sound Buttons',
  },
  voice_studio: {
    src: ui8dVoiceStudio,
    alt: '3D Cartoon Lion Cub Singing at Golden Microphone',
  },
  voice_animal_guess: {
    src: voiceAnimalGuessStudio,
    alt: '3D Baby Lion Cub and Frog Singing at Golden Microphone',
  },
  space_dino: {
    src: storySpaceRocket,
    alt: '3D Cartoon Space Rocket Adventure',
  },
  science_lab: {
    src: scienceNatureSprout,
    alt: '3D Cartoon Green Plant Sprout with Watering Can and Butterfly',
  },
  sticker_designer: {
    src: ui8dStickerStudio,
    alt: '3D Cartoon Magic Sticker Wand and Crown Stickers',
  },
  party_decor: {
    src: partyDecorStudioHero,
    alt: '3D Cartoon Rainbow Birthday Cake, Balloons and Teddy Bear Party Room',
  },
  pet_buddy: {
    src: petBuddyRoomHero,
    alt: '3D Smiling Baby Lion Cub Wearing Crown and Bowtie with Apple and Cupcake',
  },
  my_artwork: {
    src: myArtworkGalleryEasel,
    alt: '3D Kids Art Gallery Easel with Pastel Paintings',
  },
  rewards: {
    src: ui8dRewardsTrophy,
    alt: '3D Golden Star Trophy and Treasure Chest',
  },
  trophy_room: {
    src: ui8dRewardsTrophy,
    alt: '3D Golden Star Trophy and Treasure Chest',
  },
  daily_rewards: {
    src: dailyRewardsTreasureBox,
    alt: '3D Golden Treasure Chest Overflowing with Star Coins',
  },
  daily_missions: {
    src: dailyMissionsQuestHero,
    alt: '3D Cartoon Fox Explorer Holding Golden Star Compass and Treasure Map',
  },
  sticker_album: {
    src: stickerAlbumBook,
    alt: '3D Open Pastel Sticker Album with Unicorn and Rocket Stickers',
  },
  sticker_store: {
    src: stickerStorePastelShop,
    alt: '3D Baby Panda at Pastel Sticker Toy Shop',
  },
  progress: {
    src: progressReportHero,
    alt: '3D Cartoon Baby Owl Teacher with Colorful Star Progress Board',
  },
  spin_wheel: {
    src: luckyPrizeWheel,
    alt: '3D Vibrant Rainbow Prize Wheel with Golden Stars',
  },
};
