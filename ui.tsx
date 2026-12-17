import React from 'react';
import {spring, useVideoConfig} from 'remotion';
import {AnimText, graphemes} from './text';
import {Icon} from './icons';
import {C, HIND, INTER, group, strokeText} from './design';
import {CREDIT, DUR, END, Item, LEAD} from './config';
import {clamp, easeInOutCubic, easeOutCubic, easeOutExpo, prog} from './math';
import {MapState, useMap} from './map';
import {win} from './overlays';

type K<T extends Item['k']> = Extract<Item, {k: T}>;
const pop = (m: MapState, local: number, damping = 14) => (local <= 0 ? 0 : spring({frame: Math.round(local * m.fps), fps: m.fps, config: {damping, stiffness: 120}}));
const center = (top: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: 0, width: 1080, top, display: 'flex', justifyContent: 'center', alignItems: 'center', ...extra});
const glowGold = `0 0 28px ${C.gold}aa, 0 6px 16px rgba(0,0,0,.6)`;
const exitK = (w: {a: number}) => w.a; // fade handled by win()

export const CounterUI: React.FC<{it: K<'counter'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const size = it.size ?? 190, dur = it.dur ?? 1.2;
  const v = it.to * easeOutExpo(prog(w.local, 0.1, dur));
  const done = w.local > 0.1 + dur;
  const pulse = done ? 1 + 0.07 * Math.max(0, 1 - (w.local - 0.1 - dur) / 0.35) : 1;
  const num = it.text ?? group(v);
  return (
    <div style={center(it.y - size * 0.7, {flexDirection: 'column', opacity: exitK(w), transform: `translateY(${(1 - clamp(w.local / 0.3)) * 30 - (1 - clamp((w.t1 - m.t) / 0.25)) * 20}px) scale(${Math.min(pop(m, w.local), 1.05) * pulse})`})}>
      {it.prefix && <div style={{fontFamily: HIND, fontWeight: 700, fontSize: size * 0.3, color: '#fff', ...strokeText(6), marginBottom: -size * 0.1}}>{it.prefix}</div>}
      <div style={{display: 'flex', alignItems: 'baseline', gap: 16, fontFamily: HIND, fontWeight: 700, color: C.gold, textShadow: glowGold, ...strokeText(8)}}>
        <span style={{fontSize: size, lineHeight: 1.1}}>{num}</span>
        {it.suffix && <span style={{fontSize: size * 0.38, color: '#fff', textShadow: '0 4px 12px rgba(0,0,0,.6)'}}>{it.suffix}</span>}
      </div>
    </div>
  );
};
export const KwUI: React.FC<{it: K<'kw'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const s = Math.min(pop(m, w.local), 1.06);
  return (
    <div style={center(it.y - 60, {gap: 22, opacity: w.a, transform: `scale(${s}) translateY(${(1 - clamp(w.local / 0.35)) * 24}px)`})}>
      {it.icon && <Icon name={it.icon} size={96} t={m.t} anim="bob" />}
      <span style={{fontFamily: HIND, fontWeight: 700, fontSize: 64, color: C.gold, textShadow: glowGold, ...strokeText(6), whiteSpace: 'nowrap'}}>{it.text}</span>
    </div>
  );
};
export const DateUI: React.FC<{it: K<'date'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const g = graphemes(it.text);
  const n = Math.min(g.length, Math.floor(w.local * 14));
  return (
    <div style={center((it.y ?? 300) - 40, {opacity: w.a, transform: `translateY(${(1 - clamp(w.local / 0.25)) * -24}px)`})}>
      <div style={{padding: '8px 34px 12px', borderRadius: 18, background: 'rgba(7,18,31,.92)', border: `3px solid ${C.gold}`, boxShadow: `0 0 24px ${C.gold}66`, fontFamily: HIND, fontWeight: 700, fontSize: 70, color: C.gold, whiteSpace: 'pre'}}>
        {g.slice(0, n).join('')}<span style={{opacity: Math.floor(m.t * 3) % 2 ? 0 : 1}}>▍</span>
      </div>
    </div>
  );
};
const Page: React.FC<{month: string; day: string; year: string; style?: React.CSSProperties}> = ({month, day, year, style}) => (
  <div style={{position: 'absolute', inset: 0, borderRadius: 22, overflow: 'hidden', background: '#F6EFDD', boxShadow: '0 14px 34px rgba(0,0,0,.5)', backfaceVisibility: 'hidden', ...style}}>
    <div style={{height: 92, background: '#0B2545', color: '#fff', fontFamily: HIND, fontWeight: 700, fontSize: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>{month}<span style={{fontSize: 36, opacity: 0.8}}>{year}</span></div>
    <div style={{textAlign: 'center', fontFamily: HIND, fontWeight: 700, fontSize: 190, lineHeight: 1.1, color: '#0B2545', marginTop: 6}}>{day}</div>
  </div>
);
export const CalUI: React.FC<{it: K<'cal'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const l = w.local, slide = Math.min(pop(m, l, 16), 1);
  const angle = -180 * prog(l, 0.35, 0.5, easeInOutCubic);
  const out = clamp((w.t1 - m.t) / 0.3);
  const cp = prog(l, 0.85, 0.6, easeInOutCubic);
  return (
    <div style={{position: 'absolute', left: 340, top: it.y ?? 190, width: 400, height: 360, perspective: 1000, opacity: out * clamp(l / 0.15), transform: `translateY(${(1 - slide) * -320 + (1 - out) * 50}px)`}}>
      <Page month={it.month} day={it.day} year={it.year} />
      {angle > -179 && <Page month={it.prev} day="১" year={it.year} style={{transformOrigin: 'top center', transform: `rotateX(${angle}deg)`, opacity: angle < -95 ? 0 : 1}} />}
      <svg width={400} height={360} viewBox="0 0 400 360" style={{position: 'absolute', left: 0, top: 0, transform: `rotate(${Math.sin(m.t * 22) * 0.35}deg)`}}>
        {[[C.dark, 14], [C.gold, 7]].map(([col, sw], i) => (
          <path key={i} d="M95 232 C85 150 190 128 262 165 C318 196 285 262 190 268 C120 272 78 238 112 176 C128 150 160 140 200 138" fill="none" stroke={col as string} strokeWidth={sw as number} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cp} />
        ))}
      </svg>
    </div>
  );
};
const Card: React.FC<{color: string; children: React.ReactNode; style?: React.CSSProperties}> = ({color, children, style}) => (
  <div style={{background: 'rgba(7,18,31,.88)', border: `3px solid ${color}`, borderRadius: 28, boxShadow: `0 0 26px ${color}55`, padding: '20px 34px 24px', fontFamily: HIND, fontWeight: 700, color: '#fff', ...style}}>{children}</div>
);
export const CardUI: React.FC<{it: K<'card'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const s = 0.8 + 0.2 * Math.min(pop(m, w.local), 1.05);
  return (
    <div style={center(it.y, {opacity: w.a, transform: `scale(${s})`})}>
      <Card color={it.color}>
        <div style={{fontSize: 38, color: it.color, marginBottom: 6}}>{it.title}</div>
        {it.lines.map((l, i) => (
          <div key={i} style={{fontSize: 52, display: 'flex', alignItems: 'center', gap: 14, opacity: clamp((w.local - 0.35 - i * 0.35) / 0.25), transform: `translateX(${(1 - clamp((w.local - 0.35 - i * 0.35) / 0.25)) * 30}px)`}}>
            {it.icon && <Icon name={it.icon} size={50} />}{l}
          </div>
        ))}
      </Card>
    </div>
  );
};
export const VsUI: React.FC<{it: K<'vs'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const s = Math.min(pop(m, w.local), 1.04), l = w.local;
  const side = (o: typeof it.l, from: number) => {
    const vmax = Math.max(it.l.v ?? 0, it.r.v ?? 0);
    return (
      <Card color={o.color} style={{width: 410, textAlign: 'center', transform: `translateX(${(1 - clamp(l / 0.4)) * from}px)`}}>
        <div style={{fontSize: 42, color: o.color}}>{o.name}</div>
        {o.sub && <div style={{fontSize: 56, color: C.gold}}>{o.sub}</div>}
        {o.v != null && <div style={{height: 16, borderRadius: 8, background: 'rgba(255,255,255,.12)', marginTop: 12}}><div style={{height: 16, borderRadius: 8, background: o.color, width: `${(o.v / vmax) * 100 * easeOutCubic(prog(l, 0.4, 0.7))}%`}} /></div>}
      </Card>
    );
  };
  return (
    <div style={center(it.y, {gap: 24, opacity: w.a, transform: `scale(${s})`})}>
      {side(it.l, -200)}
      <div style={{position: 'absolute', left: 540 - 44, top: -34, width: 88, height: 88, borderRadius: 44, background: C.gold, color: C.dark, fontFamily: HIND, fontWeight: 700, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `4px solid ${C.dark}`, zIndex: 3}}>VS</div>
      {side(it.r, 200)}
      {it.mid && <div style={{position: 'absolute', top: 130, fontFamily: HIND, fontWeight: 700, fontSize: 44, color: C.gold, ...strokeText(6)}}>{it.mid}</div>}
    </div>
  );
};
export const ChartUI: React.FC<{it: K<'chart'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const s = 0.8 + 0.2 * Math.min(pop(m, w.local), 1.05), l = w.local;
  let body: React.ReactNode = null;
  if (it.kind === 'pie') {
    const R = 120, circ = 2 * Math.PI * R, frac = ((it.value ?? 1) / (it.of ?? 1)) * easeInOutCubic(prog(l, 0.3, 0.9));
    body = (
      <div style={{position: 'relative', width: 330, height: 330}}>
        <svg width={330} height={330} viewBox="0 0 330 330" style={{transform: 'rotate(-90deg)'}}>
          <circle cx={165} cy={165} r={R} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth={40} />
          <circle cx={165} cy={165} r={R} fill="none" stroke={C.gold} strokeWidth={40} strokeDasharray={`${circ * frac} ${circ}`} strokeLinecap="butt" />
        </svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, color: C.gold, ...strokeText(6)}}>{it.big}</div>
      </div>
    );
  } else if (it.kind === 'blocks') {
    const n = it.of ?? 8;
    body = (
      <div style={{width: 620}}>
        <div style={{display: 'flex', gap: 10, justifyContent: 'center'}}>
          {Array.from({length: n}, (_, i) => <div key={i} style={{width: 62, height: 100, borderRadius: 10, border: `3px solid ${C.dark}`, background: i < (it.value ?? 1) ? C.gold : 'rgba(255,255,255,.2)', opacity: clamp((l - i * 0.06) / 0.2)}} />)}
        </div>
        <div style={{textAlign: 'center', fontSize: 84, color: C.gold, ...strokeText(6)}}>{it.big}</div>
      </div>
    );
  } else {
    const bars = it.bars ?? [];
    body = (
      <div style={{width: 640, height: 330, position: 'relative'}}>
        {it.note && <div style={{position: 'absolute', top: -6, width: '100%', textAlign: 'center', fontSize: 44, color: C.gold, opacity: clamp((l - 0.9) / 0.3)}}>{it.note}</div>}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 54, height: 230, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around'}}>
          {it.half && <div style={{position: 'absolute', left: 0, right: 0, bottom: 115, borderTop: '3px dashed rgba(255,255,255,.7)'}} />}
          {bars.map((b, i) => (
            <div key={i} style={{width: 200, textAlign: 'center'}}>
              <div style={{height: 230 * b.v * easeOutCubic(prog(l, 0.3 + i * 0.25, 0.7)), background: b.color, borderRadius: '12px 12px 0 0', border: `3px solid ${C.dark}`}} />
              <div style={{fontSize: 32, marginTop: 6, whiteSpace: 'nowrap'}}>{b.label}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={center(it.y - 180, {flexDirection: 'column', opacity: w.a, transform: `scale(${s})`})}>
      <Card color="#ffffff55" style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
        {body}
        <div style={{fontSize: 40, color: '#fff'}}>{it.label}</div>
      </Card>
    </div>
  );
};
export const TitleUI: React.FC<{it: K<'title'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const out = it.d + LEAD - 0.3;
  return (
    <div style={center(it.y - 70, {flexDirection: 'column'})}>
      <AnimText text={it.lines[0]} local={w.local} out={out} mode={it.mode} size={118} color="#fff" stroke={8} glow="rgba(255,255,255,.5)" seed={5} />
      <AnimText text={it.lines[1]} local={w.local - 0.35} out={out} mode={it.mode} size={118} color={C.gold} stroke={8} glow="rgba(255,212,59,.6)" seed={9} />
    </div>
  );
};
export const EndUI: React.FC = () => {
  const m = useMap(); const l = m.t - (END.t - LEAD); if (l < 0) return null;
  const fade = 1 - prog(m.t, DUR - 0.4, 0.4);
  return (
    <>
      <div style={center(430, {flexDirection: 'column', opacity: fade})}>
        <AnimText text={END.lines[0]} local={l} out={99} mode="word" size={84} color="#fff" stroke={8} seed={2} />
        <AnimText text={END.lines[1]} local={l - 0.5} out={99} mode="word" size={104} color={C.gold} stroke={9} glow="rgba(255,212,59,.7)" seed={4} />
      </div>
      <div style={center(1500, {opacity: fade * clamp((l - 1.4) / 0.4), transform: `scale(${0.85 + 0.15 * Math.min(pop(m, l - 1.4), 1.05)})`})}>
        <div style={{padding: '8px 40px 12px', borderRadius: 50, background: C.red, border: `3px solid #fff`, fontFamily: HIND, fontWeight: 700, fontSize: 44, color: '#fff'}}>{END.cta}</div>
      </div>
    </>
  );
};
export const CreditUI: React.FC = () => {
  const m = useMap(); const o = prog(m.t, 175.0, 0.5) * (1 - prog(m.t, DUR - 0.4, 0.4));
  if (o <= 0) return null;
  return <div style={{position: 'absolute', left: 40, bottom: 44, width: 1000, fontFamily: INTER, fontWeight: 500, fontSize: 19, color: '#fff', opacity: 0.7 * o}}>{CREDIT}</div>;
};
