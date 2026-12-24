/**
 * KIDS STUDIO – ULTRA HD CARTOON PRO MAX
 * Centralized Design Token System (Synchronized with Android Jetpack Compose Theme.kt)
 */

export const PRO_MAX_COLORS = {
  primary: '#4C91E8',
  primaryHover: '#3A7FD6',
  secondary: '#9274E8',
  secondaryHover: '#7D5ED9',
  sky: '#DCEEFF',
  lavender: '#EFE9FF',
  mint: '#E3F6E8',
  peach: '#FCE8DE',
  yellow: '#FFE5A5',
  background: '#F5F8FF',
  surface: '#FFFFFF',
  textPrimary: '#263650',
  textSecondary: '#77859A',
  borderSoft: '#DCE6F7',
} as const;

export const PRO_MAX_TYPOGRAPHY = {
  fontFamily: "'Nunito', 'Noto Sans Devanagari', system-ui, -apple-system, sans-serif",
  displayExtraBold: 'font-extrabold tracking-tight leading-[1.15]',
  headingBold: 'font-bold tracking-tight leading-[1.2]',
  subheadingSemiBold: 'font-semibold leading-[1.3]',
  bodyRegular: 'font-normal leading-[1.55]',
  buttonBold: 'font-bold tracking-normal leading-none',
  smallLabelMedium: 'font-medium leading-[1.35]',
} as const;

export const PRO_MAX_SPACING = {
  unit: 4, // 4px / 4dp base unit
  screenPadding: 'px-4 py-5 sm:px-6 sm:py-6',
  sectionSpacing: 'gap-7 sm:gap-8',
  cardPadding: 'p-4',
  gridGap: 'gap-4 sm:gap-5',
  minTouchTarget: 'min-h-[48px] min-w-[48px]',
} as const;

export const PRO_MAX_RADIUS = {
  small: 'rounded-[12px]',
  button: 'rounded-[16px]',
  card: 'rounded-[22px]',
  panel: 'rounded-[28px]',
  pill: 'rounded-full',
} as const;

export type ProMaxTintKey = 'sky' | 'lavender' | 'mint' | 'peach' | 'yellow';

export const PRO_MAX_TINT_SURFACES: Record<
  ProMaxTintKey,
  {
    tintBg: string;
    borderClass: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  sky: {
    tintBg: 'from-[#DCEEFF] to-[#EEF6FF]',
    borderClass: 'border-[#B8D8FF] hover:border-[#4C91E8]',
    badgeBg: 'bg-[#DCEEFF]',
    badgeText: 'text-[#2459A6]',
  },
  lavender: {
    tintBg: 'from-[#EFE9FF] to-[#F7F3FF]',
    borderClass: 'border-[#D3C4FF] hover:border-[#9274E8]',
    badgeBg: 'bg-[#EFE9FF]',
    badgeText: 'text-[#5A3FB5]',
  },
  mint: {
    tintBg: 'from-[#E3F6E8] to-[#F1FBF4]',
    borderClass: 'border-[#BBE7C9] hover:border-[#2E9D62]',
    badgeBg: 'bg-[#E3F6E8]',
    badgeText: 'text-[#1D6B43]',
  },
  peach: {
    tintBg: 'from-[#FCE8DE] to-[#FFF4EE]',
    borderClass: 'border-[#F7C7B2] hover:border-[#E57B52]',
    badgeBg: 'bg-[#FCE8DE]',
    badgeText: 'text-[#9E4524]',
  },
  yellow: {
    tintBg: 'from-[#FFE5A5] to-[#FFF4D4]',
    borderClass: 'border-[#F7CF73] hover:border-[#D99B16]',
    badgeBg: 'bg-[#FFE5A5]',
    badgeText: 'text-[#8C5B00]',
  },
};
