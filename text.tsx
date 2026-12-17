import React from 'react';
import {random, spring, useVideoConfig} from 'remotion';
import {C, HIND, strokeText} from './design';
import {clamp, easeOutCubic} from './math';

export const graphemes = (s: string): string[] => {
  const Seg = (Intl as any).Segmenter;
  if (Seg) return Array.from(new Seg('bn', {granularity: 'grapheme'}).segment(s), (x: any) => x.segment as string);
  return Array.from(s);
};
const DIRS: [number, number, number][] = [[0, -90, -8], [0, 90, 8], [-90, 0, -10], [90, 0, 10], [50, -70, 12], [-50, 70, -12]];

/** char-by-char (spring, from different directions, blur->focus) or word-by-word (masked slide). local = seconds since start, out = seconds when exit starts */
export const AnimText: React.FC<{
  text: string; local: number; out: number; mode?: 'char' | 'word'; color?: string; size: number;
  stroke?: number; seed?: number; glow?: string; letterSpacing?: number; wrap?: boolean;
}> = ({text, local, out, mode = 'char', color = C.white, size, stroke = 8, seed = 1, glow, letterSpacing = 0, wrap}) => {
  const {fps} = useVideoConfig();
  const units = mode === 'char' ? graphemes(text) : text.split(' ');
  const stag = mode === 'char' ? 0.045 : 0.1;
  const outP = clamp((local - out) / 0.28);
  return (
    <span style={{display: 'inline-flex', flexWrap: wrap ? 'wrap' : 'nowrap', justifyContent: 'center', whiteSpace: 'pre', fontFamily: HIND, fontWeight: 700, fontSize: size, lineHeight: 1.25, color, letterSpacing, ...strokeText(stroke), textShadow: glow ? `0 0 ${size * 0.25}px ${glow}, 0 6px 14px rgba(0,0,0,.5)` : '0 6px 14px rgba(0,0,0,.5)'}}>
      {units.map((u, i) => {
        const lt = local - i * stag;
        const tail = mode === 'word' && i < units.length - 1 ? ' ' : '';
        if (mode === 'char') {
          const s = lt <= 0 ? 0 : spring({frame: Math.round(lt * fps), fps, config: {damping: 14, stiffness: 120}});
          const d = DIRS[Math.floor(random(seed * 100 + i) * DIRS.length)];
          const k = 1 - Math.min(s, 1);
          const o = Math.min(1, Math.max(0, lt / 0.12)) * (1 - clamp(outP * 1.2 - i * 0.01));
          return (
            <span key={i} style={{display: 'inline-block', opacity: o, transform: `translate(${d[0] * k}px, ${d[1] * k - outP * 26}px) rotate(${d[2] * k}deg) scale(${0.45 + 0.55 * s - outP * 0.3})`, filter: `blur(${k * 9}px)`, whiteSpace: 'pre'}}>
              {u}
            </span>
          );
        }
        const e = easeOutCubic(clamp(lt / 0.45));
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', paddingBottom: size * 0.12, whiteSpace: 'pre'}}>
            <span style={{display: 'inline-block', opacity: Math.min(1, e * 1.5) * (1 - outP), transform: `translateY(${(1 - e) * size * 0.9 + outP * 30}px)`}}>
              {u}{tail}
            </span>
          </span>
        );
      })}
    </span>
  );
};
