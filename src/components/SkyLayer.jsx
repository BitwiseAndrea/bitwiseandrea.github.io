// SkyLayer.jsx
// -----------------------------------------------------------------------------
// Fixed-position sky that morphs through every keyframe of the page: the
// keyframe skies on either side of the scroll position, crossfaded
// (lib/crossfade.js). A full-screen gradient recoloured every tick repaints
// the whole viewport every frame, which shows up as blocky tiles mid-scroll.

import React, { useEffect, useRef } from 'react';
import { subscribe } from '../lib/scrollState.js';
import { crossfade } from '../lib/crossfade.js';

const gradient = ([top, mid, bot]) => `linear-gradient(180deg, ${top} 0%, ${mid} 55%, ${bot} 100%)`;

export default function SkyLayer() {
  const aRef = useRef(null);
  const bRef = useRef(null);

  useEffect(() => {
    if (!aRef.current || !bRef.current) return undefined;
    const show = crossfade(aRef.current, bRef.current);
    return subscribe(({ plan }) => show(gradient(plan.skyFrom), gradient(plan.skyTo), plan.skyT));
  }, []);

  return (
    <div className="layer sky-layer" aria-hidden="true">
      <div ref={aRef} className="sky-layer__sky" />
      <div ref={bRef} className="sky-layer__sky" />
    </div>
  );
}
