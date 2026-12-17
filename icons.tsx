import React from 'react';
import {C, HIND} from './design';

export type IconName = 'ship' | 'tanker' | 'lng' | 'drop' | 'flame' | 'lock' | 'clock' | 'coin' | 'bridge' | 'mine' | 'missile'
  | 'pump' | 'car' | 'cross' | 'check' | 'tear' | 'stove' | 'warning' | 'q' | 'ex' | 'up' | 'down';
const O = '#07121F';
const sw = {stroke: O, strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const Waves = ({y = 56}: {y?: number}) => (
  <path d={`M2 ${y} q6 -5 12 0 t12 0 t12 0 t12 0 t12 0`} fill="none" stroke={C.sky} strokeWidth={3.5} strokeLinecap="round" />
);
const Hull = ({c = '#F2F6FA', y = 38}: {c?: string; y?: number}) => (
  <path d={`M2 ${y} H62 L53 ${y + 13} H11 Z`} fill={c} {...sw} />
);

export const glyph = (name: IconName, c?: string): React.ReactNode => {
  switch (name) {
    case 'ship':
      return (<g>
        <rect x="8" y="24" width="12" height="11" fill={C.teal} {...sw} />
        <rect x="21" y="24" width="12" height="11" fill={C.amber} {...sw} />
        <rect x="34" y="24" width="10" height="11" fill={C.teal} {...sw} />
        <rect x="46" y="14" width="11" height="21" fill="#fff" {...sw} />
        <rect x="49" y="19" width="5" height="4" fill={C.sky} />
        <Hull c={c} /><Waves />
      </g>);
    case 'tanker':
      return (<g>
        {[7, 19, 31].map((x) => <rect key={x} x={x} y="26" width="11" height="12" rx="5.5" fill={C.amber} {...sw} />)}
        <rect x="46" y="16" width="11" height="22" fill="#fff" {...sw} />
        <rect x="49" y="21" width="5" height="4" fill={C.sky} />
        <Hull c={c} /><Waves />
      </g>);
    case 'lng':
      return (<g>
        {[16, 31, 46].map((x) => <circle key={x} cx={x - 4} cy="28" r="8.5" fill="#E8F4FF" {...sw} />)}
        <rect x="50" y="18" width="9" height="20" fill="#fff" {...sw} />
        <Hull c={c ?? C.violet} /><Waves />
      </g>);
    case 'drop':
      return (<g>
        <path d="M32 5 C32 5 13 27 13 40 A19 19 0 0 0 51 40 C51 27 32 5 32 5Z" fill={c ?? C.amber} {...sw} />
        <path d="M22 40 A10 10 0 0 0 30 50" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      </g>);
    case 'flame':
      return (<g>
        <path d="M32 4 C37 18 51 24 51 41 A19 19 0 0 1 13 41 C13 31 22 27 24 16 C29 20 31 12 32 4Z" fill="#FF7A1F" {...sw} />
        <path d="M32 30 C35 38 42 40 42 47 A10 10 0 0 1 22 47 C22 41 29 39 32 30Z" fill={C.gold} stroke={O} strokeWidth={2.5} strokeLinejoin="round" />
      </g>);
    case 'lock':
      return (<g>
        <path d="M20 30 V21 a12 12 0 0 1 24 0 V30" fill="none" stroke={O} strokeWidth={10} strokeLinecap="round" />
        <path d="M20 30 V21 a12 12 0 0 1 24 0 V30" fill="none" stroke="#E8EEF5" strokeWidth={4.5} strokeLinecap="round" />
        <rect x="13" y="28" width="38" height="28" rx="5" fill={c ?? C.gold} {...sw} />
        <circle cx="32" cy="41" r="4" fill={O} /><rect x="30" y="41" width="4" height="9" fill={O} />
      </g>);
    case 'clock':
      return (<g>
        <circle cx="32" cy="32" r="25" fill="#fff" {...sw} />
        <path d="M32 16 V32 L43 38" fill="none" stroke={O} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="32" cy="32" r="3" fill={C.red} />
      </g>);
    case 'coin':
      return (<g>
        <circle cx="32" cy="32" r="25" fill={C.gold} {...sw} />
        <circle cx="32" cy="32" r="17" fill="none" stroke={C.amber} strokeWidth={3.5} />
        <text x="32" y="42" textAnchor="middle" fontFamily={HIND} fontSize="28" fill={O}>$</text>
      </g>);
    case 'bridge':
      return (<g>
        <path d="M2 42 H62" stroke={O} strokeWidth={9} strokeLinecap="round" />
        <path d="M2 42 H62" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
        <rect x="14" y="10" width="6" height="32" fill={C.gold} {...sw} />
        <rect x="44" y="10" width="6" height="32" fill={C.gold} {...sw} />
        <path d="M17 12 L3 42 M17 12 L31 42 M47 12 L33 42 M47 12 L61 42" stroke={C.gold} strokeWidth={3} fill="none" />
        <Waves y={56} />
      </g>);
    case 'mine':
      return (<g>
        {Array.from({length: 8}, (_, i) => {
          const a = (i * Math.PI) / 4;
          return <path key={i} d={`M${32 + Math.cos(a) * 14} ${32 + Math.sin(a) * 14} L${32 + Math.cos(a) * 25} ${32 + Math.sin(a) * 25}`} stroke={O} strokeWidth={7} strokeLinecap="round" />;
        })}
        <circle cx="32" cy="32" r="16" fill="#2B3445" {...sw} />
        <circle cx="32" cy="32" r="5.5" fill={C.red} />
      </g>);
    case 'missile':
      return (<g>
        <path d="M12 27 L2 32 L12 37 Z" fill="#FF7A1F" {...sw} />
        <path d="M14 27 L6 18 H20 L24 27 Z M14 37 L6 46 H20 L24 37 Z" fill={C.red} {...sw} />
        <rect x="12" y="26" width="34" height="12" rx="5" fill="#fff" {...sw} />
        <path d="M46 26 Q62 32 46 38 Z" fill={C.red} {...sw} />
      </g>);
    case 'pump':
      return (<g>
        <rect x="12" y="8" width="28" height="48" rx="4" fill={c ?? C.amber} {...sw} />
        <rect x="17" y="14" width="18" height="12" rx="2" fill="#E8F4FF" stroke={O} strokeWidth={2.5} />
        <path d="M40 24 H48 Q54 24 54 31 V46 a4 4 0 0 0 8 0 V26" fill="none" stroke={O} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        <rect x="8" y="54" width="36" height="6" rx="2" fill={O} />
      </g>);
    case 'car':
      return (<g>
        <path d="M4 42 L10 28 Q12 24 17 24 H40 Q45 24 48 29 L58 38 V46 H4 Z" fill={c ?? C.sky} {...sw} />
        <path d="M16 28 H26 V37 H12 Z M30 28 H40 L46 37 H30 Z" fill="#E8F4FF" stroke={O} strokeWidth={2.5} />
        <circle cx="16" cy="47" r="6.5" fill="#2B3445" {...sw} /><circle cx="46" cy="47" r="6.5" fill="#2B3445" {...sw} />
      </g>);
    case 'cross':
      return (<g>
        <path d="M14 14 L50 50 M50 14 L14 50" stroke={O} strokeWidth={15} strokeLinecap="round" />
        <path d="M14 14 L50 50 M50 14 L14 50" stroke={C.red} strokeWidth={8} strokeLinecap="round" />
      </g>);
    case 'check':
      return (<g>
        <path d="M12 34 L26 48 L52 16" fill="none" stroke={O} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 34 L26 48 L52 16" fill="none" stroke={C.lime} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </g>);
    case 'tear':
      return (<g>
        <path d="M32 5 C32 5 13 27 13 40 A19 19 0 0 0 51 40 C51 27 32 5 32 5Z" fill={C.sky} {...sw} />
        <path d="M22 40 A10 10 0 0 0 30 50" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
      </g>);
    case 'stove':
      return (<g>
        {[18, 32, 46].map((x) => <path key={x} d={`M${x} 30 C${x - 6} 22 ${x + 1} 18 ${x} 10 C${x + 7} 17 ${x + 8} 24 ${x} 30Z`} fill="#FF7A1F" stroke={O} strokeWidth={2.5} strokeLinejoin="round" />)}
        <rect x="6" y="32" width="52" height="22" rx="4" fill="#CBD5E1" {...sw} />
        <circle cx="20" cy="43" r="6" fill="#2B3445" /><circle cx="44" cy="43" r="6" fill="#2B3445" />
      </g>);
    case 'warning':
      return (<g>
        <path d="M32 6 L61 56 H3 Z" fill={C.gold} {...sw} />
        <rect x="29.5" y="21" width="5" height="19" rx="2.5" fill={O} /><circle cx="32" cy="47" r="3.2" fill={O} />
      </g>);
    case 'q':
      return (<g>
        <circle cx="32" cy="32" r="27" fill={C.gold} {...sw} />
        <text x="32" y="46" textAnchor="middle" fontFamily={HIND} fontSize="44" fill={O}>?</text>
      </g>);
    case 'ex':
      return (<g>
        <circle cx="32" cy="32" r="27" fill={C.gold} {...sw} />
        <rect x="29" y="14" width="6" height="22" rx="3" fill={O} /><circle cx="32" cy="45" r="3.8" fill={O} />
      </g>);
    case 'up':
      return <path d="M32 6 L56 34 H41 V58 H23 V34 H8 Z" fill={c ?? C.lime} {...sw} />;
    case 'down':
      return <path d="M32 58 L8 30 H23 V6 H41 V30 H56 Z" fill={c ?? C.red} {...sw} />;
  }
};

export const Icon: React.FC<{
  name: IconName; size?: number; c?: string; t?: number; anim?: 'bob' | 'sway' | 'spin' | 'none'; ph?: number; rot?: number; style?: React.CSSProperties;
}> = ({name, size = 90, c, t = 0, anim = 'none', ph = 0, rot = 0, style}) => {
  let tr = `rotate(${rot}deg)`;
  if (anim === 'bob') tr = `translateY(${Math.sin(t * 2.4 + ph) * 3.5}px) rotate(${rot + Math.sin(t * 1.9 + ph) * 3}deg)`;
  if (anim === 'sway') tr = `rotate(${rot + Math.sin(t * 2 + ph) * 7}deg)`;
  if (anim === 'spin') tr = `rotate(${rot}deg) scaleX(${Math.cos(t * 3 + ph)})`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" style={{overflow: 'visible', filter: 'drop-shadow(0 4px 5px rgba(0,0,0,.45))', transform: tr, ...style}}>
      {glyph(name, c)}
    </svg>
  );
};
