'use client';

import { useEffect, useRef } from 'react';
import type { Project } from '../lib/projects';
import { deviceOf, loadFonts, paintScreen } from '../lib/paint';

/* A card-sized render of the same UI shown on the in-hall screen. */
export default function Thumb({ project, scale = 1 }: { project: Project; scale?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    loadFonts().then(f => { if (live && ref.current) paintScreen(ref.current, project, f, scale * Math.min(2, window.devicePixelRatio || 1)); });
    return () => { live = false; };
  }, [project, scale]);
  return <div className={`thumb thumb-${deviceOf(project)}`} aria-hidden="true"><canvas ref={ref} /></div>;
}
