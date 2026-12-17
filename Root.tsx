import React from 'react';
import {Composition} from 'remotion';
import {MapVideo} from './MapVideo';
import {DUR, FPS, H, W} from './config';

export const Root: React.FC = () => (
  <Composition
    id="HormuzMap"
    component={MapVideo}
    durationInFrames={Math.ceil(DUR * FPS)}
    fps={FPS}
    width={W}
    height={H}
  />
);
