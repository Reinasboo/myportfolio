'use client';

import { Canvas, ThreeElements, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial, MeshTransmissionMaterial, RoundedBox, Sparkles, useFBO } from '@react-three/drei';
import { Bloom, EffectComposer, SMAA, Vignette } from '@react-three/postprocessing';
import { MutableRefObject, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Project } from '../lib/projects';
import { deviceOf, Fonts, paintLabel, paintScreen } from '../lib/paint';

export type HallSignal = { t: number; px: number; py: number };

const SCULPTURE_Z = -46;
const ACCENT = new THREE.Color('#4f6bff');
/* Glass lives on its own layer so the hall can be rendered once without it,
   and every case refracts that single shared image. */
const GLASS_LAYER = 1;

function GlassBuffer({ onTexture, scale }: { onTexture: (t: THREE.Texture) => void; scale: number }) {
  const { size, viewport, camera } = useThree();
  const fbo = useFBO(Math.round(size.width * viewport.dpr * scale), Math.round(size.height * viewport.dpr * scale), { samples: 0 });
  useEffect(() => { camera.layers.enable(GLASS_LAYER); onTexture(fbo.texture); }, [camera, fbo, onTexture]);
  useFrame(({ gl, scene }) => {
    camera.layers.disable(GLASS_LAYER);
    gl.setRenderTarget(fbo);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    camera.layers.enable(GLASS_LAYER);
  });
  return null;
}

export function exhibitLayout(i: number) {
  const side = i % 2 === 0 ? -1 : 1;
  return { side, x: side * 3.4, z: -5 - i * 5.4, rot: -side * 0.42 };
}

/* Camera keyframes: hero, one per exhibit, then the sculpture. */
function buildKeys(count: number, mobile: boolean) {
  const keys: { pos: THREE.Vector3; look: THREE.Vector3 }[] = [
    { pos: new THREE.Vector3(mobile ? 0 : 0.9, 2.45, mobile ? 9 : 3.6), look: new THREE.Vector3(mobile ? 0 : 0.2, 2.75, -9) },
  ];
  for (let i = 0; i < count; i++) {
    const { side, x, z, rot } = exhibitLayout(i);
    const dist = mobile ? 7.4 : 6.3;
    keys.push({
      pos: new THREE.Vector3(x + Math.sin(rot) * dist, mobile ? 2.6 : 2.3, z + 0.2 + Math.cos(rot) * dist),
      look: new THREE.Vector3(x - side * (mobile ? 0 : 1.7), mobile ? 2.4 : 2.25, z),
    });
  }
  keys.push({ pos: new THREE.Vector3(mobile ? 0 : 0.4, 2.7, SCULPTURE_Z + (mobile ? 14 : 12.5)), look: new THREE.Vector3(mobile ? 0 : -3.4, 4.5, SCULPTURE_Z) });
  return keys;
}

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function CameraRig({ signal, count, mobile, reduced }: { signal: MutableRefObject<HallSignal>; count: number; mobile: boolean; reduced: boolean }) {
  const keys = useMemo(() => buildKeys(count, mobile), [count, mobile]);
  const look = useRef(keys[0].look.clone());
  const target = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const { camera } = useThree();
  useEffect(() => { camera.position.copy(keys[0].pos); camera.lookAt(keys[0].look); }, [camera, keys]);
  useFrame((state, dt) => {
    const t = Math.min(keys.length - 1, Math.max(0, signal.current.t));
    const i = Math.min(keys.length - 2, Math.floor(t));
    const e = smooth(0.12, 0.88, t - i);
    target.lerpVectors(keys[i].pos, keys[i + 1].pos, e);
    targetLook.lerpVectors(keys[i].look, keys[i + 1].look, e);
    if (!reduced) {
      const time = state.clock.elapsedTime;
      target.x += signal.current.px * 0.35 + Math.sin(time * 0.3) * 0.05;
      target.y += signal.current.py * 0.18 + Math.sin(time * 0.4) * 0.03;
    }
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3.2);
    camera.position.lerp(target, k);
    look.current.lerp(targetLook, k);
    camera.lookAt(look.current);
  });
  return null;
}

const beamMaterial = (color: string, strength: number) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { uColor: { value: new THREE.Color(color) }, uStrength: { value: strength } },
  vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
    void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 uColor; uniform float uStrength; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
    void main(){ float edge=pow(abs(dot(vN,vV)),2.2); float fall=pow(vUv.y,1.6); gl_FragColor=vec4(uColor, edge*fall*uStrength); }`,
});

function Beam({ height, top, bottom, color = '#a9b8ff', strength = 0.22, ...props }: { height: number; top: number; bottom: number; color?: string; strength?: number } & ThreeElements['mesh']) {
  const mat = useMemo(() => beamMaterial(color, strength), [color, strength]);
  return <mesh {...props} material={mat} renderOrder={5}><cylinderGeometry args={[top, bottom, height, 48, 1, true]} /></mesh>;
}

function useCanvasTexture(paint: (c: HTMLCanvasElement) => void) {
  const gl = useThree(s => s.gl);
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    paint(c);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = gl.capabilities.getMaxAnisotropy();
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true;
    return t;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

function Vitrine({ project, index, fonts, onOpen, active, hd, buffer }: { project: Project; index: number; fonts: Fonts; onOpen: (i: number) => void; active: boolean; hd: boolean; buffer: THREE.Texture | null }) {
  const { x, z, rot } = exhibitLayout(index);
  const device = deviceOf(project);
  const screen = useCanvasTexture(c => paintScreen(c, project, fonts, hd ? 2 : 1.25));
  const label = useCanvasTexture(c => paintLabel(c, project, index, fonts, hd ? 2 : 1.25));
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.8, 3.3, 2)), []);
  const edgeMat = useRef<THREE.LineBasicMaterial>(null);
  const stripMat = useRef<THREE.MeshBasicMaterial>(null);
  const light = useRef<THREE.PointLight>(null);
  const device3d = useRef<THREE.Group>(null);
  const glass = useRef<THREE.Mesh>(null);
  useEffect(() => { glass.current?.layers.set(GLASS_LAYER); }, [buffer]);
  const [hover, setHover] = useState(false);
  const [sw, sh] = device === 'phone' ? [0.84, 1.68] : [1.92, 1.2];
  useFrame((state, dt) => {
    const lit = hover || active ? 1 : 0;
    const k = 1 - Math.exp(-dt * 5);
    if (edgeMat.current) edgeMat.current.color.lerp(new THREE.Color().copy(ACCENT).multiplyScalar(lit ? 2.6 : 1.1), k);
    if (stripMat.current) stripMat.current.color.lerp(new THREE.Color().copy(ACCENT).multiplyScalar(lit ? 5 : 2.4), k);
    if (light.current) light.current.intensity = THREE.MathUtils.lerp(light.current.intensity, lit ? 14 : 6, k);
    if (device3d.current) device3d.current.position.y = (device === 'phone' ? 1.95 : 1.75) + Math.sin(state.clock.elapsedTime * 0.8 + index) * 0.03;
  });
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}
      onPointerOver={e => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }}
      onClick={e => { e.stopPropagation(); onOpen(index); }}>
      {/* plinth */}
      <mesh position={[0, 0.3, 0]}><boxGeometry args={[3, 0.6, 2.2]} /><meshStandardMaterial color="#05060d" roughness={0.3} metalness={0.7} envMapIntensity={0.4} /></mesh>
      <mesh position={[0, 0.03, 1.11]}><boxGeometry args={[3, 0.025, 0.02]} /><meshBasicMaterial ref={stripMat} color={ACCENT} toneMapped={false} /></mesh>
      <mesh position={[0, 0.62, 0]}><boxGeometry args={[2.86, 0.04, 2.06]} /><meshStandardMaterial color="#05060d" roughness={0.35} metalness={0.6} envMapIntensity={0.25} /></mesh>
      {/* glass case */}
      {buffer ? (
        <mesh ref={glass} position={[0, 2.29, 0]}>
          <boxGeometry args={[2.8, 3.3, 2]} />
          <MeshTransmissionMaterial buffer={buffer} transmission={1} samples={4} thickness={0.22} ior={1.46} roughness={0.015}
            chromaticAberration={0.07} anisotropicBlur={0.04} distortion={0.06} distortionScale={0.35} temporalDistortion={0}
            clearcoat={1} clearcoatRoughness={0} color="#f0f3ff" attenuationColor="#a9b9ff" attenuationDistance={5}
            envMapIntensity={1.25} specularIntensity={1} />
        </mesh>
      ) : (
        <mesh position={[0, 2.29, 0]} renderOrder={1}>
          <boxGeometry args={[2.8, 3.3, 2]} />
          <meshPhysicalMaterial color="#c8d2ff" transparent opacity={0.06} roughness={0.05} specularIntensity={0.6} envMapIntensity={1.6} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
      <lineSegments geometry={edges} position={[0, 2.29, 0]}><lineBasicMaterial ref={edgeMat} color={ACCENT} toneMapped={false} transparent opacity={0.7} /></lineSegments>
      {/* brushed metal rails where the glass meets plinth and lid */}
      {[0.665, 3.93].map(y => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[2.86, 0.05, 2.06]} /><meshStandardMaterial color="#1a1d2a" metalness={1} roughness={0.28} envMapIntensity={1.2} /></mesh>)}
      {/* device */}
      <group ref={device3d} position={[device === 'phone' ? 0.15 : 0.1, 1.75, 0.05]} rotation={[-0.06, device === 'phone' ? -0.12 : 0, 0]}>
        <RoundedBox args={[sw + 0.09, sh + 0.09, 0.07]} radius={device === 'phone' ? 0.07 : 0.03} smoothness={4}>
          <meshStandardMaterial color="#090b14" metalness={0.85} roughness={0.25} />
        </RoundedBox>
        <mesh position={[0, 0, 0.037]}><planeGeometry args={[sw, sh]} /><meshBasicMaterial map={screen} toneMapped={false} color="#e4e7ff" /></mesh>
      </group>
      {/* label suspended inside the glass */}
      <mesh position={[-0.42, 3.38, 0.75]} renderOrder={3}><planeGeometry args={[1.85, 1.01]} /><meshBasicMaterial map={label} transparent depthWrite={false} toneMapped={false} /></mesh>
      {/* raw-material artifact */}
      <mesh position={[device === 'phone' ? -0.85 : 0.95, 0.95, 0.45]} rotation={[0.4, index, 0.2]}>
        <dodecahedronGeometry args={[0.3, 0]} /><meshStandardMaterial color="#9aa0b4" metalness={1} roughness={0.32} flatShading />
      </mesh>
      <pointLight ref={light} position={[0, 2.2, -0.7]} color="#6f86ff" intensity={9} distance={4} decay={1.6} />
      <Beam height={9.4} top={0.12} bottom={1.5} position={[0, 8.0, 0.2]} strength={0.09} />
    </group>
  );
}

function Sculpture({ reduced }: { reduced: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const spot = useRef<THREE.SpotLight>(null);
  useEffect(() => { if (spot.current) { spot.current.target.position.set(0, 0, SCULPTURE_Z); spot.current.target.updateMatrixWorld(); } }, []);
  useFrame((_, dt) => { if (ref.current && !reduced) ref.current.rotation.y += dt * 0.12; });
  return (
    <group position={[0, 0, SCULPTURE_Z]}>
      <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[3, 3.1, 0.7, 96]} /><meshStandardMaterial color="#06070d" roughness={0.25} metalness={0.8} /></mesh>
      <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[3.12, 0.025, 8, 160]} /><meshBasicMaterial color={new THREE.Color('#ffd9a8').multiplyScalar(3)} toneMapped={false} /></mesh>
      <mesh ref={ref} position={[0, 4.6, 0]} scale={[0.95, 1.85, 0.95]}>
        <torusKnotGeometry args={[1.25, 0.34, 480, 64, 2, 3]} />
        <meshPhysicalMaterial color="#d2d8ea" metalness={1} roughness={0.1} clearcoat={1} clearcoatRoughness={0.08} envMapIntensity={3.2} />
      </mesh>
      <mesh position={[0, 12.9, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[3.4, 0.08, 12, 160]} /><meshBasicMaterial color={new THREE.Color('#fff2e0').multiplyScalar(4)} toneMapped={false} /></mesh>
      <mesh position={[0, 12.95, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[3.4, 64]} /><meshBasicMaterial color={new THREE.Color('#f3f5ff').multiplyScalar(1.6)} toneMapped={false} side={THREE.DoubleSide} /></mesh>
      <Beam height={12.6} top={3.3} bottom={3.6} position={[0, 6.6, 0]} color="#fff1dc" strength={0.07} />
      <spotLight position={[0, 12.5, 0]} angle={0.42} penumbra={0.7} intensity={260} distance={22} decay={1.4} color="#fff3e6" ref={spot} />
    </group>
  );
}

function Rings({ reduced }: { reduced: boolean }) {
  const a = useRef<THREE.Mesh>(null); const b = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    const t = reduced ? 0 : s.clock.elapsedTime;
    if (a.current) a.current.rotation.set(1.1 + Math.sin(t * 0.3) * 0.2, t * 0.25, 0.4);
    if (b.current) b.current.rotation.set(0.3, -t * 0.18, 1.2 + Math.cos(t * 0.25) * 0.2);
  });
  const mat = <meshPhysicalMaterial color="#c9d0e6" metalness={1} roughness={0.12} clearcoat={1} envMapIntensity={2.4} />;
  return (
    <group position={[5.2, 6.6, -4]}>
      <mesh ref={a}><torusGeometry args={[1.0, 0.07, 24, 120]} />{mat}</mesh>
      <mesh ref={b}><torusGeometry args={[0.72, 0.05, 24, 120]} />{mat}</mesh>
      <mesh><sphereGeometry args={[0.22, 48, 48]} />{mat}</mesh>
      <mesh position={[0, 3.4, 0]}><cylinderGeometry args={[0.006, 0.006, 6.4]} /><meshBasicMaterial color="#2a2f44" /></mesh>
    </group>
  );
}

function Visitor() {
  const m = <meshBasicMaterial color="#010103" />;
  return (
    <group position={[0.9, 0, -4.2]} rotation={[0, 0.25, 0]}>
      <mesh position={[-0.09, 0.42, 0]}><capsuleGeometry args={[0.068, 0.7, 6, 12]} />{m}</mesh>
      <mesh position={[0.09, 0.42, 0.05]} rotation={[-0.08, 0, 0]}><capsuleGeometry args={[0.068, 0.7, 6, 12]} />{m}</mesh>
      <mesh position={[0, 1.18, 0]}><cylinderGeometry args={[0.2, 0.27, 0.95, 20]} />{m}</mesh>
      <mesh position={[0, 1.6, 0]} scale={[1.25, 0.5, 0.85]}><sphereGeometry args={[0.19, 20, 16]} />{m}</mesh>
      <mesh position={[0.25, 1.22, 0.02]} rotation={[0, 0, 0.1]}><capsuleGeometry args={[0.055, 0.6, 6, 12]} />{m}</mesh>
      <mesh position={[-0.25, 1.22, 0.02]} rotation={[0, 0, -0.1]}><capsuleGeometry args={[0.055, 0.6, 6, 12]} />{m}</mesh>
      <mesh position={[0, 1.82, 0]} scale={[0.9, 1.08, 0.95]}><sphereGeometry args={[0.12, 24, 24]} />{m}</mesh>
      <mesh position={[0, 1.66, 0.06]}><cylinderGeometry args={[0.13, 0.1, 0.3, 16]} />{m}</mesh>
      <mesh position={[-0.27, 0.95, 0.04]}><boxGeometry args={[0.09, 0.38, 0.3]} />{m}</mesh>
    </group>
  );
}

function Architecture({ mobile }: { mobile: boolean }) {
  const pillars = useMemo(() => { const out: number[] = []; for (let z = 4; z >= -54; z -= 7) out.push(z); return out; }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -24]}>
        <planeGeometry args={[40, 90]} />
        {mobile
          ? <meshStandardMaterial color="#020309" roughness={0.45} metalness={0.3} envMapIntensity={0.04} />
          : <MeshReflectorMaterial blur={[160, 40]} resolution={1024} mixBlur={0.55} mixStrength={42} roughness={0.55} depthScale={1.2} minDepthThreshold={0.35} maxDepthThreshold={1.4} color="#06070f" metalness={0.7} mirror={0.85} />}
      </mesh>
      {pillars.map(z => [-1, 1].map(s => (
        <group key={`${z}${s}`}>
          <mesh position={[s * 9.5, 7, z]}><boxGeometry args={[1.5, 14, 1.5]} /><meshStandardMaterial color="#080a12" roughness={0.6} metalness={0.4} /></mesh>
          <mesh position={[s * 8.74, 3.2, z]}><boxGeometry args={[0.02, 6.4, 0.06]} /><meshBasicMaterial color={new THREE.Color('#e6c9a0').multiplyScalar(1.4)} toneMapped={false} /></mesh>
        </group>
      )))}
      {[-1, 1].map(s => <mesh key={s} position={[s * 11, 7, -24]} rotation={[0, -s * Math.PI / 2, 0]}><planeGeometry args={[96, 14]} /><meshStandardMaterial color="#06070d" roughness={0.9} /></mesh>)}
      <mesh position={[0, 14, -24]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[40, 90]} /><meshStandardMaterial color="#040509" /></mesh>
      {[-4.5, 4.5].map(x => <mesh key={x} position={[x, 13.9, -22]}><boxGeometry args={[0.08, 0.02, 60]} /><meshBasicMaterial color={new THREE.Color('#9fb0ff').multiplyScalar(0.9)} toneMapped={false} /></mesh>)}
      {/* far wall with doorways of cold light */}
      <mesh position={[0, 7, -56]}><planeGeometry args={[40, 14]} /><meshStandardMaterial color="#05060b" /></mesh>
      {[-6.5, 6.5].map(x => <mesh key={x} position={[x, 3.6, -55.9]}><planeGeometry args={[2.8, 7.2]} /><meshBasicMaterial color="#121c44" /></mesh>)}
      {/* side alcove windows */}
      {[-22, -36].map(z => <mesh key={z} position={[-10.98, 4, z]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[4, 6]} /><meshBasicMaterial color="#0d1536" /></mesh>)}
    </group>
  );
}

function Scene({ projects, fonts, signal, onOpen, active, mobile, reduced, onReady }: HallProps & { mobile: boolean }) {
  const ready = useRef(false);
  const [buffer, setBuffer] = useState<THREE.Texture | null>(null);
  useFrame(() => { if (!ready.current) { ready.current = true; requestAnimationFrame(onReady); } });
  return (
    <>
      <color attach="background" args={['#030409']} />
      <fog attach="fog" args={['#030409', 12, mobile ? 50 : 60]} />
      <ambientLight intensity={0.08} color="#7f8fd6" />
      <hemisphereLight args={['#2a3780', '#000000', 0.18]} />
      <directionalLight position={[4, 12, 6]} intensity={0.4} color="#c9d3ff" />
      <Environment resolution={mobile ? 64 : 256} frames={1}>
        <color attach="background" args={['#02030a']} />
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 8, -2]} rotation-x={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={4} color="#4f6bff" position={[-6, 2, 0]} rotation-y={Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={2} color="#8ea0ff" position={[6, 3, -2]} rotation-y={-Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="ring" intensity={1.4} color="#ffe6c8" position={[0, 6, 6]} scale={3} />
        <Lightformer form="rect" intensity={0.55} color="#c8d0ff" position={[0, 2, 8]} scale={[14, 3, 1]} />
        <Lightformer form="rect" intensity={0.45} color="#ffffff" position={[0, 2, -8]} rotation-y={Math.PI} scale={[14, 3, 1]} />
        <Lightformer form="circle" intensity={2.5} color="#ffffff" position={[0, 10, 0]} rotation-x={Math.PI / 2} scale={4} />
      </Environment>
      <GlassBuffer onTexture={setBuffer} scale={mobile ? 0.6 : 1} />
      <CameraRig signal={signal} count={projects.length} mobile={mobile} reduced={reduced} />
      <Architecture mobile={mobile} />
      {projects.map((p, i) => <Vitrine key={p.id} project={p} index={i} fonts={fonts} onOpen={onOpen} active={active === i + 1} hd={!mobile} buffer={buffer} />)}
      <Sculpture reduced={reduced} />
      <Rings reduced={reduced} />
      <Visitor />
      {!reduced && <Sparkles count={mobile ? 60 : 160} scale={[18, 11, 56]} position={[0, 5.5, -22]} size={2.2} speed={0.18} opacity={0.45} color="#a9b8ff" />}
      {!mobile && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.9} luminanceThreshold={1.05} luminanceSmoothing={0.15} radius={0.7} />
          <Vignette offset={0.22} darkness={0.82} />
          <SMAA />
        </EffectComposer>
      )}
    </>
  );
}

type HallProps = {
  projects: Project[]; fonts: Fonts; signal: MutableRefObject<HallSignal>; onOpen: (i: number) => void;
  active: number; reduced: boolean; paused: boolean; onReady: () => void;
};

export default function Hall(props: HallProps) {
  const [mobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 760px), (pointer: coarse)').matches);
  return (
    <Canvas
      dpr={mobile ? [1, 2] : [1, 2]}
      frameloop={props.paused ? 'never' : 'always'}
      camera={{ fov: mobile ? 62 : 42, near: 0.1, far: 120, position: [0, 2.4, 8.5] }}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
    >
      <Scene {...props} mobile={mobile} />
    </Canvas>
  );
}
