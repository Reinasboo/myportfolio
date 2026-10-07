'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { allProjects, projects } from '../lib/projects';
import CameraRig from './CameraRig';
import ProjectWorld from './ProjectWorld';

type Props = { selected: number; chapter: number; reduced: boolean; intro: boolean; visible: boolean; onSelect: (index: number) => void; onReady: () => void };

function Sculpture({ selected, chapter, reduced, onSelect, onReady }: Props) {
  const group = useRef<THREE.Group>(null);
  const layers = useRef<(THREE.Group | null)[]>([]);
  const { pointer, invalidate, size } = useThree();
  const mobile = size.width < 700;
  const center = (projects.length - 1) / 2;
  const spacing = 2.1 / Math.max(1, projects.length - 1);
  const drag = useRef({ active: false, x: 0, rotation: 0 });
  const [hovered, setHovered] = useState(-1);
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    const r = 1.58;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    const hole = new THREE.Path(); hole.absarc(0, 0, .7, 0, Math.PI * 2, true); s.holes.push(hole);
    return s;
  }, []);
  useEffect(() => { onReady(); }, [onReady]);
  useEffect(() => {
    const down = (e: PointerEvent) => { if ((e.target as HTMLElement).tagName === 'CANVAS') drag.current = { ...drag.current, active: true, x: e.clientX }; };
    const move = (e: PointerEvent) => { if (drag.current.active) { drag.current.rotation += (e.clientX - drag.current.x) * .006; drag.current.x = e.clientX; invalidate(); } };
    const up = () => { drag.current.active = false; };
    window.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    return () => { window.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
  }, [invalidate]);
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const smooth = 1 - Math.exp(-delta * 3);
    if (group.current) {
      const target = drag.current.rotation + (reduced ? .25 : Math.sin(t * .09) * .16 + pointer.x * .12);
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, target + chapter * .55, smooth);
      group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, -.15 + (reduced ? 0 : pointer.y * .035), smooth);
    }
    layers.current.forEach((layer, i) => {
      if (!layer) return;
      const active = selected === i;
      layer.position.y = THREE.MathUtils.lerp(layer.position.y, (i - center) * spacing * (selected >= 0 ? 1.3 : 1) + (active ? .17 : 0), reduced ? 1 : smooth);
      layer.rotation.y = THREE.MathUtils.lerp(layer.rotation.y, (i % 2 ? -.12 : .12) + (active ? .27 : 0), smooth);
    });
  });
  return <group ref={group} rotation={[.12, .25, -.15]}>
    <mesh position={[0, -1.52, 0]}><cylinderGeometry args={[1.45, 1.65, .12, 6]} /><meshStandardMaterial color="#181c1c" metalness={.9} roughness={.32} /></mesh>
    <mesh><cylinderGeometry args={[.19, .19, 3.3, 32]} /><meshStandardMaterial color="#adbaa7" metalness={1} roughness={.22} /></mesh>
    {projects.map((project, i) => <group key={project.id} ref={el => { layers.current[i] = el; }} position={[0, (i - center) * spacing, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} onClick={e => { e.stopPropagation(); onSelect(i); }} onPointerOver={() => setHovered(i)} onPointerOut={() => setHovered(-1)}>
        <extrudeGeometry args={[shape, { depth: .17, bevelEnabled: true, bevelThickness: .055, bevelSize: .045, bevelSegments: mobile ? 1 : 3, steps: 1, curveSegments: mobile ? 12 : 32 }]} />
        <meshStandardMaterial color={hovered === i || selected === i ? '#52634a' : '#353e35'} metalness={.92} roughness={.25} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -.085, 0]}><torusGeometry args={[.73, .013, mobile ? 4 : 8, mobile ? 32 : 64]} /><meshBasicMaterial color={project.color} /></mesh>
      {Array.from({ length: 6 }, (_, n) => <mesh key={n} position={[Math.cos(n * Math.PI / 3) * 1.38, -.08, Math.sin(n * Math.PI / 3) * 1.38]} rotation={[0, -n * Math.PI / 3, 0]}>
        <boxGeometry args={[.075, .025, .5]} /><meshBasicMaterial color={selected === i || selected === -1 ? project.color : '#525b4a'} />
      </mesh>)}
    </group>)}
    <mesh position={[0, 1.5, 0]}><cylinderGeometry args={[.29, .29, .15, 32]} /><meshStandardMaterial color="#b7c69b" metalness={1} roughness={.2} /></mesh>
  </group>;
}

export default function Assembly(props: Props) {
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 700px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)');
    const sync = () => setMobile(query.matches);
    sync(); query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  return <Canvas aria-label={`Interactive layered assembly representing ${projects.length} featured projects`} dpr={mobile ? 1 : [1, 1.5]} camera={{ position: [2.5, 1.4, 5.9], fov: 37 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} frameloop={!props.visible ? 'never' : props.reduced ? 'demand' : 'always'} fallback={<p>The 3D scene is unavailable. All projects are available below.</p>}>
    <ambientLight intensity={.55} />
    <directionalLight position={[-3, 5, 3]} intensity={4} color="#e2edcc" />
    <directionalLight position={[4, 2, -2]} intensity={5} color="#b4bce0" />
    <pointLight position={[0, -2, 2]} intensity={10} color="#d8f36a" />
    <Environment resolution={mobile ? 64 : 128}><Lightformer intensity={3} position={[0, 5, -4]} scale={[10, 4, 1]} /><Lightformer intensity={2} position={[-5, 1, 2]} rotation={[0, Math.PI / 2, 0]} scale={[5, 5, 1]} /><Lightformer intensity={3} color="#d8f36a" position={[3, -2, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[4, 2, 1]} /></Environment>
    <Sculpture {...props} />
    <ProjectWorld project={props.selected >= 0 ? allProjects[props.selected] : null} reduced={props.reduced} />
    <CameraRig chapter={props.chapter} selected={props.selected} reduced={props.reduced} intro={props.intro} />
  </Canvas>;
}
