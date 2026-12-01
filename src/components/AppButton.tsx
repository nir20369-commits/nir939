import React from 'react';
import { LucideIcon } from 'lucide-react';
import { sounds } from '../services/soundEffects';

export type ButtonVariant =
  | 'primary'      // Coral / Rose
  | 'secondary'    // Mint Green
  | 'sunshine'     // Sunshine Yellow
  | 'sky'          // Sky Blue
  | 'lavender'     // Soft Lavender / Purple
  | 'outlined'     // White with border
  | 'destructive'  // Bright red / danger
  | 'ghost';       // Subtle clear

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface AppButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  soundType?: 'pop' | 'tap' | 'chime' | 'fanfare' | 'boing' | 'none';
  isLoading?: boolean;
  isSuccess?: boolean;
  fullWidth?: boolean;
  children?: React.ReactNode;
}

export const AppButton: React.FC<AppButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  soundType = 'pop',
  isLoading = false,
  isSuccess = false,
  fullWidth = false,
  children,
  onClick,
  disabled,
  className = '',
  ...props
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || isLoading) return;
    if (soundType === 'pop') sounds.playPop();
    else if (soundType === 'tap') sounds.playTap();
    else if (soundType === 'chime') sounds.playChime();
    else if (soundType === 'fanfare') sounds.playFanfare();
    else if (soundType === 'boing') sounds.playBoing();

    if (onClick) onClick(e);
  };

  // Base layout styles with accessibility & kids tactile press physics
  const baseStyles =
    'cartoon-btn-3d inline-flex items-center justify-center font-extrabold select-none transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-amber-400 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none';

  // Variant palette mappings matching design system
  const variantStyles: Record<ButtonVariant, string> = {
    primary:
      'bg-gradient-to-b from-[#FF817A] to-[#f4645c] text-white border-2 border-[#ff9d97] border-b-4 border-[#b93b35] shadow-[0_4px_0_#b93b35] hover:brightness-105 active:border-b-2',
    secondary:
      'bg-gradient-to-b from-[#73DDB3] to-[#4ac797] text-white border-2 border-[#93f2cc] border-b-4 border-[#228260] shadow-[0_4px_0_#228260] hover:brightness-105 active:border-b-2',
    sunshine:
      'bg-gradient-to-b from-[#FFD65A] to-[#ffc83b] text-[#29354A] border-2 border-[#ffe48f] border-b-4 border-[#c98e16] shadow-[0_4px_0_#c98e16] hover:brightness-105 active:border-b-2',
    sky:
      'bg-gradient-to-b from-[#54C8F5] to-[#2fbbf3] text-white border-2 border-[#82d9fb] border-b-4 border-[#1478a2] shadow-[0_4px_0_#1478a2] hover:brightness-105 active:border-b-2',
    lavender:
      'bg-gradient-to-b from-[#B9A2FF] to-[#997bf7] text-white border-2 border-[#d5c7ff] border-b-4 border-[#5e3ec4] shadow-[0_4px_0_#5e3ec4] hover:brightness-105 active:border-b-2',
    outlined:
      'bg-white text-[#29354A] border-2 border-slate-200 border-b-4 border-slate-300 shadow-[0_3px_0_#cbd5e1] hover:bg-slate-50 active:border-b-2',
    destructive:
      'bg-gradient-to-b from-rose-500 to-rose-600 text-white border-2 border-rose-400 border-b-4 border-rose-800 shadow-[0_4px_0_#9f1239] hover:brightness-105 active:border-b-2',
    ghost:
      'bg-transparent text-[#29354A] hover:bg-black/5 active:bg-black/10 border-2 border-transparent',
  };

  // Touch target sizing (min 44px for kids except sm)
  const sizeStyles: Record<ButtonSize, string> = {
    sm: 'text-xs px-3 py-1.5 rounded-xl gap-1.5 min-h-[36px]',
    md: 'text-sm px-4 py-2.5 rounded-2xl gap-2 min-h-[44px]',
    lg: 'text-base px-6 py-3.5 rounded-2xl gap-2.5 min-h-[52px]',
    icon: 'p-2.5 rounded-2xl min-w-[44px] min-h-[44px]',
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled || isLoading}
      className={`
        ${baseStyles}
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${fullWidth ? 'w-full' : ''}
        ${isSuccess ? 'ring-3 ring-emerald-400' : ''}
        ${className}
      `}
      {...props}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        <>
          {Icon && iconPosition === 'left' && (
            <Icon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 stroke-[2.5]" />
          )}
          {children && <span>{children}</span>}
          {Icon && iconPosition === 'right' && (
            <Icon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 stroke-[2.5]" />
          )}
        </>
      )}
    </button>
  );
};
