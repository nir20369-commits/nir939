import crowImg from '../assets/images/story_thirsty_crow_1797418901288.jpg';
import crowPotPeekImg from '../assets/images/story_crow_pot_peek_1797426224896.jpg';
import crowPebblesImg from '../assets/images/story_crow_pebbles_1797419831280.jpg';
import crowDrinkImg from '../assets/images/story_crow_water_drink_1797421961151.jpg';
import lionMouseImg from '../assets/images/story_lion_mouse_1797418902281.jpg';
import lionKindReleaseImg from '../assets/images/story_lion_kind_release_1797426224600.jpg';
import lionRescueNetImg from '../assets/images/story_lion_rescue_net_1797419829219.jpg';
import lionFriendsImg from '../assets/images/story_lion_mouse_friends_1797421958679.jpg';
import spaceRocketImg from '../assets/images/story_space_rocket_1797418902149.jpg';
import rocketRainbowStarsImg from '../assets/images/story_rocket_rainbow_stars_1797426226181.jpg';
import moonDreamImg from '../assets/images/story_moon_dream_bed_1797419832086.jpg';
import twinkleCozyBedImg from '../assets/images/story_twinkle_cozy_bed_1797426226564.jpg';
import rabbitTortoiseImg from '../assets/images/story_rabbit_tortoise_race_1797419831904.jpg';
import hareNapImg from '../assets/images/story_hare_nap_tree_1797421960974.jpg';
import tortoiseSteadyWalkImg from '../assets/images/story_tortoise_steady_walk_1797426226924.jpg';
import tortoiseTrophyImg from '../assets/images/story_tortoise_trophy_win_1797421962324.jpg';
import woodcutterRiverDropImg from '../assets/images/story_woodcutter_river_drop_1797426225451.jpg';
import honestWoodcutterImg from '../assets/images/story_honest_woodcutter_1797419830846.jpg';
import woodcutterGiftImg from '../assets/images/story_woodcutter_river_gift_1797421963127.jpg';
import antsHarvestImg from '../assets/images/story_ants_grasshopper_1797419832805.jpg';
import antsWarmFeastImg from '../assets/images/story_ants_warm_feast_1797421960276.jpg';
import storyCleverFoxImg from '../assets/images/story_clever_fox_grapes_1797501853513.jpg';
import storyKindElephantImg from '../assets/images/story_kind_elephant_appu_1797501856275.jpg';
import poemHappyFishImg from '../assets/images/poem_happy_fish_queen_1797501854318.jpg';
import poemFluffySheepImg from '../assets/images/poem_fluffy_sheep_wool_1797501856934.jpg';
import poemButterflyImg from '../assets/images/poem_butterfly_garden_1797501858976.jpg';
import storyMagicPaintbrushImg from '../assets/images/story_magic_paintbrush_1797502469396.jpg';
import storyBraveDolphinImg from '../assets/images/story_brave_dolphin_1797502469214.jpg';
import storyGoldenMangoTreeImg from '../assets/images/story_golden_mango_tree_1797502468678.jpg';
import woodcutterHonestAxesImg from '../assets/images/story_woodcutter_honest_axes_1798123149107.jpg';
import storyFoxGrapesBasketImg from '../assets/images/story_fox_grapes_basket_1798123144305.jpg';
import storyAppuRainbowSprayImg from '../assets/images/story_appu_rainbow_spray_1798123145233.jpg';
import storyMimiRainbowBridgeImg from '../assets/images/story_mimi_rainbow_bridge_1798123144767.jpg';
import storyDolphinTurtleCoveImg from '../assets/images/story_dolphin_turtle_cove_1798123145048.jpg';
import storyMangoOrchardShareImg from '../assets/images/story_mango_orchard_share_1798123145735.jpg';
import type { StorySvgSceneId } from '../components/StorySceneIllustration';
import type { VoiceCharacterRole } from '../services/soundEffects';

export type StoryLangCode = 'en' | 'hi' | 'es' | 'fr' | 'mr';

export const STORY_LANGUAGES: {
  code: StoryLangCode;
  label: string;
  nativeLabel: string;
  locale: string;
  flag: string;
}[] = [
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', locale: 'hi-IN', flag: '🇮🇳' },
  { code: 'en', label: 'English', nativeLabel: 'English', locale: 'en-US', flag: '🇺🇸' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', locale: 'mr-IN', flag: '🪷' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español', locale: 'es-ES', flag: '🇪🇸' },
  { code: 'fr', label: 'French', nativeLabel: 'Français', locale: 'fr-FR', flag: '🇫🇷' },
];

export interface StoryPageVisual {
  pageImage?: string;
  imageClassName?: string;
  svgScene?: StorySvgSceneId;
  sceneEmoji: string;
  soundCue?: 'chime' | 'pop' | 'lion' | 'bird';
}

export interface StoryNarrationBeat {
  role: VoiceCharacterRole;
  text: string;
}

export interface StoryLocalizedContent {
  title: string;
  moral: string;
  pages: string[];
  pageBeats: StoryNarrationBeat[][];
}

export interface KidsStory {
  id: string;
  emoji: string;
  gradient: string;
  castRoles: VoiceCharacterRole[];
  pageVisuals: StoryPageVisual[];
  translations: Record<StoryLangCode, StoryLocalizedContent>;
}

export interface PoemLocalizedContent {
  title: string;
  lines: string[];
}

export interface KidsPoem {
  id: string;
  emoji: string;
  poemImage?: string;
  poemSvgScene?: StorySvgSceneId;
  gradient: string;
  melodyNotes: number[];
  lineRoles: VoiceCharacterRole[];
  translations: Record<StoryLangCode, PoemLocalizedContent>;
}

export const KIDS_STORIES: KidsStory[] = [
  {
    id: 'thirsty_crow',
    emoji: '🐦‍⬛',
    gradient: 'from-amber-100 via-orange-100 to-yellow-100',
    castRoles: ['narrator', 'crow'],
    pageVisuals: [
      { pageImage: crowImg, sceneEmoji: '☀️🐦‍⬛🌳', soundCue: 'bird' },
      { pageImage: crowPotPeekImg, sceneEmoji: '🏺💧👀', soundCue: 'pop' },
      { pageImage: crowPebblesImg, sceneEmoji: '🪨💧✨', soundCue: 'pop' },
      { pageImage: crowDrinkImg, sceneEmoji: '🎉💧🐦‍⬛', soundCue: 'chime' },
    ],
    translations: {
      en: {
        title: 'The Clever Thirsty Crow',
        moral: 'Where there is a will, there is always a clever way!',
        pages: [
          'One hot sunny afternoon, a little crow felt very thirsty and flew across the bright garden searching for cool water.',
          'At last, he spotted a clay water pot! He peeked inside happily, but the water was way down at the very bottom.',
          'The clever crow noticed smooth pebbles nearby. One by one, he picked them up in his beak and dropped them into the pot.',
          'Splash! The cool water rose right to the brim! The crow drank happily and cheered for his smart idea!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'One hot sunny afternoon, a little crow flew across the bright garden.' },
            { role: 'crow', text: 'Caw, caw! I am so thirsty! Where can I find cool water?' },
          ],
          [
            { role: 'narrator', text: 'At last, he spotted a round clay water pot and peeked inside!' },
            { role: 'crow', text: 'Oh no! The water is way down at the bottom. My beak cannot reach!' },
          ],
          [
            { role: 'narrator', text: 'Then the clever crow noticed smooth pebbles nearby and smiled.' },
            { role: 'crow', text: 'Aha! Plop, plop, plop! Watch these pebbles lift the water up!' },
          ],
          [
            { role: 'narrator', text: 'Splash! The cool water rose right to the very brim of the pot.' },
            { role: 'crow', text: 'Yum, so refreshing! Clever thinking saved the day! Caw-hooray!' },
          ],
        ],
      },
      hi: {
        title: 'प्यासा कौवा',
        moral: 'मेहनत और बुद्धि से हर मुश्किल आसान हो जाती है!',
        pages: [
          'एक गर्मी की दोपहर एक प्यासा कौवा पानी की तलाश में हरे-भरे बाग़ में इधर-उधर उड़ रहा था।',
          'अचानक उसे एक मिट्टी का घड़ा दिखाई दिया, लेकिन उसमें पानी बहुत नीचे था और उसकी चोंच वहाँ तक नहीं पहुँच रही थी।',
          'चतुर कौवे ने पास पड़े छोटे-छोटे कंकड़ देखे। उसने एक-एक करके कंकड़ उठाए और घड़े में डाले।',
          'कंकड़ों से पानी धीरे-धीरे ऊपर आ गया! कौवे ने खुशी से ठंडा पानी पिया और उड़ गया!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'एक गर्मी की दोपहर एक नन्हा कौवा हरे-भरे बाग़ में उड़ रहा था।' },
            { role: 'crow', text: 'काँव-काँव! मुझे बहुत प्यास लगी है, ठंडा पानी कहाँ मिलेगा?' },
          ],
          [
            { role: 'narrator', text: 'अचानक उसे एक मिट्टी का घड़ा दिखा और उसने अंदर झाँका!' },
            { role: 'crow', text: 'अरे! पानी तो बहुत नीचे है, मेरी चोंच वहाँ तक कैसे पहुँचेगी?' },
          ],
          [
            { role: 'narrator', text: 'चतुर कौवे ने पास पड़े छोटे-छोटे कंकड़ देखे और एक उपाय सोचा।' },
            { role: 'crow', text: 'वाह! एक-एक कंकड़ घड़े में डालता हूँ, टप-टप-टप!' },
          ],
          [
            { role: 'narrator', text: 'देखते ही देखते ठंडा पानी घड़े के ऊपर तक आ गया!' },
            { role: 'crow', text: 'आहा, कितना मीठा पानी है! बुद्धि से हर काम आसान हो जाता है!' },
          ],
        ],
      },
      mr: {
        title: 'तहानलेला हुशार कावळा',
        moral: 'बुद्धी आणि प्रयत्न केल्यास प्रत्येक समस्या सुटते!',
        pages: [
          'एका उन्हाळ्याच्या दुपारी एक कावळा खूप तहानलेला होता आणि पाण्याच्या शोधात बागेत उडत होता.',
          'शेवटी त्याला एक मातीचा घडा दिसला, पण त्या घड्यात पाणी खूपच खाली होते.',
          'हुशार कावळ्याने जवळ पडलेले छोटे दगड पाहिले आणि एक-एक करून घड्यात टाकले.',
          'दगडांमुळे पाणी वर आले! कावळ्याने आनंदाने पाणी प्यायले आणि उडून गेला!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'एका उन्हाळ्याच्या दुपारी एक छोटा कावळा बागेत उडत होता.' },
            { role: 'crow', text: 'काव-काव! मला खूप तहान लागली आहे, थंड पाणी कुठे मिळेल?' },
          ],
          [
            { role: 'narrator', text: 'शेवटी त्याला एक मातीचा घडा दिसला आणि त्याने आत पाहिले.' },
            { role: 'crow', text: 'अरेरे! पाणी खूपच खाली आहे, माझी चोच तिथे पोहोचत नाही!' },
          ],
          [
            { role: 'narrator', text: 'हुशार कावळ्याने जवळ पडलेले छोटे दगड पाहिले.' },
            { role: 'crow', text: 'छान युक्ती सुचली! मी हे दगड एक-एक करून घड्यात टाकतो!' },
          ],
          [
            { role: 'narrator', text: 'हळूहळू घड्याचे पाणी वर काठापर्यंत आले!' },
            { role: 'crow', text: 'मस्त थंड पाणी! हुशारीने माझे काम झाले!' },
          ],
        ],
      },
      es: {
        title: 'El Cuervo Astuto y Sediento',
        moral: 'Donde hay voluntad, siempre hay una solución inteligente.',
        pages: [
          'Una tarde soleada, un pequeño cuervo tenía mucha sed y voló por el jardín buscando agua fresca.',
          'Por fin vio una vasija de barro, pero el agua estaba muy al fondo y no podía alcanzarla.',
          'El cuervo astuto encontró piedritas redondas y las fue echando una por una dentro de la vasija.',
          'El agua subió hasta el borde. El cuervo bebió feliz y celebró su brillante idea!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Una tarde soleada, un pequeño cuervo voló por el jardín.' },
            { role: 'crow', text: '¡Tengo mucha sed! ¿Dónde habrá agua fresca para beber?' },
          ],
          [
            { role: 'narrator', text: 'Por fin vio una vasija de barro y miró adentro.' },
            { role: 'crow', text: '¡Oh no! El agua está muy abajo y no puedo alcanzarla.' },
          ],
          [
            { role: 'narrator', text: 'El cuervo astuto encontró piedritas redondas cerca del camino.' },
            { role: 'crow', text: '¡Qué buena idea! ¡Plop, plop, echaré piedritas una por una!' },
          ],
          [
            { role: 'narrator', text: 'El agua fresca subió hasta el borde de la vasija.' },
            { role: 'crow', text: '¡Qué rica agua! ¡Pensar con calma siempre funciona!' },
          ],
        ],
      },
      fr: {
        title: 'Le Corbeau Malin Assoiffé',
        moral: 'Avec de la patience et de l’ingéniosité, on trouve toujours une solution.',
        pages: [
          'Par un après-midi ensoleillé, un petit corbeau avait très soif et cherchait de l’eau fraîche dans le jardin.',
          'Il trouva enfin une cruche en terre cuite, mais l’eau était tout au fond.',
          'Le corbeau malin ramassa de petits cailloux brillants et les laissa tomber un par un dans la cruche.',
          'L’eau monta jusqu’au bord ! Le corbeau but avec joie et s’envola tout content.',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Par un après-midi ensoleillé, un petit corbeau volait dans le jardin.' },
            { role: 'crow', text: 'Croa, croa ! J’ai très soif ! Où trouver de l’eau fraîche ?' },
          ],
          [
            { role: 'narrator', text: 'Il trouva enfin une cruche en terre cuite et regarda dedans.' },
            { role: 'crow', text: 'Oh non ! L’eau est tout au fond, mon bec est trop court !' },
          ],
          [
            { role: 'narrator', text: 'Le corbeau malin aperçut de petits cailloux brillants.' },
            { role: 'crow', text: 'Eurêka ! Plouf, plouf, mettons les cailloux dans la cruche !' },
          ],
          [
            { role: 'narrator', text: 'Doucement, l’eau monta tout en haut jusqu’au bord !' },
            { role: 'crow', text: 'Miam, quelle eau fraîche ! Vive les idées malines !' },
          ],
        ],
      },
    },
  },
  {
    id: 'lion_and_mouse',
    emoji: '🦁',
    gradient: 'from-emerald-100 via-teal-100 to-amber-100',
    castRoles: ['narrator', 'lion', 'mouse'],
    pageVisuals: [
      { pageImage: lionMouseImg, sceneEmoji: '🦁💤🐭', soundCue: 'lion' },
      { pageImage: lionKindReleaseImg, sceneEmoji: '🦁🤝🐭', soundCue: 'pop' },
      { pageImage: lionRescueNetImg, sceneEmoji: '🕸️🦁🐭', soundCue: 'pop' },
      { pageImage: lionFriendsImg, sceneEmoji: '🌟🦁🐭💖', soundCue: 'chime' },
    ],
    translations: {
      en: {
        title: 'The Lion and the Little Mouse',
        moral: 'Even the smallest friend can be a big hero with kindness!',
        pages: [
          'A mighty golden lion was sleeping peacefully under a shady jungle tree when a playful little mouse tickled his nose.',
          'The lion woke up gently and let the tiny mouse go, while the mouse promised to help the lion one day.',
          'A few days later, the lion got caught in a strong rope net! Hearing his call, the brave mouse raced to nibble the ropes.',
          'Snap! The rope net opened wide and the lion stepped free! They became the very best friends in the jungle!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'A mighty golden lion slept under a tree when a little mouse tickled his nose!' },
            { role: 'mouse', text: 'Squeak, squeak! Whoopsie, I woke up the king of the jungle!' },
          ],
          [
            { role: 'lion', text: 'Roooar! You are tiny and kind, little mouse. Run free!' },
            { role: 'mouse', text: 'Thank you, Mr. Lion! I promise I will help you someday!' },
          ],
          [
            { role: 'lion', text: 'Grrr! Help! I am trapped inside this strong rope net!' },
            { role: 'mouse', text: 'Hang on, friend Lion! Nibble, nibble—my teeth will cut you free!' },
          ],
          [
            { role: 'narrator', text: 'Snap! The rope net opened wide and the mighty lion stepped free!' },
            { role: 'lion', text: 'Hooray! Even the smallest friend can be the biggest hero!' },
          ],
        ],
      },
      hi: {
        title: 'शेर और नन्हा चूहा',
        moral: 'कोई भी छोटा नहीं होता, दया और दोस्ती सबसे बड़ी ताकत है!',
        pages: [
          'एक घने जंगल में एक बड़ा सुनहरा शेर पेड़ की छाया में सो रहा था, तभी एक नन्हा चूहा उसकी नाक पर कूद गया।',
          'शेर ने दया दिखाकर छोटे चूहे को जाने दिया। चूहे ने वादा किया कि वह एक दिन शेर की मदद ज़रूर करेगा।',
          'कुछ दिनों बाद शेर एक मज़बूत जाल में फँस गया! आवाज़ सुनते ही बहादुर चूहा दौड़कर आया और रस्सियाँ कुतरने लगा।',
          'जाल कट गया और शेर आज़ाद हो गया! दोनों जंगल में सबसे अच्छे दोस्त बन गए!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'घने जंगल में सुनहरा शेर सो रहा था, तभी नन्हा चूहा उसकी नाक पर कूद गया!' },
            { role: 'mouse', text: 'चीं-चीं! अरे बाप रे, मैंने तो जंगल के राजा को जगा दिया!' },
          ],
          [
            { role: 'lion', text: 'हा-हा! तुम बहुत छोटे हो नन्हे दोस्त, जाओ खेलो और खुश रहो!' },
            { role: 'mouse', text: 'शुक्रिया शेर दादा! मैं वादा करता हूँ कि एक दिन आपकी मदद ज़रूर करूँगा!' },
          ],
          [
            { role: 'lion', text: 'बचाओ! बचाओ! मैं इस मज़बूत रस्सी के जाल में फँस गया हूँ!' },
            { role: 'mouse', text: 'घबराओ मत शेर भाई! मैं अपने तेज़ दाँतों से अभी जाल काट देता हूँ!' },
          ],
          [
            { role: 'narrator', text: 'देखते ही देखते जाल कट गया और शेर खुशी से बाहर आ गया!' },
            { role: 'lion', text: 'वाह मेरे दोस्त! सच्ची दोस्ती में कोई छोटा या बड़ा नहीं होता!' },
          ],
        ],
      },
      mr: {
        title: 'सिंह आणि छोटा उंदीर',
        moral: 'मदत करण्यासाठी आकार नाही तर चांगले मन लागते!',
        pages: [
          'एक मोठा सिंह झाडाखाली झोपला असताना एक छोटा उंदीर त्याच्या अंगावर खेळू लागला.',
          'सिंहाने दया दाखवून उंदराला सोडून दिले. उंदराने वचन दिले की तो सिंहाची नक्की मदत करेल.',
          'काही दिवसांनी सिंह जाळ्यात अडकला! छोटा उंदीर धावत आला आणि त्याने दातांनी जाळे कुरतडले.',
          'सिंह मोकळा झाला आणि दोघेही जंगलातील सर्वात चांगले मित्र झाले!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'झाडाखाली मोठा सिंह झोपला असताना छोटा उंदीर त्याच्या नाकावर खेळू लागला!' },
            { role: 'mouse', text: 'चूं-चूं! अरेरे, मी तर सिंहाची झोपच मोडली!' },
          ],
          [
            { role: 'lion', text: 'जा छोट्या मित्रा, मी तुला सोडून देतो. आनंदाने खेळ!' },
            { role: 'mouse', text: 'धन्यवाद सिंह दादा! मी नक्की एक दिवस तुमची मदत करेन!' },
          ],
          [
            { role: 'lion', text: 'वाचवा! कोणीतरी मदत करा! मी या जाळ्यात अडकलो आहे!' },
            { role: 'mouse', text: 'थांबा सिंह दादा! मी माझ्या दातांनी हे जाळे आताच कुरतडतो!' },
          ],
          [
            { role: 'narrator', text: 'जाळे तुटले आणि सिंह मोकळा झाला! दोघेही पक्के मित्र झाले!' },
            { role: 'lion', text: 'शाब्बास छोटे मित्र! तू खरा हिरो आहेस!' },
          ],
        ],
      },
      es: {
        title: 'El León y el Ratón Valiente',
        moral: 'Incluso el amigo más pequeño puede hacer una gran obra de bondad.',
        pages: [
          'Un gran león dorado dormía bajo un árbol cuando un ratoncito juguetón le hizo cosquillas en la nariz.',
          'El león fue amable y dejó ir al ratoncito, quien prometió ayudarlo algún día.',
          'Días después, el león quedó atrapado en una red de cuerdas. El ratón corrió a morder la red con valentía.',
          'La red se abrió y el león quedó libre! Se convirtieron en los mejores amigos de la selva.',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Un gran león dormía bajo un árbol cuando un ratoncito le hizo cosquillas.' },
            { role: 'mouse', text: '¡Iu-iu! ¡Perdón, señor león, no quería despertarlo!' },
          ],
          [
            { role: 'lion', text: '¡Jaja! Eres muy chiquito y simpático. ¡Corre libre!' },
            { role: 'mouse', text: '¡Gracias, amigo león! ¡Algún día te ayudaré!' },
          ],
          [
            { role: 'lion', text: '¡Rugido! ¡Ayuda! ¡Estoy atrapado en esta red!' },
            { role: 'mouse', text: '¡Aquí voy! ¡Con mis dientes cortaré las cuerdas rápido!' },
          ],
          [
            { role: 'narrator', text: '¡La red se abrió y el león quedó libre al instante!' },
            { role: 'lion', text: '¡Bravo, pequeño héroe! ¡Somos mejores amigos para siempre!' },
          ],
        ],
      },
      fr: {
        title: 'Le Lion et la Petite Souris',
        moral: 'Même le plus petit ami peut accomplir de grandes choses par gentillesse.',
        pages: [
          'Un grand lion doré dormait sous un arbre quand une petite souris espiègle chatouilla son nez.',
          'Le lion fut gentil et laissa partir la souris, qui promit de l’aider un jour.',
          'Quelques jours plus tard, le lion fut pris dans un filet. La courageuse souris courut ronger les cordes.',
          'Le filet s’ouvrit et le lion fut libéré ! Ils devinrent les meilleurs amis de la jungle.',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Un grand lion doré dormait quand une souris chatouilla son nez.' },
            { role: 'mouse', text: 'Couic, couic ! Oups, pardon monsieur le lion !' },
          ],
          [
            { role: 'lion', text: 'Haha ! Tu es toute petite, va jouer en paix !' },
            { role: 'mouse', text: 'Merci, grand lion ! Je promets de t’aider un jour !' },
          ],
          [
            { role: 'lion', text: 'Au secours ! Je suis prisonnier dans ce filet !' },
            { role: 'mouse', text: 'Courage, ami lion ! Mes petites dents vont couper les cordes !' },
          ],
          [
            { role: 'narrator', text: 'Le filet s’ouvrit et le lion fut libéré avec joie !' },
            { role: 'lion', text: 'Bravo, petite souris ! Quelle belle amitié !' },
          ],
        ],
      },
    },
  },
  {
    id: 'space_rocket',
    emoji: '🚀',
    gradient: 'from-indigo-100 via-purple-100 to-sky-100',
    castRoles: ['narrator', 'child', 'moon'],
    pageVisuals: [
      { pageImage: spaceRocketImg, sceneEmoji: '🚀✨👦', soundCue: 'pop' },
      { pageImage: rocketRainbowStarsImg, sceneEmoji: '🌙⭐☁️', soundCue: 'chime' },
      { pageImage: moonDreamImg, sceneEmoji: '🏮🌙💫', soundCue: 'pop' },
      { pageImage: twinkleCozyBedImg, sceneEmoji: '🛌🌙💤', soundCue: 'chime' },
    ],
    translations: {
      en: {
        title: "Twinkle's Starry Rocket Trip",
        moral: 'Curiosity and kindness make every dream shine bright!',
        pages: [
          'Twinkle built a colorful rocket and counted down with excitement: Three, Two, One, Blast Off into the sky!',
          'Zooming above soft rainbow clouds, she waved hello to glowing planets and twinkling stars.',
          'Holding a warm starlight lantern, she met the smiling golden crescent moon high up in twilight space!',
          'With a happy yawn, Twinkle floated gently back to her cozy bed for sweet starry dreams.',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Twinkle climbed into her colorful rocket ready for launch!' },
            { role: 'child', text: 'Three, two, one—BLAST OFF into the starry sky!' },
          ],
          [
            { role: 'narrator', text: 'Zooming high above soft rainbow clouds, the stars danced around her.' },
            { role: 'child', text: 'Hello glowing planets! Hello twinkling little stars!' },
          ],
          [
            { role: 'child', text: 'Look at my starlight lantern! Good evening, Uncle Moon!' },
            { role: 'moon', text: 'Welcome, sweet Twinkle! Keep shining with kindness and wonder!' },
          ],
          [
            { role: 'moon', text: 'Time to float home gently on a soft silver cloud.' },
            { role: 'narrator', text: 'With a cozy yawn, Twinkle drifted into sweet starry dreams.' },
          ],
        ],
      },
      hi: {
        title: 'ट्विंकल की तारों भरी रॉकेट यात्रा',
        moral: 'जिज्ञासा और मीठे सपने हर सफर को चमका देते हैं!',
        pages: [
          'ट्विंकल ने एक रंग-बिरंगा रॉकेट बनाया और गिनती गिनी: तीन, दो, एक, उड़ान शुरू!',
          'इंद्रधनुषी बादलों के ऊपर उड़ते हुए उसने चमकते तारों और ग्रहों को हाथ हिलाकर नमस्ते किया।',
          'हाथ में चमकती सितारा लालटेन लेकर वह मुस्कुराते हुए चंदा मामा से अंतरिक्ष में मिली!',
          'प्यारी सी जम्हाई लेकर ट्विंकल अपने आरामदायक बिस्तर पर मीठे सपनों के लिए लौट आई।',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'ट्विंकल अपने रंग-बिरंगे रॉकेट में बैठकर उड़ने को तैयार हुई!' },
            { role: 'child', text: 'तीन, दो, एक—चलो चलते हैं तारों के देश!' },
          ],
          [
            { role: 'narrator', text: 'इंद्रधनुषी बादलों के ऊपर उड़ते हुए सारे तारे झिलमिला उठे।' },
            { role: 'child', text: 'नमस्ते प्यारे ग्रहों! नमस्ते टिमटिमाते नन्हे तारों!' },
          ],
          [
            { role: 'child', text: 'देखिए मेरी चमकती लालटेन! शुभ रात्रि चंदा मामा!' },
            { role: 'moon', text: 'स्वागत है नन्ही ट्विंकल! हमेशा ऐसे ही मुस्कुराती रहना!' },
          ],
          [
            { role: 'moon', text: 'अब मीठे सपनों के लिए बादलों की पालकी में घर लौट जाओ।' },
            { role: 'narrator', text: 'प्यारी जम्हाई लेकर ट्विंकल अपने नरम बिस्तर में सो गई।' },
          ],
        ],
      },
      mr: {
        title: 'ट्विंकलची ताऱ्यांची रॉकेट सफर',
        moral: 'जिज्ञासा आणि आनंदामुळे प्रत्येक स्वप्न सुंदर होते!',
        pages: [
          'ट्विंकलने रंगीबेरंगी रॉकेट बनवले आणि मोजले: तीन, दोन, एक, आकाशात भरारी!',
          'मऊ ढगांच्या वर जाऊन तिने चमकणाऱ्या ताऱ्यांना आणि ग्रहांना हात हलवला.',
          'हातात ताऱ्यांचा दिवा घेऊन ती हसऱ्या चांदोबाशी आकाशात भेटली!',
          'गोड जांभई देत ट्विंकल पुन्हा आपल्या उबदार बिछान्यात गोड स्वप्नांत झोपी गेली.',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'ट्विंकलने आपले रंगीबेरंगी रॉकेट आकाशाकडे सोडले!' },
            { role: 'child', text: 'तीन, दोन, एक—चला ताऱ्यांच्या गावाला जाऊया!' },
          ],
          [
            { role: 'narrator', text: 'मऊ इंद्रधनुषी ढगांच्या वरून तिचे रॉकेट सुसाट उडाले.' },
            { role: 'child', text: 'हॅलो चमकणाऱ्या ताऱ्यांनो! हॅलो सुंदर ग्रहांनो!' },
          ],
          [
            { role: 'child', text: 'हातात ताऱ्यांचा दिवा घेऊन मी आले आहे चांदोमामा!' },
            { role: 'moon', text: 'ये लाडक्या ट्विंकल! तुझी ही जिज्ञासा नेहमी अशीच चमकू दे!' },
          ],
          [
            { role: 'moon', text: 'आता गोड झोपेसाठी चांदण्यांच्या सोबतीने घरी परतून जा.' },
            { role: 'narrator', text: 'गोड जांभई देत ट्विंकल उबदार बिछान्यात झोपी गेली.' },
          ],
        ],
      },
      es: {
        title: 'El Viaje Espacial de Estrella',
        moral: 'La curiosidad y la dulzura hacen brillar cada aventura.',
        pages: [
          'Estrella construyó un cohete colorido y contó: Tres, Dos, Uno, despegue hacia las nubes!',
          'Volando sobre nubes suaves, saludó a los planetas brillantes y a las estrellas danzantes.',
          'Con su linterna luminosa conoció a la luna sonriente en el cielo estrellado.',
          'Con un dulce bostezo, regresó suavemente a su cama para soñar feliz.',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Estrella subió a su cohete colorido con mucha emoción.' },
            { role: 'child', text: '¡Tres, dos, uno, despegamos hacia las estrellas!' },
          ],
          [
            { role: 'narrator', text: 'Volando sobre nubes suaves, las estrellas brillaban feliz.' },
            { role: 'child', text: '¡Hola planetas de colores! ¡Hola estrellitas mágicas!' },
          ],
          [
            { role: 'child', text: '¡Mira mi linterna brillante! ¡Buenas noches, Luna!' },
            { role: 'moon', text: '¡Bienvenida, Estrella! ¡Que tu curiosidad brille siempre!' },
          ],
          [
            { role: 'moon', text: 'Es hora de volar suavemente de regreso a casa.' },
            { role: 'narrator', text: 'Con un dulce bostezo, Estrella soñó feliz en su cama.' },
          ],
        ],
      },
      fr: {
        title: 'Le Voyage en Fusée d’Étoile',
        moral: 'La curiosité et la gentillesse illuminent toutes nos aventures.',
        pages: [
          'Étoile construisit une belle fusée et compta : Trois, Deux, Un, décollage vers le ciel !',
          'Au-dessus des nuages pastel, elle salua les planètes brillantes et les étoiles.',
          'Avec sa lanterne étoilée, elle rencontra le croissant de lune tout souriant.',
          'Doucement fatiguée, Étoile revint dans son lit douillet pour faire de beaux rêves.',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Étoile monta dans sa jolie fusée prête à décoller.' },
            { role: 'child', text: 'Trois, deux, un, en route vers les étoiles !' },
          ],
          [
            { role: 'narrator', text: 'Au-dessus des nuages pastel, tout brillait doucement.' },
            { role: 'child', text: 'Bonjour les planètes ! Bonjour les petites étoiles !' },
          ],
          [
            { role: 'child', text: 'Regarde ma lanterne magique ! Bonsoir, chère Lune !' },
            { role: 'moon', text: 'Bienvenue, petite Étoile ! Garde toujours ton cœur curieux !' },
          ],
          [
            { role: 'moon', text: 'Il est temps de rentrer doucement pour dormir.' },
            { role: 'narrator', text: 'Étoile retrouva son lit douillet pour de doux rêves.' },
          ],
        ],
      },
    },
  },
  {
    id: 'hare_and_tortoise',
    emoji: '🐢',
    gradient: 'from-lime-100 via-emerald-100 to-yellow-100',
    castRoles: ['narrator', 'rabbit', 'tortoise'],
    pageVisuals: [
      { pageImage: rabbitTortoiseImg, sceneEmoji: '🐇🐢🏁', soundCue: 'pop' },
      { pageImage: hareNapImg, sceneEmoji: '🌳🐇💤', soundCue: 'pop' },
      { pageImage: tortoiseSteadyWalkImg, sceneEmoji: '🐢🌿✨', soundCue: 'pop' },
      { pageImage: tortoiseTrophyImg, sceneEmoji: '🏆🐢🎉', soundCue: 'chime' },
    ],
    translations: {
      en: {
        title: 'The Hare and the Tortoise',
        moral: 'Slow and steady always wins the race!',
        pages: [
          'One sunny morning, a speedy rabbit and a cheerful green tortoise lined up for a friendly race through the flower woods.',
          'The rabbit dashed far ahead and felt so sleepy that he decided to take a quick nap beneath a shady tree.',
          'Meanwhile, the tortoise never stopped! Step by step, he kept walking steadily along the forest trail.',
          'Before the rabbit woke up, the tortoise crossed the red ribbon first and won the golden trophy!',
        ],
        pageBeats: [
          [
            { role: 'rabbit', text: 'Watch me zoom! Nobody can race faster than fluffy speedy me!' },
            { role: 'tortoise', text: 'Good luck, friend! I will try my best, one steady step at a time.' },
          ],
          [
            { role: 'rabbit', text: 'Yawn! I am miles ahead! Time for a cozy nap under this oak tree!' },
            { role: 'narrator', text: 'Soon the sleepy rabbit fell fast asleep beside the sunny trail.' },
          ],
          [
            { role: 'narrator', text: 'Meanwhile, the cheerful tortoise never stopped walking forward!' },
            { role: 'tortoise', text: 'Step by step, keep going steady! Look—the finish line is near!' },
          ],
          [
            { role: 'narrator', text: 'Before the rabbit woke up, the tortoise crossed the red ribbon first!' },
            { role: 'tortoise', text: 'Woohoo! Slow and steady won the shiny golden trophy!' },
          ],
        ],
      },
      hi: {
        title: 'खरगोश और कछुए की दौड़',
        moral: 'लगातार और धैर्य से चलने वाला हमेशा जीतता है!',
        pages: [
          'एक सुहानी सुबह तेज़ दौड़ने वाले खरगोश और प्यारे कछुए के बीच जंगल में दोस्ताना दौड़ शुरू हुई।',
          'खरगोश बहुत आगे निकल गया और घमंड में आकर एक पेड़ के नीचे आराम से सो गया।',
          'दूसरी तरफ कछुआ रुका नहीं! वह धीमे-धीमे पर लगातार कदम बढ़ाते हुए आगे चलता रहा।',
          'खरगोश के जागने से पहले ही कछुए ने जीत का लाल फीता पार कर लिया और ट्रॉफी जीत ली!',
        ],
        pageBeats: [
          [
            { role: 'rabbit', text: 'देखना मैं हवा की तरह दौड़ूँगा! मुझसे तेज़ कोई नहीं भाग सकता!' },
            { role: 'tortoise', text: 'बहुत बढ़िया दोस्त! मैं भी बिना रुके अपनी चाल से चलूँगा।' },
          ],
          [
            { role: 'rabbit', text: 'वाह, मैं तो बहुत आगे आ गया! चलो इस पेड़ के नीचे थोड़ी नींद ले लूँ!' },
            { role: 'narrator', text: 'घमंडी खरगोश ठंडी हवा में गहरी नींद सो गया।' },
          ],
          [
            { role: 'narrator', text: 'उधर प्यारा कछुआ एक पल भी नहीं रुका और धीरे-धीरे बढ़ता रहा।' },
            { role: 'tortoise', text: 'कदम से कदम मिलाकर चलते चलो! वो देखो, जीत की रेखा पास आ गई!' },
          ],
          [
            { role: 'narrator', text: 'खरगोश के जागने से पहले ही कछुए ने लाल फीता पार कर लिया!' },
            { role: 'tortoise', text: 'हुर्रे! धैर्य और लगातार मेहनत से मैंने सुनहरी ट्रॉफी जीत ली!' },
          ],
        ],
      },
      mr: {
        title: 'ससा आणि कासवाची शर्यत',
        moral: 'सातत्य आणि संयम नेहमी विजय मिळवून देतो!',
        pages: [
          'एका सुंदर सकाळी ससा आणि कासव यांनी जंगलात मैत्रीपूर्ण शर्यत सुरू केली.',
          'ससा खूप वेगाने पुढे गेला आणि झाडाखाली निवांत झोपी गेला.',
          'पण कासव थांबला नाही! तो हळूहळू पण न थकता पुढे चालत राहिला.',
          'ससा जागा होण्यापूर्वीच कासवाने अंतिम रेषा ओलांडून सुवर्ण चषक जिंकला!',
        ],
        pageBeats: [
          [
            { role: 'rabbit', text: 'बघा मी कसा पळतो! माझ्यापेक्षा वेगवान कोणीच नाही!' },
            { role: 'tortoise', text: 'चला तर मग! मी माझ्या शांत गतीने न थकता चालत राहीन.' },
          ],
          [
            { role: 'rabbit', text: 'अरे वाह, मी तर खूप पुढे आलो! झाडाखाली थोडा वेळ झोपतो!' },
            { role: 'narrator', text: 'असे म्हणत ससा गाढ झोपी गेला.' },
          ],
          [
            { role: 'narrator', text: 'दरम्यान, कष्टाळू कासव अजिबात न थांबता पुढे चालत राहिला.' },
            { role: 'tortoise', text: 'एक एक पाऊल पुढे टाकूया! ते पहा, अंतिम रेषा जवळ आली!' },
          ],
          [
            { role: 'narrator', text: 'ससा जागा होण्यापूर्वीच कासवाने शर्यत जिंकली!' },
            { role: 'tortoise', text: 'हुर्रे! सातत्य आणि संयमाने मी सुवर्ण चषक जिंकला!' },
          ],
        ],
      },
      es: {
        title: 'La Liebre y la Tortuga',
        moral: 'Paso a paso y sin rendirse siempre se llega a la meta.',
        pages: [
          'Una mañana soleada, un conejo rápido y una tortuga alegre comenzaron una carrera en el bosque.',
          'El conejo corrió muy rápido y se echó una siesta bajo un árbol frondoso.',
          'Mientras tanto, la tortuga caminó paso a paso sin detenerse ni un momento.',
          'Antes de que el conejo despertara, la tortuga cruzó la cinta roja y ganó el trofeo!',
        ],
        pageBeats: [
          [
            { role: 'rabbit', text: '¡Mírame correr! ¡Nadie es tan rápido como yo en el bosque!' },
            { role: 'tortoise', text: '¡Buena suerte! Yo caminaré sin parar, paso a paso.' },
          ],
          [
            { role: 'rabbit', text: '¡Qué sueño! Estoy muy adelante, dormiré una siesta aquí.' },
            { role: 'narrator', text: 'Y el conejo se quedó dormido bajo la sombra del árbol.' },
          ],
          [
            { role: 'narrator', text: 'Mientras tanto, la tortuga alegre siguió caminando sin descansar.' },
            { role: 'tortoise', text: '¡Un paso más, un paso más! ¡Ya casi veo la meta!' },
          ],
          [
            { role: 'narrator', text: '¡Antes de que el conejo despertara, la tortuga cruzó la cinta roja!' },
            { role: 'tortoise', text: '¡Hurra! ¡Lento pero seguro gané el trofeo dorado!' },
          ],
        ],
      },
      fr: {
        title: 'Le Lièvre et la Tortue',
        moral: 'Rien ne sert de courir, il faut partir à point et persévérer.',
        pages: [
          'Un beau matin, un lapin rapide et une gentille tortue commencèrent une course dans les bois.',
          'Le lapin fila très vite puis s’endormit tranquillement sous un grand arbre.',
          'Pendant ce temps, la tortue avança doucement mais sûrement sur le sentier.',
          'Avant le réveil du lapin, la tortue franchit la ligne d’arrivée et gagna la coupe !',
        ],
        pageBeats: [
          [
            { role: 'rabbit', text: 'Regardez-moi filer ! Personne ne court plus vite que moi !' },
            { role: 'tortoise', text: 'Bonne chance ! Moi, j’avance tranquillement sans m’arrêter.' },
          ],
          [
            { role: 'rabbit', text: 'J’ai tant d’avance ! Je vais faire une petite sieste sous cet arbre.' },
            { role: 'narrator', text: 'Et le lapin s’endormit profondément dans l’herbe douce.' },
          ],
          [
            { role: 'narrator', text: 'Pendant ce temps, la tortue continua son chemin avec courage.' },
            { role: 'tortoise', text: 'Un pas après l’autre… Oh, je vois déjà la ligne d’arrivée !' },
          ],
          [
            { role: 'narrator', text: 'Avant le réveil du lapin, la tortue franchit la ligne la première !' },
            { role: 'tortoise', text: 'Youpi ! La persévérance m’a fait gagner la coupe d’or !' },
          ],
        ],
      },
    },
  },
  {
    id: 'honest_woodcutter',
    emoji: '🪓',
    gradient: 'from-sky-100 via-cyan-100 to-emerald-100',
    castRoles: ['narrator', 'woodcutter', 'spirit'],
    pageVisuals: [
      { pageImage: woodcutterRiverDropImg, sceneEmoji: '🪓💧😮', soundCue: 'pop' },
      { pageImage: honestWoodcutterImg, sceneEmoji: '✨🪓🌊', soundCue: 'chime' },
      { pageImage: woodcutterHonestAxesImg, sceneEmoji: '🙋‍♂️✅🪓', soundCue: 'pop' },
      { pageImage: woodcutterGiftImg, sceneEmoji: '🌟💖🏆', soundCue: 'chime' },
    ],
    translations: {
      en: {
        title: 'The Honest Woodcutter',
        moral: 'Honesty always brings true respect and bright rewards!',
        pages: [
          'While chopping dry twigs near a sparkling blue river, a kind woodcutter accidentally dropped his iron axe into the water.',
          'Suddenly, a glowing golden axe and a shiny silver axe floated up above the river waves!',
          'The woodcutter smiled truthfully and said, "Neither gold nor silver is mine—my axe is simple iron!"',
          'Delighted by his honesty, the river spirit returned his iron axe and gifted him both shining treasures too!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Near a sparkling blue river, a kind woodcutter accidentally dropped his axe!' },
            { role: 'woodcutter', text: 'Oh dear! Splash! My trusty iron axe fell deep into the water!' },
          ],
          [
            { role: 'narrator', text: 'Suddenly, shimmering golden and silver axes floated over the ripples!' },
            { role: 'spirit', text: 'Kind woodcutter, is this glowing golden axe yours?' },
          ],
          [
            { role: 'woodcutter', text: 'No, gentle spirit! Neither gold nor silver is mine—my axe is simple iron!' },
            { role: 'spirit', text: 'What a pure and truthful heart you have!' },
          ],
          [
            { role: 'spirit', text: 'Here is your iron axe back—plus both shining treasures for your honesty!' },
            { role: 'woodcutter', text: 'Thank you! Being truthful is the brightest treasure of all!' },
          ],
        ],
      },
      hi: {
        title: 'ईमानदार लकड़हारा',
        moral: 'सच्चाई और ईमानदारी का फल हमेशा मीठा और सुंदर होता है!',
        pages: [
          'एक नीली नदी के किनारे सूखी लकड़ियाँ काटते समय एक दयालु लकड़हारे की लोहे की कुल्हाड़ी पानी में गिर गई।',
          'तभी नदी की लहरों के ऊपर चमकती हुई सोने और चाँदी की कुल्हाड़ियाँ दिखाई दीं!',
          'ईमानदार लकड़हारे ने सच कहा: "यह सोने या चाँदी की कुल्हाड़ी मेरी नहीं है, मेरी तो साधारण लोहे की कुल्हाड़ी है!"',
          'उसकी सच्चाई से खुश होकर नदी के देवता ने उसे उसकी कुल्हाड़ी के साथ सोने और चाँदी की कुल्हाड़ियाँ भी उपहार में दीं!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'नीली नदी के किनारे सूखी लकड़ियाँ काटते हुए लकड़हारे की कुल्हाड़ी छूट गई!' },
            { role: 'woodcutter', text: 'अरे नहीं! छपाक! मेरी लोहे की कुल्हाड़ी गहरे पानी में गिर गई!' },
          ],
          [
            { role: 'narrator', text: 'तभी नदी की लहरों से चमकती सोने और चाँदी की कुल्हाड़ियाँ ऊपर आईं!' },
            { role: 'spirit', text: 'भले लकड़हारे, क्या यह चमकती सोने की कुल्हाड़ी तुम्हारी है?' },
          ],
          [
            { role: 'woodcutter', text: 'नहीं देव! सोने और चाँदी की मेरी नहीं, मेरी तो साधारण लोहे की कुल्हाड़ी है!' },
            { role: 'spirit', text: 'वाह! तुम्हारी सच्चाई और ईमानदारी ने मेरा मन जीत लिया!' },
          ],
          [
            { role: 'spirit', text: 'लो अपनी लोहे की कुल्हाड़ी, और ईमानदारी के इनाम में ये दोनों भी रखो!' },
            { role: 'woodcutter', text: 'बहुत-बहुत धन्यवाद! सच्चाई का फल हमेशा सबसे सुंदर होता है!' },
          ],
        ],
      },
      mr: {
        title: 'प्रामाणिक लाकूडतोड्या',
        moral: 'प्रामाणिकपणाचे फळ नेहमीच उत्तम मिळते!',
        pages: [
          'नदीकाठी लाकडे कापताना एका प्रामाणिक लाकूडतोड्याची लोखंडी कुऱ्हाड पाण्यात पडली.',
          'अचानक नदीवर सोन्याची आणि चांदीची चमकणारी कुऱ्हाड वर आली!',
          'लाकूडतोड्याने खरे सांगितले: "या सोन्या-चांदीच्या कुऱ्हाडी माझ्या नाहीत, माझी लोखंडी कुऱ्हाड आहे!"',
          'त्याच्या प्रामाणिकपणावर खूश होऊन त्याला त्याची कुऱ्हाड आणि दोन्ही मौल्यवान कुऱ्हाडी बक्षीस मिळाल्या!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'नदीकाठी काम करताना लाकूडतोड्याची लोखंडी कुऱ्हाड पाण्यात पडली.' },
            { role: 'woodcutter', text: 'अरेरे! माझी एकुलती एक लोखंडी कुऱ्हाड पाण्यात गेली!' },
          ],
          [
            { role: 'narrator', text: 'अचानक नदीतून चमकणारी सोन्याची आणि चांदीची कुऱ्हाड वर आली!' },
            { role: 'spirit', text: 'सज्जन मित्रा, ही चमचमणारी सोन्याची कुऱ्हाड तुझी आहे का?' },
          ],
          [
            { role: 'woodcutter', text: 'नाही हो! या सोन्या-चांदीच्या माझ्या नाहीत, माझी साधी लोखंडी कुऱ्हाड आहे!' },
            { role: 'spirit', text: 'वा! तुझा प्रामाणिकपणा पाहून मला खूप आनंद झाला!' },
          ],
          [
            { role: 'spirit', text: 'तुझी लोखंडी कुऱ्हाड घे, आणि खऱ्या बोलण्याचे बक्षीस म्हणून या दोन्ही घे!' },
            { role: 'woodcutter', text: 'खूप खूप आभार! प्रामाणिकपणा नेहमीच फळ देतो!' },
          ],
        ],
      },
      es: {
        title: 'El Leñador Honesto',
        moral: 'La honestidad siempre trae respeto y hermosas recompensas.',
        pages: [
          'Mientras trabajaba junto al río azul, a un leñador amable se le cayó su hacha de hierro al agua.',
          'De pronto brillaron sobre el agua un hacha de oro y otra de plata!',
          'El leñador dijo la verdad: "Esas no son mías, mi hacha es sencilla y de hierro".',
          'Feliz por su honestidad, recibió de vuelta su hacha junto con las brillantes hachas de regalo!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Junto al río azul, a un leñador amable se le cayó su hacha al agua.' },
            { role: 'woodcutter', text: '¡Oh no! ¡Mi hacha de hierro cayó al fondo del río!' },
          ],
          [
            { role: 'narrator', text: 'De pronto brillaron sobre las olas un hacha de oro y otra de plata.' },
            { role: 'spirit', text: 'Buen leñador, ¿es tuya esta brillante hacha de oro?' },
          ],
          [
            { role: 'woodcutter', text: 'No, amable espíritu. ¡Mi hacha es sencilla y de hierro!' },
            { role: 'spirit', text: '¡Admiro tu gran corazón honesto y sincero!' },
          ],
          [
            { role: 'spirit', text: '¡Toma tu hacha de hierro y también las dos brillantes como premio!' },
            { role: 'woodcutter', text: '¡Muchas gracias! ¡Decir la verdad siempre trae alegría!' },
          ],
        ],
      },
      fr: {
        title: 'Le Bûcheron Honnête',
        moral: 'L’honnêteté est toujours récompensée avec joie.',
        pages: [
          'Près d’une rivière bleue, un gentil bûcheron laissa tomber sa hache de fer dans l’eau.',
          'Soudain, une hache d’or et une hache d’argent apparurent en brillant au-dessus des vagues !',
          'Le bûcheron répondit honnêtement : « Ce ne sont pas les miennes, ma hache est en simple fer ! »',
          'Touché par sa sincérité, on lui rendit sa hache ainsi que les deux haches précieuses !',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Près d’une rivière bleue, un gentil bûcheron perdit sa hache.' },
            { role: 'woodcutter', text: 'Oh là là ! Plouf ! Ma hache de fer est tombée dans l’eau !' },
          ],
          [
            { role: 'narrator', text: 'Soudain, une hache d’or et une d’argent brillèrent au-dessus des flots.' },
            { role: 'spirit', text: 'Gentil bûcheron, cette magnifique hache d’or est-elle à toi ?' },
          ],
          [
            { role: 'woodcutter', text: 'Non ! Ce ne sont pas les miennes, ma hache est en simple fer !' },
            { role: 'spirit', text: 'Quelle honnêteté merveilleuse ! Tu as un cœur pur !' },
          ],
          [
            { role: 'spirit', text: 'Voici ta hache de fer, et garde ces deux trésors en cadeau !' },
            { role: 'woodcutter', text: 'Merci infiniment ! La sincérité est le plus beau des trésors !' },
          ],
        ],
      },
    },
  },
  {
    id: 'busy_ants',
    emoji: '🐜',
    gradient: 'from-orange-100 via-amber-100 to-lime-100',
    castRoles: ['narrator', 'ants', 'grasshopper'],
    pageVisuals: [
      { pageImage: antsHarvestImg, imageClassName: 'object-left', sceneEmoji: '🐜🌾🏡', soundCue: 'pop' },
      { pageImage: antsHarvestImg, imageClassName: 'object-right', sceneEmoji: '🦗🎵🍂', soundCue: 'chime' },
      { pageImage: antsWarmFeastImg, imageClassName: 'object-left', sceneEmoji: '❄️🌳🕯️', soundCue: 'pop' },
      { pageImage: antsWarmFeastImg, imageClassName: 'object-right', sceneEmoji: '🍲🤝❤️', soundCue: 'chime' },
    ],
    translations: {
      en: {
        title: 'The Busy Little Ants',
        moral: 'Plan ahead wisely and always share kindness with friends!',
        pages: [
          'During warm autumn days, busy little ants marched together carrying golden wheat into their cozy oak treehouse.',
          'Nearby, a cheerful grasshopper played happy tunes on his leaf stage all afternoon.',
          'Soon chilly snowflakes arrived! The ants stayed warm inside their cozy pantry full of food.',
          'When their friend knocked softly, the kind ants shared warm soup and taught him how fun planning can be!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'During warm autumn days, busy little ants marched together carrying wheat.' },
            { role: 'ants', text: 'Heave-ho, march together! Let us fill our cozy pantry before winter!' },
          ],
          [
            { role: 'grasshopper', text: 'La-la-la! Why work so hard today? Come dance and sing with my violin!' },
            { role: 'ants', text: 'Singing is fun, Hoppy, but winter snow is coming soon!' },
          ],
          [
            { role: 'narrator', text: 'Soon chilly white snowflakes drifted down across the quiet oak tree.' },
            { role: 'ants', text: 'How warm and snug we are inside with plenty of tasty food!' },
          ],
          [
            { role: 'grasshopper', text: 'Knock, knock! Brrr, it is so cold outside! May I come in, friends?' },
            { role: 'ants', text: 'Welcome in, Hoppy! Here is warm golden soup—sharing makes winter bright!' },
          ],
        ],
      },
      hi: {
        title: 'मेहनती नन्ही चींटियाँ',
        moral: 'समय पर मेहनत करना और दोस्तों के साथ बाँटना सबसे अच्छी बात है!',
        pages: [
          'पतझड़ के सुहाने दिनों में मेहनती नन्ही चींटियाँ मिलकर सुनहरे दाने अपने पेड़ के प्यारे घर में इकट्ठा कर रही थीं।',
          'पास ही एक खुशमिज़ाज टिड्डा पत्तों के मंच पर पूरे दिन मीठे गीत गाता और बजाता रहा।',
          'जल्द ही ठंडी बर्फ़बारी शुरू हो गई! चींटियाँ अपने गर्म घर में सुरक्षित और खुश थीं।',
          'जब दोस्त टिड्डे ने दरवाज़ा खटखटाया, तो दयालु चींटियों ने उसे गरमागरम सूप पिलाया और मिलकर काम करने की सीख दी!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'पतझड़ के सुहाने दिनों में नन्ही चींटियाँ मिलकर सुनहरे दाने जमा कर रही थीं।' },
            { role: 'ants', text: 'चलो साथियों, कदम बढ़ाओ! सर्दी आने से पहले अपना घर भर लें!' },
          ],
          [
            { role: 'grasshopper', text: 'ला-ला-ला! इतना काम क्यों करती हो? आओ मेरे साथ नाचो और गाओ!' },
            { role: 'ants', text: 'गाना प्यारा है टिड्डे भाई, पर जल्द ही ठंडी सर्दियाँ आने वाली हैं!' },
          ],
          [
            { role: 'narrator', text: 'कुछ ही दिनों में बर्फीली हवा और सफेद बर्फ़ गिरने लगी।' },
            { role: 'ants', text: 'शुक्र है हमने समय पर मेहनत की, अब हमारा घर गर्म और भरा है!' },
          ],
          [
            { role: 'grasshopper', text: 'ठक-ठक! बाहर बहुत ठंड है दोस्तों, क्या मैं अंदर आ सकता हूँ?' },
            { role: 'ants', text: 'अरे आओ दोस्त! ये लो गरमागरम सूप—बाँटकर खाने में ही असली खुशी है!' },
          ],
        ],
      },
      mr: {
        title: 'मेहनती छोट्या मुंग्या',
        moral: 'वेळेवर काम करणे आणि मित्रांना मदत करणे नेहमी चांगले असते!',
        pages: [
          'उबदार दिवसांत मेहनती मुंग्यांनी मिळून सोन्यासारखे धान्य आपल्या झाडाच्या घरात साठवले.',
          'जवळच एक आनंदी नाकतोडा पानांवर बसून दिवसभर गाणी गात होता.',
          'लवकरच थंडी व बर्फ पडू लागला! मुंग्या आपल्या उबदार घरात सुखरूप होत्या.',
          'मित्राने दार ठोठावताच दयाळू मुंग्यांनी त्याला गरम अन्न दिले आणि नियोजनाची गोड शिकवण दिली!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'उबदार दिवसांत मेहनती मुंग्या मिळून सोन्यासारखे धान्य साठवत होत्या.' },
            { role: 'ants', text: 'चला मैत्रिणींनो! थंडी येण्यापूर्वी घरात धान्य भरून ठेवूया!' },
          ],
          [
            { role: 'grasshopper', text: 'अरे मुंग्यांनो, एवढे काम कशाला? या माझ्यासोबत छान गाणी गा!' },
            { role: 'ants', text: 'गाणे छान आहे मित्रा, पण लवकरच गार थंडी सुरू होईल!' },
          ],
          [
            { role: 'narrator', text: 'लवकरच पांढरा बर्फ पडू लागला आणि सगळीकडे गारवा पसरला.' },
            { role: 'ants', text: 'आपण वेळेवर काम केले म्हणून आज घरात उबदार आणि सुखी आहोत!' },
          ],
          [
            { role: 'grasshopper', text: 'टक-टक! बाहेर खूप थंडी आहे मित्रांनो, मला आत घ्याल का?' },
            { role: 'ants', text: 'या मित्रा आत या! हे गरम सूप घ्या आणि आनंदाने जेवा!' },
          ],
        ],
      },
      es: {
        title: 'Las Hormigas Trabajadoras',
        moral: 'Es bueno prepararse con tiempo y compartir con los amigos.',
        pages: [
          'En los días dorados de otoño, las hormiguitas trabajaron juntas guardando trigo en su casita del árbol.',
          'Cerca de allí, un saltamontes alegre tocaba canciones divertidas sobre una hoja.',
          'Pronto llegó el frío invierno con nieve suave, pero las hormigas estaban calentitas y felices.',
          'Cuando su amigo llamó a la puerta, las hormigas compartieron sopa caliente con mucho cariño!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'En los días dorados de otoño, las hormiguitas trabajaban en equipo.' },
            { role: 'ants', text: '¡Uno, dos, todos juntos! ¡Guardemos trigo antes del frío!' },
          ],
          [
            { role: 'grasshopper', text: '¡La, la, la! ¡Vengan a cantar y tocar música conmigo!' },
            { role: 'ants', text: '¡Qué linda canción, amigo, pero pronto llegará el invierno!' },
          ],
          [
            { role: 'narrator', text: 'Pronto llegó el frío invierno con copos de nieve blanca.' },
            { role: 'ants', text: '¡Qué calentito está nuestro hogar lleno de comida rica!' },
          ],
          [
            { role: 'grasshopper', text: '¡Toc, toc! ¡Hace mucho frío afuera! ¿Puedo entrar, amigas?' },
            { role: 'ants', text: '¡Pasa, amigo! ¡Aquí tienes sopa calentita para compartir juntos!' },
          ],
        ],
      },
      fr: {
        title: 'Les Petites Fourmis Travailleuses',
        moral: 'Il faut préparer demain avec soin et partager avec bienveillance.',
        pages: [
          'Pendant l’automne doré, les petites fourmis portaient ensemble du blé dans leur maison d’arbre.',
          'Tout près, une joyeuse sauterelle jouait de jolies chansons sur une feuille verte.',
          'Bientôt la neige arriva, et les fourmis restèrent bien au chaud avec leurs provisions.',
          'Quand leur ami frappa à la porte, elles partagèrent une bonne soupe chaude avec lui !',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Pendant l’automne doré, les petites fourmis travaillaient ensemble.' },
            { role: 'ants', text: 'Oh hisse ! Mettons le blé à l’abri avant les grands froids !' },
          ],
          [
            { role: 'grasshopper', text: 'Tralala ! Pourquoi travailler ? Venez chanter avec mon violon !' },
            { role: 'ants', text: 'Ta chanson est jolie, ami, mais l’hiver arrive vite !' },
          ],
          [
            { role: 'narrator', text: 'Bientôt, de doux flocons blancs recouvrirent le grand chêne.' },
            { role: 'ants', text: 'Quel bonheur d’être bien au chaud avec nos provisions !' },
          ],
          [
            { role: 'grasshopper', text: 'Toc, toc ! Brrr, il fait froid dehors ! Puis-je entrer ?' },
            { role: 'ants', text: 'Entre vite, cher ami ! Voici une bonne soupe chaude pour toi !' },
          ],
        ],
      },
    },
  },
  {
    id: 'clever_fox_grapes',
    emoji: '🦊',
    gradient: 'from-amber-100 via-purple-100 to-emerald-100',
    castRoles: ['narrator', 'fox', 'crow'],
    pageVisuals: [
      { pageImage: storyCleverFoxImg, imageClassName: 'object-center', sceneEmoji: '🦊🍇☀️', soundCue: 'pop' },
      { pageImage: storyCleverFoxImg, imageClassName: 'object-top', sceneEmoji: '🍇✨👀', soundCue: 'pop' },
      { pageImage: storyFoxGrapesBasketImg, imageClassName: 'object-center', sceneEmoji: '🦊🧺💡', soundCue: 'bird' },
      { pageImage: storyFoxGrapesBasketImg, imageClassName: 'object-bottom', sceneEmoji: '🎉🍇🦊', soundCue: 'chime' },
    ],
    translations: {
      en: {
        title: 'The Clever Fox & Sweet Grapes',
        moral: 'Trying new kind teamwork solves tricky problems joyfully!',
        pages: [
          'One golden morning, Foxy the cheerful orange fox cub strolled into a sunny green vineyard.',
          'High up on the wooden trellis hung big sparkling bunches of juicy purple grapes!',
          'Foxy tried jumping high, then asked his feathered friend Crow to flutter up and help gently shake the vine.',
          'Plop! Sweet purple grapes tumbled into Foxy’s picnic basket, and both friends shared a happy garden feast!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'One sunny morning, Foxy the cheerful orange fox walked into a lush green vineyard.' },
            { role: 'fox', text: 'Ooh! Look at those sparkling purple grapes glowing in the sunshine!' },
          ],
          [
            { role: 'narrator', text: 'The juicy purple grapes hung high above the wooden garden arbor.' },
            { role: 'fox', text: 'Hop, hop! Oh my, they are just a little too high for my paws!' },
          ],
          [
            { role: 'crow', text: 'Caw, caw! Need a friendly wing, Foxy? I can perch right on the top vine!' },
            { role: 'fox', text: 'Hooray! Together we are much smarter than alone!' },
          ],
          [
            { role: 'narrator', text: 'Sweet grapes tumbled softly down onto the mossy garden path.' },
            { role: 'fox', text: 'Yum! Sharing sweet grapes with a good friend makes everything sweeter!' },
          ],
        ],
      },
      hi: {
        title: 'चालाक लोमड़ी और मीठे अंगूर',
        moral: 'मिलजुलकर और प्यार से काम करने से हर मुश्किल आसान हो जाती है!',
        pages: [
          'एक सुनहरी सुबह, प्यारी नारंगी लोमड़ी फॉक्सी हरे-भरे अंगूर के बाग़ में टहलने निकली।',
          'लकड़ी की बेल पर ऊपर चमकते हुए रसीले बैंगनी अंगूरों के सुंदर गुच्छे लटक रहे थे!',
          'फॉक्सी ने छलांग लगाई, फिर अपने दोस्त कौवे से मदद माँगी ताकि दोनों मिलकर अंगूर उतार सकें।',
          'टप-टप! मीठे अंगूर नीचे आ गए और दोनों दोस्तों ने मिलकर मज़ेदार दावत खाई!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'एक सुहानी सुबह, फॉक्सी लोमड़ी हरे-भरे अंगूर के बाग़ में पहुँची।' },
            { role: 'fox', text: 'वाह! ऊपर बेल पर कितने सुंदर और चमकदार बैंगनी अंगूर लगे हैं!' },
          ],
          [
            { role: 'narrator', text: 'मीठे अंगूरों के गुच्छे लकड़ी के मचान पर काफी ऊँचाई पर थे।' },
            { role: 'fox', text: 'उछल-कूद! अरे, ये तो मेरी पहुँच से थोड़ा ऊपर हैं, कोई उपाय सोचना होगा!' },
          ],
          [
            { role: 'crow', text: 'काँव-काँव! घबराओ मत दोस्त फॉक्सी, मैं ऊपर उड़कर बेल हिला देता हूँ!' },
            { role: 'fox', text: 'शाब्बास! दोस्ती और मिलकर काम करने से सब आसान हो जाता है!' },
          ],
          [
            { role: 'narrator', text: 'मीठे अंगूर टोकरी में गिरे और बाग़ खुशियों से गूँज उठा!' },
            { role: 'fox', text: 'आहा! दोस्त के साथ बाँटकर खाने में अंगूर और भी मीठे लगते हैं!' },
          ],
        ],
      },
      mr: {
        title: 'चतुर कोल्हा आणि गोड द्राक्षे',
        moral: 'मित्रांसोबत मिळून काम केल्यास कोणतीही गोष्ट कठीण नसते!',
        pages: [
          'एका सोन्यासारख्या सकाळी फॉक्सी नावाचा छोटा कोल्हा हिरव्यागार बागेत गेला.',
          'वर लाकडी मांडवावर रसाळ जांभळ्या द्राक्षांचे सुंदर घड लटकत होते!',
          'फॉक्सीने आपल्या कावळा मित्राला मदतीला बोलावले आणि दोघांनी मिळून युक्ती केली.',
          'गोड द्राक्षे खाली पडली आणि दोन्ही मित्रांनी आनंदाने मेजवानी केली!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'एका सुंदर सकाळी छोटा कोल्हा हिरव्या बागेत आला.' },
            { role: 'fox', text: 'वा! वर किती मस्त आणि गोड जांभळी द्राक्षे लटकत आहेत!' },
          ],
          [
            { role: 'narrator', text: 'द्राक्षांचे घड लाकडी मांडवावर खूप उंच होते.' },
            { role: 'fox', text: 'अरेरे, ही द्राक्षे जरा उंच आहेत! चला मित्राची मदत घेऊया!' },
          ],
          [
            { role: 'crow', text: 'काव-काव! मी वर उडून वेल हलवतो, तू खाली झेल!' },
            { role: 'fox', text: 'मस्त युक्ती मित्रा! दोघांची मदत खूप मोठी असते!' },
          ],
          [
            { role: 'narrator', text: 'गोड द्राक्षे खाली आली आणि दोघांनी आनंदाने खाल्ली!' },
            { role: 'fox', text: 'मस्तच! मित्रासोबत वाटून खाण्याची मजाच वेगळी असते!' },
          ],
        ],
      },
      es: {
        title: 'El Zorro Astuto y las Uvas Dulces',
        moral: 'Trabajar en equipo con amigos hace todo más fácil y feliz.',
        pages: [
          'Una mañana dorada, el zorrito Foxy paseó por un hermoso viñedo lleno de sol.',
          'En lo alto colgaban brillantes racimos de uvas moradas y jugosas.',
          'Foxy pidió ayuda a su amigo el cuervo para alcanzar las uvas juntos.',
          'Las dulces uvas cayeron en su cesta y ambos compartieron una gran merienda!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Una mañana dorada, el zorrito Foxy entró a un jardín verde.' },
            { role: 'fox', text: '¡Qué ricas uvas moradas brillan bajo el sol!' },
          ],
          [
            { role: 'narrator', text: 'Los racimos colgaban muy alto sobre la pérgola de madera.' },
            { role: 'fox', text: '¡Están muy altas! ¿Quién podrá ayudarme?' },
          ],
          [
            { role: 'crow', text: '¡Yo te ayudo, amigo Foxy! Volaré hasta la cima.' },
            { role: 'fox', text: '¡Qué gran equipo formamos juntos!' },
          ],
          [
            { role: 'narrator', text: 'Las uvas dulces cayeron suaves y todos celebraron.' },
            { role: 'fox', text: '¡Compartir con un buen amigo es lo mejor del mundo!' },
          ],
        ],
      },
      fr: {
        title: 'Le Renard Malin et les Raisins Doux',
        moral: 'L’entraide entre amis rend tout possible avec le sourire.',
        pages: [
          'Un matin ensoleillé, le petit renard Foxy entra dans un joli jardin verdoyant.',
          'Tout en haut pendaient de belles grappes de raisins violets tout brillants.',
          'Foxy demanda à son ami le corbeau de l’aider à secouer doucement la vigne.',
          'Les raisins sucrés tombèrent, et les deux amis partagèrent un joyeux goûter !',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Un matin ensoleillé, le petit renard Foxy se promena dans le jardin.' },
            { role: 'fox', text: 'Oh ! Regardez ces délicieux raisins violets qui brillent !' },
          ],
          [
            { role: 'narrator', text: 'Mais les grappes étaient accrochées très haut sous la tonnelle.' },
            { role: 'fox', text: 'Elles sont trop hautes pour mes petites pattes !' },
          ],
          [
            { role: 'crow', text: 'Croa ! Ne t’en fais pas, ami Foxy, je m’envole là-haut !' },
            { role: 'fox', text: 'Merci beaucoup ! Ensemble on est toujours plus forts !' },
          ],
          [
            { role: 'narrator', text: 'Les raisins sucrés descendirent et ils fêtèrent ensemble.' },
            { role: 'fox', text: 'Miam ! Partager avec un ami rend tout encore meilleur !' },
          ],
        ],
      },
    },
  },
  {
    id: 'kind_elephant_appu',
    emoji: '🐘',
    gradient: 'from-sky-100 via-pink-100 to-emerald-100',
    castRoles: ['narrator', 'elephant', 'mouse'],
    pageVisuals: [
      { pageImage: storyKindElephantImg, imageClassName: 'object-center', sceneEmoji: '🐘🌼🏡', soundCue: 'pop' },
      { pageImage: storyKindElephantImg, imageClassName: 'object-left', sceneEmoji: '🦁🐿️💖', soundCue: 'pop' },
      { pageImage: storyAppuRainbowSprayImg, imageClassName: 'object-center', sceneEmoji: '🌈💧✨', soundCue: 'chime' },
      { pageImage: storyAppuRainbowSprayImg, imageClassName: 'object-top', sceneEmoji: '🦒🦓🎉', soundCue: 'chime' },
    ],
    translations: {
      en: {
        title: 'Appu the Kind Baby Elephant',
        moral: 'Kindness and helpfulness turn every neighborhood into a happy rainbow!',
        pages: [
          'Appu the joyful baby elephant loved wearing bright flower garlands and greeting everyone in Sunny Village.',
          'One hot afternoon, the garden flowers felt droopy, and little Lion Cub and Squirrel needed cool shade.',
          'Taking a deep breath, Appu lifted his gentle trunk and sprayed a sparkling rainbow water shower over the garden!',
          'Soon Zebra, Giraffe, Bunny, and Monkey clapped and cheered for Appu’s refreshing magic rainbow!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Appu the joyful baby elephant wore a colorful flower garland through Sunny Village.' },
            { role: 'elephant', text: 'Trumpet-yay! Good morning flowers! Good morning happy friends!' },
          ],
          [
            { role: 'mouse', text: 'Phew, it is sunny today, Appu! Our poor daisies are looking sleepy!' },
            { role: 'elephant', text: 'Do not worry! I have a sparkly rainbow idea to cool everyone down!' },
          ],
          [
            { role: 'narrator', text: 'With a cheerful splash, Appu sprayed a shimmering rainbow mist up into the sun!' },
            { role: 'elephant', text: 'Whoosh! Sparkling rainbow drops for all the flowers and pals!' },
          ],
          [
            { role: 'narrator', text: 'All the village animals clapped and danced happily beneath the bright rainbow!' },
            { role: 'mouse', text: 'Hurray for kind Appu! Sharing smiles brings magic everywhere!' },
          ],
        ],
      },
      hi: {
        title: 'दयालु नन्हा हाथी अप्पू',
        moral: 'दया और दूसरों की मदद करने से चारों तरफ खुशियों का इंद्रधनुष खिल जाता है!',
        pages: [
          'नन्हा हाथी अप्पू गले में रंग-बिरंगी फूलों की माला पहनकर सुंदर गाँव में सबको नमस्ते करता घूमता था।',
          'एक गर्म दोपहर बगीचे के फूल मुरझाने लगे और छोटे शेर, गिलहरी को ठंडी फुहार की ज़रूरत थी।',
          'प्यारे अप्पू ने अपनी सूँड़ ऊपर उठाई और पूरे बगीचे पर चमकती इंद्रधनुषी पानी की फुहार बरसा दी!',
          'जिराफ़, ज़ेबरा, बंदर और खरगोश सब खुशी से ताली बजाकर अप्पू का गुणगान करने लगे!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'नन्हा हाथी अप्पू फूलों की माला पहनकर प्यारे गाँव में टहल रहा था।' },
            { role: 'elephant', text: 'सुप्रभात प्यारे फूलों! नमस्ते मेरे सारे जंगल के दोस्तों!' },
          ],
          [
            { role: 'mouse', text: 'अरे अप्पू, आज धूप बहुत तेज़ है! बेचारे फूल भी मुरझा रहे हैं!' },
            { role: 'elephant', text: 'चिंता मत करो दोस्त! अभी मेरी सूँड़ से जादुई ठंडी फुहार निकलेगी!' },
          ],
          [
            { role: 'narrator', text: 'अप्पू ने अपनी सूँड़ से सूरज की रोशनी में चमकता इंद्रधनुषी झरना चलाया!' },
            { role: 'elephant', text: 'छपाक-छू! ये लो मीठे पानी और सतरंगी इंद्रधनुष की ठंडी बारिश!' },
          ],
          [
            { role: 'narrator', text: 'गाँव के सारे जानवर खुश होकर ताली बजाने और नाचने लगे!' },
            { role: 'mouse', text: 'वाह नन्हे अप्पू! तुम्हारी दया से पूरा गाँव महक और चमक उठा!' },
          ],
        ],
      },
      mr: {
        title: 'दयाळू छोटा हत्ती अप्पू',
        moral: 'दयाळूपणा आणि मदतीमुळे सगळीकडे आनंदाचे इंद्रधनुष्य खुलते!',
        pages: [
          'छोटा हत्ती अप्पू गळ्यात सुंदर फुलांची माळ घालून गावातील बागेत सगळ्यांना भेटत होता.',
          'एका गरम दुपारी फुले कोमेजली होती आणि छोटा सिंह व खारुताई सावली शोधत होते.',
          'दयाळू अप्पूने आपली सोंड वर करून पाण्याचे इंद्रधनुषी थेंब बागेत शिंपडले!',
          'जिराफ, झेब्रा, ससा आणि माकड सगळ्यांनी टाळ्या वाजवून अप्पूचे कौतुक केले!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'छोटा हत्ती अप्पू गळ्यात फुलांची माळ घालून आनंदाने चालत होता.' },
            { role: 'elephant', text: 'शुभ सकाळ मित्रांनो! आज आपण सगळे मिळून खेळूया!' },
          ],
          [
            { role: 'mouse', text: 'अरे अप्पू, खूप ऊन आहे आज! सगळी फुले तहानलेली आहेत!' },
            { role: 'elephant', text: 'काळजी करू नका! मी माझ्या सोंडेने जादूची थंडगार सर आणतो!' },
          ],
          [
            { role: 'narrator', text: 'अप्पूने सोंडेतून चमचमणारे सतरंगी इंद्रधनुष्य आकाशात उडवले!' },
            { role: 'elephant', text: 'हे घ्या थंडगार इंद्रधनुषी पाण्याचे तुषार सगळ्यांसाठी!' },
          ],
          [
            { role: 'narrator', text: 'सगळे मित्र टाळ्या वाजवून आनंदाने नाचू लागले!' },
            { role: 'mouse', text: 'शाब्बास अप्पू! तुझ्या मदतीने गाव खूप सुंदर झाले!' },
          ],
        ],
      },
      es: {
        title: 'Appu el Elefantito Amable',
        moral: 'La bondad y la alegría llenan de colores todo nuestro alrededor.',
        pages: [
          'Appu el alegre elefantito llevaba un collar de flores frescas por el jardín de la aldea.',
          'Una tarde cálida, las flores tenían sed y los amiguitos buscaban frescura.',
          'Appu levantó su trompa mágica y lanzó un arcoíris brillante de gotitas de agua.',
          'La jirafa, la cebra, el conejito y todos aplaudieron felices por su arcoíris.',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Appu el alegre elefantito paseaba con su collar de flores.' },
            { role: 'elephant', text: '¡Buenos días amigos! ¡Qué hermoso día en nuestro jardín!' },
          ],
          [
            { role: 'mouse', text: '¡Qué calor hace, Appu! Las flores necesitan agua fresca.' },
            { role: 'elephant', text: '¡No se preocupen! ¡Tengo un truco arcoíris muy especial!' },
          ],
          [
            { role: 'narrator', text: 'Appu roció gotitas mágicas formando un hermoso arcoíris.' },
            { role: 'elephant', text: '¡Fiuuu! ¡Lluvia fresca de arcoíris para todos!' },
          ],
          [
            { role: 'narrator', text: 'Todos los animales aplaudieron bailando bajo el arcoíris.' },
            { role: 'mouse', text: '¡Hurra por Appu! ¡Ayudar siempre llena el mundo de luz!' },
          ],
        ],
      },
      fr: {
        title: 'Appu le Gentil Bébé Éléphant',
        moral: 'La gentillesse et l’entraide créent un bel arc-en-ciel de bonheur.',
        pages: [
          'Appu le petit éléphant adorait porter une couronne de fleurs dans le joyeux village.',
          'Un après-midi tout chaud, les fleurs du jardin avaient besoin d’une douce brise fraîche.',
          'Appu leva sa trompe et fit jaillir un arc-en-ciel étincelant de gouttes d’eau.',
          'La girafe, le zèbre, le lapin et ses amis applaudirent son merveilleux spectacle !',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Appu le petit éléphant se promenait avec son collier de fleurs.' },
            { role: 'elephant', text: 'Bonjour les amis ! Comme le village est joli aujourd’hui !' },
          ],
          [
            { role: 'mouse', text: 'Ouf, il fait chaud, Appu ! Les petites fleurs ont soif !' },
            { role: 'elephant', text: 'Ne t’inquiète pas ! Regarde ma douche arc-en-ciel !' },
          ],
          [
            { role: 'narrator', text: 'Appu souffla un arc-en-ciel étincelant de gouttelettes fraîches.' },
            { role: 'elephant', text: 'Plouf ! De l’eau fraîche et des couleurs pour tout le monde !' },
          ],
          [
            { role: 'narrator', text: 'Tous les animaux dansèrent joyeusement sous le bel arc-en-ciel !' },
            { role: 'mouse', text: 'Bravo gentil Appu ! Tu es un véritable ami !' },
          ],
        ],
      },
    },
  },
  {
    id: 'magic_paintbrush',
    emoji: '🖌️',
    gradient: 'from-violet-100 via-pink-100 to-amber-100',
    castRoles: ['narrator', 'child', 'owl'],
    pageVisuals: [
      { pageImage: storyMagicPaintbrushImg, imageClassName: 'object-center', sceneEmoji: '🎨🐰🏡', soundCue: 'pop' },
      { pageImage: storyMagicPaintbrushImg, imageClassName: 'object-left', sceneEmoji: '🦉🖌️✨', soundCue: 'chime' },
      { pageImage: storyMimiRainbowBridgeImg, imageClassName: 'object-center', sceneEmoji: '🌈🦋🌸', soundCue: 'bird' },
      { pageImage: storyMimiRainbowBridgeImg, imageClassName: 'object-top', sceneEmoji: '🎉🌈💖', soundCue: 'chime' },
    ],
    translations: {
      en: {
        title: 'Bunnylu & The Magic Paintbrush',
        moral: 'Creativity shared with kindness paints the whole world in joy!',
        pages: [
          'In Sunny Meadow Village, little bunny Mimi found a glowing golden paintbrush resting beside colorful flowers.',
          'When Wise Owl Hooty blinked, every brushstroke Mimi painted floated into the sky as real twinkling stars and butterflies!',
          'Seeing the dull gray village bridge, Mimi dipped her brush and painted a bright sparkling rainbow arch across the sky.',
          'Butterflies danced and all the meadow friends cheered as colors filled their happy playground!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'One bright morning, little bunny Mimi discovered a glowing paintbrush in the meadow.' },
            { role: 'child', text: 'Whoa! This golden brush shimmers like magic stardust!' },
          ],
          [
            { role: 'owl', text: 'Hoo-hoo, dear Mimi! Try painting a happy butterfly in the breeze!' },
            { role: 'child', text: 'Look! My painted butterfly is fluttering right off the canvas!' },
          ],
          [
            { role: 'narrator', text: 'Mimi noticed the gray wooden bridge and painted seven cheerful rainbow colors.' },
            { role: 'owl', text: 'Hoo-hoo! Your kind art is brightening the whole village!' },
          ],
          [
            { role: 'narrator', text: 'Everyone cheered beneath the glowing rainbow ribbon across Sunny Meadow!' },
            { role: 'child', text: 'When we share our colors, everyone smiles together!' },
          ],
        ],
      },
      hi: {
        title: 'नन्हीं मिमी और जादुई कूची',
        moral: 'जब हम अपनी कला और खुशियाँ बाँटते हैं, तो पूरी दुनिया रंगीन हो जाती है!',
        pages: [
          'सुंदर हरियाली गाँव में नन्हीं खरगोश मिमी को रंग-बिरंगे फूलों के पास एक चमकती सुनहरी जादुई कूची मिली।',
          'समझदार उल्लू दादा ने कहा कि कूची चलाओ—और जैसे ही मिमी ने चित्र बनाया, तितलियाँ सचमुच उड़ने लगीं!',
          'गाँव का पुराना लकड़ी का पुल फीका दिख रहा था, तो मिमी ने उस पर सुंदर सतरंगी इंद्रधनुष रंग दिया।',
          'रंगीन रोशनी और उड़ती तितलियों को देखकर गाँव के सारे दोस्त खुशी से झूम उठे!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'एक प्यारी सुबह नन्हीं मिमी को बगीचे में एक चमकदार जादुई कूची मिली।' },
            { role: 'child', text: 'अरे वाह! इस सुनहरी कूची से तो जादुई सितारे चमक रहे हैं!' },
          ],
          [
            { role: 'owl', text: 'हू-हू प्यारी मिमी! ज़रा हवा में एक प्यारी तितली बनाकर देखो!' },
            { role: 'child', text: 'देखो उल्लू दादा! मेरी बनाई तितली सच में पंख फड़फड़ा कर उड़ रही है!' },
          ],
          [
            { role: 'narrator', text: 'मिमी ने गाँव के सूने पुल को देखकर हवा में बड़ा सा सतरंगी इंद्रधनुष बनाया।' },
            { role: 'owl', text: 'वाह मिमी! तुम्हारी प्यारी कला ने पूरे गाँव को खुशियों से भर दिया!' },
          ],
          [
            { role: 'narrator', text: 'चमकते इंद्रधनुष के नीचे सारे जंगल के दोस्त नाचने और ताली बजाने लगे!' },
            { role: 'child', text: 'जब हम मिलकर रंग भरते हैं, तो हर दिन त्योहार बन जाता है!' },
          ],
        ],
      },
      mr: {
        title: 'मिमी आणि जादूचा रंगब्रश',
        moral: 'आपली कला आणि आनंद सर्वांसोबत वाटल्यास जग अधिक सुंदर होते!',
        pages: [
          'हिरव्यागार गावात छोट्या मिमी सशाला फुलांजवळ एक चमकणारा सोनेरी रंगब्रश सापडला.',
          'शहाण्या घुबड काकांनी सांगितले तसे मिमीने रंग भरले आणि चित्रांतील फुलपाखरे आकाशात उडू लागली!',
          'गावाचा साधा पूल पाहून मिमीने आकाशात सुंदर सतरंगी इंद्रधनुष्य रंगवले.',
          'चमचमणारे रंग आणि फुलपाखरे पाहून सगळे मित्र आनंदाने टाळ्या वाजवू लागले!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'एका सुंदर सकाळी मिमी सशाला बागेत सोनेरी जादूचा ब्रश मिळाला.' },
            { role: 'child', text: 'वा! या ब्रशमधून तर इंद्रधनुष्याचे चमकदार रंग येतात!' },
          ],
          [
            { role: 'owl', text: 'हू-हू मिमी! या ब्रशने एक गोड फुलपाखरू रंगवून बघ!' },
            { role: 'child', text: 'अरे वा! माझे रंगवलेले फुलपाखरू तर खरोखर उडायला लागले!' },
          ],
          [
            { role: 'narrator', text: 'मिमीने गावाच्या पुलावर सात रंगांची सुंदर कमान रंगवली.' },
            { role: 'owl', text: 'शाब्बास मिमी! तुझ्या कलेमुळे संपूर्ण गाव हसू लागले!' },
          ],
          [
            { role: 'narrator', text: 'रंगीत इंद्रधनुष्याखाली सर्व प्राणी मित्र आनंदाने नाचू लागले!' },
            { role: 'child', text: 'सगळ्यांना आनंद देणारे रंग हेच खरे जादूचे रंग असतात!' },
          ],
        ],
      },
      es: {
        title: 'Mimi y el Pincel Mágico',
        moral: '¡Compartir tu creatividad llena el mundo entero de colores y alegría!',
        pages: [
          'En la aldea alegre, la conejita Mimi encontró un pincel dorado brillante junto a las flores.',
          'Cuando el búho sabio guiñó un ojo, cada dibujo de Mimi cobró vida en el cielo como mariposas reales.',
          'Al ver el puente gris, Mimi pintó un gran arcoíris luminoso que abrazó toda la pradera.',
          '¡Todos los amigos aplaudieron felices bajo la lluvia de colores mágicos!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Una mañana radiante, Mimi encontró un pincel dorado en el jardín.' },
            { role: 'child', text: '¡Guau! ¡Este pincel brilla como polvo de estrellas!' },
          ],
          [
            { role: 'owl', text: '¡Uh-uh, pequeña Mimi! ¡Pinta una mariposa alegre en el aire!' },
            { role: 'child', text: '¡Mira! ¡Mi mariposa pintada está volando de verdad!' },
          ],
          [
            { role: 'narrator', text: 'Mimi pintó siete colores luminosos sobre el puente de la aldea.' },
            { role: 'owl', text: '¡Qué maravilla! ¡Tu arte bondadoso alegra a todo el pueblo!' },
          ],
          [
            { role: 'narrator', text: 'Todos los amigos celebraron bailando bajo el arcoíris brillante.' },
            { role: 'child', text: '¡Compartir nuestros colores hace el mundo más feliz!' },
          ],
        ],
      },
      fr: {
        title: 'Mimi et le Pinceau Magique',
        moral: 'Partager sa créativité avec gentillesse illumine le monde entier.',
        pages: [
          'Dans le joli village fleuri, la petite lapine Mimi trouva un pinceau doré tout étincelant.',
          'Sous le regard du sage hibou, chaque dessin de Mimi prenait vie comme de vrais papillons.',
          'Pour égayer le vieux pont gris, Mimi traça un magnifique arc-en-ciel lumineux dans le ciel.',
          'Tous les petits amis applaudirent avec joie sous les rubans multicolores !',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Un beau matin, Mimi découvrit un pinceau doré près des fleurs.' },
            { role: 'child', text: 'Oh ! Ce pinceau brille comme de la poussière d’étoiles !' },
          ],
          [
            { role: 'owl', text: 'Hou-hou, petite Mimi ! Dessine donc un joli papillon !' },
            { role: 'child', text: 'Regarde ! Mon papillon peint s’envole pour de vrai !' },
          ],
          [
            { role: 'narrator', text: 'Mimi peignit un grand arc-en-ciel lumineux au-dessus du pont.' },
            { role: 'owl', text: 'Bravo Mimi ! Ta gentillesse rend le village merveilleux !' },
          ],
          [
            { role: 'narrator', text: 'Tous les amis dansèrent joyeusement sous l’arc-en-ciel magique.' },
            { role: 'child', text: 'Partager nos couleurs rend chaque journée plus belle !' },
          ],
        ],
      },
    },
  },
  {
    id: 'brave_dolphin',
    emoji: '🐬',
    gradient: 'from-cyan-100 via-sky-100 to-teal-100',
    castRoles: ['narrator', 'dolphin', 'tortoise'],
    pageVisuals: [
      { pageImage: storyBraveDolphinImg, imageClassName: 'object-center', sceneEmoji: '🐬🌊🐠', soundCue: 'pop' },
      { pageImage: storyBraveDolphinImg, imageClassName: 'object-left', sceneEmoji: '🐢🔍🪸', soundCue: 'pop' },
      { pageImage: storyDolphinTurtleCoveImg, imageClassName: 'object-center', sceneEmoji: '🫧✨🐬', soundCue: 'chime' },
      { pageImage: storyDolphinTurtleCoveImg, imageClassName: 'object-right', sceneEmoji: '🪸🎉🐢', soundCue: 'chime' },
    ],
    translations: {
      en: {
        title: 'Splash the Brave Baby Dolphin',
        moral: 'A caring friend never leaves anyone behind when help is needed!',
        pages: [
          'Deep in the sunlit Coral Lagoon, cheerful baby dolphin Splash loved leaping over sparkly turquoise waves.',
          'One morning, Splash heard soft bubbles—little baby sea turtle Shelly had lost her way behind tall coral reefs!',
          'Splash smiled warmly, clicked a gentle guide song, and swam steadily beside Shelly past glowing sea stars.',
          'Soon Shelly reached her cozy family cove! All the clownfish and seahorses cheered for brave, kind Splash!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'In the sparkling Coral Lagoon, little dolphin Splash leaped joyfully over blue waves.' },
            { role: 'dolphin', text: 'Wheee! Look how bright the ocean sparkles today!' },
          ],
          [
            { role: 'tortoise', text: 'Oh dear! I drifted past the tall coral reef and cannot spot my cove!' },
            { role: 'dolphin', text: 'Do not worry, little Shelly! Follow my bubbly guide song!' },
          ],
          [
            { role: 'narrator', text: 'Splash swam gently beside Shelly, lighting the way past colorful corals.' },
            { role: 'tortoise', text: 'Look! I see our cozy seashell cove right ahead! Thank you!' },
          ],
          [
            { role: 'narrator', text: 'Bright reef fishes spun happy loops celebrating Splash and Shelly’s friendship!' },
            { role: 'dolphin', text: 'True friends always swim together!' },
          ],
        ],
      },
      hi: {
        title: 'बहादुर नन्हीं डॉल्फ़िन स्पलैश',
        moral: 'सच्चा दोस्त मुसीबत के समय हमेशा अपनों का हाथ थामकर रास्ता दिखाता है!',
        pages: [
          'नीले और चमकदार समुद्र की लहरों में प्यारी नन्हीं डॉल्फ़िन स्पलैश खुशी से छलाँगें लगाती थी।',
          'एक सुबह उसने धीमी आवाज़ सुनी—नन्हा कछुआ शेली रंगीन मूंगे की चट्टानों के पीछे रास्ता भटक गया था!',
          'स्पलैश ने प्यार से मुस्कुराकर मीठी सीटी बजाई और चमकते सितारों के बीच शेली का रास्ता दिखाया।',
          'जल्द ही शेली सुरक्षित अपने परिवार के पास पहुँच गया! समुद्र की सारी मछलियाँ खुशी से नाचने लगीं!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'साफ़ नीले समुद्र में प्यारी डॉल्फ़िन स्पलैश मज़े से तैर रही थी।' },
            { role: 'dolphin', text: 'हुर्रे! आज तो समुद्र की लहरें हीरे जैसी चमक रही हैं!' },
          ],
          [
            { role: 'tortoise', text: 'अरे बाप रे! मैं चट्टानों के पीछे भटक गया हूँ, घर कहाँ है?' },
            { role: 'dolphin', text: 'डरो मत नन्हे शेली! मेरी प्यारी दोस्त, मैं तुम्हें घर ले चलूँगी!' },
          ],
          [
            { role: 'narrator', text: 'स्पलैश धीरे-धीरे शेली के साथ तैरकर चमकीले मूंगे पार कराते हुए आगे बढ़ी।' },
            { role: 'tortoise', text: 'अरे वाह! वह रहा मेरा प्यारा घर! बहुत-बहुत धन्यवाद स्पलैश!' },
          ],
          [
            { role: 'narrator', text: 'समुद्र के सारे जीवों ने दोनों प्यारे दोस्तों के लिए ताली बजाई!' },
            { role: 'dolphin', text: 'अच्छे दोस्त हमेशा एक-दूसरे की मदद के लिए साथ रहते हैं!' },
          ],
        ],
      },
      mr: {
        title: 'शूर छोटी डॉल्फिन स्प्लॅश',
        moral: 'खरा मित्र अडचणीत नेहमी सोबतीला असतो आणि योग्य मार्ग दाखवतो!',
        pages: [
          'स्वच्छ निळ्या समुद्रात आनंदी छोटी डॉल्फिन स्प्लॅश लाटांवर मजेत उड्या मारत होती.',
          'एका सकाळी तिला आवाज आला—छोटा कासव शेली रंगीबेरंगी प्रवाळ खडकांमध्ये रस्ता चुकला होता!',
          'स्प्लॅशने गोड हसून शेलीला धीर दिला आणि हळुवारपणे सुरक्षित किनाऱ्याकडे नेले.',
          'शेली सुखरूप घरी पोहोचताच समुद्रातील सगळ्या माशांनी आनंदाने जल्लोष केला!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'चमकणाऱ्या निळ्या समुद्रात स्प्लॅश डॉल्फिन आनंदाने पोहत होती.' },
            { role: 'dolphin', text: 'व्वा! आज समुद्राचे पाणी किती स्वच्छ आणि सुंदर दिसते आहे!' },
          ],
          [
            { role: 'tortoise', text: 'अरेरे! मी या रंगीत खडकांमध्ये रस्ता हरवलो आहे, घरी कसे जाऊ?' },
            { role: 'dolphin', text: 'काळजी करू नकोस शेली! माझ्या मागे ये, मी तुला घरी पोहोचवते!' },
          ],
          [
            { role: 'narrator', text: 'स्प्लॅश शेलीसोबत हळूहळू पोहत सुंदर शंख-शिंपल्यांच्या किनाऱ्यावर पोहोचली.' },
            { role: 'tortoise', text: 'हुर्रे! माझे घर दिसले! खूप खूप धन्यवाद मैत्रिणी!' },
          ],
          [
            { role: 'narrator', text: 'सर्व जलचर मित्रांनी स्प्लॅशच्या मदतीचे आनंदाने कौतुक केले!' },
            { role: 'dolphin', text: 'मदत केल्याने मैत्री आणखी घट्ट होते!' },
          ],
        ],
      },
      es: {
        title: 'Splash, la Delfín Valiente',
        moral: '¡Un buen amigo siempre guía y cuida a los demás con cariño!',
        pages: [
          'En la laguna azul, la alegre delfín Splash saltaba feliz entre burbujas brillantes.',
          'Una mañana oyó a la tortuguita Shelly, que se había perdido detrás de los corales.',
          'Splash cantó suavemente y nadó junto a Shelly para mostrarle el camino seguro.',
          '¡Pronto Shelly volvió con su familia y todos los peces celebraron bajo el mar!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'En el mar azul brillante, Splash saltaba contenta sobre las olas.' },
            { role: 'dolphin', text: '¡Yupi! ¡Qué lindo brilla el océano hoy!' },
          ],
          [
            { role: 'tortoise', text: '¡Oh no! ¡Me perdí detrás de los corales grandes!' },
            { role: 'dolphin', text: '¡No temas, Shelly! ¡Sigue mi canto de burbujas!' },
          ],
          [
            { role: 'narrator', text: 'Splash nadó despacio guiando a Shelly entre estrellas de mar.' },
            { role: 'tortoise', text: '¡Mira! ¡Ahí está mi hogar! ¡Muchas gracias, Splash!' },
          ],
          [
            { role: 'narrator', text: 'Todos los peces del arrecife aplaudieron felices por su amistad.' },
            { role: 'dolphin', text: '¡Los verdaderos amigos siempre nadan juntos!' },
          ],
        ],
      },
      fr: {
        title: 'Splash, le Petit Dauphin Courageux',
        moral: 'Un vrai ami aide toujours avec douceur quand quelqu’un est perdu.',
        pages: [
          'Dans le lagon turquoise, le petit dauphin Splash bondissait joyeusement dans les vagues.',
          'Un matin, il entendit la petite tortue Shelly qui s’était égarée près des coraux.',
          'Splash lui sourit gentiment et nagea doucement à ses côtés pour la guider.',
          'Bientôt Shelly retrouva sa famille, et tous les poissons applaudirent Splash !',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Dans le lagon bleu, le petit dauphin Splash jouait dans les bulles.' },
            { role: 'dolphin', text: 'Youpi ! Comme la mer étincelle aujourd’hui !' },
          ],
          [
            { role: 'tortoise', text: 'Oh là là ! Je me suis perdue derrière le grand récif !' },
            { role: 'dolphin', text: 'N’aie pas peur, petite Shelly ! Suis-moi doucement !' },
          ],
          [
            { role: 'narrator', text: 'Splash guida Shelly tout près des étoiles de mer lumineuses.' },
            { role: 'tortoise', text: 'Regarde ! Voilà ma maison ! Merci mille fois, Splash !' },
          ],
          [
            { role: 'narrator', text: 'Tous les petits poissons firent une grande fête sous l’eau.' },
            { role: 'dolphin', text: 'Les vrais amis s’entraident toujours avec le cœur !' },
          ],
        ],
      },
    },
  },
  {
    id: 'golden_mango_tree',
    emoji: '🥭',
    gradient: 'from-amber-100 via-lime-100 to-emerald-100',
    castRoles: ['narrator', 'sparrow', 'squirrel'],
    pageVisuals: [
      { pageImage: storyGoldenMangoTreeImg, imageClassName: 'object-center', sceneEmoji: '🌳🥭☀️', soundCue: 'bird' },
      { pageImage: storyGoldenMangoTreeImg, imageClassName: 'object-top', sceneEmoji: '🐦🐿️🌿', soundCue: 'pop' },
      { pageImage: storyMangoOrchardShareImg, imageClassName: 'object-center', sceneEmoji: '🥭✨💛', soundCue: 'chime' },
      { pageImage: storyMangoOrchardShareImg, imageClassName: 'object-right', sceneEmoji: '🎉🌳🤝', soundCue: 'chime' },
    ],
    translations: {
      en: {
        title: 'The Sharing Golden Mango Tree',
        moral: 'Sharing sweet treats makes friendships grow as tall as a mango tree!',
        pages: [
          'At the edge of Happy Orchard stood a shady mango tree filled with bright, sweet golden mangoes.',
          'Tiny sparrow Pippin spotted one extra-big mango at the tippy-top, while fluffy squirrel Nutty longed for a taste below.',
          'Pippin nudged the ripe mango gently into a soft leafy basket so Nutty could catch it without a scratch!',
          'Together under the sunny leaves, Pippin and Nutty shared juicy mango slices and planted its seed to grow more!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'In Happy Orchard, sweet golden mangoes glowed among fresh green leaves.' },
            { role: 'sparrow', text: 'Chirp-chirp! Look at those delicious sunlit golden mangoes!' },
          ],
          [
            { role: 'squirrel', text: 'Oh my, that shiny mango is way too high for my paws!' },
            { role: 'sparrow', text: 'Wait right there, Nutty! Let us team up and share it!' },
          ],
          [
            { role: 'narrator', text: 'Pippin fluttered up and tipped the sweet mango neatly into Nutty’s leaf basket.' },
            { role: 'squirrel', text: 'Yay! What a clever catch! Half for you and half for me!' },
          ],
          [
            { role: 'narrator', text: 'After their tasty picnic, they tucked the mango seed gently into warm garden soil.' },
            { role: 'sparrow', text: 'Sharing today grows sweet smiles for tomorrow!' },
          ],
        ],
      },
      hi: {
        title: 'सुनहरे आम का प्यारा पेड़',
        moral: 'मिल-बाँटकर खाने से स्वाद और दोस्ती दोनों कई गुना बढ़ जाते हैं!',
        pages: [
          'हरे-भरे बगीचे के बीच एक विशाल आम के पेड़ पर मीठे और रसीले सुनहरे आम लटक रहे थे।',
          'नन्हीं गौरैया चिरपी ने सबसे ऊँची डाल पर एक पका आम देखा, और नीचे बैठी गिलहरी नटी ललचा रही थी।',
          'चिरपी ने पंख फड़फड़ा कर आम को धीरे से पत्तों की टोकरी में गिराया ताकि नटी उसे आराम से पकड़ सके!',
          'दोनों दोस्तों ने साथ बैठकर मीठा आम खाया और उसकी गुठली ज़मीन में बोकर एक नया पौधा लगाया!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'हरे-भरे बगीचे में बड़े आम के पेड़ पर सुनहरे मीठे आम चमक रहे थे।' },
            { role: 'sparrow', text: 'चीं-चीं! वाह, ये रसीले सुनहरे आम कितने सुंदर लग रहे हैं!' },
          ],
          [
            { role: 'squirrel', text: 'अरे चिरपी बहन, इतनी ऊँची डाल तक मैं कैसे पहुँचूँगी?' },
            { role: 'sparrow', text: 'चिंता मत कर दोस्त! मैं ऊपर से तोड़ती हूँ, हम दोनों मिलकर खाएँगे!' },
          ],
          [
            { role: 'narrator', text: 'चिरपी ने अपनी चोंच से मीठा आम धीरे से गिलहरी की पत्तों वाली टोकरी में टपका दिया!' },
            { role: 'squirrel', text: 'वाह भई वाह! चलो, आधा मीठा आम तुम्हारा और आधा मेरा!' },
          ],
          [
            { role: 'narrator', text: 'मीठा आम खाकर दोनों ने मिट्टी में उसकी गुठली बो दी ताकि नए पेड़ उगें!' },
            { role: 'sparrow', text: 'मिल-बाँटकर खाने का मज़ा ही कुछ और होता है!' },
          ],
        ],
      },
      mr: {
        title: 'सोन्यासारख्या गोड आंब्याचे झाड',
        moral: 'वाटून खाल्ल्याने चव आणि मैत्री दोन्ही अधिक गोड होतात!',
        pages: [
          'सुंदर बागेत एका मोठ्या आंब्याच्या झाडावर गोड आणि पिवळेधम्मक आंबे लागले होते.',
          'चिमणी पिपिनने उंच फांदीवर एक मोठा आंबा पाहिला आणि खारुताई नटी खाली उभी राहून पाहत होती.',
          'पिपिनने उंच उडी मारून आंबा हळूच खारुताईच्या पानांच्या टोपलीत पाडला!',
          'दोघींनी मिळून गोड आंबा खाल्ला आणि बागेत त्याची कोय लावून नवीन झाड वाढवले!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'सुंदर बागेतील आंब्याच्या झाडावर रसाळ सोनेरी आंबे डोलत होते.' },
            { role: 'sparrow', text: 'चिव-चिव! किती सुंदर आणि गोड आंबे पिकले आहेत आज!' },
          ],
          [
            { role: 'squirrel', text: 'अरे पिपिन, तो वरचा आंबा माझ्यासाठी खूप उंच आहे ग!' },
            { role: 'sparrow', text: 'थांब नटी! मी चोचीने तोडते, आपण दोघी वाटून खाऊया!' },
          ],
          [
            { role: 'narrator', text: 'चिमणीने आंबा अलगद नटीच्या हिरव्या टोपलीत सोडला!' },
            { role: 'squirrel', text: 'मस्तच! अर्धा गोड आंबा तुझा आणि अर्धा माझा!' },
          ],
          [
            { role: 'narrator', text: 'गोड आंबा खाऊन दोघींनी त्याची कोय मातीत प्रेमाने रुजवली!' },
            { role: 'sparrow', text: 'एकमेकांना मदत करून वाटून खाण्यातच खरा आनंद आहे!' },
          ],
        ],
      },
      es: {
        title: 'El Árbol de Mangos Dorados',
        moral: '¡Compartir cosas ricas hace que la amistad crezca fuerte y feliz!',
        pages: [
          'En el huerto alegre crecía un gran árbol lleno de mangos dorados y muy dulces.',
          'La pajarita Pippin vio un mango enorme en lo más alto mientras la ardilla Nutty miraba desde abajo.',
          'Pippin empujó el mango suavemente hasta caer en una canasta de hojas que sostenía Nutty.',
          '¡Juntas disfrutaron del dulce mango y plantaron su semilla para el futuro!',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'En el hermoso huerto brillaban los mangos dorados bajo el sol.' },
            { role: 'sparrow', text: '¡Pío-pío! ¡Qué ricos se ven estos mangos dorados!' },
          ],
          [
            { role: 'squirrel', text: '¡Uf! ¡Ese mango está demasiado alto para mis patitas!' },
            { role: 'sparrow', text: '¡Espera, Nutty! ¡Haremos equipo para compartirlo!' },
          ],
          [
            { role: 'narrator', text: 'Pippin voló arriba y dejó caer el mango en la cesta de Nutty.' },
            { role: 'squirrel', text: '¡Qué gran atrapada! ¡Mitad para ti y mitad para mí!' },
          ],
          [
            { role: 'narrator', text: 'Después de merendar, sembraron la semilla juntos en la tierra.' },
            { role: 'sparrow', text: '¡Compartir hoy regala sonrisas para mañana!' },
          ],
        ],
      },
      fr: {
        title: 'Le Manguier aux Fruits Dorés',
        moral: 'Partager de bonnes choses rend l’amitié aussi grande qu’un bel arbre.',
        pages: [
          'Dans le joyeux verger poussait un grand manguier couvert de mangues dorées et sucrées.',
          'La petite mésange Pippin aperçut une grosse mangue tout en haut pendant que l’écureuil Nutty la regardait.',
          'Pippin poussa doucement la mangue jusque dans le panier de feuilles de Nutty !',
          'Ensemble, elles savourèrent le doux fruit et plantèrent le noyau pour faire pousser un nouvel arbre.',
        ],
        pageBeats: [
          [
            { role: 'narrator', text: 'Dans le joli verger brillaient de délicieuses mangues dorées.' },
            { role: 'sparrow', text: 'Cui-cui ! Comme ces mangues dorées sentent bon !' },
          ],
          [
            { role: 'squirrel', text: 'Oh là là, cette belle mangue est bien trop haute pour moi !' },
            { role: 'sparrow', text: 'Ne t’en fais pas, Nutty ! On va la partager ensemble !' },
          ],
          [
            { role: 'narrator', text: 'Pippin vola tout en haut et fit tomber le fruit dans le panier de feuilles.' },
            { role: 'squirrel', text: 'Bravo ! Moitié pour toi et moitié pour moi !' },
          ],
          [
            { role: 'narrator', text: 'Après ce joyeux goûter, elles plantèrent la graine dans la terre douce.' },
            { role: 'sparrow', text: 'Partager aujourd’hui fait grandir les sourires de demain !' },
          ],
        ],
      },
    },
  },
];

export const KIDS_POEMS: KidsPoem[] = [
  {
    id: 'twinkle_star',
    emoji: '⭐',
    poemImage: rocketRainbowStarsImg,
    gradient: 'from-indigo-100 via-sky-100 to-amber-100',
    melodyNotes: [523.25, 523.25, 783.99, 783.99, 880.0, 880.0, 783.99],
    lineRoles: ['narrator', 'child', 'moon', 'chorus'],
    translations: {
      en: {
        title: 'Twinkle, Twinkle, Little Star',
        lines: [
          'Twinkle, twinkle, little star,',
          'How I wonder what you are!',
          'Up above the world so high,',
          'Like a diamond in the sky.',
        ],
      },
      hi: {
        title: 'चमक-चमक नन्हे तारे',
        lines: [
          'ट्विंकल ट्विंकल नन्हे तारे,',
          'लगते हो तुम कितने प्यारे!',
          'ऊँचे नीले आसमान में,',
          'चमको हीरे जैसे सारे!',
        ],
      },
      mr: {
        title: 'लुकलुक नन्हे तारे',
        lines: [
          'लुकलुक लुकलुक लहान ताऱ्या,',
          'दिसतोस तू किती गोजिऱ्या!',
          'उंच निळ्या आभाळामध्ये,',
          'चमकतोस जणू हिऱ्यापरी!',
        ],
      },
      es: {
        title: 'Estrellita ¿Dónde Estás?',
        lines: [
          'Estrellita, ¿dónde estás?',
          'Me pregunto qué serás.',
          'En el cielo o en el mar,',
          'Un diamante de verdad.',
        ],
      },
      fr: {
        title: 'Brille, Brille, Petite Étoile',
        lines: [
          'Brille, brille, petite étoile,',
          'Dans la nuit qui se dévoile.',
          'Tout là-haut dans le grand ciel,',
          'Tu ressembles à un cristal.',
        ],
      },
    },
  },
  {
    id: 'machli_jal',
    emoji: '🐠',
    poemImage: poemHappyFishImg,
    gradient: 'from-cyan-100 via-sky-100 to-teal-100',
    melodyNotes: [587.33, 659.25, 783.99, 659.25, 523.25],
    lineRoles: ['narrator', 'child', 'spirit', 'ants', 'chorus'],
    translations: {
      hi: {
        title: 'मछली जल की रानी है',
        lines: [
          'मछली जल की रानी है,',
          'जीवन उसका पानी है।',
          'हाथ लगाओ तो डर जाएगी,',
          'बाहर निकालो तो मर जाएगी,',
          'पानी में डालो तो तैर जाएगी!',
        ],
      },
      en: {
        title: 'Little Fish, Queen of Water',
        lines: [
          'Little fish is queen of sea,',
          'Water keeps her happy and free!',
          'Touch her gently, away she swims,',
          'Keep her safe where water gleams!',
        ],
      },
      mr: {
        title: 'मासोळी पाण्याची राणी',
        lines: [
          'मासोळी पाण्याची राणी आहे,',
          'पाणीच तिचे जीवन आहे.',
          'हात लावला तर घाबरेल,',
          'पाण्यात सोडली तर पोहत राहील!',
        ],
      },
      es: {
        title: 'El Pececito Reina del Agua',
        lines: [
          'El pececito vive en el mar,',
          'En agua fresca le gusta nadar.',
          'Si lo saludas se esconderá,',
          'En las olitas feliz brillará!',
        ],
      },
      fr: {
        title: 'Petit Poisson, Roi de l’Eau',
        lines: [
          'Petit poisson nage dans l’eau,',
          'Tout joyeux et tout rigolo !',
          'Si tu l’approches il va filer,',
          'Dans la rivière il va danser !',
        ],
      },
    },
  },
  {
    id: 'chanda_mama',
    emoji: '🌙',
    poemImage: moonDreamImg,
    gradient: 'from-purple-100 via-indigo-100 to-pink-100',
    melodyNotes: [659.25, 587.33, 523.25, 587.33, 659.25, 783.99],
    lineRoles: ['child', 'moon', 'narrator', 'chorus', 'child'],
    translations: {
      hi: {
        title: 'चंदा मामा दूर के',
        lines: [
          'चंदा मामा दूर के,',
          'पुए पकाएं बूर के।',
          'आप खाएं थाली में,',
          'मुन्ने को दें प्याली में!',
          'प्याली गई टूट, मुन्ना गया रूठ!',
        ],
      },
      en: {
        title: 'Uncle Moon So Far Away',
        lines: [
          'Uncle Moon up in the sky,',
          'Bakes sweet treats as clouds drift by.',
          'Golden plate for Uncle Moon,',
          'Little cup for baby soon!',
        ],
      },
      mr: {
        title: 'चांदोमामा दूरचे',
        lines: [
          'चांदोबा चांदोबा भागलास का?',
          'लिंबोणीच्या झाडामागे लपलास का?',
          'आभाळात चांदण्या चमचम करती,',
          'बाळाला गोड स्वप्ने पडती!',
        ],
      },
      es: {
        title: 'Tío Luna en lo Alto',
        lines: [
          'Tío Luna lejos está,',
          'Dulces ricos cocinará.',
          'En un plato brillará,',
          'Y al pequeño sonreirá!',
        ],
      },
      fr: {
        title: 'Oncle Lune dans le Ciel',
        lines: [
          'Oncle Lune brille là-haut,',
          'Prépare un joli gâteau.',
          'Une assiette pour le soir,',
          'Et des rêves plein d’espoir !',
        ],
      },
    },
  },
  {
    id: 'baa_baa_sheep',
    emoji: '🐑',
    poemImage: poemFluffySheepImg,
    gradient: 'from-emerald-100 via-lime-100 to-yellow-100',
    melodyNotes: [523.25, 523.25, 783.99, 783.99, 880.0, 987.77, 783.99],
    lineRoles: ['child', 'tortoise', 'narrator', 'chorus'],
    translations: {
      en: {
        title: 'Baa, Baa, Black Sheep',
        lines: [
          'Baa, baa, black sheep, have you any wool?',
          'Yes sir, yes sir, three bags full!',
          'One for the master, and one for the dame,',
          'And one for the little boy who lives down the lane!',
        ],
      },
      hi: {
        title: 'नन्ही भेड़ प्यारी भेड़',
        lines: [
          'मे-मे प्यारी काली भेड़, क्या है तेरे पास ऊन?',
          'जी हाँ, जी हाँ, तीन बड़े थैले भरपूर!',
          'एक राजा के लिए, एक रानी के लिए,',
          'और एक गली में खेलते छोटे मुन्ने के लिए!',
        ],
      },
      mr: {
        title: 'लाडकी काळी मेंढी',
        lines: [
          'ब्या ब्या काळ्या मेंढी, तुझ्याकडे लोकर आहे का?',
          'होय होय, तीन मोठ्या पिशव्या भरलेल्या आहेत!',
          'एक दादांसाठी, एक ताईसाठी,',
          'आणि एक रस्त्यावरच्या छोट्या मित्रासाठी!',
        ],
      },
      es: {
        title: 'Ovejita Negra',
        lines: [
          'Baa, baa, ovejita negra, ¿tienes lana suave?',
          'Sí señor, tres sacos llenos tengo ya!',
          'Uno para el rey, uno para mamá,',
          'Y otro para el niño que juega por acá!',
        ],
      },
      fr: {
        title: 'Bêê, Bêê, Petit Mouton',
        lines: [
          'Bêê, bêê, mouton noir, as-tu de la laine ?',
          'Oui monsieur, trois jolis sacs tout pleins !',
          'Un pour le maître, un pour la dame,',
          'Et un pour le petit garçon du village !',
        ],
      },
    },
  },
  {
    id: 'humpty_dumpty',
    emoji: '🥚',
    poemSvgScene: 'humpty_dumpty_wall',
    gradient: 'from-rose-100 via-orange-100 to-amber-100',
    melodyNotes: [523.25, 659.25, 587.33, 698.46, 783.99],
    lineRoles: ['narrator', 'crow', 'woodcutter', 'chorus'],
    translations: {
      en: {
        title: 'Humpty Dumpty',
        lines: [
          'Humpty Dumpty sat on a wall,',
          'Humpty Dumpty had a great fall.',
          "All the king's horses and all the king's men,",
          "Couldn't put Humpty together again!",
        ],
      },
      hi: {
        title: 'हम्प्टी डम्प्टी गोलू अंडा',
        lines: [
          'हम्प्टी डम्प्टी बैठा दीवार पर,',
          'धड़ाम से गिरा नीचे ज़मीन पर!',
          'राजा के घोड़े और सारे सिपाही आए,',
          'पर हम्प्टी को वापस जोड़ न पाए!',
        ],
      },
      mr: {
        title: 'हम्प्टी डम्प्टी भिंतीवर',
        lines: [
          'हम्प्टी डम्प्टी भिंतीवर बसला,',
          'मग तो जोरात खाली पडला!',
          'राजाचे घोडे आणि सैनिक आले,',
          'पण त्याला पुन्हा जोडू न शकले!',
        ],
      },
      es: {
        title: 'Humpty Dumpty en la Pared',
        lines: [
          'Humpty Dumpty en el muro se sentó,',
          'Humpty Dumpty de pronto se cayó.',
          'Todos los caballos y guardias del rey,',
          'No pudieron juntarlo otra vez!',
        ],
      },
      fr: {
        title: 'Humpty Dumpty sur le Mur',
        lines: [
          'Humpty Dumpty était assis sur le mur,',
          'Humpty Dumpty fit une grande chute !',
          'Tous les chevaux et soldats du roi,',
          'N’ont pas pu le réparer cette fois !',
        ],
      },
    },
  },
  {
    id: 'titli_udi',
    emoji: '🦋',
    poemImage: poemButterflyImg,
    gradient: 'from-pink-100 via-fuchsia-100 to-amber-100',
    melodyNotes: [523.25, 587.33, 659.25, 783.99, 880.0, 783.99],
    lineRoles: ['narrator', 'ants', 'child', 'chorus'],
    translations: {
      hi: {
        title: 'तितली उड़ी बस में चढ़ी',
        lines: [
          'तितली उड़ी, उड़ के चली,',
          'फूलों ने बोला आजा मेरे पास!',
          'तितली बोली मैं हूँ रंगीन रानी,',
          'मेरे पंख हैं सबसे ख़ास!',
        ],
      },
      en: {
        title: 'Flutter Butterfly Song',
        lines: [
          'Butterfly flew up high in the sky,',
          'Colorful flowers waved hello nearby.',
          'Dancing on petals yellow and bright,',
          'Fluttering happily in warm sunlight!',
        ],
      },
      mr: {
        title: 'रंगीबेरंगी फुलपाखरू',
        lines: [
          'छोटे फुलपाखरू बागेत उडाले,',
          'फुलांनी हसून स्वागत केले!',
          'पिवळे निळे पंख नाचती छान,',
          'सूर्याच्या प्रकाशात गाती गाण!',
        ],
      },
      es: {
        title: 'Mariposa de Colores',
        lines: [
          'La mariposa voló sin parar,',
          'Todas las flores la fueron a saludar.',
          'Alas brillantes bajo el sol,',
          'Baila feliz como una flor!',
        ],
      },
      fr: {
        title: 'Le Joli Papillon',
        lines: [
          'Un joli papillon s’est envolé,',
          'Sur les fleurs d’or il vient danser.',
          'Ses ailes brillent sous le ciel bleu,',
          'Comme un arc-en-ciel merveilleux !',
        ],
      },
    },
  },
];
