import React from 'react';
import { PetCharacterId } from '../types';

interface LayeredCartoonPetProps {
  petId: PetCharacterId;
  hatId: string | null;
  outfitId: string | null;
  glassesId: string | null;
  isChewing?: boolean;
  className?: string;
}

const PET_PALETTES: Record<
  PetCharacterId,
  { body: string; belly: string; ear: string; accent: string }
> = {
  lion: { body: '#FBBF24', belly: '#FEF3C7', ear: '#D97706', accent: '#B45309' },
  bunny: { body: '#F9A8D4', belly: '#FFF1F2', ear: '#F472B6', accent: '#DB2777' },
  dino: { body: '#34D399', belly: '#D1FAE5', ear: '#059669', accent: '#047857' },
  unicorn: { body: '#DDD6FE', belly: '#FAF5FF', ear: '#A78BFA', accent: '#7C3AED' },
  puppy: { body: '#D97706', belly: '#FEF3C7', ear: '#92400E', accent: '#0284C7' },
  panda: { body: '#F8FAFC', belly: '#E2E8F0', ear: '#1E293B', accent: '#10B981' },
};

export const LayeredCartoonPet: React.FC<LayeredCartoonPetProps> = ({
  petId,
  hatId,
  outfitId,
  glassesId,
  isChewing = false,
  className = 'w-44 h-44 sm:w-52 sm:h-52',
}) => {
  const c = PET_PALETTES[petId] || PET_PALETTES.lion;

  return (
    <svg viewBox="0 0 180 190" className={`${className} drop-shadow-md select-none`}>
      {/* Back Outfits (Hero Cape or Magician Cloak) */}
      {outfitId === 'hero_cape' && (
        <path
          d="M 48 110 Q 16 145 26 176 Q 90 166 154 176 Q 164 145 132 110 Z"
          fill="#EF4444"
          stroke="#991B1B"
          strokeWidth="3"
        />
      )}
      {outfitId === 'magician_cloak' && (
        <g>
          <path
            d="M 45 108 Q 14 148 24 178 Q 90 168 156 178 Q 166 148 135 108 Z"
            fill="#6D28D9"
            stroke="#3B0764"
            strokeWidth="3"
          />
          <circle cx="38" cy="154" r="3" fill="#FDE047" />
          <circle cx="142" cy="154" r="3" fill="#FDE047" />
          <circle cx="48" cy="134" r="2.2" fill="#FDE047" />
          <circle cx="132" cy="134" r="2.2" fill="#FDE047" />
        </g>
      )}

      {/* Animal Ears / Mane / Unicorn Horn */}
      {petId === 'lion' && (
        <g>
          <circle cx="90" cy="76" r="46" fill={c.accent} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={90 + Math.cos(rad) * 40}
                cy={76 + Math.sin(rad) * 40}
                r="13"
                fill={c.ear}
              />
            );
          })}
        </g>
      )}
      {petId === 'bunny' && (
        <g>
          <ellipse cx="64" cy="34" rx="12" ry="30" transform="rotate(-10 64 34)" fill={c.body} />
          <ellipse cx="116" cy="34" rx="12" ry="30" transform="rotate(10 116 34)" fill={c.body} />
          <ellipse cx="64" cy="34" rx="6" ry="20" transform="rotate(-10 64 34)" fill={c.belly} />
          <ellipse cx="116" cy="34" rx="6" ry="20" transform="rotate(10 116 34)" fill={c.belly} />
        </g>
      )}
      {petId === 'unicorn' && (
        <g>
          <polygon points="50,55 44,24 68,42" fill={c.body} />
          <polygon points="130,55 136,24 112,42" fill={c.body} />
          <polygon points="82,42 90,10 98,42" fill="#FACC15" stroke="#D97706" strokeWidth="2" />
        </g>
      )}
      {petId === 'puppy' && (
        <g>
          <ellipse cx="44" cy="82" rx="14" ry="28" transform="rotate(14 44 82)" fill={c.ear} />
          <ellipse cx="136" cy="82" rx="14" ry="28" transform="rotate(-14 136 82)" fill={c.ear} />
        </g>
      )}
      {(petId === 'panda' || petId === 'dino') && (
        <g>
          <circle cx="54" cy="44" r="15" fill={c.ear} />
          <circle cx="126" cy="44" r="15" fill={c.ear} />
        </g>
      )}

      {/* Plump Body */}
      <ellipse
        cx="90"
        cy="138"
        rx="42"
        ry="36"
        fill={c.body}
        stroke={petId === 'panda' ? '#334155' : 'none'}
        strokeWidth="2.5"
      />
      <ellipse cx="90" cy="142" rx="25" ry="24" fill={c.belly} />

      {/* Torso Outfit Vest (renders on torso before paws/head) */}
      {outfitId === 'star_vest' && (
        <g>
          <path
            d="M 52 116 Q 90 128 128 116 L 130 156 Q 90 166 50 156 Z"
            fill="#2563EB"
            stroke="#1E3A8A"
            strokeWidth="2.5"
          />
          <path d="M 85 119 L 85 159" stroke="#93C5FD" strokeWidth="2" />
          <polygon
            points="107,130 109.5,136 116,136 111,140 113,146 107,142.5 101,146 103,140 98,136 104.5,136"
            fill="#FACC15"
          />
        </g>
      )}

      {/* Little Paws */}
      <ellipse cx="64" cy="168" rx="14" ry="9" fill={petId === 'panda' ? '#1E293B' : c.body} />
      <ellipse cx="116" cy="168" rx="14" ry="9" fill={petId === 'panda' ? '#1E293B' : c.body} />

      {/* Cute Round Head */}
      <circle
        cx="90"
        cy="78"
        r="38"
        fill={c.body}
        stroke={petId === 'panda' ? '#334155' : 'none'}
        strokeWidth="2.5"
      />

      {/* Panda Eye Patches */}
      {petId === 'panda' && (
        <g>
          <ellipse cx="73" cy="73" rx="10" ry="12" transform="rotate(-12 73 73)" fill="#1E293B" />
          <ellipse cx="107" cy="73" rx="10" ry="12" transform="rotate(12 107 73)" fill="#1E293B" />
        </g>
      )}

      {/* Muzzle / Cheeks */}
      <ellipse cx="90" cy="91" rx="20" ry="14" fill={c.belly} />
      <ellipse cx="62" cy="85" rx="7" ry="4" fill="#FDA4AF" opacity="0.7" />
      <ellipse cx="118" cy="85" rx="7" ry="4" fill="#FDA4AF" opacity="0.7" />

      {/* Expressive Shiny Eyes */}
      <circle cx="74" cy="73" r="6" fill={petId === 'panda' ? '#FFFFFF' : '#1E293B'} />
      <circle cx="106" cy="73" r="6" fill={petId === 'panda' ? '#FFFFFF' : '#1E293B'} />
      <circle cx="72" cy="71" r="2.2" fill={petId === 'panda' ? '#1E293B' : '#FFFFFF'} />
      <circle cx="104" cy="71" r="2.2" fill={petId === 'panda' ? '#1E293B' : '#FFFFFF'} />

      {/* Cute Nose & Happy Mouth */}
      <ellipse cx="90" cy="84" rx="6" ry="4" fill="#1E293B" />
      {isChewing ? (
        <circle cx="90" cy="96" r="7" fill="#FB7185" stroke="#881337" strokeWidth="2" />
      ) : (
        <path
          d="M 80 93 Q 90 101 100 93"
          fill="none"
          stroke="#1E293B"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}

      {/* Equipped Glasses Overlay */}
      {glassesId === 'round_specs' && (
        <g>
          <circle cx="73" cy="73" r="12" fill="rgba(191,219,254,0.28)" stroke="#2563EB" strokeWidth="3.2" />
          <circle cx="107" cy="73" r="12" fill="rgba(191,219,254,0.28)" stroke="#2563EB" strokeWidth="3.2" />
          <path d="M 85 73 Q 90 70 95 73" fill="none" stroke="#2563EB" strokeWidth="3" />
          <line x1="52" y1="71" x2="61" y2="73" stroke="#2563EB" strokeWidth="2.5" />
          <line x1="119" y1="73" x2="128" y2="71" stroke="#2563EB" strokeWidth="2.5" />
        </g>
      )}
      {glassesId === 'star_shades' && (
        <g>
          <rect x="57" y="63" width="28" height="18" rx="6" fill="#0F172A" stroke="#FACC15" strokeWidth="2.5" />
          <rect x="95" y="63" width="28" height="18" rx="6" fill="#0F172A" stroke="#FACC15" strokeWidth="2.5" />
          <line x1="85" y1="71" x2="95" y2="71" stroke="#FACC15" strokeWidth="3" />
          <line x1="62" y1="68" x2="72" y2="75" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.65" />
          <line x1="100" y1="68" x2="110" y2="75" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.65" />
        </g>
      )}
      {glassesId === 'flower_glasses' && (
        <g>
          <circle cx="73" cy="73" r="12.5" fill="rgba(244,114,182,0.18)" stroke="#EC4899" strokeWidth="3" />
          <circle cx="107" cy="73" r="12.5" fill="rgba(244,114,182,0.18)" stroke="#EC4899" strokeWidth="3" />
          <line x1="85" y1="73" x2="95" y2="73" stroke="#EC4899" strokeWidth="3" />
          <circle cx="62" cy="64" r="3" fill="#FACC15" />
          <circle cx="118" cy="64" r="3" fill="#FACC15" />
        </g>
      )}
      {glassesId === 'rainbow_visor' && (
        <g>
          <defs>
            <linearGradient id="petVisorGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.88" />
              <stop offset="50%" stopColor="#A855F7" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.88" />
            </linearGradient>
          </defs>
          <rect
            x="55"
            y="62"
            width="70"
            height="20"
            rx="10"
            fill="url(#petVisorGrad)"
            stroke="#1E293B"
            strokeWidth="2.5"
          />
          <line x1="63" y1="67" x2="88" y2="67" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
        </g>
      )}

      {/* Equipped Outfit Collar Overlay */}
      {outfitId === 'bowtie_red' && (
        <g transform="translate(90,113)">
          <polygon points="0,0 -14,-8 -14,8" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
          <polygon points="0,0 14,-8 14,8" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="4.5" fill="#FCA5A5" stroke="#991B1B" strokeWidth="1.5" />
        </g>
      )}
      {outfitId === 'scarf_warm' && (
        <g>
          <path d="M 62 110 Q 90 124 118 110" fill="none" stroke="#38BDF8" strokeWidth="11" strokeLinecap="round" />
          <path d="M 62 110 Q 90 124 118 110" fill="none" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
          <rect x="98" y="114" width="12" height="24" rx="4" fill="#38BDF8" />
        </g>
      )}
      {outfitId === 'magician_cloak' && (
        <g transform="translate(90,113)">
          <polygon points="0,0 -14,-7 -14,7" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          <polygon points="0,0 14,-7 14,7" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="4" fill="#A855F7" stroke="#4C1D95" strokeWidth="1.5" />
        </g>
      )}

      {/* Equipped Hats Overlay */}
      {hatId === 'crown' && (
        <g transform="translate(65,18)">
          <polygon
            points="0,24 6,4 18,16 25,0 32,16 44,4 50,24"
            fill="#FACC15"
            stroke="#B45309"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="25" cy="14" r="3.5" fill="#EF4444" />
        </g>
      )}
      {hatId === 'party_cap' && (
        <g transform="translate(68,12)">
          <polygon points="22,0 0,32 44,32" fill="#EC4899" stroke="#9D174D" strokeWidth="2" />
          <circle cx="22" cy="0" r="6" fill="#FACC15" />
          <line x1="10" y1="22" x2="34" y2="22" stroke="#FDE047" strokeWidth="4" />
        </g>
      )}
      {hatId === 'explorer_cap' && (
        <g transform="translate(56,16)">
          <path d="M 10 26 Q 34 -4 58 26 Z" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.5" />
          <path d="M 8 26 Q 38 19 72 28 Q 42 33 8 26 Z" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
          <circle cx="34" cy="14" r="5" fill="#FACC15" />
        </g>
      )}
      {hatId === 'wizard_hat' && (
        <g transform="translate(56,8)">
          <ellipse cx="34" cy="34" rx="32" ry="7" fill="#6D28D9" stroke="#4C1D95" strokeWidth="2" />
          <polygon points="34,0 14,34 54,34" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2" />
          <polygon
            points="34,12 36,18 42,18 37,21 39,27 34,23.5 29,27 31,21 26,18 32,18"
            fill="#FACC15"
          />
        </g>
      )}
      {hatId === 'astronaut_helmet' && (
        <g>
          <circle
            cx="90"
            cy="76"
            r="48"
            fill="rgba(224,242,254,0.22)"
            stroke="#94A3B8"
            strokeWidth="4"
          />
          <path d="M 55 46 Q 68 35 84 36" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
          <rect x="38" y="68" width="8" height="16" rx="3" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2" />
          <rect x="134" y="68" width="8" height="16" rx="3" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
};
