import React from 'react';

export type StorySvgSceneId =
  | 'crow_pot_low'
  | 'crow_water_up'
  | 'lion_kind_promise'
  | 'lion_mouse_friends'
  | 'rocket_clouds_wave'
  | 'cozy_bed_dreams'
  | 'hare_nap_tree'
  | 'tortoise_steady'
  | 'tortoise_trophy'
  | 'woodcutter_river_splash'
  | 'woodcutter_iron_truth'
  | 'woodcutter_honesty_gift'
  | 'grasshopper_song'
  | 'winter_snow_tree'
  | 'sharing_warm_feast'
  | 'humpty_dumpty_wall';

interface StorySceneIllustrationProps {
  sceneId: StorySvgSceneId;
  title: string;
}

export const StorySceneIllustration: React.FC<StorySceneIllustrationProps> = ({
  sceneId,
  title,
}) => {
  return (
    <svg
      viewBox="0 0 640 360"
      role="img"
      aria-label={title}
      className="w-full h-full object-cover select-none"
    >
      <defs>
        <linearGradient id="skyWarm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="55%" stopColor="#fef9c3" />
          <stop offset="100%" stopColor="#bbf7d0" />
        </linearGradient>
        <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="55%" stopColor="#312e81" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
        <linearGradient id="skyForest" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="60%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#86efac" />
        </linearGradient>
        <linearGradient id="skyWinter" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="55%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id="clayPot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ea580c" />
          <stop offset="65%" stopColor="#c2410c" />
          <stop offset="100%" stopColor="#7c2d12" />
        </linearGradient>
        <linearGradient id="riverBlue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="60%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
      </defs>

      {/* CROW POT LOW WATER */}
      {sceneId === 'crow_pot_low' && (
        <>
          <rect width="640" height="360" fill="url(#skyWarm)" />
          <circle cx="550" cy="68" r="42" fill="#facc15" opacity="0.9" />
          <circle cx="550" cy="68" r="56" fill="#fef08a" opacity="0.35" />
          {/* Background bushes & flowers */}
          <ellipse cx="110" cy="285" rx="140" ry="65" fill="#4ade80" />
          <ellipse cx="520" cy="295" rx="150" ry="70" fill="#22c55e" />
          <ellipse cx="320" cy="336" rx="350" ry="56" fill="#16a34a" />
          {/* Wildflowers */}
          <circle cx="88" cy="292" r="9" fill="#fb7185" />
          <circle cx="88" cy="292" r="4" fill="#fde047" />
          <circle cx="132" cy="306" r="8" fill="#ffffff" />
          <circle cx="132" cy="306" r="3.5" fill="#f59e0b" />
          <circle cx="545" cy="292" r="9" fill="#f472b6" />
          <circle cx="545" cy="292" r="4" fill="#fde047" />

          {/* Clay pot with visible low water inside */}
          <path
            d="M232 162 C202 218, 212 302, 275 314 L365 314 C428 302, 438 218, 408 162 Z"
            fill="url(#clayPot)"
            stroke="#451a03"
            strokeWidth="4.5"
          />
          <ellipse cx="320" cy="162" rx="88" ry="22" fill="#9a3412" stroke="#451a03" strokeWidth="4.5" />
          <ellipse cx="320" cy="162" rx="72" ry="14" fill="#451a03" />
          {/* Low water glinting at bottom */}
          <ellipse cx="320" cy="272" rx="66" ry="15" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.5" />
          <ellipse cx="305" cy="270" rx="28" ry="5" fill="#bae6fd" opacity="0.8" />

          {/* Cute Cartoon Black Crow peeking curiously */}
          <g transform="translate(152, 82)">
            {/* Tail feathers */}
            <path d="M12 58 L-20 42 L-14 58 L-24 68 L14 68 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="3" />
            {/* Body */}
            <ellipse cx="48" cy="58" rx="38" ry="28" fill="#1e293b" stroke="#0f172a" strokeWidth="3.5" />
            <path d="M26 52 Q48 38 72 56" fill="#334155" />
            {/* Head */}
            <circle cx="80" cy="34" r="22" fill="#1e293b" stroke="#0f172a" strokeWidth="3.5" />
            {/* Expressive cartoon eye */}
            <circle cx="84" cy="29" r="7.5" fill="#ffffff" />
            <circle cx="86" cy="29" r="4" fill="#0f172a" />
            <circle cx="87.5" cy="27.5" r="1.5" fill="#ffffff" />
            {/* Beak */}
            <polygon points="98,29 128,39 98,46" fill="#fbbf24" stroke="#78350f" strokeWidth="3" />
            {/* Feet gripping rim */}
            <path d="M58 84 L62 96 M70 83 L74 95" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
          </g>

          {/* Smooth pebbles nearby */}
          <ellipse cx="468" cy="304" rx="20" ry="11" fill="#94a3b8" stroke="#334155" strokeWidth="3" />
          <ellipse cx="508" cy="312" rx="16" ry="9" fill="#64748b" stroke="#334155" strokeWidth="3" />
          <ellipse cx="436" cy="316" rx="14" ry="8" fill="#cbd5e1" stroke="#334155" strokeWidth="3" />
        </>
      )}

      {/* LION KIND PROMISE */}
      {sceneId === 'lion_kind_promise' && (
        <>
          <rect width="640" height="360" fill="url(#skyForest)" />
          {/* Sunbeams */}
          <polygon points="80,0 240,0 380,360 120,360" fill="#fef9c3" opacity="0.28" />
          {/* Jungle trees */}
          <rect x="42" y="25" width="44" height="285" rx="14" fill="#78350f" stroke="#451a03" strokeWidth="3.5" />
          <circle cx="64" cy="48" r="78" fill="#16a34a" stroke="#14532d" strokeWidth="3.5" />
          <rect x="550" y="35" width="46" height="275" rx="14" fill="#78350f" stroke="#451a03" strokeWidth="3.5" />
          <circle cx="572" cy="52" r="82" fill="#15803d" stroke="#14532d" strokeWidth="3.5" />
          <ellipse cx="320" cy="332" rx="360" ry="64" fill="#22c55e" stroke="#15803d" strokeWidth="3.5" />

          {/* Gentle Smiling Cartoon Lion */}
          <g transform="translate(135, 92)">
            {/* Body */}
            <ellipse cx="92" cy="175" rx="64" ry="48" fill="#fbbf24" stroke="#78350f" strokeWidth="4" />
            {/* Paw reaching gently */}
            <ellipse cx="164" cy="195" rx="28" ry="16" fill="#fbbf24" stroke="#78350f" strokeWidth="4" />
            {/* Mane */}
            <circle cx="95" cy="95" r="78" fill="#ea580c" stroke="#78350f" strokeWidth="4" />
            {/* Ears */}
            <circle cx="40" cy="36" r="18" fill="#fbbf24" stroke="#78350f" strokeWidth="3.5" />
            <circle cx="150" cy="36" r="18" fill="#fbbf24" stroke="#78350f" strokeWidth="3.5" />
            {/* Face */}
            <circle cx="95" cy="96" r="56" fill="#fde047" stroke="#78350f" strokeWidth="3.5" />
            <circle cx="76" cy="84" r="7" fill="#0f172a" />
            <circle cx="74" cy="81" r="2.2" fill="#ffffff" />
            <circle cx="114" cy="84" r="7" fill="#0f172a" />
            <circle cx="112" cy="81" r="2.2" fill="#ffffff" />
            <circle cx="62" cy="102" r="8" fill="#fda4af" opacity="0.65" />
            <circle cx="128" cy="102" r="8" fill="#fda4af" opacity="0.65" />
            <polygon points="86,100 104,100 95,112" fill="#78350f" />
            <path d="M78 120 Q95 136 112 120" fill="none" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
          </g>

          {/* Cute Little Grey Mouse making a brave promise */}
          <g transform="translate(400, 212)">
            <path d="M74 62 Q104 42 96 74" fill="none" stroke="#f472b6" strokeWidth="5" strokeLinecap="round" />
            <circle cx="24" cy="20" r="16" fill="#94a3b8" stroke="#334155" strokeWidth="3" />
            <circle cx="24" cy="20" r="9" fill="#fda4af" />
            <circle cx="62" cy="20" r="16" fill="#94a3b8" stroke="#334155" strokeWidth="3" />
            <circle cx="62" cy="20" r="9" fill="#fda4af" />
            <ellipse cx="43" cy="52" rx="34" ry="26" fill="#cbd5e1" stroke="#334155" strokeWidth="3.5" />
            <circle cx="33" cy="44" r="4.5" fill="#0f172a" />
            <circle cx="32" cy="42.5" r="1.5" fill="#ffffff" />
            <circle cx="53" cy="44" r="4.5" fill="#0f172a" />
            <circle cx="52" cy="42.5" r="1.5" fill="#ffffff" />
            <circle cx="43" cy="54" r="4.5" fill="#f43f5e" />
            <path d="M36 62 Q43 68 50 62" fill="none" stroke="#334155" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        </>
      )}

      {/* ROCKET ABOVE RAINBOW CLOUDS */}
      {sceneId === 'rocket_clouds_wave' && (
        <>
          <rect width="640" height="360" fill="url(#skyNight)" />
          {/* Twinkling stars */}
          <circle cx="85" cy="58" r="4" fill="#fde047" />
          <circle cx="170" cy="95" r="3" fill="#ffffff" />
          <circle cx="255" cy="44" r="4.5" fill="#fde047" />
          <circle cx="415" cy="70" r="3.5" fill="#bae6fd" />
          <circle cx="565" cy="145" r="4" fill="#ffffff" />
          {/* Ringed Planet with friendly smile */}
          <g transform="translate(88, 128)">
            <circle cx="38" cy="38" r="28" fill="#f472b6" stroke="#be185d" strokeWidth="3" />
            <ellipse cx="38" cy="38" rx="48" ry="12" fill="none" stroke="#fde047" strokeWidth="5" transform="rotate(-16 38 38)" />
            <circle cx="29" cy="33" r="3.5" fill="#1e1b4b" />
            <circle cx="47" cy="33" r="3.5" fill="#1e1b4b" />
            <path d="M31 44 Q38 50 45 44" fill="none" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          {/* Smiling Crescent Moon */}
          <path d="M510 48 A48 48 0 1 0 562 126 A36 36 0 1 1 510 48 Z" fill="#fde047" stroke="#eab308" strokeWidth="3" />

          {/* Rainbow Pastel Clouds */}
          <ellipse cx="120" cy="290" rx="110" ry="44" fill="#f9a8d4" opacity="0.92" />
          <ellipse cx="265" cy="306" rx="125" ry="48" fill="#fde68a" opacity="0.92" />
          <ellipse cx="420" cy="296" rx="120" ry="44" fill="#a5f3fc" opacity="0.92" />
          <ellipse cx="555" cy="302" rx="100" ry="42" fill="#ddd6fe" opacity="0.92" />

          {/* Colorful Cartoon Rocket */}
          <g transform="translate(262, 76) rotate(-14)">
            <polygon points="56,0 92,64 20,64" fill="#ef4444" stroke="#7f1d1d" strokeWidth="3.5" />
            <rect x="20" y="64" width="72" height="96" rx="18" fill="#f8fafc" stroke="#1e293b" strokeWidth="3.5" />
            <rect x="20" y="128" width="72" height="16" fill="#f59e0b" />
            <circle cx="56" cy="96" r="20" fill="#38bdf8" stroke="#1d4ed8" strokeWidth="4" />
            {/* Little astronaut waving */}
            <circle cx="56" cy="98" r="11" fill="#fed7aa" />
            <circle cx="52" cy="96" r="2" fill="#0f172a" />
            <circle cx="60" cy="96" r="2" fill="#0f172a" />
            <path d="M52 103 Q56 107 60 103" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
            <polygon points="20,126 -8,168 22,158" fill="#ef4444" stroke="#7f1d1d" strokeWidth="3" />
            <polygon points="92,126 120,168 90,158" fill="#ef4444" stroke="#7f1d1d" strokeWidth="3" />
            <polygon points="38,160 56,214 74,160" fill="#fbbf24" />
            <polygon points="46,160 56,192 66,160" fill="#fef08a" />
          </g>
        </>
      )}

      {/* COZY BEDTIME STARS */}
      {sceneId === 'cozy_bed_dreams' && (
        <>
          <rect width="640" height="360" fill="#1e1b4b" />
          {/* Bedroom wallpaper soft stripes */}
          <rect x="0" y="275" width="640" height="85" fill="#312e81" />
          {/* Window to starry sky */}
          <rect x="385" y="42" width="195" height="155" rx="20" fill="#0f172a" stroke="#c4b5fd" strokeWidth="6" />
          <line x1="482" y1="42" x2="482" y2="197" stroke="#c4b5fd" strokeWidth="4" />
          <line x1="385" y1="120" x2="580" y2="120" stroke="#c4b5fd" strokeWidth="4" />
          <circle cx="438" cy="86" r="22" fill="#fde047" />
          <circle cx="534" cy="78" r="4" fill="#ffffff" />
          <circle cx="545" cy="150" r="5" fill="#fde047" />
          <circle cx="425" cy="158" r="3.5" fill="#bae6fd" />

          {/* Cozy Bed */}
          <rect x="65" y="160" width="24" height="145" rx="10" fill="#9d174d" />
          <rect x="372" y="195" width="22" height="110" rx="10" fill="#9d174d" />
          <rect x="85" y="218" width="295" height="82" rx="18" fill="#f472b6" stroke="#831843" strokeWidth="3.5" />
          {/* Fluffy Pillow */}
          <rect x="92" y="192" width="84" height="42" rx="16" fill="#ffffff" stroke="#e2e8f0" strokeWidth="3" />
          {/* Starry Quilt Blanket */}
          <rect x="155" y="206" width="225" height="72" rx="18" fill="#8b5cf6" stroke="#4c1d95" strokeWidth="3.5" />
          <circle cx="215" cy="238" r="7" fill="#fde047" />
          <circle cx="275" cy="252" r="6" fill="#fde047" />
          <circle cx="328" cy="232" r="8" fill="#fde047" />
          {/* Sleeping child */}
          <circle cx="132" cy="196" r="28" fill="#fed7aa" stroke="#7c2d12" strokeWidth="3" />
          <path d="M108 188 Q132 162 158 188" fill="#451a03" />
          <path d="M118 198 Q124 203 130 198" fill="none" stroke="#451a03" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M136 198 Q142 203 148 198" fill="none" stroke="#451a03" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M128 210 Q133 214 138 210" fill="none" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" />
          {/* Glowing starlight lantern on nightstand */}
          <rect x="420" y="248" width="76" height="58" rx="12" fill="#78350f" />
          <rect x="444" y="212" width="28" height="36" rx="8" fill="#fde047" stroke="#b45309" strokeWidth="3" />
          <circle cx="458" cy="230" r="22" fill="#fef08a" opacity="0.25" />
        </>
      )}

      {/* TORTOISE STEADY WALK */}
      {sceneId === 'tortoise_steady' && (
        <>
          <rect width="640" height="360" fill="url(#skyForest)" />
          {/* Distant sun & clouds */}
          <circle cx="100" cy="64" r="34" fill="#fde047" />
          <ellipse cx="265" cy="62" rx="56" ry="24" fill="#ffffff" opacity="0.9" />
          <ellipse cx="480" cy="78" rx="64" ry="26" fill="#ffffff" opacity="0.9" />
          {/* Lush green hills & trail */}
          <ellipse cx="320" cy="326" rx="360" ry="70" fill="#4ade80" />
          <path d="M0 308 Q260 250 640 296 L640 360 L0 360 Z" fill="#fef08a" stroke="#eab308" strokeWidth="3" />
          {/* Finish line visible ahead */}
          <rect x="528" y="135" width="14" height="165" rx="6" fill="#78350f" />
          <rect x="480" y="142" width="110" height="24" rx="6" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
          {/* Flowers */}
          <circle cx="95" cy="272" r="8" fill="#fb7185" />
          <circle cx="95" cy="272" r="3.5" fill="#fde047" />
          <circle cx="445" cy="264" r="8" fill="#a855f7" />
          <circle cx="445" cy="264" r="3.5" fill="#fde047" />

          {/* Determined Cartoon Tortoise walking steadily */}
          <g transform="translate(220, 194)">
            {/* Legs */}
            <rect x="30" y="64" width="22" height="28" rx="9" fill="#4ade80" stroke="#14532d" strokeWidth="3.5" />
            <rect x="92" y="64" width="22" height="28" rx="9" fill="#4ade80" stroke="#14532d" strokeWidth="3.5" />
            {/* Patterned Shell */}
            <path d="M12 68 C22 -2, 122 -2, 134 68 Z" fill="#16a34a" stroke="#14532d" strokeWidth="4" />
            <ellipse cx="73" cy="68" rx="64" ry="10" fill="#ca8a04" stroke="#713f12" strokeWidth="3" />
            <polygon points="73,16 54,38 92,38" fill="#22c55e" stroke="#14532d" strokeWidth="2.5" />
            {/* Smiling Head */}
            <circle cx="152" cy="48" r="22" fill="#4ade80" stroke="#14532d" strokeWidth="3.5" />
            <circle cx="159" cy="42" r="4.5" fill="#0f172a" />
            <circle cx="157.5" cy="40.5" r="1.5" fill="#ffffff" />
            <path d="M150 56 Q160 62 168 54" fill="none" stroke="#14532d" strokeWidth="3" strokeLinecap="round" />
          </g>
        </>
      )}

      {/* WOODCUTTER RIVER SPLASH */}
      {sceneId === 'woodcutter_river_splash' && (
        <>
          <rect width="640" height="360" fill="url(#skyForest)" />
          {/* Forest trees on bank */}
          <rect x="44" y="20" width="40" height="215" rx="12" fill="#78350f" />
          <circle cx="64" cy="45" r="68" fill="#16a34a" />
          <rect x="520" y="30" width="44" height="205" rx="12" fill="#78350f" />
          <circle cx="542" cy="52" r="72" fill="#15803d" />
          {/* Sparkling blue river */}
          <path d="M0 242 Q190 212 375 248 T640 236 L640 360 L0 360 Z" fill="url(#riverBlue)" />
          {/* Green grassy bank */}
          <ellipse cx="135" cy="278" rx="195" ry="74" fill="#4ade80" stroke="#15803d" strokeWidth="3" />

          {/* Surprised Cartoon Woodcutter */}
          <g transform="translate(88, 128)">
            <rect x="26" y="64" width="44" height="62" rx="14" fill="#d97706" stroke="#78350f" strokeWidth="3.5" />
            <circle cx="48" cy="38" r="26" fill="#fed7aa" stroke="#78350f" strokeWidth="3.5" />
            <path d="M22 30 Q48 8 74 30 Z" fill="#15803d" stroke="#14532d" strokeWidth="3" />
            <circle cx="40" cy="36" r="4" fill="#0f172a" />
            <circle cx="57" cy="36" r="4" fill="#0f172a" />
            <circle cx="48" cy="49" r="5" fill="#78350f" />
          </g>

          {/* Splash rings & flying iron axe */}
          <ellipse cx="410" cy="288" rx="64" ry="18" fill="#bae6fd" stroke="#ffffff" strokeWidth="3.5" />
          <ellipse cx="410" cy="288" rx="34" ry="9" fill="#e0f2fe" />
          <circle cx="378" cy="244" r="6" fill="#e0f2fe" />
          <circle cx="442" cy="240" r="7" fill="#e0f2fe" />
          <g transform="translate(384, 152) rotate(32)">
            <rect x="20" y="0" width="12" height="84" rx="5" fill="#92400e" stroke="#451a03" strokeWidth="3" />
            <path d="M0 4 L38 4 L38 34 L0 26 Z" fill="#64748b" stroke="#1e293b" strokeWidth="3" />
          </g>
        </>
      )}

      {/* WOODCUTTER IRON TRUTH */}
      {sceneId === 'woodcutter_iron_truth' && (
        <>
          <rect width="640" height="360" fill="url(#skyForest)" />
          <path d="M0 245 Q190 215 375 248 T640 238 L640 360 L0 360 Z" fill="url(#riverBlue)" />
          <ellipse cx="145" cy="286" rx="205" ry="72" fill="#22c55e" stroke="#15803d" strokeWidth="3" />

          {/* Honest Woodcutter smiling & pointing to his simple iron axe */}
          <g transform="translate(92, 128)">
            <rect x="26" y="64" width="44" height="64" rx="14" fill="#d97706" stroke="#78350f" strokeWidth="3.5" />
            <circle cx="48" cy="38" r="26" fill="#fed7aa" stroke="#78350f" strokeWidth="3.5" />
            <path d="M22 30 Q48 8 74 30 Z" fill="#15803d" stroke="#14532d" strokeWidth="3" />
            <circle cx="40" cy="36" r="4" fill="#0f172a" />
            <circle cx="57" cy="36" r="4" fill="#0f172a" />
            <path d="M38 48 Q48 56 58 48" fill="none" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
          </g>

          {/* Glowing halo & simple iron axe */}
          <circle cx="385" cy="148" r="68" fill="#fef08a" opacity="0.45" />
          <circle cx="385" cy="148" r="48" fill="#e0f2fe" opacity="0.85" />
          <g transform="translate(362, 102) rotate(-18)">
            <rect x="18" y="8" width="13" height="92" rx="5" fill="#78350f" stroke="#451a03" strokeWidth="3" />
            <path d="M-2 6 L36 6 L36 38 L-2 29 Z" fill="#64748b" stroke="#0f172a" strokeWidth="3.5" />
          </g>
        </>
      )}

      {/* GRASSHOPPER SONG */}
      {sceneId === 'grasshopper_song' && (
        <>
          <rect width="640" height="360" fill="url(#skyWarm)" />
          <circle cx="540" cy="65" r="38" fill="#facc15" />
          <ellipse cx="320" cy="326" rx="360" ry="64" fill="#4ade80" />
          {/* Autumn leaves drifting */}
          <ellipse cx="110" cy="95" rx="14" ry="8" fill="#f97316" transform="rotate(-25 110 95)" />
          <ellipse cx="485" cy="130" rx="14" ry="8" fill="#ea580c" transform="rotate(28 485 130)" />
          {/* Big Leaf Stage */}
          <ellipse cx="320" cy="272" rx="158" ry="42" fill="#16a34a" stroke="#14532d" strokeWidth="4" />
          <line x1="180" y1="272" x2="460" y2="272" stroke="#86efac" strokeWidth="3" />

          {/* Happy Green Cartoon Grasshopper playing violin */}
          <g transform="translate(268, 130)">
            {/* Back legs */}
            <path d="M30 112 L10 75 L35 132" fill="none" stroke="#15803d" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M72 112 L94 75 L70 132" fill="none" stroke="#15803d" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            {/* Body */}
            <ellipse cx="52" cy="96" rx="28" ry="42" fill="#4ade80" stroke="#14532d" strokeWidth="3.5" />
            {/* Head */}
            <circle cx="52" cy="46" r="24" fill="#4ade80" stroke="#14532d" strokeWidth="3.5" />
            {/* Antennae */}
            <path d="M44 24 Q34 2 22 8" fill="none" stroke="#14532d" strokeWidth="3" strokeLinecap="round" />
            <path d="M60 24 Q70 2 82 8" fill="none" stroke="#14532d" strokeWidth="3" strokeLinecap="round" />
            <circle cx="44" cy="42" r="4" fill="#0f172a" />
            <circle cx="60" cy="42" r="4" fill="#0f172a" />
            <path d="M44 54 Q52 60 60 54" fill="none" stroke="#14532d" strokeWidth="3" strokeLinecap="round" />
            {/* Mini wooden violin */}
            <ellipse cx="66" cy="86" rx="18" ry="12" fill="#b45309" stroke="#451a03" strokeWidth="2.5" transform="rotate(-22 66 86)" />
          </g>

          {/* Musical notes floating in vector SVG */}
          <g fill="#be185d">
            <circle cx="195" cy="140" r="8" />
            <rect x="200" y="108" width="4" height="32" />
            <rect x="200" y="106" width="18" height="6" rx="2" />
            <circle cx="425" cy="122" r="8" />
            <rect x="430" y="90" width="4" height="32" />
            <circle cx="452" cy="116" r="8" />
            <rect x="457" y="84" width="4" height="32" />
            <rect x="430" y="88" width="31" height="6" rx="2" />
          </g>
        </>
      )}

      {/* WINTER SNOW TREEHOUSE */}
      {sceneId === 'winter_snow_tree' && (
        <>
          <rect width="640" height="360" fill="url(#skyWinter)" />
          {/* Snow hills */}
          <ellipse cx="320" cy="330" rx="360" ry="68" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" />
          {/* Snow-covered Oak Treehouse */}
          <rect x="370" y="88" width="120" height="225" rx="28" fill="#78350f" stroke="#451a03" strokeWidth="4" />
          <ellipse cx="430" cy="85" rx="115" ry="72" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="4" />
          {/* Warm glowing round window & door */}
          <circle cx="430" cy="185" r="28" fill="#fde047" stroke="#451a03" strokeWidth="5" />
          <line x1="430" y1="157" x2="430" y2="213" stroke="#78350f" strokeWidth="3.5" />
          <line x1="402" y1="185" x2="458" y2="185" stroke="#78350f" strokeWidth="3.5" />
          <path d="M405 312 L405 248 Q430 230 455 248 L455 312 Z" fill="#b45309" stroke="#451a03" strokeWidth="4" />
          {/* Cozy warm light glow */}
          <circle cx="430" cy="185" r="46" fill="#fef08a" opacity="0.28" />
          {/* Falling snowflakes */}
          <circle cx="95" cy="88" r="6" fill="#ffffff" />
          <circle cx="185" cy="54" r="5" fill="#ffffff" />
          <circle cx="265" cy="128" r="7" fill="#ffffff" />
          <circle cx="145" cy="204" r="6" fill="#ffffff" />
          <circle cx="295" cy="222" r="5" fill="#ffffff" />
          <circle cx="560" cy="132" r="6" fill="#ffffff" />
        </>
      )}

      {/* HUMPTY DUMPTY SUNNY GARDEN WALL */}
      {sceneId === 'humpty_dumpty_wall' && (
        <>
          <rect width="640" height="360" fill="url(#skyForest)" />
          <circle cx="95" cy="68" r="38" fill="#facc15" />
          <circle cx="95" cy="68" r="52" fill="#fef08a" opacity="0.35" />
          <ellipse cx="220" cy="76" rx="56" ry="22" fill="#ffffff" opacity="0.9" />
          <ellipse cx="258" cy="72" rx="40" ry="18" fill="#ffffff" opacity="0.95" />
          <ellipse cx="495" cy="86" rx="64" ry="24" fill="#ffffff" opacity="0.9" />
          <ellipse cx="320" cy="340" rx="360" ry="52" fill="#4ade80" />

          {/* Red Brick Garden Wall */}
          <rect x="60" y="218" width="520" height="122" rx="12" fill="#dc2626" stroke="#7f1d1d" strokeWidth="4" />
          <rect x="52" y="206" width="536" height="22" rx="8" fill="#f87171" stroke="#7f1d1d" strokeWidth="3.5" />
          <line x1="60" y1="262" x2="580" y2="262" stroke="#991b1b" strokeWidth="3" />
          <line x1="60" y1="300" x2="580" y2="300" stroke="#991b1b" strokeWidth="3" />
          <line x1="170" y1="228" x2="170" y2="262" stroke="#991b1b" strokeWidth="3" />
          <line x1="320" y1="228" x2="320" y2="262" stroke="#991b1b" strokeWidth="3" />
          <line x1="470" y1="228" x2="470" y2="262" stroke="#991b1b" strokeWidth="3" />
          <line x1="245" y1="262" x2="245" y2="300" stroke="#991b1b" strokeWidth="3" />
          <line x1="395" y1="262" x2="395" y2="300" stroke="#991b1b" strokeWidth="3" />

          {/* Cute Smiling Cartoon Egg Character */}
          <g transform="translate(268, 86)">
            {/* Legs dangling happily */}
            <path d="M36 118 L30 144" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round" />
            <ellipse cx="26" cy="146" rx="12" ry="7" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" />
            <path d="M68 118 L74 144" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round" />
            <ellipse cx="78" cy="146" rx="12" ry="7" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" />
            {/* Egg Body */}
            <ellipse cx="52" cy="70" rx="44" ry="54" fill="#fef3c7" stroke="#92400e" strokeWidth="4" />
            {/* Cute Shorts & Bowtie */}
            <path d="M12 88 Q52 104 92 88 L88 110 Q52 126 16 110 Z" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="3" />
            <polygon points="40,78 52,85 40,92" fill="#f43f5e" stroke="#881337" strokeWidth="2" />
            <polygon points="64,78 52,85 64,92" fill="#f43f5e" stroke="#881337" strokeWidth="2" />
            <circle cx="52" cy="85" r="4" fill="#fbbf24" />
            {/* Big Expressive Eyes & Smile */}
            <circle cx="38" cy="54" r="7" fill="#0f172a" />
            <circle cx="36" cy="51" r="2.5" fill="#ffffff" />
            <circle cx="66" cy="54" r="7" fill="#0f172a" />
            <circle cx="64" cy="51" r="2.5" fill="#ffffff" />
            <circle cx="28" cy="64" r="5" fill="#fda4af" opacity="0.7" />
            <circle cx="76" cy="64" r="5" fill="#fda4af" opacity="0.7" />
            <path d="M40 66 Q52 76 64 66" fill="none" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
            {/* Tiny Top Hat */}
            <rect x="28" y="8" width="48" height="8" rx="4" fill="#1e293b" />
            <rect x="36" y="-12" width="32" height="22" rx="4" fill="#334155" stroke="#0f172a" strokeWidth="2.5" />
          </g>
        </>
      )}
    </svg>
  );
};
