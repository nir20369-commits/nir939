import { NumberLesson } from '../types';

// English number word helper
const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

const HINDI_WORDS: Record<number, string> = {
  1: 'एक (Ek)', 2: 'दो (Do)', 3: 'तीन (Teen)', 4: 'चार (Chaar)', 5: 'पाँच (Paanch)',
  6: 'छह (Chhah)', 7: 'सात (Saat)', 8: 'आठ (Aath)', 9: 'नौ (Nau)', 10: 'दस (Das)',
  11: 'ग्यारह (Gyarah)', 12: 'बारह (Baarah)', 13: 'तेरह (Terah)', 14: 'चौदह (Chaudah)', 15: 'पंद्रह (Pandrah)',
  16: 'सोलह (Solah)', 17: 'सत्रह (Satrah)', 18: 'अठारह (Athaarah)', 19: 'उन्नीस (Unnees)', 20: 'बीस (Bees)',
  25: 'पच्चीस (Pachees)', 30: 'तीस (Tees)', 40: 'चालीस (Chaalees)', 50: 'पचास (Pachaas)',
  60: 'साठ (Saath)', 70: 'सत्तर (Sattar)', 80: 'अस्सी (Assi)', 90: 'नब्बे (Nabey)', 100: 'एक सौ (Ek Sau)'
};

const SPANISH_WORDS: Record<number, string> = {
  1: 'Uno', 2: 'Dos', 3: 'Tres', 4: 'Cuatro', 5: 'Cinco',
  6: 'Seis', 7: 'Siete', 8: 'Ocho', 9: 'Nueve', 10: 'Diez',
  11: 'Once', 12: 'Doce', 13: 'Trece', 14: 'Catorce', 15: 'Quince',
  16: 'Dieciséis', 17: 'Diecisiete', 18: 'Dieciocho', 19: 'Diecinueve', 20: 'Veinte',
  30: 'Treinta', 40: 'Cuarenta', 50: 'Cincuenta', 60: 'Sesenta', 70: 'Setenta', 80: 'Ochenta', 90: 'Noventa', 100: 'Cien'
};

const FRENCH_WORDS: Record<number, string> = {
  1: 'Un', 2: 'Deux', 3: 'Trois', 4: 'Quatre', 5: 'Cinq',
  6: 'Six', 7: 'Sept', 8: 'Huit', 9: 'Neuf', 10: 'Dix',
  11: 'Onze', 12: 'Douze', 13: 'Treize', 14: 'Quatorze', 15: 'Quinze',
  16: 'Seize', 17: 'Dix-sept', 18: 'Dix-huit', 19: 'Dix-neuf', 20: 'Vingt',
  30: 'Trente', 40: 'Quarante', 50: 'Cinquante', 60: 'Soixante', 70: 'Soixante-dix', 80: 'Quatre-vingts', 90: 'Quatre-vingt-dix', 100: 'Cent'
};

export function getEnglishWord(n: number): string {
  if (n === 100) return 'One Hundred';
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const rem = n % 10;
  return rem === 0 ? TENS[t] : `${TENS[t]}-${ONES[rem]}`;
}

const ITEMS_LIST = [
  { name: 'Star', emoji: '⭐' },
  { name: 'Apple', emoji: '🍎' },
  { name: 'Duckling', emoji: '🐥' },
  { name: 'Teddy Bear', emoji: '🧸' },
  { name: 'Balloon', emoji: '🎈' },
  { name: 'Flower', emoji: '🌸' },
  { name: 'Butterfly', emoji: '🦋' },
  { name: 'Cupcake', emoji: '🧁' },
  { name: 'Car', emoji: '🚗' },
  { name: 'Fish', emoji: '🐠' },
  { name: 'Strawberry', emoji: '🍓' },
  { name: 'Kitten', emoji: '🐱' },
  { name: 'Puppy', emoji: '🐶' },
  { name: 'Sun', emoji: '☀️' },
  { name: 'Heart', emoji: '💖' },
  { name: 'Gem', emoji: '💎' },
  { name: 'Candy', emoji: '🍬' },
  { name: 'Ladybug', emoji: '🐞' },
  { name: 'Rocket', emoji: '🚀' },
  { name: 'Rainbow', emoji: '🌈' },
];

const PALETTE = [
  '#EF4444', '#F97316', '#F59E0B', '#10B981', '#06B6D4',
  '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', '#14B8A6'
];

export const NUMBERS_1_TO_100: NumberLesson[] = Array.from({ length: 100 }, (_, i) => {
  const num = i + 1;
  const item = ITEMS_LIST[(num - 1) % ITEMS_LIST.length];
  const english = getEnglishWord(num);
  const color = PALETTE[(num - 1) % PALETTE.length];
  
  let groupType: 'units' | 'teens' | 'twenties' | 'tens' | 'high' = 'units';
  if (num >= 11 && num <= 19) groupType = 'teens';
  else if (num >= 20 && num <= 29) groupType = 'twenties';
  else if (num % 10 === 0) groupType = 'tens';
  else if (num >= 30) groupType = 'high';

  return {
    number: num,
    words: {
      en: english,
      hi: HINDI_WORDS[num] || `${english} (${num})`,
      es: SPANISH_WORDS[num] || english,
      fr: FRENCH_WORDS[num] || english,
      de: english,
      zh: `${num}`,
      ja: `${num}`,
      pt: SPANISH_WORDS[num] || english,
    },
    itemName: item.name,
    itemEmoji: item.emoji,
    groupType,
    sentence: `I see ${num} happy ${item.name}${num > 1 ? 's' : ''}!`,
    color,
  };
});
