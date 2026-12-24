export interface ChildAvatarDef {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  bgGradient: string;
  ringColor: string;
}

export const CHILD_AVATARS: ChildAvatarDef[] = [
  {
    id: 'leo',
    name: 'Leo Lion',
    emoji: '🦁',
    tagline: 'Brave & Curious',
    bgGradient: 'from-amber-200 to-orange-300',
    ringColor: 'border-amber-400',
  },
  {
    id: 'piku',
    name: 'Piku Panda',
    emoji: '🐼',
    tagline: 'Art & Story Lover',
    bgGradient: 'from-emerald-100 to-teal-200',
    ringColor: 'border-emerald-400',
  },
  {
    id: 'bunny',
    name: 'Coco Bunny',
    emoji: '🐰',
    tagline: 'Fast & Playful',
    bgGradient: 'from-pink-100 to-rose-200',
    ringColor: 'border-pink-400',
  },
  {
    id: 'dino',
    name: 'Rex Dino',
    emoji: '🦕',
    tagline: 'Space & Math Fan',
    bgGradient: 'from-sky-100 to-cyan-200',
    ringColor: 'border-sky-400',
  },
  {
    id: 'ollie',
    name: 'Ollie Owl',
    emoji: '🦉',
    tagline: 'Smart Quiz Hero',
    bgGradient: 'from-indigo-100 to-purple-200',
    ringColor: 'border-indigo-400',
  },
  {
    id: 'star',
    name: 'Tara Unicorn',
    emoji: '🦄',
    tagline: 'Magic Creator',
    bgGradient: 'from-fuchsia-100 to-purple-200',
    ringColor: 'border-fuchsia-400',
  },
];

export function getChildAvatarById(avatarId?: string): ChildAvatarDef {
  return CHILD_AVATARS.find((a) => a.id === avatarId) || CHILD_AVATARS[0];
}
