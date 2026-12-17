export type LL = [number, number]; // [lat, lng]
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ident = (t: number) => t;
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInCubic = (t: number) => t * t * t;
export const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
export const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const easeOutBack = (t: number, s = 1.70158) => {
  const c3 = s + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
};
/** progress 0..1 of time t in [t0, t0+d] */
export const prog = (t: number, t0: number, d: number, e: (x: number) => number = ident) => e(clamp((t - t0) / Math.max(d, 1e-6)));

export const lngToU = (lng: number) => (lng + 180) / 360;
export const latToV = (lat: number) => {
  const l = (clamp(lat, -85.05, 85.05) * Math.PI) / 180;
  return 0.5 - Math.log(Math.tan(Math.PI / 4 + l / 2)) / (2 * Math.PI);
};
export const uToLng = (u: number) => u * 360 - 180;
export const vToLat = (v: number) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * v))) * 180) / Math.PI;
/** metres per (tile) pixel */
export const mPerPx = (lat: number, z: number) => (156543.03392 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, z);

// ---------- polylines (in unit-mercator space) ----------
export type UV = [number, number];
export const toUV = (pts: LL[]): UV[] => pts.map(([la, lo]) => [lngToU(lo), latToV(la)]);

/** Catmull-Rom smoothing of lat/lng points */
export function smoothLL(pts: LL[], per = 10): LL[] {
  if (pts.length < 3) return pts;
  const out: LL[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
/** curved arc between two points (bulge = fraction of length, positive = left) */
export function arcLL(a: LL, b: LL, bulge = 0.25, n = 28): LL[] {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const dx = b[1] - a[1], dy = b[0] - a[0];
  const c: LL = [mx - dx * bulge, my + dy * bulge];
  const out: LL[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
  }
  return out;
}
/** offset a lat/lng polyline sideways by metres (left of travel direction = positive) */
export function offsetLL(pts: LL[], meters: number): LL[] {
  const lat0 = pts[0][0];
  const kx = 111320 * Math.cos((lat0 * Math.PI) / 180), ky = 110574;
  const xy = pts.map(([la, lo]) => [lo * kx, la * ky]);
  return xy.map((p, i) => {
    const a = xy[Math.max(0, i - 1)], b = xy[Math.min(xy.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    dx /= l; dy /= l;
    const nx = -dy, ny = dx; // left normal in (east,north) space
    return [(p[1] + ny * meters) / ky, (p[0] + nx * meters) / kx] as LL;
  });
}
export type Poly = {uv: UV[]; cum: number[]; len: number};
export function makePoly(pts: LL[]): Poly {
  const uv = toUV(pts);
  const cum = [0];
  for (let i = 1; i < uv.length; i++) cum.push(cum[i - 1] + Math.hypot(uv[i][0] - uv[i - 1][0], uv[i][1] - uv[i - 1][1]));
  return {uv, cum, len: cum[cum.length - 1] || 1e-9};
}
export function polyAt(p: Poly, s: number): UV {
  const d = clamp(s) * p.len;
  let i = 1;
  while (i < p.cum.length - 1 && p.cum[i] < d) i++;
  const seg = p.cum[i] - p.cum[i - 1] || 1e-9;
  const k = (d - p.cum[i - 1]) / seg;
  return [lerp(p.uv[i - 1][0], p.uv[i][0], k), lerp(p.uv[i - 1][1], p.uv[i][1], k)];
}
export const kmToLat = (km: number) => km / 110.574;
export const distKm = (a: LL, b: LL) => {
  const dy = (b[0] - a[0]) * 110.574, dx = (b[1] - a[1]) * 111.32 * Math.cos(((a[0] + b[0]) / 2 * Math.PI) / 180);
  return Math.hypot(dx, dy);
};
