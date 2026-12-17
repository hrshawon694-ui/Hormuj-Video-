import React, {createContext, useContext, useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {clamp, easeInCubic, easeInOutCubic, easeOutCubic, ident, latToV, lerp, lngToU, mPerPx, prog, uToLng, vToLat} from './math';
import {featsD, Geo, pickLod, View, Feat} from './geo';

// ---------------- camera ----------------
export type Cam = {lat: number; lng: number; z: number; b: number; p: number};
export type Key = Cam & {t: number; e?: 'io' | 'lin' | 'out' | 'in'; fly?: boolean};
const EASE = {io: easeInOutCubic, lin: ident, out: easeOutCubic, in: easeInCubic};

export function rawCam(keys: Key[], t: number): Cam {
  if (t <= keys[0].t) return keys[0];
  const last = keys[keys.length - 1];
  if (t >= last.t) return last;
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1].t <= t) i++;
  const a = keys[i], b = keys[i + 1];
  const e = EASE[b.e ?? 'io']((t - a.t) / (b.t - a.t));
  const ua = lngToU(a.lng), ub = lngToU(b.lng), va = latToV(a.lat), vb = latToV(b.lat);
  const u = lerp(ua, ub, e), v = lerp(va, vb, e);
  let z = lerp(a.z, b.z, e);
  if (b.fly) {
    const dpx = Math.hypot(ub - ua, vb - va) * 256 * Math.pow(2, Math.min(a.z, b.z));
    z -= 0.9 * Math.log2(1 + dpx / 700) * Math.sin(Math.PI * e);
  }
  return {lat: vToLat(v), lng: uToLng(u), z, b: lerp(a.b, b.b, e), p: lerp(a.p, b.p, e)};
}
/** smoothed camera (box filter over +-0.2s) + slow drift so the map is never static */
export function camAt(keys: Key[], t: number): Cam {
  const offs = [-0.2, -0.1, 0, 0.1, 0.2];
  let u = 0, v = 0, z = 0, b = 0, p = 0;
  for (const o of offs) {
    const c = rawCam(keys, Math.max(0, t + o));
    u += lngToU(c.lng); v += latToV(c.lat); z += c.z; b += c.b; p += c.p;
  }
  const n = offs.length;
  return {
    lat: vToLat(v / n), lng: uToLng(u / n),
    z: z / n + 0.022 * Math.sin(t * 0.55),
    b: b / n + 0.6 * Math.sin(t * 0.37 + 1),
    p: clamp(p / n, 0, 45),
  };
}

// ---------------- projector ----------------
export const PERSP = 2400;
export type MapState = {
  W: number; H: number; t: number; fps: number; frame: number;
  lat: number; lng: number; z: number; S: number; b: number; p: number; R: number; lod: number;
  flat: (lat: number, lng: number) => {x: number; y: number};
  flatUV: (u: number, v: number) => {x: number; y: number};
  projFlat: (x: number, y: number) => {x: number; y: number; s: number};
  proj: (lat: number, lng: number) => {x: number; y: number; s: number};
  mpp: (lat: number) => number;
};
export function makeMap(cam: Cam, t: number, frame: number, fps: number, W: number, H: number): MapState {
  const S = 256 * Math.pow(2, cam.z);
  const cu = lngToU(cam.lng), cv = latToV(cam.lat);
  const br = (cam.b * Math.PI) / 180, pr = (cam.p * Math.PI) / 180;
  const cb = Math.cos(br), sb = Math.sin(br), cp = Math.cos(pr), sp = Math.sin(pr);
  const flatUV = (u: number, v: number) => {
    let du = u - cu; du -= Math.round(du);
    return {x: W / 2 + du * S, y: H / 2 + (v - cv) * S};
  };
  const flat = (lat: number, lng: number) => flatUV(lngToU(lng), latToV(lat));
  const projFlat = (fx: number, fy: number) => {
    const dx = fx - W / 2, dy = fy - H / 2;
    const x1 = dx * cb - dy * sb, y1 = dx * sb + dy * cb;
    const y2 = y1 * cp, z2 = y1 * sp;
    const s = PERSP / (PERSP - z2);
    return {x: W / 2 + x1 * s, y: H / 2 + y2 * s, s};
  };
  // radius of the flat area that can be visible
  const half = H / 2;
  const den = PERSP * cp - half * sp;
  const dTop = den > 200 ? (half * PERSP) / den : 4000;
  const sTop = PERSP / (PERSP + dTop * sp);
  const R = Math.hypot(dTop, (W / 2) / sTop) * 1.06;
  return {
    W, H, t, fps, frame, lat: cam.lat, lng: cam.lng, z: cam.z, S, b: cam.b, p: cam.p, R, lod: pickLod(cam.z),
    flat, flatUV, projFlat, proj: (la, lo) => { const f = flat(la, lo); return projFlat(f.x, f.y); },
    mpp: (lat) => mPerPx(lat, cam.z),
  };
}
export const MapCtx = createContext<MapState>(null as unknown as MapState);
export const GeoCtx = createContext<Geo>(null as unknown as Geo);
export const useMap = () => useContext(MapCtx);
export function useFeat(name: string): Feat | undefined {
  const g = useContext(GeoCtx), m = useMap();
  return g.lods[m.lod].by.get(name) ?? g.lods[1].by.get(name) ?? g.lods[0].by.get(name);
}
export function mkView(m: MapState, shift = 0, minD = 0.6): View {
  const cu = lngToU(m.lng), cv = latToV(m.lat);
  return {S: m.S, ox: m.W / 2 - cu * m.S + shift * m.S, oy: m.H / 2 - cv * m.S, cu, cv, r: m.R / m.S, minD, su: shift};
}
/** upright screen-space layer */
export const Upright: React.FC<{children?: React.ReactNode}> = ({children}) => {
  const m = useMap();
  return <div style={{position: 'absolute', left: 0, top: 0, width: m.W, height: m.H}}>{children}</div>;
};
/** flat container tilted with the map (everything that lies on the ground) */
export const TiltBox: React.FC<{children?: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => {
  const m = useMap();
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: m.W, height: m.H, transformOrigin: '50% 50%',
      transform: `perspective(${PERSP}px) rotateX(${m.p}deg) rotateZ(${m.b}deg)`, ...style}}>
      {children}
    </div>
  );
};
export const Ground: React.FC<{children?: React.ReactNode}> = ({children}) => {
  const m = useMap();
  return <svg width={m.W} height={m.H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>;
};

// ---------------- textures ----------------
const IMGS = ['maps/ocean.jpg', 'maps/land.jpg', 'maps/reference.jpg', 'maps/grain.png'];
export const Preload: React.FC = () => {
  const [h] = useState(() => delayRender('map textures'));
  useEffect(() => {
    let n = IMGS.length;
    const done = () => { if (--n === 0) continueRender(h); };
    IMGS.forEach((s) => { const im = new window.Image(); im.onload = done; im.onerror = done; im.src = staticFile(s); });
  }, [h]);
  return null;
};
/** multi-octave tiling noise (scales with the world, octaves cross-fade) – gives relief/sea sparkle at deep zoom */
const Grain: React.FC<{id: string; S: number; t: number; ox: number; oy: number; clip?: string; strength: number; drift: number; W: number; H: number; big: number}> = ({id, S, t, ox, oy, clip, strength, drift, W, H, big}) => {
  const l = Math.log2(S / 1400), k0 = Math.floor(l), f = l - k0;
  const ws = [1 - f, 1, 1, f];
  return (
    <g clipPath={clip} style={{mixBlendMode: 'soft-light'}}>
      <defs>
        {ws.map((_, j) => { const sz = S / Math.pow(2, k0 + j); return (
          <pattern key={j} id={`${id}${j}`} patternUnits="userSpaceOnUse" x={ox + t * drift * (j + 1)} y={oy} width={sz} height={sz}>
            <image href={staticFile('maps/grain.png')} width={sz} height={sz} preserveAspectRatio="none" />
          </pattern>); })}
      </defs>
      {ws.map((w, j) => <rect key={j} x={W / 2 - big} y={H / 2 - big} width={big * 2} height={big * 2} fill={`url(#${id}${j})`} opacity={w * strength * 0.5} />)}
    </g>
  );
};
const VT = latToV(83), VB = latToV(-65); // the reference image spans roughly lat 83 .. -65 (Mercator-like)

export const BaseMap: React.FC<{geo: Geo}> = ({geo}) => {
  const m = useMap();
  const lod = geo.lods[m.lod];
  const shifts = m.S < m.R * 0.8 ? [-2, -1, 0, 1, 2] : m.S < m.R * 2.2 ? [-1, 0, 1] : [0];
  const views = shifts.map((s) => mkView(m, s));
  const landD = views.map((v) => featsD(lod.feats, v)).join('');
  const lit = 1 - prog(m.z, 3.4, 1.4);
  const big = m.R * 1.3;
  return (
    <svg width={m.W} height={m.H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs><clipPath id="landclip"><path d={landD} clipRule="evenodd" /></clipPath></defs>
      <rect x={m.W / 2 - big} y={m.H / 2 - big} width={big * 2} height={big * 2} fill="#0A3A4D" />
      {views.map((v, i) => (
        <image key={'o' + i} href={staticFile('maps/ocean.jpg')} x={v.ox} y={v.oy + VT * v.S} width={v.S} height={(VB - VT) * v.S} preserveAspectRatio="none" />
      ))}
      <g clipPath="url(#landclip)">
        {views.map((v, i) => (
          <image key={'l' + i} href={staticFile('maps/land.jpg')} x={v.ox} y={v.oy + VT * v.S} width={v.S} height={(VB - VT) * v.S} preserveAspectRatio="none" />
        ))}
        <rect x={m.W / 2 - big} y={m.H / 2 - big} width={big * 2} height={big * 2} fill="#101b24" opacity={0.18} />
      </g>
      {lit > 0.01 && views.map((v, i) => (
        <image key={'r' + i} href={staticFile('maps/reference.jpg')} x={v.ox} y={v.oy + VT * v.S} width={v.S} height={(VB - VT) * v.S} preserveAspectRatio="none" opacity={lit} />
      ))}
      <Grain id="gl" S={m.S} t={m.t} ox={views[shifts.indexOf(0) < 0 ? 0 : shifts.indexOf(0)].ox} oy={views[0].oy} clip="url(#landclip)" strength={0.9} drift={0} W={m.W} H={m.H} big={big} />
      <Grain id="go" S={m.S} t={m.t} ox={views[shifts.indexOf(0) < 0 ? 0 : shifts.indexOf(0)].ox} oy={views[0].oy} strength={0.35} drift={6} W={m.W} H={m.H} big={big} />
      <path d={landD} fill="none" stroke="#33C4FF" strokeOpacity={0.1} strokeWidth={22} strokeLinejoin="round" />
      <path d={landD} fill="none" stroke="#33C4FF" strokeOpacity={0.16} strokeWidth={9} strokeLinejoin="round" />
      <path d={landD} fill="none" stroke="#CFF3FF" strokeOpacity={0.5 * (1 - lit * 0.8)} strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  );
};
