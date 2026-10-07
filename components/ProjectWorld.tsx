'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Project } from '../lib/projects';

// These sculptures illustrate system architecture, never measured product data.
export default function ProjectWorld({ project, reduced }: { project: Project | null; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { size, invalidate } = useThree();
  const mobile = size.width < 700;
  const count = mobile ? 8 : 12;
  const connections = useMemo(() => {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i < count; i++) {
      const angle = i * Math.PI * 2 / count;
      points.push(new THREE.Vector3(0, .1, 0), new THREE.Vector3(Math.cos(angle) * 2.05, Math.sin(angle * 2) * .25, Math.sin(angle) * 2.05));
    }
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [count]);
  useEffect(() => () => connections.dispose(), [connections]);
  useEffect(() => { invalidate(); }, [project, reduced, invalidate]);
  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const amount = project ? 1 : .001;
    group.current.scale.setScalar(THREE.MathUtils.lerp(group.current.scale.x, amount, reduced ? 1 : 1 - Math.exp(-Math.min(delta, .1) * 2.2)));
    if (!reduced) group.current.rotation.y = clock.elapsedTime * .035;
  });
  const color = project?.color || '#d8f36a';
  const segments = mobile ? 32 : 64;
  return <group ref={group} scale={.001}>
    {project?.scene === 'signals' && <>
      <lineSegments geometry={connections}><lineBasicMaterial color={color} transparent opacity={.45} /></lineSegments>
      {Array.from({ length: count }, (_, i) => <mesh key={i} position={[Math.cos(i * Math.PI * 2 / count) * 2.05, Math.sin(i * Math.PI * 4 / count) * .25, Math.sin(i * Math.PI * 2 / count) * 2.05]}><octahedronGeometry args={[.065]} /><meshBasicMaterial color={color} /></mesh>)}
    </>}
    {project?.scene === 'orbits' && [0, 1, 2].map(i => <mesh key={i} rotation={[Math.PI / 2 + i * .3, 0, i * .7]}><torusGeometry args={[2 + i * .16, .018, 6, segments]} /><meshStandardMaterial color={color} metalness={.7} roughness={.3} emissive={color} emissiveIntensity={.2} /></mesh>)}
    {project?.scene === 'ledger' && Array.from({ length: mobile ? 8 : 12 }, (_, i) => <group key={i} position={[Math.cos(i * Math.PI * 2 / (mobile ? 8 : 12)) * 2.15, (i % 3 - 1) * .16, Math.sin(i * Math.PI * 2 / (mobile ? 8 : 12)) * 2.15]} rotation={[0, -i * Math.PI * 2 / (mobile ? 8 : 12), 0]}>
      <mesh><boxGeometry args={[.3, .5, .035]} /><meshStandardMaterial color={color} metalness={.65} roughness={.35} /></mesh>
      <mesh position={[0, -.15, .025]}><boxGeometry args={[.17, .012, .01]} /><meshBasicMaterial color="#e9ece2" /></mesh>
    </group>)}
    {project?.scene === 'ensemble' && [0, 1, 2].map(ring => <group key={ring} rotation={[ring * .4, 0, ring * .3]}>
      <mesh><torusGeometry args={[1.95 + ring * .18, .008, 4, segments]} /><meshBasicMaterial color={color} transparent opacity={.3} /></mesh>
      {Array.from({ length: count }, (_, i) => <mesh key={i} position={[Math.cos(i * Math.PI * 2 / count) * (1.95 + ring * .18), Math.sin(i * Math.PI * 2 / count) * (1.95 + ring * .18), 0]}><boxGeometry args={[.025, .16, .025]} /><meshBasicMaterial color={color} /></mesh>)}
    </group>)}
    {project?.scene === 'workflow' && Array.from({ length: 4 }, (_, i) => <group key={i} position={[0, (i - 1.5) * .55, 0]}>
      <mesh rotation={[Math.PI / 2, 0, Math.PI / 4]}><torusGeometry args={[1.8 + i * .1, .022, 4, 4]} /><meshStandardMaterial color={color} metalness={.65} roughness={.3} /></mesh>
      <mesh position={[1.35, 0, 1.35]}><octahedronGeometry args={[.08]} /><meshBasicMaterial color={color} /></mesh>
    </group>)}
    {project?.scene === 'frames' && Array.from({ length: 4 }, (_, i) => <mesh key={i} position={[0, 0, (i - 1.5) * .5]} rotation={[0, i * .09, .1]}><boxGeometry args={[4.4 - i * .2, 2.8 - i * .15, .012]} /><meshStandardMaterial color={color} transparent opacity={.18} side={THREE.DoubleSide} wireframe /></mesh>)}
  </group>;
}
