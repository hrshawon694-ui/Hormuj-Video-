import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BaseMap, camAt, GeoCtx, makeMap, MapCtx, Preload, TiltBox, Upright} from './map';
import {buildLod, decodeTopo, Geo} from './geo';
import {DUR, END, H, Item, ITEMS, KEYS, LEAD, W} from './config';
import {C} from './design';
import * as O from './overlays';
import * as U from './ui';
import c110 from 'world-atlas/countries-110m.json';
import c50 from 'world-atlas/countries-50m.json';
import c10 from 'world-atlas/countries-10m.json';

export const loadGeo = (a: any, b: any, c: any): Geo => ({lods: [buildLod(decodeTopo(a)), buildLod(decodeTopo(b)), buildLod(decodeTopo(c))]});

// ---------------- sound effects (generated files in public/sfx) ----------------
const SFX_LEN: Record<string, number> = {whoosh: 0.7, swish: 0.35, click: 0.12, pop: 0.3, tick: 0.06, boom: 1.6, hit: 0.9, page: 0.5, glitch: 0.35, riser: 1.6, ping: 1.2, whistle: 1.6, lock: 0.5, coin: 0.9, qblip: 0.35, alarm: 0.9, stinger: 1.0, success: 0.6, drone: 8};
type Fx = {t: number; f: string; v: number};
function buildSfx(): Fx[] {
  const o: Fx[] = [{t: 0, f: 'riser', v: 0.3}, {t: 1.6, f: 'whoosh', v: 0.3}, {t: END.t, f: 'stinger', v: 0.35}];
  for (let t = 0; t < DUR; t += 8) o.push({t, f: 'drone', v: 0.05});
  KEYS.forEach((k, i) => { if (k.fly && i > 0) o.push({t: KEYS[i - 1].t, f: 'whoosh', v: 0.28}); });
  ITEMS.forEach((it) => {
    const t0 = Math.max(0, it.t - LEAD);
    const add = (dt: number, f: string, v = 0.25) => o.push({t: t0 + dt, f, v});
    switch (it.k) {
      case 'hl': if (it.mode === 'L2') { add(0, 'glitch', 0.22); add(0.1, 'pop', 0.22); } else { add(0, 'swish', 0.25); add(1.3, 'ping', 0.2); } break;
      case 'pin': add(0, 'pop'); break;
      case 'route': add(0, 'whoosh', 0.2); break;
      case 'icon': add(0, it.icon === 'mine' ? 'click' : it.icon === 'coin' ? 'coin' : 'pop'); if (it.icon === 'lock') add(0.3, 'lock', 0.3); break;
      case 'q': for (let i = 0; i < (it.n ?? 4); i++) add(i * (it.n === 1 ? 0 : 0.28), 'qblip', 0.22); break;
      case 'counter': for (let i = 0; i < 5; i++) add(0.1 + i * 0.2, 'tick', 0.18); add(0.1 + (it.dur ?? 1.2), 'ping', 0.2); break;
      case 'kw': add(0, it.icon === 'coin' ? 'coin' : 'swish'); break;
      case 'date': add(0, 'click', 0.2); break;
      case 'cal': add(0, 'swish'); add(0.35, 'page', 0.3); break;
      case 'card': case 'vs': case 'chart': case 'tag': case 'measure': case 'gt': add(0, 'swish', 0.22); break;
      case 'barrier': add(0, 'alarm', 0.15); if (it.lock) add(0.4, 'lock', 0.3); break;
      case 'attack': add(0, 'whistle', 0.25); add(it.flight, 'boom', 0.4); break;
      case 'boom': add(0.2, 'boom', 0.35); break;
      case 'claim': case 'arrowIn': add(0, 'whoosh', 0.2); break;
      case 'title': add(0, 'hit', 0.3); break;
      case 'bridges': for (let i = 0; i < it.n; i++) add(i * 0.35, 'click', 0.2); break;
    }
  });
  return o;
}
const SFX = buildSfx();

const shakeAt = (t: number): [number, number] => {
  let a = 0;
  for (const it of ITEMS) {
    const li = it.k === 'attack' ? t - (Math.max(0, it.t - LEAD) + it.flight) : it.k === 'boom' ? t - Math.max(0, it.t - LEAD) : -1;
    if (li >= 0 && li < 0.2) a = Math.max(a, 14 * (1 - li / 0.2));
  }
  return [Math.sin(t * 190) * a, Math.cos(t * 170) * a];
};

export const MapVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const geo = useMemo(() => loadGeo(c110, c50, c10), []);
  const m = makeMap(camAt(KEYS, t), t, frame, fps, W, H);
  const [sx, sy] = shakeAt(t);
  const gr = (it: Item, i: number): React.ReactNode => {
    switch (it.k) {
      case 'hl': return <O.HLGround key={i} it={it} />;
      case 'pin': return <O.PinGround key={i} it={it} />;
      case 'route': return <O.RouteGround key={i} it={it} idx={i} />;
      case 'measure': return <O.MeasureGround key={i} it={it} />;
      case 'bandmark': return <O.BandGround key={i} it={it} />;
      case 'barrier': return <O.BarrierGround key={i} it={it} />;
      case 'attack': return <O.AttackGround key={i} it={it} />;
      case 'claim': return <O.ClaimGround key={i} it={it} />;
      case 'gt': return <O.GroundText key={i} it={it} />;
      case 'bridges': return <O.BridgesGround key={i} it={it} />;
      default: return null;
    }
  };
  const up = (it: Item, i: number): React.ReactNode => {
    switch (it.k) {
      case 'hl': return <O.HLLabel key={i} it={it} />;
      case 'pin': return <O.PinUpright key={i} it={it} />;
      case 'route': return <O.RouteUpright key={i} it={it} />;
      case 'ships': return <O.ShipsUpright key={i} it={it} />;
      case 'icon': return <O.IconUpright key={i} it={it} />;
      case 'q': return <O.QUpright key={i} it={it} />;
      case 'measure': return <O.MeasureUpright key={i} it={it} />;
      case 'bandmark': return <O.BandUpright key={i} it={it} />;
      case 'barrier': return <O.BarrierUpright key={i} it={it} />;
      case 'attack': return <O.AttackUpright key={i} it={it} />;
      case 'boom': return <O.BoomUpright key={i} it={it} />;
      case 'claim': return <O.ClaimUpright key={i} it={it} />;
      case 'arrowIn': return <O.ArrowIn key={i} it={it} />;
      case 'tag': return <O.TagUpright key={i} it={it} />;
      default: return null;
    }
  };
  const ui = (it: Item, i: number): React.ReactNode => {
    switch (it.k) {
      case 'counter': return <U.CounterUI key={i} it={it} />;
      case 'kw': return <U.KwUI key={i} it={it} />;
      case 'date': return <U.DateUI key={i} it={it} />;
      case 'cal': return <U.CalUI key={i} it={it} />;
      case 'card': return <U.CardUI key={i} it={it} />;
      case 'vs': return <U.VsUI key={i} it={it} />;
      case 'chart': return <U.ChartUI key={i} it={it} />;
      case 'title': return <U.TitleUI key={i} it={it} />;
      default: return null;
    }
  };
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <Preload />
      <MapCtx.Provider value={m}>
        <GeoCtx.Provider value={geo}>
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `translate(${sx}px, ${sy}px)`}}>
            <TiltBox style={{filter: 'brightness(0.85) contrast(1.08) saturate(0.9)'}}><BaseMap geo={geo} /></TiltBox>
            <TiltBox>{ITEMS.map(gr)}</TiltBox>
            <Upright>{ITEMS.map(up)}</Upright>
          </div>
          <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at center, rgba(7,18,31,0) 55%, rgba(7,18,31,0.35) 100%)'}} />
          {ITEMS.map(ui)}
          <U.EndUI />
          <U.CreditUI />
          <div style={{position: 'absolute', inset: 0, background: '#000', opacity: Math.max(0, (t - (DUR - 0.4)) / 0.4), pointerEvents: 'none'}} />
        </GeoCtx.Provider>
      </MapCtx.Provider>
      <Audio src={staticFile('audio/voice.mp3')} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.round(s.t * fps)} durationInFrames={Math.ceil(SFX_LEN[s.f] * fps) + 2}>
          <Audio src={staticFile(`sfx/${s.f}.wav`)} volume={s.v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
