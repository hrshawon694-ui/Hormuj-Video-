import {latToV, lngToU} from './math';

export type BB = [number, number, number, number]; // u0,v0,u1,v1
export type Ring = {pts: Float32Array; bb: BB};
export type Feat = {name: string; rings: Ring[]; bb: BB; main: number; lat: number; lng: number};
export type Lod = {feats: Feat[]; by: Map<string, Feat>};
export type Geo = {lods: Lod[]}; // 0 = 110m, 1 = 50m, 2 = 10m
export const pickLod = (z: number) => (z < 3.6 ? 0 : z < 6.0 ? 1 : 2);

export function mkRing(ll: [number, number][]): Ring {
  const pts = new Float32Array(ll.length * 2);
  let u0 = 9, v0 = 9, u1 = -9, v1 = -9;
  ll.forEach(([lng, lat], i) => {
    const u = lngToU(lng), v = latToV(lat);
    pts[2 * i] = u; pts[2 * i + 1] = v;
    if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v;
  });
  return {pts, bb: [u0, v0, u1, v1]};
}
export function mkFeat(name: string, rings: [number, number][][]): Feat {
  const rs = rings.filter((r) => r.length > 2).map(mkRing);
  let u0 = 9, v0 = 9, u1 = -9, v1 = -9, main = 0, best = -1;
  rs.forEach((r, i) => {
    u0 = Math.min(u0, r.bb[0]); v0 = Math.min(v0, r.bb[1]); u1 = Math.max(u1, r.bb[2]); v1 = Math.max(v1, r.bb[3]);
    const a = (r.bb[2] - r.bb[0]) * (r.bb[3] - r.bb[1]);
    if (a > best) { best = a; main = i; }
  });
  const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - 2 * cv))) * 180) / Math.PI;
  return {name, rings: rs, bb: [u0, v0, u1, v1], main, lat, lng: cu * 360 - 180};
}
/** decode a world-atlas style TopoJSON (objects.countries) */
export function decodeTopo(topo: any): Feat[] {
  const [sx, sy] = topo.transform.scale, [tx, ty] = topo.transform.translate;
  const arcs: [number, number][][] = topo.arcs.map((arc: number[][]) => {
    let x = 0, y = 0;
    return arc.map(([dx, dy]) => { x += dx; y += dy; return [x * sx + tx, y * sy + ty] as [number, number]; });
  });
  const ring = (idx: number[]) => {
    const pts: [number, number][] = [];
    for (const i of idx) {
      const a = i >= 0 ? arcs[i] : arcs[~i].slice().reverse();
      for (let k = pts.length ? 1 : 0; k < a.length; k++) pts.push(a[k]);
    }
    return pts;
  };
  const out: Feat[] = [];
  for (const g of topo.objects.countries.geometries) {
    const name = g.properties?.name ?? '';
    if (name === 'Antarctica' || !g.arcs) continue;
    const polys: number[][][] = g.type === 'Polygon' ? [g.arcs] : g.type === 'MultiPolygon' ? g.arcs : [];
    const rings: [number, number][][] = [];
    for (const p of polys) for (const r of p) rings.push(ring(r));
    out.push(mkFeat(name, rings));
  }
  return out;
}
export const buildLod = (feats: Feat[]): Lod => ({feats, by: new Map(feats.map((f) => [f.name, f]))});

export type View = {S: number; ox: number; oy: number; cu: number; cv: number; r: number; minD: number; su: number};
const hit = (bb: BB, v: View) =>
  bb[2] + v.su >= v.cu - v.r && bb[0] + v.su <= v.cu + v.r && bb[3] >= v.cv - v.r && bb[1] <= v.cv + v.r;
const f1 = (n: number) => (Math.round(n * 10) / 10).toString();

function pathOf(pts: Float32Array, order: number[], v: View, close: boolean): string {
  let d = '', lx = 1e9, ly = 1e9, started = false;
  const last = order.length - 1;
  for (let k = 0; k <= last; k++) {
    const i = order[k];
    const x = pts[2 * i] * v.S + v.ox, y = pts[2 * i + 1] * v.S + v.oy;
    if (started && k < last && Math.abs(x - lx) + Math.abs(y - ly) < v.minD) continue;
    d += (started ? 'L' : 'M') + f1(x) + ' ' + f1(y);
    started = true; lx = x; ly = y;
  }
  return close ? d + 'Z' : d;
}
const seq = (n: number) => Array.from({length: n}, (_, i) => i);
export const ringD = (r: Ring, v: View) => (hit(r.bb, v) ? pathOf(r.pts, seq(r.pts.length / 2), v, true) : '');
export const featD = (f: Feat, v: View) => (hit(f.bb, v) ? f.rings.map((r) => ringD(r, v)).join('') : '');
export const featsD = (fs: Feat[], v: View) => fs.map((f) => featD(f, v)).join('');
/** main ring split in two open halves (drawn from a common start in two directions) + other rings */
export function featParts(f: Feat, v: View) {
  const m = f.rings[f.main];
  if (!m) return {a: '', b: '', rest: ''};
  const n = m.pts.length / 2, mid = n >> 1;
  const a = seq(mid + 1);
  const b = [0, ...seq(n - mid).map((i) => n - 1 - i)];
  const rest = f.rings.filter((_, i) => i !== f.main).map((r) => ringD(r, v)).join('');
  return {a: pathOf(m.pts, a, v, false), b: pathOf(m.pts, b, v, false), rest};
}
