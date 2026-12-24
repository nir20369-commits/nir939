export interface SwarItem {
  vowel: string;
  matra: string;
  roman: string;
  word: string;
  meaning: string;
  emoji: string;
}

export interface MatraRule {
  matra: string;
  vowel: string;
  romanSuffix: string;
  label: string;
}

export interface ConsonantItem {
  char: string;
  romanBase: string;
  word: string;
  meaning: string;
  emoji: string;
  group: string;
}

export const SWAR_LIST: SwarItem[] = [
  { vowel: 'अ', matra: '', roman: 'a', word: 'अनार', meaning: 'Pomegranate', emoji: '🍎' },
  { vowel: 'आ', matra: 'ा', roman: 'aa', word: 'आम', meaning: 'Mango', emoji: '🥭' },
  { vowel: 'इ', matra: 'ि', roman: 'i', word: 'इमली', meaning: 'Tamarind', emoji: '🫛' },
  { vowel: 'ई', matra: 'ी', roman: 'ee', word: 'ईख', meaning: 'Sugarcane', emoji: '🎋' },
  { vowel: 'उ', matra: 'ु', roman: 'u', word: 'उल्लू', meaning: 'Owl', emoji: '🦉' },
  { vowel: 'ऊ', matra: 'ू', roman: 'oo', word: 'ऊन', meaning: 'Wool', emoji: '🧶' },
  { vowel: 'ए', matra: 'े', roman: 'e', word: 'एड़ी', meaning: 'Heel', emoji: '🦶' },
  { vowel: 'ऐ', matra: 'ै', roman: 'ai', word: 'ऐनक', meaning: 'Glasses', emoji: '👓' },
  { vowel: 'ओ', matra: 'ो', roman: 'o', word: 'ओखली', meaning: 'Mortar', emoji: '🥣' },
  { vowel: 'औ', matra: 'ौ', roman: 'au', word: 'औरत', meaning: 'Woman', emoji: '👩' },
  { vowel: 'अं', matra: 'ं', roman: 'am', word: 'अंगूर', meaning: 'Grapes', emoji: '🍇' },
  { vowel: 'अः', matra: 'ः', roman: 'aha', word: 'प्रातः', meaning: 'Morning', emoji: '🌅' },
];

export const BARAKHADI_MATRAS: MatraRule[] = [
  { matra: '', vowel: 'अ', romanSuffix: 'a', label: 'No Matra' },
  { matra: 'ा', vowel: 'आ', romanSuffix: 'aa', label: 'Aa ki Matra' },
  { matra: 'ि', vowel: 'इ', romanSuffix: 'i', label: 'Chhoti i' },
  { matra: 'ी', vowel: 'ई', romanSuffix: 'ee', label: 'Badi ee' },
  { matra: 'ु', vowel: 'उ', romanSuffix: 'u', label: 'Chhoti u' },
  { matra: 'ू', vowel: 'ऊ', romanSuffix: 'oo', label: 'Badi oo' },
  { matra: 'े', vowel: 'ए', romanSuffix: 'e', label: 'E ki Matra' },
  { matra: 'ै', vowel: 'ऐ', romanSuffix: 'ai', label: 'Ai ki Matra' },
  { matra: 'ो', vowel: 'ओ', romanSuffix: 'o', label: 'O ki Matra' },
  { matra: 'ौ', vowel: 'औ', romanSuffix: 'au', label: 'Au ki Matra' },
  { matra: 'ं', vowel: 'अं', romanSuffix: 'am', label: 'Anuswar' },
  { matra: 'ः', vowel: 'अः', romanSuffix: 'aha', label: 'Visarga' },
];

export const CONSONANTS_LIST: ConsonantItem[] = [
  { char: 'क', romanBase: 'k', word: 'कमल', meaning: 'Lotus', emoji: '🪷', group: 'क वर्ग' },
  { char: 'ख', romanBase: 'kh', word: 'खरगोश', meaning: 'Rabbit', emoji: '🐇', group: 'क वर्ग' },
  { char: 'ग', romanBase: 'g', word: 'गमला', meaning: 'Flower Pot', emoji: '🪴', group: 'क वर्ग' },
  { char: 'घ', romanBase: 'gh', word: 'घर', meaning: 'House', emoji: '🏠', group: 'क वर्ग' },
  { char: 'च', romanBase: 'ch', word: 'चम्मच', meaning: 'Spoon', emoji: '🥄', group: 'च वर्ग' },
  { char: 'छ', romanBase: 'chh', word: 'छतरी', meaning: 'Umbrella', emoji: '☂️', group: 'च वर्ग' },
  { char: 'ज', romanBase: 'j', word: 'जहाज', meaning: 'Ship', emoji: '🚢', group: 'च वर्ग' },
  { char: 'झ', romanBase: 'jh', word: 'झंडा', meaning: 'Flag', emoji: '🚩', group: 'च वर्ग' },
  { char: 'ट', romanBase: 't', word: 'टमाटर', meaning: 'Tomato', emoji: '🍅', group: 'ट वर्ग' },
  { char: 'ठ', romanBase: 'th', word: 'ठेला', meaning: 'Cart', emoji: '🛒', group: 'ट वर्ग' },
  { char: 'ड', romanBase: 'd', word: 'डमरू', meaning: 'Drum', emoji: '🥁', group: 'ट वर्ग' },
  { char: 'ढ', romanBase: 'dh', word: 'ढक्कन', meaning: 'Lid', emoji: '🫕', group: 'ट वर्ग' },
  { char: 'त', romanBase: 't', word: 'तरबूज', meaning: 'Watermelon', emoji: '🍉', group: 'त वर्ग' },
  { char: 'थ', romanBase: 'th', word: 'थर्मस', meaning: 'Flask', emoji: '🧴', group: 'त वर्ग' },
  { char: 'द', romanBase: 'd', word: 'दवात', meaning: 'Inkpot', emoji: '🖋️', group: 'त वर्ग' },
  { char: 'ध', romanBase: 'dh', word: 'धनुष', meaning: 'Bow', emoji: '🏹', group: 'त वर्ग' },
  { char: 'न', romanBase: 'n', word: 'नल', meaning: 'Water Tap', emoji: '🚰', group: 'त वर्ग' },
  { char: 'प', romanBase: 'p', word: 'पतंग', meaning: 'Kite', emoji: '🪁', group: 'प वर्ग' },
  { char: 'फ', romanBase: 'ph', word: 'फल', meaning: 'Fruits', emoji: '🍎', group: 'प वर्ग' },
  { char: 'ब', romanBase: 'b', word: 'बत्तख', meaning: 'Duck', emoji: '🦆', group: 'प वर्ग' },
  { char: 'भ', romanBase: 'bh', word: 'भालू', meaning: 'Bear', emoji: '🐻', group: 'प वर्ग' },
  { char: 'म', romanBase: 'm', word: 'मछली', meaning: 'Fish', emoji: '🐠', group: 'प वर्ग' },
  { char: 'य', romanBase: 'y', word: 'यज्ञ', meaning: 'Fire Ritual', emoji: '🔥', group: 'अंतःस्थ' },
  { char: 'र', romanBase: 'r', word: 'रथ', meaning: 'Chariot', emoji: '🛞', group: 'अंतःस्थ' },
  { char: 'ल', romanBase: 'l', word: 'लट्टू', meaning: 'Spinning Top', emoji: '🪀', group: 'अंतःस्थ' },
  { char: 'व', romanBase: 'v', word: 'वन', meaning: 'Forest', emoji: '🌳', group: 'अंतःस्थ' },
  { char: 'श', romanBase: 'sh', word: 'शेर', meaning: 'Lion', emoji: '🦁', group: 'ऊष्म' },
  { char: 'ष', romanBase: 'sh', word: 'षट्कोण', meaning: 'Hexagon', emoji: '🛑', group: 'ऊष्म' },
  { char: 'स', romanBase: 's', word: 'सेब', meaning: 'Apple', emoji: '🍏', group: 'ऊष्म' },
  { char: 'ह', romanBase: 'h', word: 'हाथी', meaning: 'Elephant', emoji: '🐘', group: 'ऊष्म' },
  { char: 'क्ष', romanBase: 'ksh', word: 'क्षत्रिय', meaning: 'Warrior', emoji: '🛡️', group: 'संयुक्त' },
  { char: 'त्र', romanBase: 'tr', word: 'त्रिशूल', meaning: 'Trident', emoji: '🔱', group: 'संयुक्त' },
  { char: 'ज्ञ', romanBase: 'gy', word: 'ज्ञानी', meaning: 'Scholar', emoji: '📚', group: 'संयुक्त' },
];

export function buildBarakhadiRow(consonant: ConsonantItem) {
  return BARAKHADI_MATRAS.map((rule) => ({
    syllable: `${consonant.char}${rule.matra}`,
    roman: `${consonant.romanBase}${rule.romanSuffix}`,
    matra: rule.matra || '—',
    vowel: rule.vowel,
    label: rule.label,
  }));
}
