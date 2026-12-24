import React from 'react';

export type CartoonAnimalId =
  | 'lion'
  | 'dog'
  | 'cat'
  | 'duck'
  | 'frog'
  | 'elephant'
  | 'cow'
  | 'bird'
  | 'sheep'
  | 'rooster'
  | 'owl'
  | 'pig'
  | 'horse'
  | 'monkey';

interface CartoonAnimalArtProps {
  animal: CartoonAnimalId;
  className?: string;
  mood?: 'idle' | 'happy' | 'oops';
}

const EyesAndCheeks: React.FC<{
  mood?: 'idle' | 'happy' | 'oops';
  cheekColor?: string;
  eyeY?: number;
  eyeSpread?: number;
}> = ({ mood = 'idle', cheekColor = '#FDA4AF', eyeY = 56, eyeSpread = 15 }) => {
  const leftX = 60 - eyeSpread;
  const rightX = 60 + eyeSpread;

  if (mood === 'happy') {
    return (
      <g>
        <ellipse cx={leftX - 5} cy={eyeY + 9} rx="6" ry="3.5" fill={cheekColor} opacity="0.7" />
        <ellipse cx={rightX + 5} cy={eyeY + 9} rx="6" ry="3.5" fill={cheekColor} opacity="0.7" />
        <path
          d={`M ${leftX - 6} ${eyeY + 2} Q ${leftX} ${eyeY - 7} ${leftX + 6} ${eyeY + 2}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d={`M ${rightX - 6} ${eyeY + 2} Q ${rightX} ${eyeY - 7} ${rightX + 6} ${eyeY + 2}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </g>
    );
  }

  return (
    <g>
      <ellipse cx={leftX - 5} cy={eyeY + 10} rx="6" ry="3.5" fill={cheekColor} opacity="0.65" />
      <ellipse cx={rightX + 5} cy={eyeY + 10} rx="6" ry="3.5" fill={cheekColor} opacity="0.65" />
      <circle cx={leftX} cy={eyeY} r="5.5" fill="#1E293B" />
      <circle cx={rightX} cy={eyeY} r="5.5" fill="#1E293B" />
      <circle cx={leftX - 1.8} cy={eyeY - 1.8} r="2" fill="#FFFFFF" />
      <circle cx={rightX - 1.8} cy={eyeY - 1.8} r="2" fill="#FFFFFF" />
    </g>
  );
};

export const CartoonAnimalArt: React.FC<CartoonAnimalArtProps> = ({
  animal,
  className = 'w-24 h-24',
  mood = 'idle',
}) => {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label={`Cartoon ${animal}`}
    >
      {animal === 'lion' && (
        <g>
          {/* Scalloped fluffy mane */}
          <circle cx="60" cy="60" r="44" fill="#D97706" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = 60 + Math.cos(rad) * 39;
            const cy = 60 + Math.sin(rad) * 39;
            return <circle key={deg} cx={cx} cy={cy} r="10.5" fill="#B45309" />;
          })}
          {/* Ears */}
          <circle cx="31" cy="30" r="10" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
          <circle cx="89" cy="30" r="10" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
          <circle cx="31" cy="30" r="5" fill="#FDE68A" />
          <circle cx="89" cy="30" r="5" fill="#FDE68A" />
          {/* Face */}
          <circle cx="60" cy="61" r="32" fill="#FBBF24" />
          <ellipse cx="60" cy="72" rx="17" ry="13" fill="#FEF3C7" />
          <EyesAndCheeks mood={mood} eyeY={55} eyeSpread={13} />
          {/* Cute nose & smile */}
          <polygon points="54,65 66,65 60,72" fill="#78350F" />
          <path d="M 60 72 L 60 77 M 52 76 Q 60 82 68 76" fill="none" stroke="#78350F" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {animal === 'dog' && (
        <g>
          {/* Floppy ears */}
          <ellipse cx="22" cy="62" rx="12" ry="26" transform="rotate(14 22 62)" fill="#92400E" />
          <ellipse cx="98" cy="62" rx="12" ry="26" transform="rotate(-14 98 62)" fill="#92400E" />
          {/* Head */}
          <circle cx="60" cy="60" r="34" fill="#D97706" />
          {/* Cream eye patch & muzzle */}
          <circle cx="45" cy="54" r="12" fill="#FEF3C7" />
          <ellipse cx="60" cy="73" rx="19" ry="14" fill="#FEF3C7" />
          <EyesAndCheeks mood={mood} eyeY={54} eyeSpread={15} />
          {/* Nose & happy tongue */}
          <ellipse cx="60" cy="68" rx="7" ry="5" fill="#1E293B" />
          <ellipse cx="58" cy="66.5" rx="2" ry="1.2" fill="#FFFFFF" opacity="0.6" />
          <path d="M 55 78 Q 60 89 65 78 Z" fill="#FB7185" />
          <path d="M 50 75 Q 60 82 70 75" fill="none" stroke="#451A03" strokeWidth="2.8" strokeLinecap="round" />
          {/* Blue collar */}
          <path d="M 38 92 Q 60 99 82 92" fill="none" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" />
          <circle cx="60" cy="98" r="4.5" fill="#FACC15" />
        </g>
      )}

      {animal === 'cat' && (
        <g>
          {/* Pointed ears */}
          <polygon points="24,50 30,16 52,36" fill="#FB7185" />
          <polygon points="96,50 90,16 68,36" fill="#FB7185" />
          <polygon points="29,44 33,24 46,37" fill="#FECDD3" />
          <polygon points="91,44 87,24 74,37" fill="#FECDD3" />
          {/* Head */}
          <ellipse cx="60" cy="64" rx="35" ry="31" fill="#FB7185" />
          {/* Forehead stripes */}
          <path d="M 60 35 L 60 44 M 51 37 L 53 45 M 69 37 L 67 45" stroke="#E11D48" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="60" cy="73" rx="16" ry="12" fill="#FFF1F2" />
          <EyesAndCheeks mood={mood} cheekColor="#FDA4AF" eyeY={59} eyeSpread={15} />
          {/* Nose & whiskers */}
          <polygon points="56,67 64,67 60,72" fill="#BE123C" />
          <path d="M 52 75 Q 56 80 60 75 Q 64 80 68 75" fill="none" stroke="#881337" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 18 65 L 36 68 M 17 74 L 36 73 M 102 65 L 84 68 M 103 74 L 84 73" stroke="#881337" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {animal === 'duck' && (
        <g>
          {/* Tuft */}
          <path d="M 55 24 Q 60 12 67 22 Q 73 16 70 27" fill="#FACC15" stroke="#EAB308" strokeWidth="2" />
          {/* Head & plump body */}
          <ellipse cx="60" cy="84" rx="28" ry="20" fill="#FDE047" />
          <circle cx="60" cy="52" r="28" fill="#FACC15" />
          <EyesAndCheeks mood={mood} cheekColor="#FB7185" eyeY={46} eyeSpread={13} />
          {/* Big orange bill */}
          <ellipse cx="60" cy="63" rx="16" ry="8.5" fill="#F97316" />
          <path d="M 48 63 Q 60 68 72 63" fill="none" stroke="#9A3412" strokeWidth="2.4" strokeLinecap="round" />
          {/* Cute wings */}
          <ellipse cx="32" cy="83" rx="8" ry="13" transform="rotate(15 32 83)" fill="#FACC15" />
          <ellipse cx="88" cy="83" rx="8" ry="13" transform="rotate(-15 88 83)" fill="#FACC15" />
        </g>
      )}

      {animal === 'frog' && (
        <g>
          {/* Pop-up eye domes */}
          <circle cx="40" cy="36" r="14" fill="#4ADE80" />
          <circle cx="80" cy="36" r="14" fill="#4ADE80" />
          <circle cx="40" cy="36" r="9.5" fill="#FFFFFF" />
          <circle cx="80" cy="36" r="9.5" fill="#FFFFFF" />
          {/* Wide head */}
          <ellipse cx="60" cy="66" rx="40" ry="29" fill="#22C55E" />
          <ellipse cx="60" cy="76" rx="30" ry="17" fill="#BBF7D0" />
          {/* Pupils */}
          {mood === 'happy' ? (
            <g>
              <path d="M 34 37 Q 40 30 46 37" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 74 37 Q 80 30 86 37" fill="none" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              <circle cx="40" cy="36" r="5" fill="#1E293B" />
              <circle cx="80" cy="36" r="5" fill="#1E293B" />
              <circle cx="38.5" cy="34.5" r="1.8" fill="#FFFFFF" />
              <circle cx="78.5" cy="34.5" r="1.8" fill="#FFFFFF" />
            </g>
          )}
          {/* Rosy cheeks & big ribbit smile */}
          <ellipse cx="32" cy="62" rx="7" ry="4.5" fill="#FB7185" opacity="0.65" />
          <ellipse cx="88" cy="62" rx="7" ry="4.5" fill="#FB7185" opacity="0.65" />
          <circle cx="54" cy="56" r="2" fill="#14532D" />
          <circle cx="66" cy="56" r="2" fill="#14532D" />
          <path d="M 38 66 Q 60 82 82 66" fill="none" stroke="#14532D" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {animal === 'elephant' && (
        <g>
          {/* Giant flapping ears */}
          <ellipse cx="22" cy="58" rx="18" ry="26" fill="#60A5FA" />
          <ellipse cx="98" cy="58" rx="18" ry="26" fill="#60A5FA" />
          <ellipse cx="23" cy="60" rx="11" ry="17" fill="#FBCFE8" />
          <ellipse cx="97" cy="60" rx="11" ry="17" fill="#FBCFE8" />
          {/* Head */}
          <circle cx="60" cy="55" r="30" fill="#93C5FD" />
          <EyesAndCheeks mood={mood} cheekColor="#F472B6" eyeY={49} eyeSpread={14} />
          {/* Cute curved trunk */}
          <path
            d="M 53 60 Q 52 88 68 92 Q 77 92 75 83"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 53 60 Q 52 88 68 92 Q 77 92 75 83"
            fill="none"
            stroke="#93C5FD"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Little baby tusks */}
          <path d="M 43 68 Q 39 76 46 77" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
          <path d="M 77 68 Q 81 76 74 77" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
        </g>
      )}

      {animal === 'cow' && (
        <g>
          {/* Horns */}
          <path d="M 35 32 Q 26 18 39 20" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 85 32 Q 94 18 81 20" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
          {/* Ears */}
          <ellipse cx="22" cy="46" rx="11" ry="6" transform="rotate(-18 22 46)" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5" />
          <ellipse cx="98" cy="46" rx="11" ry="6" transform="rotate(18 98 46)" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5" />
          {/* Head */}
          <ellipse cx="60" cy="58" rx="32" ry="30" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5" />
          {/* Cow spots */}
          <path d="M 32 45 Q 44 38 42 54 Q 31 58 32 45 Z" fill="#1E293B" />
          <circle cx="80" cy="41" r="8" fill="#1E293B" />
          <EyesAndCheeks mood={mood} eyeY={53} eyeSpread={14} />
          {/* Big pink snout */}
          <ellipse cx="60" cy="76" rx="23" ry="15" fill="#FBCFE8" stroke="#F472B6" strokeWidth="2" />
          <circle cx="51" cy="73" r="3" fill="#BE185D" />
          <circle cx="69" cy="73" r="3" fill="#BE185D" />
          <path d="M 52 82 Q 60 88 68 82" fill="none" stroke="#9D174D" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {animal === 'bird' && (
        <g>
          {/* Tail & Wings */}
          <polygon points="22,68 8,55 15,78" fill="#0284C7" />
          <circle cx="62" cy="64" r="31" fill="#38BDF8" />
          <ellipse cx="66" cy="73" rx="20" ry="16" fill="#E0F2FE" />
          {/* Head crest */}
          <path d="M 54 33 Q 60 18 68 31" fill="#0EA5E9" />
          {/* Wing */}
          <ellipse cx="44" cy="70" rx="14" ry="9" transform="rotate(-14 44 70)" fill="#0284C7" />
          <EyesAndCheeks mood={mood} cheekColor="#FB7185" eyeY={52} eyeSpread={12} />
          {/* Beak */}
          <polygon points="56,57 68,57 62,67" fill="#F59E0B" />
        </g>
      )}

      {animal === 'sheep' && (
        <g>
          {/* Ears */}
          <ellipse cx="22" cy="54" rx="11" ry="6" transform="rotate(-18 22 54)" fill="#FDE68A" />
          <ellipse cx="98" cy="54" rx="11" ry="6" transform="rotate(18 98 54)" fill="#FDE68A" />
          {/* Fluffy wool clouds */}
          {[
            [60, 26], [38, 34], [82, 34], [27, 56], [93, 56], [34, 80], [86, 80], [60, 88],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="16" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          ))}
          <circle cx="60" cy="60" r="27" fill="#F8FAFC" />
          {/* Cream face */}
          <ellipse cx="60" cy="63" rx="22" ry="20" fill="#FEF3C7" />
          {/* Top wool fluff */}
          <circle cx="50" cy="40" r="8" fill="#FFFFFF" />
          <circle cx="62" cy="38" r="9" fill="#FFFFFF" />
          <circle cx="72" cy="42" r="7" fill="#FFFFFF" />
          <EyesAndCheeks mood={mood} eyeY={60} eyeSpread={10} />
          <path d="M 55 72 Q 60 77 65 72" fill="none" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {animal === 'rooster' && (
        <g>
          {/* Red comb */}
          <circle cx="48" cy="24" r="9" fill="#EF4444" />
          <circle cx="60" cy="20" r="10" fill="#EF4444" />
          <circle cx="72" cy="25" r="8" fill="#EF4444" />
          {/* White plumpy head */}
          <circle cx="60" cy="58" r="30" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2.5" />
          {/* Red wattle */}
          <ellipse cx="55" cy="78" rx="6" ry="9" fill="#EF4444" />
          <ellipse cx="65" cy="78" rx="6" ry="9" fill="#EF4444" />
          <EyesAndCheeks mood={mood} eyeY={50} eyeSpread={13} />
          {/* Golden beak */}
          <polygon points="52,58 68,58 60,71" fill="#F59E0B" />
        </g>
      )}

      {animal === 'owl' && (
        <g>
          {/* Ear tufts */}
          <polygon points="28,36 22,16 44,28" fill="#7C3AED" />
          <polygon points="92,36 98,16 76,28" fill="#7C3AED" />
          {/* Plump body */}
          <ellipse cx="60" cy="64" rx="35" ry="34" fill="#8B5CF6" />
          <ellipse cx="60" cy="76" rx="23" ry="18" fill="#DDD6FE" />
          {/* Big owl eye circles */}
          <circle cx="44" cy="50" r="14" fill="#FFFFFF" stroke="#6D28D9" strokeWidth="2.5" />
          <circle cx="76" cy="50" r="14" fill="#FFFFFF" stroke="#6D28D9" strokeWidth="2.5" />
          <EyesAndCheeks mood={mood} eyeY={50} eyeSpread={16} />
          {/* Golden diamond beak */}
          <polygon points="54,58 66,58 60,68" fill="#F59E0B" />
        </g>
      )}

      {animal === 'pig' && (
        <g>
          {/* Floppy pig ears */}
          <polygon points="25,46 22,18 46,32" fill="#F472B6" />
          <polygon points="95,46 98,18 74,32" fill="#F472B6" />
          <circle cx="60" cy="61" r="34" fill="#F9A8D4" />
          <EyesAndCheeks mood={mood} cheekColor="#FB7185" eyeY={51} eyeSpread={15} />
          {/* Snout */}
          <ellipse cx="60" cy="67" rx="15" ry="11" fill="#F472B6" stroke="#DB2777" strokeWidth="2" />
          <circle cx="54" cy="67" r="3" fill="#831843" />
          <circle cx="66" cy="67" r="3" fill="#831843" />
          <path d="M 50 82 Q 60 89 70 82" fill="none" stroke="#9D174D" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {animal === 'horse' && (
        <g>
          {/* Mane */}
          <path d="M 54 16 Q 66 10 68 28 Q 76 26 70 38" fill="#451A03" />
          {/* Ears */}
          <polygon points="34,38 30,14 48,28" fill="#B45309" />
          <polygon points="86,38 90,14 72,28" fill="#B45309" />
          {/* Head */}
          <ellipse cx="60" cy="56" rx="28" ry="30" fill="#B45309" />
          <ellipse cx="60" cy="74" rx="20" ry="16" fill="#FDE68A" />
          {/* White forehead blaze */}
          <polygon points="56,30 64,30 62,56 58,56" fill="#FEF3C7" />
          <EyesAndCheeks mood={mood} eyeY={50} eyeSpread={13} />
          <circle cx="52" cy="71" r="2.6" fill="#78350F" />
          <circle cx="68" cy="71" r="2.6" fill="#78350F" />
          <path d="M 51 81 Q 60 87 69 81" fill="none" stroke="#78350F" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}

      {animal === 'monkey' && (
        <g>
          {/* Big round ears */}
          <circle cx="22" cy="56" r="13" fill="#92400E" />
          <circle cx="98" cy="56" r="13" fill="#92400E" />
          <circle cx="22" cy="56" r="7.5" fill="#FDE68A" />
          <circle cx="98" cy="56" r="7.5" fill="#FDE68A" />
          {/* Head */}
          <circle cx="60" cy="58" r="32" fill="#92400E" />
          {/* Tan face mask */}
          <circle cx="48" cy="51" r="14" fill="#FDE68A" />
          <circle cx="72" cy="51" r="14" fill="#FDE68A" />
          <ellipse cx="60" cy="70" rx="25" ry="18" fill="#FDE68A" />
          <EyesAndCheeks mood={mood} eyeY={51} eyeSpread={12} />
          <circle cx="56" cy="64" r="2" fill="#78350F" />
          <circle cx="64" cy="64" r="2" fill="#78350F" />
          <path d="M 46 73 Q 60 85 74 73" fill="none" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};
