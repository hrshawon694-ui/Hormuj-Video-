import {C} from './design';
import {arcLL, LL, offsetLL, smoothLL} from './math';
import type {Key} from './map';
import type {IconName} from './icons';

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DUR = 179.5; // seconds (voice = 177.0s)
export const LEAD = 0.2; // every element starts 0.2s before its word

// ---------------- places ----------------
export const HORMUZ: LL = [26.5, 56.45];
export const BAB: LL = [12.65, 43.33];
export const SUEZ: LL = [29.97, 32.56];
export const DHAKA: LL = [23.78, 90.4];
export const STRIP_N: LL = [26.62, 56.38]; // schematic 33 km line (N-S)
export const STRIP_S: LL = [26.33, 56.38];

// ---------------- routes (lat,lng) ----------------
const laneCenter = smoothLL([[25.55, 57.15], [26.15, 56.85], [26.55, 56.5], [26.62, 56.1], [26.45, 55.55], [26.35, 54.9]], 12);
const canal: LL[] = [[31.27, 32.31], [30.95, 32.33], [30.55, 32.33], [30.3, 32.38], [30.0, 32.55], [29.93, 32.56]];
const toSuez: LL[] = [[12.6, 43.4], [15.5, 41.9], [20.5, 38.7], [25.5, 35.2], [27.4, 33.9], [28.8, 32.9], [29.93, 32.56]];
const medOut: LL[] = [[31.27, 32.31], [32.0, 31.6], [33.4, 28.0], [34.6, 22.0], [35.0, 16.0], [37.4, 8.0], [36.2, -2.0], [35.95, -5.6]];
export const ROUTES: Record<string, LL[]> = {
  laneMid: laneCenter,
  laneIn: offsetLL(laneCenter, 3000),
  laneOut: offsetLL(laneCenter, -3000),
  saudiPipe: smoothLL([[25.93, 49.67], [25.2, 47.5], [24.7, 46.7], [24.4, 43.5], [24.3, 40.8], [24.09, 38.1]], 10),
  uaePipe: smoothLL([[23.85, 53.74], [24.5, 54.9], [25.0, 55.9], [25.12, 56.35]], 10),
  yanbuOut: smoothLL([[24.09, 38.06], [23.6, 37.3], [22.3, 37.0]], 8),
  redSea: smoothLL([[24.09, 38.06], [23.3, 37.5], [20.5, 38.7], [17.0, 40.8], [14.5, 41.9], [12.9, 43.0], [12.5, 43.4], [11.9, 45.5], [12.8, 50.5], [14.8, 55.8]], 8),
  canal,
  direct: [...smoothLL(toSuez, 8), ...canal.slice().reverse().slice(1), ...smoothLL(medOut, 6)],
  cape: smoothLL([[12.6, 43.4], [11.9, 46.0], [12.0, 51.8], [4, 53], [-12, 53], [-20, 53.5], [-30, 47], [-36, 25], [-35.5, 18.5], [-29.5, 13.5], [-15, 8.5], [-1, 5], [3, -6], [4, -10], [8, -16], [14, -20], [20, -18.5], [27, -14.5], [33, -10], [35.9, -6.5]], 6),
  lngRoute: smoothLL([[25.9, 51.8], [26.1, 53.0], [26.4, 54.8], [26.55, 56.2], [26.2, 56.9], [25.6, 57.2], [24.0, 60.5], [22.0, 62.5], [19.0, 66.0], [13.0, 72.5], [7.5, 75.5], [6.0, 78.5], [5.2, 80.5], [6.8, 84.5], [11.0, 87.5], [16.0, 89.5], [20.0, 90.8], [21.3, 91.5]], 6),
  bdApproach: smoothLL([[18.5, 89.2], [20.2, 90.5], [21.3, 91.5]], 8),
  chain1: arcLL(HORMUZ, BAB, 0.2, 30),
  chain2: arcLL(BAB, SUEZ, -0.2, 30),
  tug: arcLL(HORMUZ, DHAKA, 0.16, 40),
};

// ---------------- camera ----------------
export const KEYS: Key[] = [
  {t: 0, lat: 23, lng: 50, z: 3.3, b: 0, p: 30},
  {t: 1.6, lat: 26.1, lng: 56.5, z: 5.2, b: -5, p: 20},
  {t: 3.5, lat: 26.48, lng: 56.45, z: 11.2, b: -4, p: 22},
  {t: 7.6, lat: 26.48, lng: 56.55, z: 11.0, b: -6, p: 24, e: 'lin'},
  {t: 9.5, lat: 26.5, lng: 56.5, z: 10.6, b: -14, p: 30},
  {t: 12.8, lat: 26.45, lng: 56.35, z: 10.3, b: -10, p: 30, e: 'lin'},
  {t: 15.4, lat: 26.3, lng: 55.0, z: 6.6, b: 0, p: 12, fly: true},
  {t: 18.5, lat: 26.0, lng: 56.0, z: 6.7, b: 0, p: 10, e: 'lin'},
  {t: 20.5, lat: 26.55, lng: 56.45, z: 12.0, b: -20, p: 35, fly: true},
  {t: 23.0, lat: 26.57, lng: 56.3, z: 12.0, b: -25, p: 35, e: 'lin'},
  {t: 26.6, lat: 26.52, lng: 56.2, z: 11.6, b: -25, p: 34, e: 'lin'},
  {t: 30.0, lat: 31.5, lng: 46.0, z: 5.4, b: -8, p: 25, fly: true},
  {t: 32.6, lat: 31.0, lng: 46.5, z: 5.5, b: -8, p: 25, e: 'lin'},
  {t: 34.6, lat: 26.5, lng: 56.3, z: 9.2, b: -10, p: 28, fly: true},
  {t: 39.5, lat: 26.5, lng: 56.35, z: 9.0, b: -8, p: 28, e: 'lin'},
  {t: 41.0, lat: 26.5, lng: 56.45, z: 10.2, b: 10, p: 32},
  {t: 45.3, lat: 26.5, lng: 56.45, z: 10.1, b: 12, p: 32, e: 'lin'},
  {t: 47.7, lat: 23.7, lng: 90.3, z: 6.2, b: 0, p: 10, fly: true},
  {t: 50.4, lat: 23.5, lng: 90.4, z: 6.0, b: 0, p: 12, e: 'lin'},
  {t: 52.4, lat: 24.8, lng: 53.0, z: 6.9, b: -5, p: 18, fly: true},
  {t: 55.0, lat: 24.9, lng: 53.4, z: 6.9, b: -5, p: 18, e: 'lin'},
  {t: 56.3, lat: 26.5, lng: 56.3, z: 9.4, b: -8, p: 30},
  {t: 57.9, lat: 26.5, lng: 56.3, z: 9.3, b: -8, p: 30, e: 'lin'},
  {t: 60.0, lat: 23.0, lng: 71.0, z: 4.8, b: -5, p: 15},
  {t: 61.6, lat: 23.0, lng: 70.0, z: 4.8, b: -5, p: 15, e: 'lin'},
  {t: 63.4, lat: 25.9, lng: 51.6, z: 7.4, b: 0, p: 25, fly: true},
  {t: 65.0, lat: 25.8, lng: 51.7, z: 7.4, b: 0, p: 25, e: 'lin'},
  {t: 66.9, lat: 23.78, lng: 90.4, z: 11.4, b: -10, p: 30, fly: true},
  {t: 71.0, lat: 23.8, lng: 90.4, z: 10.9, b: -10, p: 30, e: 'lin'},
  {t: 73.4, lat: 24.0, lng: 45.5, z: 5.3, b: 0, p: 18, fly: true},
  {t: 76.5, lat: 24.5, lng: 44.0, z: 6.3, b: -12, p: 25},
  {t: 81.6, lat: 24.5, lng: 43.5, z: 6.2, b: -12, p: 25, e: 'lin'},
  {t: 83.4, lat: 24.1, lng: 38.4, z: 8.2, b: -10, p: 28},
  {t: 85.0, lat: 24.1, lng: 38.4, z: 8.1, b: -10, p: 28, e: 'lin'},
  {t: 86.8, lat: 24.5, lng: 55.0, z: 8.0, b: -12, p: 25, fly: true},
  {t: 88.5, lat: 24.5, lng: 55.1, z: 7.9, b: -12, p: 25, e: 'lin'},
  {t: 90.6, lat: 26.2, lng: 56.3, z: 8.0, b: -8, p: 25},
  {t: 93.4, lat: 26.2, lng: 56.2, z: 8.0, b: -8, p: 25, e: 'lin'},
  {t: 95.8, lat: 18.3, lng: 40.8, z: 6.6, b: 18, p: 20, fly: true},
  {t: 99.6, lat: 17.5, lng: 41.3, z: 6.4, b: 18, p: 20, e: 'lin'},
  {t: 101.5, lat: 12.7, lng: 43.4, z: 8.4, b: -10, p: 30, fly: true},
  {t: 104.0, lat: 12.7, lng: 43.25, z: 11.0, b: -5, p: 30},
  {t: 107.5, lat: 12.7, lng: 43.25, z: 11.2, b: -5, p: 35, e: 'lin'},
  {t: 109.8, lat: 13.2, lng: 43.4, z: 9.0, b: -8, p: 30},
  {t: 112.8, lat: 12.9, lng: 43.35, z: 9.2, b: -8, p: 30, e: 'lin'},
  {t: 114.6, lat: 19.0, lng: 41.5, z: 6.0, b: 12, p: 20, fly: true},
  {t: 117.5, lat: 19.5, lng: 41.0, z: 6.0, b: 12, p: 20, e: 'lin'},
  {t: 119.4, lat: 27.5, lng: 34.0, z: 5.8, b: 0, p: 15, fly: true},
  {t: 120.4, lat: 27.7, lng: 33.8, z: 5.9, b: 0, p: 15, e: 'lin'},
  {t: 122.2, lat: 30.6, lng: 32.4, z: 9.3, b: 0, p: 25},
  {t: 123.0, lat: 30.6, lng: 32.4, z: 9.3, b: 0, p: 25, e: 'lin'},
  {t: 124.4, lat: 3.0, lng: 17.0, z: 4.3, b: 0, p: 15, fly: true},
  {t: 129.0, lat: 6.0, lng: 20.0, z: 4.4, b: 0, p: 15, e: 'lin'},
  {t: 131.4, lat: 30.3, lng: 32.5, z: 8.8, b: -10, p: 30, fly: true},
  {t: 143.8, lat: 30.3, lng: 32.5, z: 8.6, b: -10, p: 30, e: 'lin'},
  {t: 146.0, lat: 22.0, lng: 44.5, z: 5.2, b: 0, p: 20, fly: true},
  {t: 154.6, lat: 22.0, lng: 44.5, z: 5.5, b: 0, p: 30, e: 'lin'},
  {t: 156.4, lat: 26.5, lng: 56.4, z: 8.5, b: -8, p: 30, fly: true},
  {t: 162.0, lat: 26.5, lng: 56.4, z: 8.3, b: -8, p: 30, e: 'lin'},
  {t: 164.0, lat: 26.0, lng: 60.0, z: 5.2, b: 0, p: 20, fly: true},
  {t: 168.8, lat: 25.6, lng: 60.0, z: 5.2, b: 0, p: 20, e: 'lin'},
  {t: 170.6, lat: 24.5, lng: 52.0, z: 4.5, b: -4, p: 15, fly: true},
  {t: 171.9, lat: 26.48, lng: 56.5, z: 10.6, b: -4, p: 25},
  {t: 173.0, lat: 26.48, lng: 56.5, z: 10.7, b: -4, p: 25, e: 'lin'},
  {t: 175.2, lat: 24.5, lng: 73.5, z: 4.9, b: -8, p: 15},
  {t: 177.0, lat: 24.5, lng: 72.5, z: 4.7, b: -6, p: 20, e: 'lin'},
  {t: 179.0, lat: 23, lng: 50, z: 3.3, b: 0, p: 30},
];

// ---------------- screen elements ----------------
type P2 = [number, number];
export type Item =
  | {k: 'hl'; t: number; d: number; mode: 'L1' | 'L2' | 'L4'; name: string; label?: string; color?: string}
  | {k: 'pin'; t: number; d: number; at: LL; label?: string; color: string}
  | {k: 'route'; t: number; d: number; id: string; dur: number; style: 'solid' | 'dot' | 'dash' | 'arrow'; color: string; w?: number; wm?: number; head?: IconName; glow?: boolean}
  | {k: 'ships'; t: number; d: number; id: string; icon: IconName; n: number; period: number; rev?: boolean; size?: number}
  | {k: 'icon'; t: number; d: number; icon: IconName; at?: LL; pos?: P2; dy?: number; size?: number; label?: string; badge?: IconName; anim?: 'bob' | 'sway' | 'spin' | 'none'; c?: string}
  | {k: 'q'; t: number; d: number; at?: LL; pos?: P2; n?: number; ch: 'q' | 'ex'}
  | {k: 'counter'; t: number; d: number; to: number; text?: string; prefix?: string; suffix?: string; y: number; size?: number; dur?: number}
  | {k: 'kw'; t: number; d: number; text: string; y: number; icon?: IconName}
  | {k: 'date'; t: number; d: number; text: string; y?: number}
  | {k: 'cal'; t: number; d: number; prev: string; month: string; day: string; year: string; y?: number}
  | {k: 'card'; t: number; d: number; title: string; lines: string[]; color: string; y: number; icon?: IconName}
  | {k: 'vs'; t: number; d: number; y: number; mid?: string; l: {name: string; sub?: string; color: string; v?: number}; r: {name: string; sub?: string; color: string; v?: number}}
  | {k: 'chart'; t: number; d: number; kind: 'pie' | 'blocks' | 'bars'; x: number; y: number; label: string; value?: number; of?: number; big?: string; half?: boolean; note?: string; bars?: {label: string; v: number; color: string}[]}
  | {k: 'measure'; t: number; d: number; a: LL; b: LL; color: string; label?: string}
  | {k: 'bandmark'; t: number; d: number; s: number; off: number; wm: number; label: string; color: string}
  | {k: 'barrier'; t: number; d: number; a: LL; b: LL; lock?: boolean}
  | {k: 'attack'; t: number; d: number; from: LL; to: LL; flight: number}
  | {k: 'boom'; t: number; d: number; at: LL}
  | {k: 'claim'; t: number; d: number; from: LL; to: LL}
  | {k: 'arrowIn'; t: number; d: number; from: P2; to: LL; color: string}
  | {k: 'tag'; t: number; d: number; text: string; color: string; pos?: P2; at?: LL; icon?: IconName}
  | {k: 'title'; t: number; d: number; lines: [string, string]; y: number; mode: 'char' | 'word'}
  | {k: 'gt'; t: number; d: number; text: string; at: LL; rot: number; px: number; zRef: number; mode: 'char' | 'word'; color?: string}
  | {k: 'bridges'; t: number; d: number; from: LL; off: number; n: number; km: number; total: number};

export const ITEMS: Item[] = [
  // ---- hook: 33 km vs 5 Padma bridges
  {k: 'counter', t: 0.06, d: 1.7, to: 33, suffix: 'কিমি', y: 560, size: 210, dur: 1.1},
  {k: 'title', t: 1.88, d: 3.0, lines: ['হরমুজ প্রণালী', 'সবচেয়ে সরু জায়গা'], y: 300, mode: 'char'},
  {k: 'measure', t: 3.66, d: 4.2, a: STRIP_N, b: STRIP_S, color: C.teal},
  {k: 'bridges', t: 4.5, d: 3.3, from: STRIP_S, off: 0.035, n: 5, km: 6.15, total: 33},
  {k: 'kw', t: 4.5, d: 2.3, text: 'পদ্মা সেতু × ৫', y: 1560, icon: 'bridge'},
  {k: 'kw', t: 6.98, d: 1.7, text: '৩০.৭৫ < ৩৩ কিমি', y: 1560},
  // ---- one fifth of the world's oil
  {k: 'ships', t: 7.78, d: 4.6, id: 'laneMid', icon: 'tanker', n: 3, period: 5.5, size: 110},
  {k: 'chart', t: 9.32, d: 2.8, kind: 'pie', x: 540, y: 560, label: 'বিশ্বের তেল', value: 1, of: 5, big: '১/৫'},
  {k: 'q', t: 13.1, d: 1.9, at: HORMUZ, n: 4, ch: 'q'},
  // ---- the region
  {k: 'gt', t: 14.9, d: 2.5, text: 'পারস্য উপসাগর', at: [27.3, 51.6], rot: -18, px: 80, zRef: 6.6, mode: 'word'},
  {k: 'hl', t: 17.12, d: 2.2, mode: 'L2', name: 'Iran', label: 'ইরান'},
  {k: 'hl', t: 18.24, d: 1.5, mode: 'L2', name: 'Oman', label: 'ওমান'},
  // ---- shipping lanes
  {k: 'route', t: 18.88, d: 8.0, id: 'laneIn', dur: 1.1, style: 'solid', color: C.teal, wm: 3000, glow: true},
  {k: 'route', t: 19.4, d: 7.5, id: 'laneOut', dur: 1.1, style: 'solid', color: C.amber, wm: 3000, glow: true},
  {k: 'ships', t: 19.8, d: 7.0, id: 'laneIn', icon: 'ship', n: 2, period: 6, size: 96},
  {k: 'ships', t: 20.0, d: 6.8, id: 'laneOut', icon: 'ship', n: 2, period: 6, rev: true, size: 96},
  {k: 'bandmark', t: 21.7, d: 2.3, s: 0.5, off: 3000, wm: 3000, label: '৩ কিমি', color: C.teal},
  {k: 'bandmark', t: 23.0, d: 2.0, s: 0.5, off: -3000, wm: 3000, label: '৩ কিমি', color: C.amber},
  {k: 'bandmark', t: 25.14, d: 1.9, s: 0.5, off: 0, wm: 3000, label: '৩ কিমি ফাঁকা', color: C.white},
  // ---- the war begins
  {k: 'cal', t: 28.52, d: 3.0, prev: 'জানুয়ারি', month: 'ফেব্রুয়ারি', day: '২৮', year: '২০২৬', y: 240},
  {k: 'tag', t: 30.02, d: 3.0, text: 'যুক্তরাষ্ট্র', color: C.violet, pos: [190, 1010]},
  {k: 'arrowIn', t: 30.02, d: 3.0, from: [30, 1010], to: [35.7, 51.4], color: C.red},
  {k: 'pin', t: 30.92, d: 2.6, at: [31.8, 35.0], label: 'ইসরায়েল', color: C.pink},
  {k: 'hl', t: 31.3, d: 3.2, mode: 'L2', name: 'Iran', label: 'ইরান'},
  {k: 'attack', t: 31.84, d: 3.0, from: [31.8, 35.0], to: [35.7, 51.4], flight: 1.5},
  {k: 'barrier', t: 34.02, d: 6.0, a: [26.42, 56.45], b: [26.78, 56.45], lock: true},
  {k: 'date', t: 35.76, d: 2.0, text: 'ডিসেম্বর ২০২৬', y: 300},
  {k: 'chart', t: 37.76, d: 2.9, kind: 'bars', x: 540, y: 1450, label: 'জাহাজ চলাচল', bars: [{label: 'যুদ্ধের আগে', v: 1, color: C.teal}, {label: 'এখন', v: 0.2, color: C.red}]},
  {k: 'counter', t: 38.74, d: 2.2, to: 80, prefix: 'প্রায়', suffix: '% কম', y: 520, size: 210},
  {k: 'icon', t: 40.54, d: 2.4, icon: 'ship', at: [26.52, 56.47], size: 110, anim: 'bob'},
  {k: 'boom', t: 40.74, d: 2.0, at: [26.52, 56.47]},
  {k: 'icon', t: 41.52, d: 3.0, icon: 'mine', at: [26.42, 56.2], size: 84, anim: 'bob'},
  {k: 'icon', t: 41.7, d: 2.8, icon: 'mine', at: [26.6, 56.62], size: 84, anim: 'bob', c: undefined},
  {k: 'icon', t: 41.9, d: 2.6, icon: 'mine', at: [26.25, 56.7], size: 84, anim: 'bob'},
  {k: 'kw', t: 42.98, d: 1.9, text: 'প্রায় প্রতিদিন', y: 1560, icon: 'warning'},
  {k: 'q', t: 43.9, d: 1.8, at: HORMUZ, n: 4, ch: 'q'},
  {k: 'vs', t: 44.84, d: 2.7, y: 560, mid: 'দাবি আলাদা', l: {name: 'ইরান', color: C.teal}, r: {name: 'যুক্তরাষ্ট্র', color: C.violet}},
  // ---- Bangladesh and LNG
  {k: 'hl', t: 47.52, d: 2.8, mode: 'L1', name: 'Bangladesh', color: C.lime},
  {k: 'gt', t: 47.52, d: 2.6, text: 'বাংলাদেশ', at: [23.9, 90.2], rot: 0, px: 120, zRef: 6.2, mode: 'char'},
  {k: 'ships', t: 48.42, d: 3.3, id: 'bdApproach', icon: 'lng', n: 1, period: 3.2, size: 100},
  {k: 'kw', t: 49.96, d: 2.2, text: 'এলএনজি', y: 520, icon: 'flame'},
  {k: 'chart', t: 52.0, d: 3.2, kind: 'pie', x: 540, y: 560, label: 'এলএনজি আমদানি', value: 0.55, of: 1, big: '৫০%+'},
  {k: 'hl', t: 52.8, d: 2.6, mode: 'L2', name: 'Qatar', label: 'কাতার'},
  {k: 'hl', t: 53.8, d: 2.0, mode: 'L2', name: 'United Arab Emirates', label: 'আমিরাত'},
  {k: 'counter', t: 56.3, d: 2.6, to: 3, prefix: 'প্রায়', suffix: 'টি জাহাজ', y: 520, size: 190},
  {k: 'ships', t: 56.3, d: 3.0, id: 'laneMid', icon: 'lng', n: 3, period: 4.0, size: 110},
  {k: 'route', t: 57.98, d: 4.0, id: 'lngRoute', dur: 2.8, style: 'dot', color: C.white, w: 7, head: 'lng'},
  {k: 'kw', t: 59.38, d: 2.4, text: 'অপরিশোধিত তেল', y: 520, icon: 'drop'},
  {k: 'date', t: 61.98, d: 2.0, text: 'মার্চ ২০২৬', y: 300},
  {k: 'pin', t: 62.84, d: 3.5, at: [25.9, 51.6], label: 'কাতার', color: C.violet},
  {k: 'icon', t: 64.4, d: 2.6, icon: 'lng', at: [26.2, 51.95], size: 120, badge: 'cross', anim: 'bob'},
  // ---- Dhaka fuel queues
  {k: 'pin', t: 66.34, d: 5.5, at: DHAKA, label: 'ঢাকা', color: C.lime},
  {k: 'icon', t: 67.34, d: 3.2, icon: 'pump', at: [23.8, 90.43], size: 120, anim: 'bob'},
  {k: 'icon', t: 68.0, d: 2.6, icon: 'car', at: [23.78, 90.4], size: 92},
  {k: 'icon', t: 68.3, d: 2.3, icon: 'car', at: [23.755, 90.37], size: 92, c: C.amber},
  {k: 'icon', t: 68.6, d: 2.0, icon: 'car', at: [23.73, 90.34], size: 92, c: C.pink},
  {k: 'counter', t: 68.12, d: 2.4, to: 2, text: '১–২', suffix: 'ঘণ্টা', y: 520, size: 190},
  {k: 'kw', t: 70.6, d: 2.6, text: 'চড়া দাম', y: 520, icon: 'coin'},
  // ---- Saudi Arabia and the pipelines
  {k: 'hl', t: 73.36, d: 3.0, mode: 'L1', name: 'Saudi Arabia', color: C.sky},
  {k: 'gt', t: 73.36, d: 2.9, text: 'সৌদি আরব', at: [24.0, 44.5], rot: -12, px: 110, zRef: 5.3, mode: 'char'},
  {k: 'q', t: 74.0, d: 1.8, at: [24.5, 45.5], n: 4, ch: 'q'},
  {k: 'pin', t: 76.98, d: 6.0, at: [25.93, 49.67], label: 'আবকাইক', color: C.white},
  {k: 'route', t: 77.0, d: 7.0, id: 'saudiPipe', dur: 2.8, style: 'solid', color: C.white, w: 7, glow: true, head: 'drop'},
  {k: 'pin', t: 78.76, d: 5.0, at: [24.09, 38.06], label: 'ইয়ানবু', color: C.white},
  {k: 'counter', t: 81.5, d: 2.3, to: 1200, prefix: 'প্রায়', suffix: 'কিমি', y: 520, size: 170},
  {k: 'ships', t: 83.42, d: 3.0, id: 'yanbuOut', icon: 'tanker', n: 4, period: 3, size: 90},
  {k: 'kw', t: 84.68, d: 2.2, text: 'কয়েকগুণ', y: 520, icon: 'up'},
  {k: 'hl', t: 85.42, d: 2.6, mode: 'L2', name: 'United Arab Emirates', label: 'আমিরাত'},
  {k: 'route', t: 85.6, d: 5.0, id: 'uaePipe', dur: 2.0, style: 'solid', color: C.white, w: 7, glow: true, head: 'drop'},
  {k: 'pin', t: 87.2, d: 3.8, at: [25.12, 56.35], label: 'ফুজাইরা', color: C.white},
  {k: 'chart', t: 91.48, d: 2.8, kind: 'blocks', x: 540, y: 560, label: 'ফাঁকা ক্ষমতা', value: 1, of: 8, big: '১/৮'},
  {k: 'q', t: 93.28, d: 1.7, pos: [540, 780], n: 1, ch: 'ex'},
  // ---- Red Sea / Bab el-Mandeb
  {k: 'gt', t: 94.88, d: 2.8, text: 'লোহিত সাগর', at: [20.6, 38.9], rot: 58, px: 85, zRef: 6.6, mode: 'word'},
  {k: 'route', t: 96.52, d: 5.5, id: 'redSea', dur: 3.4, style: 'dot', color: C.white, w: 7, head: 'tanker'},
  {k: 'pin', t: 100.8, d: 3.0, at: BAB, label: 'বাব আল-মান্দাব', color: C.amber},
  {k: 'hl', t: 101.76, d: 2.4, mode: 'L2', name: 'Yemen', label: 'ইয়েমেন'},
  {k: 'hl', t: 102.42, d: 2.2, mode: 'L2', name: 'Djibouti', label: 'জিবুতি'},
  {k: 'measure', t: 103.28, d: 4.4, a: [12.7, 43.12], b: [12.68, 43.387], color: C.amber},
  {k: 'counter', t: 103.96, d: 1.0, to: 29, suffix: 'কিমি', y: 520, size: 200},
  {k: 'vs', t: 105.14, d: 2.5, y: 560, l: {name: 'হরমুজ', sub: '৩৩ কিমি', color: C.teal, v: 33}, r: {name: 'বাব আল-মান্দাব', sub: '২৯ কিমি', color: C.amber, v: 29}},
  {k: 'kw', t: 107.84, d: 2.6, text: 'অশ্রুর দুয়ার', y: 520, icon: 'tear'},
  {k: 'tag', t: 109.86, d: 2.6, text: 'হুতি গোষ্ঠী', color: C.red, at: [14.0, 43.9]},
  {k: 'barrier', t: 111.42, d: 3.2, a: [12.69, 43.1], b: [12.69, 43.42]},
  {k: 'kw', t: 111.42, d: 2.6, text: 'অবরোধের দাবি', y: 520, icon: 'lock'},
  {k: 'route', t: 113.26, d: 3.5, id: 'saudiPipe', dur: 0.9, style: 'solid', color: C.white, w: 6, glow: true},
  {k: 'claim', t: 114.22, d: 3.2, from: [15.2, 44.2], to: [24.09, 38.06]},
  {k: 'tag', t: 116.68, d: 2.2, text: 'দাবি · যাচাই হয়নি', color: C.amber, pos: [540, 1560], icon: 'q'},
  // ---- Suez
  {k: 'hl', t: 119.94, d: 2.6, mode: 'L1', name: 'Egypt', color: C.amber},
  {k: 'gt', t: 119.94, d: 2.5, text: 'মিশর', at: [27.0, 29.8], rot: 0, px: 130, zRef: 5.8, mode: 'char'},
  {k: 'route', t: 120.78, d: 3.0, id: 'canal', dur: 1.6, style: 'solid', color: C.white, w: 9, glow: true},
  {k: 'counter', t: 121.26, d: 2.2, to: 193, suffix: 'কিমি', y: 520, size: 200},
  {k: 'route', t: 123.2, d: 3.2, id: 'direct', dur: 1.2, style: 'solid', color: C.teal, w: 8, head: 'ship'},
  {k: 'route', t: 124.8, d: 2.9, id: 'cape', dur: 2.0, style: 'dash', color: C.amber, w: 8, head: 'ship'},
  {k: 'kw', t: 125.54, d: 2.0, text: 'আফ্রিকা ঘুরে', y: 520, icon: 'ship'},
  {k: 'date', t: 126.76, d: 1.5, text: '২০২৩', y: 300},
  {k: 'counter', t: 129.14, d: 2.4, to: 10, prefix: 'প্রায়', suffix: 'বিলিয়ন ডলার', y: 520, size: 170},
  {k: 'chart', t: 130.8, d: 3.0, kind: 'bars', x: 540, y: 1450, label: 'সুয়েজের আয়', half: true, note: 'অর্ধেকের নিচে', bars: [{label: '২০২৩', v: 1, color: C.teal}, {label: 'হুতি হামলার পর', v: 0.42, color: C.red}]},
  {k: 'date', t: 133.44, d: 1.9, text: 'নভেম্বর ২০২৬', y: 300},
  {k: 'ships', t: 134.34, d: 5.0, id: 'canal', icon: 'ship', n: 5, period: 5, size: 80},
  {k: 'counter', t: 135.12, d: 2.0, to: 1550, suffix: 'জাহাজ', y: 520, size: 190},
  {k: 'counter', t: 137.56, d: 1.6, to: 780, suffix: 'মিলিয়ন ডলার', y: 520, size: 150},
  {k: 'chart', t: 139.22, d: 2.8, kind: 'bars', x: 540, y: 1450, label: 'আয় (নভেম্বর)', note: 'প্রায় দ্বিগুণ', bars: [{label: 'গত বছর', v: 0.5, color: C.amber}, {label: 'এ বছর', v: 1, color: C.teal}]},
  {k: 'kw', t: 141.94, d: 2.6, text: 'শিপিং কোম্পানি ফিরেছে', y: 520, icon: 'check'},
  // ---- three doors
  {k: 'counter', t: 144.34, d: 1.9, to: 3, suffix: 'সরু পথ', y: 520, size: 170},
  {k: 'pin', t: 145.74, d: 9.0, at: HORMUZ, label: 'হরমুজ', color: C.teal},
  {k: 'pin', t: 146.74, d: 8.0, at: BAB, label: 'বাব আল-মান্দাব', color: C.amber},
  {k: 'pin', t: 147.74, d: 7.0, at: SUEZ, label: 'সুয়েজ', color: C.violet},
  {k: 'icon', t: 148.56, d: 2.8, icon: 'lock', at: HORMUZ, dy: -90, size: 110, c: C.red, anim: 'bob'},
  {k: 'route', t: 149.42, d: 3.2, id: 'chain1', dur: 1.2, style: 'arrow', color: C.amber, w: 8},
  {k: 'route', t: 150.0, d: 2.6, id: 'chain2', dur: 1.2, style: 'arrow', color: C.amber, w: 8},
  {k: 'icon', t: 151.3, d: 1.7, icon: 'drop', pos: [400, 520], size: 120, anim: 'bob'},
  {k: 'icon', t: 152.16, d: 0.9, icon: 'flame', pos: [680, 520], size: 120, anim: 'bob'},
  {k: 'kw', t: 153.16, d: 2.6, text: 'তিন দরজা', y: 520},
  // ---- when will it open?
  {k: 'q', t: 155.14, d: 2.0, at: HORMUZ, n: 5, ch: 'q'},
  {k: 'hl', t: 156.48, d: 2.7, mode: 'L2', name: 'Iran', label: 'ইরান'},
  {k: 'card', t: 159.02, d: 3.0, title: 'ইরানের শর্ত', lines: ['যুদ্ধের অবসান', 'নৌ-অবরোধের অবসান'], color: C.teal, y: 420, icon: 'check'},
  {k: 'icon', t: 162.4, d: 2.4, icon: 'cross', pos: [540, 520], size: 150, label: 'যুক্তরাষ্ট্র'},
  {k: 'hl', t: 164.14, d: 4.4, mode: 'L2', name: 'Qatar', label: 'কাতার'},
  {k: 'hl', t: 165.14, d: 3.4, mode: 'L2', name: 'Oman', label: 'ওমান'},
  {k: 'hl', t: 165.92, d: 2.7, mode: 'L2', name: 'Pakistan', label: 'পাকিস্তান'},
  {k: 'pin', t: 167.74, d: 2.6, at: HORMUZ, label: 'চলছে', color: C.red},
  // ---- ending
  {k: 'pin', t: 169.9, d: 1.9, at: HORMUZ, color: C.teal},
  {k: 'pin', t: 170.1, d: 1.7, at: BAB, color: C.amber},
  {k: 'pin', t: 170.3, d: 1.5, at: SUEZ, color: C.violet},
  {k: 'measure', t: 172.04, d: 3.3, a: STRIP_N, b: STRIP_S, color: C.gold},
  {k: 'counter', t: 172.04, d: 2.0, to: 33, suffix: 'কিমি', y: 520, size: 200},
  {k: 'route', t: 173.36, d: 6.0, id: 'tug', dur: 2.3, style: 'arrow', color: C.gold, w: 9, glow: true},
  {k: 'pin', t: 175.24, d: 3.8, at: DHAKA, label: 'ঢাকা', color: C.lime},
  {k: 'icon', t: 175.9, d: 3.0, icon: 'stove', at: DHAKA, dy: -150, size: 120, anim: 'bob'},
];

export const END = {t: 176.8, lines: ['৩৩ কিমির একটা দাগ', 'ঢাকার রান্নাঘর পর্যন্ত টান'], cta: 'সাবস্ক্রাইব করুন'};
export const CREDIT = 'Borders: Natural Earth · Map texture: provided reference image · Data: UKMTO, EIA, Reuters, AP, Suez Canal Authority, Daily Star';
