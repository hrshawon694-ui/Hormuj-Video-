import {loadFont as loadHind} from '@remotion/google-fonts/HindSiliguri';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

export const HIND = loadHind('normal', {weights: ['700'], subsets: ['bengali', 'latin']}).fontFamily;
export const INTER = loadInter('normal', {weights: ['500'], subsets: ['latin']}).fontFamily;

export const C = {
  teal: '#19E3B1', amber: '#FFB020', red: '#E5252A', blue: '#2F6BFF', gold: '#FFD43B',
  white: '#FFFFFF', bg: '#07121F', violet: '#9B6BFF', pink: '#FF5DA2', sky: '#33C4FF', lime: '#A6E22E',
  dark: '#07121F',
};
/** country -> fixed colour for the whole video (names as in world-atlas) */
export const COUNTRY: Record<string, string> = {
  Iran: C.teal, Oman: C.amber, Qatar: C.violet, 'United Arab Emirates': C.pink, 'Saudi Arabia': C.sky,
  Bangladesh: C.lime, Yemen: C.blue, Djibouti: C.pink, Egypt: C.amber, Pakistan: C.lime,
};
export const SAFE = {top: 150, bottom: 150, side: 100};
export const BN = '০১২৩৪৫৬৭৮৯';
export const bn = (n: number | string) => String(n).replace(/\d/g, (d) => BN[+d]);
export const group = (n: number) => bn(Math.round(n).toLocaleString('en-US'));
export const strokeText = (px: number, color = C.dark) => ({
  WebkitTextStroke: `${px}px ${color}`,
  paintOrder: 'stroke fill' as const,
});
