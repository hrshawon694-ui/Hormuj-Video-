import React from 'react';
import {spring} from 'remotion';
import {AnimText} from './text';
import {Icon} from './icons';
import {C, COUNTRY, HIND, strokeText} from './design';
import {Item, LEAD, ROUTES} from './config';
import {arcLL, clamp, easeInCubic, easeInOutCubic, easeOutBack, easeOutCubic, kmToLat, LL, makePoly, offsetLL, polyAt, prog, UV, uToLng, vToLat} from './math';
import {featD, featParts} from './geo';
import {Ground, MapState, mkView, useFeat, useMap, TiltBox} from './map';

type K<T extends Item['k']> = Extract<Item, {k: T}>;
export const win = (m: MapState, it: {t: number; d: number}) => {
  const t0 = Math.max(0, it.t - LEAD), t1 = it.t + it.d;
  return {t0, t1, local: m.t - t0, on: m.t >= t0 && m.t <= t1, a: clamp((m.t - t0) / 0.3) * clamp((t1 - m.t) / 0.3)};
};
const sid = (s: string) => s.replace(/[^a-zA-Z0-9]/g, '_');
const pop = (m: MapState, local: number, damping = 14) => (local <= 0 ? 0 : spring({frame: Math.round(local * m.fps), fps: m.fps, config: {damping, stiffness: 120}}));
const pu = (m: MapState, uv: UV) => { const f = m.flatUV(uv[0], uv[1]); return m.projFlat(f.x, f.y); };
const polyCache = new Map<string, ReturnType<typeof makePoly>>();
const polyOf = (id: string) => { let p = polyCache.get(id); if (!p) { p = makePoly(ROUTES[id]); polyCache.set(id, p); } return p; };
const offCache = new Map<string, LL[]>();
const offOf = (id: string, off: number) => { const k = id + '|' + off; let p = offCache.get(k); if (!p) { p = offsetLL(ROUTES[id], off); offCache.set(k, p); } return p; };
const llOf = (uv: UV): LL => [vToLat(uv[1]), uToLng(uv[0])];
const dPath = (m: MapState, pts: LL[]) => pts.map(([la, lo], i) => { const f = m.flat(la, lo); return (i ? 'L' : 'M') + f.x.toFixed(1) + ' ' + f.y.toFixed(1); }).join('');
/** orientation for an icon drawn facing right; keeps it upright (flips instead of turning upside-down) */
const orient = (ang: number) => (Math.abs(ang) > 90 ? `scaleX(-1) rotate(${ang + 180}deg)` : `rotate(${ang}deg)`);
const angleAt = (m: MapState, poly: ReturnType<typeof makePoly>, s: number) => {
  const a = pu(m, polyAt(poly, clamp(s - 0.01))), b = pu(m, polyAt(poly, clamp(s + 0.01)));
  return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
};
const Pill: React.FC<{text: string; color: string; size?: number; x: number; y: number; scale?: number; o?: number; dark?: boolean}> = ({text, color, size = 34, x, y, scale = 1, o = 1, dark = true}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${scale})`, opacity: o, whiteSpace: 'nowrap', padding: '6px 22px 10px', borderRadius: 40, background: dark ? 'rgba(7,18,31,.88)' : color, border: `3px solid ${color}`, color: dark ? '#fff' : C.dark, fontFamily: HIND, fontWeight: 700, fontSize: size, boxShadow: `0 0 18px ${color}88`}}>{text}</div>
);
const star = (cx: number, cy: number, R: number, r: number, n = 12) =>
  Array.from({length: n * 2}, (_, i) => { const a = (i * Math.PI) / n - Math.PI / 2, rr = i % 2 ? r : R; return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`; }).join(' ');

// ================= highlights =================
export const HLGround: React.FC<{it: K<'hl'>}> = ({it}) => {
  const m = useMap(); const f = useFeat(it.name); const w = win(m, it);
  if (!f || !w.on) return null;
  const color = it.color ?? COUNTRY[it.name] ?? C.teal;
  const v = mkView(m), full = featD(f, v), l = w.local;
  const big = m.R * 1.3;
  if (it.mode === 'L1') {
    const parts = featParts(f, v);
    const p = prog(l, 0.3, 1.0, easeInOutCubic), fill = prog(l, 0.7, 0.5) * 0.34;
    const dash = {pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - p, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
    return (
      <Ground>
        <g opacity={w.a}>
          <rect x={m.W / 2 - big} y={m.H / 2 - big} width={big * 2} height={big * 2} fill={C.bg} opacity={0.45 * prog(l, 0, 0.3)} />
          <path d={full} fill={color} fillOpacity={fill} fillRule="evenodd" />
          {[[18, 0.16], [9, 0.28]].map(([sw, op], i) => <g key={i} stroke={color} strokeWidth={sw} strokeOpacity={op}><path d={parts.a} {...dash} /><path d={parts.b} {...dash} /><path d={parts.rest} {...dash} /></g>)}
          <g stroke={color} strokeWidth={5}><path d={parts.a} {...dash} /><path d={parts.b} {...dash} /><path d={parts.rest} {...dash} /></g>
        </g>
      </Ground>
    );
  }
  if (it.mode === 'L4') {
    const k = prog(l, 0, 0.5) * 0.55;
    return (
      <Ground>
        <defs><mask id={'sp' + sid(it.name)}><rect x={m.W / 2 - big} y={m.H / 2 - big} width={big * 2} height={big * 2} fill="#fff" /><path d={full} fill="#000" fillRule="evenodd" /></mask></defs>
        <rect x={m.W / 2 - big} y={m.H / 2 - big} width={big * 2} height={big * 2} fill={C.bg} opacity={k * w.a} mask={`url(#sp${sid(it.name)})`} />
        <path d={full} fill="none" stroke={color} strokeWidth={4} opacity={w.a} />
      </Ground>
    );
  }
  // L2 tactical click: glitch -> snap fill -> white flash -> pill
  const glitch = l < 0.08, flash = l >= 0.08 && l < 0.14;
  const fillOp = l < 0.08 ? 0 : flash ? 0 : 0.4;
  const bb0 = m.flatUV(f.bb[0], f.bb[1]), bb1 = m.flatUV(f.bb[2], f.bb[3]);
  const sy = bb0.y + (bb1.y - bb0.y) * prog(l, 0, 0.25);
  return (
    <Ground>
      <g opacity={w.a}>
        {glitch && <g><path d={full} fill="#ff3355" opacity={0.5} transform="translate(7,0)" /><path d={full} fill="#33e0ff" opacity={0.5} transform="translate(-7,0)" /></g>}
        <path d={full} fill={flash ? '#fff' : color} fillOpacity={flash ? 0.85 : fillOp} fillRule="evenodd" />
        {l >= 0.08 && <path d={full} fill="none" stroke={color} strokeWidth={4.5} strokeOpacity={0.95} />}
        {l >= 0.08 && <path d={full} fill="none" stroke={color} strokeWidth={14} strokeOpacity={0.22} />}
        {l < 0.28 && <line x1={bb0.x} x2={bb1.x} y1={sy} y2={sy} stroke="#fff" strokeWidth={3} opacity={0.8} />}
      </g>
    </Ground>
  );
};
export const HLLabel: React.FC<{it: K<'hl'>}> = ({it}) => {
  const m = useMap(); const f = useFeat(it.name); const w = win(m, it);
  if (!f || !w.on || !it.label) return null;
  const color = it.color ?? COUNTRY[it.name] ?? C.teal;
  const pr = m.proj(f.lat, f.lng);
  const s = pop(m, w.local - 0.2);
  return <Pill text={it.label} color={color} x={pr.x} y={pr.y} scale={Math.min(s, 1.1)} o={w.a} />;
};

// ================= pins (L5) =================
export const PinGround: React.FC<{it: K<'pin'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const f = m.flat(it.at[0], it.at[1]);
  return (
    <Ground>
      <g opacity={w.a}>
        {[0, 1, 2].map((k) => { const ph = (((m.t - w.t0) / 1.2) + k / 3) % 1; return <circle key={k} cx={f.x} cy={f.y} r={8 + ph * 70} fill="none" stroke={it.color} strokeWidth={4} opacity={(1 - ph) * 0.85} />; })}
        <circle cx={f.x} cy={f.y} r={9} fill={it.color} />
      </g>
    </Ground>
  );
};
export const PinUpright: React.FC<{it: K<'pin'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const p = m.proj(it.at[0], it.at[1]);
  const s = pop(m, w.local, 9);
  const left = p.x > m.W * 0.55;
  const dx = left ? -110 : 110, dy = -80;
  const dropY = -(1 - Math.min(s, 1)) * 120;
  return (
    <>
      <svg width={m.W} height={m.H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: w.a}}>
        {it.label && <line x1={p.x} y1={p.y + dropY} x2={p.x + dx} y2={p.y + dy} stroke="#fff" strokeWidth={2.5} strokeOpacity={0.85} strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - prog(w.local, 0.2, 0.3)} />}
        <circle cx={p.x} cy={p.y + dropY} r={11 * Math.max(0.01, 1.3 - 0.3 * Math.min(s, 1))} fill={it.color} stroke="#fff" strokeWidth={3.5} />
      </svg>
      {it.label && <Pill text={it.label} color={it.color} x={p.x + dx + (left ? -0 : 0)} y={p.y + dy} scale={Math.min(pop(m, w.local - 0.25), 1.08)} o={w.a} />}
    </>
  );
};

// ================= routes =================
export const RouteGround: React.FC<{it: K<'route'>; idx: number}> = ({it, idx}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const pts = ROUTES[it.id], poly = polyOf(it.id);
  const D = dPath(m, pts);
  const p = prog(w.local, 0, it.dur, easeInOutCubic);
  const mid = pts[pts.length >> 1][0];
  const width = it.wm ? Math.max(6, it.wm / m.mpp(mid)) : it.w ?? 7;
  const mk = 'rt' + idx + sid(it.id);
  const dash = {pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - p, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const endF = pu(m, polyAt(poly, p));
  let body: React.ReactNode;
  if (it.style === 'solid' || it.style === 'arrow') {
    const band = !!it.wm;
    body = (
      <g>
        {(it.glow || band) && <path d={D} stroke={it.color} strokeWidth={width * (band ? 1.25 : 2.6)} strokeOpacity={0.2} {...dash} />}
        <path d={D} stroke={it.color} strokeWidth={width} strokeOpacity={band ? 0.5 : 1} {...dash} />
        {band && <path d={D} stroke="#fff" strokeWidth={2} strokeOpacity={0.55} strokeDasharray="14 12" fill="none" />}
      </g>
    );
  } else {
    const dots = it.style === 'dot';
    const da = dots ? `0.1 ${width * 2.4}` : `${width * 3} ${width * 2}`;
    body = (
      <g>
        <defs><mask id={mk}><path d={D} stroke="#fff" strokeWidth={width * 4} {...dash} /></mask></defs>
        <g mask={`url(#${mk})`}>
          <path d={D} fill="none" stroke="#07121F" strokeOpacity={0.55} strokeWidth={width + 7} strokeLinecap="round" strokeDasharray={da} />
          <path d={D} fill="none" stroke={it.color} strokeWidth={width} strokeLinecap="round" strokeDasharray={da} />
        </g>
      </g>
    );
  }
  // arrow head on the flat map
  let head: React.ReactNode = null;
  if (it.style === 'arrow' && p > 0.02) {
    const a = m.flatUV(...polyAt(poly, p)), b = m.flatUV(...polyAt(poly, Math.max(0, p - 0.02)));
    const ang = Math.atan2(a.y - b.y, a.x - b.x);
    const L = width * 3.2;
    head = <polygon points={`${a.x + Math.cos(ang) * L},${a.y + Math.sin(ang) * L} ${a.x + Math.cos(ang + 2.5) * L},${a.y + Math.sin(ang + 2.5) * L} ${a.x + Math.cos(ang - 2.5) * L},${a.y + Math.sin(ang - 2.5) * L}`} fill={it.color} stroke={C.dark} strokeWidth={2} />;
  }
  const fin = polyAt(poly, 1), ff = m.flatUV(fin[0], fin[1]);
  const endPop = Math.min(pop(m, w.local - it.dur), 1.1);
  void endF;
  return (
    <Ground>
      <g opacity={w.a}>
        {body}{head}
        {!it.wm && w.local > it.dur && <circle cx={ff.x} cy={ff.y} r={11 * endPop} fill={it.color} stroke="#fff" strokeWidth={3.5} />}
      </g>
    </Ground>
  );
};
export const RouteUpright: React.FC<{it: K<'route'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it);
  if (!w.on || !it.head) return null;
  const poly = polyOf(it.id);
  const p = prog(w.local, 0, it.dur, easeInOutCubic);
  const pr = pu(m, polyAt(poly, p));
  const out = 1 - prog(w.local, it.dur, 0.4);
  if (out <= 0) return null;
  const ang = angleAt(m, poly, p);
  const hd = it.head;
  const sz = hd === 'drop' ? 54 : 96;
  return (
    <div style={{position: 'absolute', left: pr.x - sz / 2, top: pr.y - sz / 2, opacity: out * w.a}}>
      <div style={{transform: it.style === 'dot' || it.style === 'dash' ? orient(ang) : 'none'}}>
        <Icon name={hd} size={sz} t={m.t} anim="bob" />
      </div>
    </div>
  );
};
export const ShipsUpright: React.FC<{it: K<'ships'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const poly = polyOf(it.id); const sz = it.size ?? 96;
  return (
    <>
      {Array.from({length: it.n}, (_, i) => {
        let s = (w.local / it.period + i / it.n) % 1;
        const pos = it.rev ? 1 - s : s;
        const pr = pu(m, polyAt(poly, pos));
        const ang = angleAt(m, poly, pos) + (it.rev ? 180 : 0);
        const o = clamp(s / 0.08) * clamp((1 - s) / 0.08) * w.a;
        return (
          <div key={i} style={{position: 'absolute', left: pr.x - sz / 2, top: pr.y - sz / 2, opacity: o}}>
            <div style={{transform: orient(ang)}}><Icon name={it.icon} size={sz} t={m.t} anim="bob" ph={i * 2} /></div>
          </div>
        );
      })}
    </>
  );
};

// ================= icons =================
export const IconUpright: React.FC<{it: K<'icon'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const sz = it.size ?? 100;
  let x: number, y: number;
  if (it.at) { const p = m.proj(it.at[0], it.at[1]); x = p.x; y = p.y + (it.dy ?? 0); } else { x = it.pos![0]; y = it.pos![1]; }
  const k = 0.6 + 0.4 * easeOutBack(clamp(w.local / 0.35));
  return (
    <div style={{position: 'absolute', left: x - sz / 2, top: y - sz / 2, opacity: w.a * clamp(w.local / 0.2), transform: `scale(${k})`}}>
      {it.at && <div style={{position: 'absolute', left: sz * 0.15, top: sz * 0.85, width: sz * 0.7, height: sz * 0.16, borderRadius: '50%', background: 'rgba(0,0,0,.35)', filter: 'blur(4px)'}} />}
      <Icon name={it.icon} size={sz} c={it.c} t={m.t} anim={it.anim ?? 'bob'} />
      {it.badge && <div style={{position: 'absolute', right: -sz * 0.15, bottom: -sz * 0.1}}><Icon name={it.badge} size={sz * 0.62} /></div>}
      {it.label && <div style={{position: 'absolute', left: '50%', top: sz + 8, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontFamily: HIND, fontWeight: 700, fontSize: 46, color: '#fff', ...strokeText(6)}}>{it.label}</div>}
    </div>
  );
};
export const QUpright: React.FC<{it: K<'q'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const n = it.n ?? 4;
  const base = it.at ? m.proj(it.at[0], it.at[1]) : {x: it.pos![0], y: it.pos![1]};
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const lt = w.local - i * (n === 1 ? 0 : 0.28);
        if (lt < 0) return null;
        const k = clamp(lt / 1.5);
        const ang = ((i * 137) % 360) * (Math.PI / 180);
        const ox = n === 1 ? 0 : Math.cos(ang) * (90 + (i % 2) * 70), oy = n === 1 ? 0 : Math.sin(ang) * 60 - 20;
        const sc = n === 1 ? 1.9 : 1;
        const s = Math.min(pop(m, lt), 1.15);
        return (
          <div key={i} style={{position: 'absolute', left: base.x + ox - 40, top: base.y + oy - 40 - k * 120, opacity: (1 - k * k) * w.a, transform: `scale(${s * sc})`}}>
            <Icon name={it.ch === 'ex' ? 'ex' : 'q'} size={80} />
          </div>
        );
      })}
    </>
  );
};

// ================= measure / band marks / barrier =================
const dimLine = (a: {x: number; y: number}, b: {x: number; y: number}, p: number, color: string, tick = 26, sw = 5) => {
  const ex = a.x + (b.x - a.x) * p, ey = a.y + (b.y - a.y) * p;
  const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L, ny = (b.x - a.x) / L;
  return (
    <g>
      <line x1={a.x} y1={a.y} x2={ex} y2={ey} stroke={color} strokeWidth={sw * 2.6} strokeOpacity={0.25} strokeLinecap="round" />
      <line x1={a.x} y1={a.y} x2={ex} y2={ey} stroke={color} strokeWidth={sw} strokeLinecap="round" />
      <line x1={a.x + nx * tick} y1={a.y + ny * tick} x2={a.x - nx * tick} y2={a.y - ny * tick} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      {p > 0.98 && <line x1={b.x + nx * tick} y1={b.y + ny * tick} x2={b.x - nx * tick} y2={b.y - ny * tick} stroke="#fff" strokeWidth={5} strokeLinecap="round" />}
    </g>
  );
};
export const MeasureGround: React.FC<{it: K<'measure'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const a = m.flat(it.a[0], it.a[1]), b = m.flat(it.b[0], it.b[1]);
  return <Ground><g opacity={w.a}>{dimLine(a, b, prog(w.local, 0, 0.8, easeInOutCubic), it.color, 34, 6)}</g></Ground>;
};
export const MeasureUpright: React.FC<{it: K<'measure'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on || !it.label) return null;
  const p = m.proj((it.a[0] + it.b[0]) / 2, (it.a[1] + it.b[1]) / 2);
  return <Pill text={it.label} color={it.color} x={p.x + 90} y={p.y} scale={Math.min(pop(m, w.local - 0.6), 1.05)} o={w.a} />;
};
export const BandGround: React.FC<{it: K<'bandmark'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const poly = polyOf('laneMid');
  const i = clamp(Math.round(it.s * (ROUTES.laneMid.length - 1)), 0, ROUTES.laneMid.length - 1);
  const A = offOf('laneMid', it.off - it.wm / 2)[i], B = offOf('laneMid', it.off + it.wm / 2)[i];
  void poly;
  const a = m.flat(A[0], A[1]), b = m.flat(B[0], B[1]);
  return <Ground><g opacity={w.a}>{dimLine(a, b, prog(w.local, 0, 0.5, easeInOutCubic), it.color, 16, 4)}</g></Ground>;
};
export const BandUpright: React.FC<{it: K<'bandmark'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const i = clamp(Math.round(it.s * (ROUTES.laneMid.length - 1)), 0, ROUTES.laneMid.length - 1);
  const A = offOf('laneMid', it.off)[i];
  const p = m.proj(A[0], A[1]);
  return <Pill text={it.label} color={it.color} size={36} x={p.x} y={p.y - 70} scale={Math.min(pop(m, w.local - 0.35), 1.05)} o={w.a} />;
};
export const BarrierGround: React.FC<{it: K<'barrier'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const a = m.flat(it.a[0], it.a[1]), b = m.flat(it.b[0], it.b[1]);
  const p = prog(w.local, 0, 0.5, easeInOutCubic);
  const ex = a.x + (b.x - a.x) * p, ey = a.y + (b.y - a.y) * p;
  return (
    <Ground>
      <g opacity={w.a * (0.85 + 0.15 * Math.sin(m.t * 9))}>
        <line x1={a.x} y1={a.y} x2={ex} y2={ey} stroke={C.red} strokeWidth={26} strokeOpacity={0.25} strokeLinecap="round" />
        <line x1={a.x} y1={a.y} x2={ex} y2={ey} stroke={C.red} strokeWidth={9} strokeLinecap="butt" strokeDasharray="26 16" strokeDashoffset={-m.t * 70} />
      </g>
    </Ground>
  );
};
export const BarrierUpright: React.FC<{it: K<'barrier'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on || it.lock === false) return null;
  const p = m.proj((it.a[0] + it.b[0]) / 2, (it.a[1] + it.b[1]) / 2);
  const s = Math.min(pop(m, w.local - 0.35), 1.1);
  return <div style={{position: 'absolute', left: p.x - 55, top: p.y - 55, opacity: w.a, transform: `scale(${s})`}}><Icon name="lock" size={110} c={C.red} t={m.t} anim="sway" /></div>;
};

// ================= attacks =================
const Burst: React.FC<{x: number; y: number; li: number; o: number}> = ({x, y, li, o}) => {
  const k = easeOutCubic(clamp(li / 0.5)), fade = 1 - clamp((li - 0.35) / 0.3);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}}>
      {li < 0.04 && <circle cx={x} cy={y} r={170} fill="#fff" opacity={0.8} />}
      <g opacity={fade}>
        <polygon points={star(x, y, 170 * k, 78 * k)} fill={C.red} />
        <polygon points={star(x, y, 125 * k, 58 * k, 10)} fill="#FF7A1F" />
        <circle cx={x} cy={y} r={55 * k} fill={C.gold} />
      </g>
      {[0, 1, 2, 3].map((i) => { const t2 = li - 0.4 - i * 0.12; if (t2 < 0) return null; const kk = clamp(t2 / 1.6); return <circle key={i} cx={x + (i - 1.5) * 26} cy={y - kk * 90 - i * 8} r={16 + kk * 26} fill="#8A94A3" opacity={(1 - kk) * 0.7} />; })}
    </svg>
  );
};
export const AttackGround: React.FC<{it: K<'attack'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const li = w.local - it.flight; if (li < 0 || li > 0.8) return null;
  const f = m.flat(it.to[0], it.to[1]), k = easeOutCubic(li / 0.8);
  return <Ground><circle cx={f.x} cy={f.y} r={30 + k * 150} fill="none" stroke={C.gold} strokeWidth={8 * (1 - k)} opacity={1 - k} /></Ground>;
};
export const AttackUpright: React.FC<{it: K<'attack'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const poly = makePoly(arcLL(it.from, it.to, 0.18, 30));
  const to = m.proj(it.to[0], it.to[1]);
  const li = w.local - it.flight;
  if (w.local >= 0 && li < 0) {
    const s = easeInCubic(clamp(w.local / it.flight));
    const pr = pu(m, polyAt(poly, s));
    const ang = angleAt(m, poly, s);
    return (
      <>
        {[1, 2, 3, 4, 5, 6].map((k) => { const q = pu(m, polyAt(poly, Math.max(0, s - k * 0.022))); return <div key={k} style={{position: 'absolute', left: q.x - 14 + k * 0.5, top: q.y - 14, width: 28 - k * 3, height: 28 - k * 3, borderRadius: '50%', background: k < 3 ? '#FF7A1F' : '#8A94A3', opacity: 0.75 - k * 0.1}} />; })}
        <div style={{position: 'absolute', left: pr.x - 44, top: pr.y - 44, transform: `rotate(${ang}deg)`}}><Icon name="missile" size={88} /></div>
      </>
    );
  }
  if (li >= 0 && li < 2.2) return <Burst x={to.x} y={to.y} li={li} o={w.a} />;
  return null;
};
export const BoomUpright: React.FC<{it: K<'boom'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const p = m.proj(it.at[0], it.at[1]);
  return <Burst x={p.x} y={p.y} li={w.local} o={w.a} />;
};
export const ClaimGround: React.FC<{it: K<'claim'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const pts = arcLL(it.from, it.to, 0.15, 30);
  const D = dPath(m, pts), p = prog(w.local, 0, 1.4, easeInOutCubic);
  return (
    <Ground>
      <g opacity={w.a}>
        <path d={D} fill="none" stroke={C.red} strokeWidth={7} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} style={{}} />
        <path d={D} fill="none" stroke={C.dark} strokeWidth={3} strokeDasharray="14 14" strokeDashoffset={-m.t * 40} pathLength={undefined} opacity={0.9 * (p > 0 ? 1 : 0)} />
      </g>
    </Ground>
  );
};
export const ClaimUpright: React.FC<{it: K<'claim'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on || w.local < 1.4) return null;
  const p = m.proj(it.to[0], it.to[1]);
  return <div style={{position: 'absolute', left: p.x - 36, top: p.y - 100, opacity: w.a, transform: `scale(${Math.min(pop(m, w.local - 1.4), 1.1)})`}}><Icon name="q" size={72} /></div>;
};
export const ArrowIn: React.FC<{it: K<'arrowIn'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const to = m.proj(it.to[0], it.to[1]); const [fx, fy] = it.from;
  const p = prog(w.local, 0, 1.3, easeInOutCubic);
  const cx = (fx + to.x) / 2, cy = (fy + to.y) / 2 - 120;
  const D = `M${fx} ${fy} Q${cx} ${cy} ${to.x} ${to.y}`;
  const t = p, ex = (1 - t) * (1 - t) * fx + 2 * (1 - t) * t * cx + t * t * to.x, ey = (1 - t) * (1 - t) * fy + 2 * (1 - t) * t * cy + t * t * to.y;
  const tx = 2 * (1 - t) * (cx - fx) + 2 * t * (to.x - cx), ty = 2 * (1 - t) * (cy - fy) + 2 * t * (to.y - cy);
  const ang = Math.atan2(ty, tx), L = 34;
  return (
    <svg width={m.W} height={m.H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: w.a}}>
      <path d={D} fill="none" stroke={it.color} strokeWidth={22} strokeOpacity={0.22} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} strokeLinecap="round" />
      <path d={D} fill="none" stroke={it.color} strokeWidth={8} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} strokeLinecap="round" />
      {p > 0.03 && <polygon points={`${ex + Math.cos(ang) * L},${ey + Math.sin(ang) * L} ${ex + Math.cos(ang + 2.5) * L},${ey + Math.sin(ang + 2.5) * L} ${ex + Math.cos(ang - 2.5) * L},${ey + Math.sin(ang - 2.5) * L}`} fill={it.color} stroke={C.dark} strokeWidth={2.5} />}
    </svg>
  );
};

// ================= tags, ground text, bridges =================
export const TagUpright: React.FC<{it: K<'tag'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const p = it.at ? m.proj(it.at[0], it.at[1]) : {x: it.pos![0], y: it.pos![1]};
  const s = Math.min(pop(m, w.local), 1.08);
  return (
    <div style={{position: 'absolute', left: p.x, top: p.y, transform: `translate(-50%,-50%) scale(${s})`, opacity: w.a, display: 'flex', alignItems: 'center', gap: 12, padding: '6px 26px 10px 18px', borderRadius: 44, background: 'rgba(7,18,31,.9)', border: `3px solid ${it.color}`, boxShadow: `0 0 22px ${it.color}88`, whiteSpace: 'nowrap'}}>
      {it.icon && <Icon name={it.icon} size={46} />}
      <span style={{fontFamily: HIND, fontWeight: 700, fontSize: 40, color: '#fff'}}>{it.text}</span>
    </div>
  );
};
export const GroundText: React.FC<{it: K<'gt'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const f = m.flat(it.at[0], it.at[1]);
  const size = clamp(it.px * Math.pow(2, m.z - it.zRef), 36, 300);
  return (
    <div style={{position: 'absolute', left: f.x, top: f.y, transform: `translate(-50%,-50%) rotate(${it.rot}deg)`, opacity: w.a > 0 ? 1 : 0}}>
      <AnimText text={it.text} local={w.local} out={it.d + LEAD - 0.3} mode={it.mode} color={it.color ?? '#fff'} size={size} stroke={Math.max(5, size * 0.07)} glow="rgba(25,227,177,.6)" seed={3} />
    </div>
  );
};
export const BridgesGround: React.FC<{it: K<'bridges'>}> = ({it}) => {
  const m = useMap(); const w = win(m, it); if (!w.on) return null;
  const lng = it.from[1] + it.off;
  const lat = (km: number) => it.from[0] + kmToLat(km);
  const P = (km: number) => m.flat(lat(km), lng);
  const gapA = P(it.n * it.km), gapB = P(it.total);
  const gp = clamp((w.local - 2.4) / 0.5);
  return (
    <Ground>
      <g opacity={w.a}>
        {Array.from({length: it.n}, (_, i) => {
          const a = P(i * it.km), b = P((i + 1) * it.km), p = prog(w.local - i * 0.35, 0, 0.5, easeOutCubic);
          const ex = a.x + (b.x - a.x) * p, ey = a.y + (b.y - a.y) * p;
          const col = i % 2 ? C.gold : '#fff';
          return (<g key={i}>
            <line x1={a.x} y1={a.y} x2={ex} y2={ey} stroke={C.dark} strokeWidth={22} strokeLinecap="butt" />
            <line x1={a.x} y1={a.y} x2={ex} y2={ey} stroke={col} strokeWidth={14} strokeLinecap="butt" />
            {p > 0.98 && <circle cx={(a.x + b.x) / 2} cy={(a.y + b.y) / 2} r={9} fill={C.dark} stroke={col} strokeWidth={3} />}
          </g>);
        })}
        {gp > 0 && <line x1={gapA.x} y1={gapA.y} x2={gapB.x} y2={gapB.y} stroke={C.gold} strokeWidth={12} strokeDasharray="10 8" opacity={gp * (0.6 + 0.4 * Math.sin(m.t * 8))} />}
      </g>
    </Ground>
  );
};
export {TiltBox};
