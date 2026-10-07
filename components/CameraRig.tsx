'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';

export default function CameraRig({ chapter, selected, reduced, intro }: { chapter: number; selected: number; reduced: boolean; intro: boolean }) {
  const target = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }, delta) => {
    const focus = selected >= 0;
    const mobile = size.width < 700;
    target.set(intro ? 2.5 : focus ? 1.2 : mobile ? 0 : -.4, intro ? 1.4 : chapter === 3 ? 3.2 : 2.6, intro ? 5.9 : focus ? 6.3 : 7.8);
    camera.position.lerp(target, reduced ? 1 : 1 - Math.exp(-Math.min(delta, .1) * 2));
    look.set(0, focus ? .15 : .1, 0);
    camera.lookAt(look);
  });
  return null;
}
