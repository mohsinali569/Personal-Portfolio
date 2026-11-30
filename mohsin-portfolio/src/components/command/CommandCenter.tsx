"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Edges, Grid, Html, Line, MeshReflectorMaterial, OrbitControls, Sparkles, Stars } from "@react-three/drei";
import { Bloom, ChromaticAberration, EffectComposer, Vignette } from "@react-three/postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { PANELS, type PanelId } from "@/lib/panels";
import { useSceneColors, type SceneColors } from "@/hooks/useThemeColors";
import { PX_PER_UNIT, SCREEN_H, SCREEN_W, layoutFor, type SceneLayout, type Vec3 } from "./layout";
import ScreenContent from "./ScreenContent";
import Hud from "./Hud";
import styles from "./command.module.css";

interface Props {
  onOpen: (id: PanelId) => void;
  onOrb: () => void;
  speaking: boolean;
  caseLogCount: number;
}

const CODES: Record<PanelId, string> = {
  about: "SCR-01",
  skills: "SCR-02",
  experience: "SCR-03",
  contact: "SCR-04",
};

/** The 3D "Ops Command Center": an energy core on a reactor platform, ringed by holo-screens. */
export default function CommandCenter({ onOpen, onOrb, speaking, caseLogCount }: Props) {
  const colors = useSceneColors();
  const [scan, setScan] = useState(false);
  const [motion, setMotion] = useState(true);
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    setMotion(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  return (
    <div className={`${styles.stage} ${scan ? styles.scanning : ""}`}>
      <Canvas
        className={styles.canvas}
        dpr={[1, 1.75]}
        gl={{ antialias: false, powerPreference: "high-performance" }}
        camera={{ position: [0, 3, 16], fov: 45, near: 0.1, far: 120 }}
        aria-hidden="true"
      >
        <Scene colors={colors} scan={scan} motion={motion} touch={touch} speaking={speaking} onOpen={onOpen} onOrb={onOrb} />
      </Canvas>
      <Hud
        scan={scan}
        onToggleScan={() => setScan((s) => !s)}
        onOpen={onOpen}
        onOrb={onOrb}
        speaking={speaking}
        caseLogCount={caseLogCount}
      />
    </div>
  );
}

interface SceneProps {
  colors: SceneColors;
  scan: boolean;
  motion: boolean;
  touch: boolean;
  speaking: boolean;
  onOpen: (id: PanelId) => void;
  onOrb: () => void;
}

function Scene({ colors, scan, motion, touch, speaking, onOpen, onOrb }: SceneProps) {
  const { size, camera } = useThree();
  const layout = useMemo(() => layoutFor(size.width / Math.max(size.height, 1)), [size.width, size.height]);
  const intro = useRef(motion ? 0 : 1);
  const caOffset = useMemo(() => new THREE.Vector2(0.0007, 0.0009), []);

  // Snap to the layout's camera when the layout changes (e.g. rotating a phone).
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = layout.fov;
    cam.updateProjectionMatrix();
    if (intro.current >= 1) cam.position.set(...layout.camera);
  }, [camera, layout]);

  // Fly-in: glide from far above to the resting camera position.
  useFrame((_, dt) => {
    if (intro.current >= 1) return;
    intro.current = Math.min(1, intro.current + dt / 2.4);
    const e = 1 - Math.pow(1 - intro.current, 3);
    const [x, y, z] = layout.camera;
    camera.position.set(x, y + (1 - e) * 4.5, z + (1 - e) * 9);
  });

  const floorY = layout.floorY;

  return (
    <>
      <color attach="background" args={[colors.space]} />
      <fog attach="fog" args={[colors.space, 16, 42]} />
      <ambientLight intensity={0.25} />
      <pointLight position={[layout.orb[0], layout.orb[1], layout.orb[2] + 0.5]} intensity={30} distance={14} color={colors.neon} />
      <directionalLight position={[-6, 10, 4]} intensity={0.35} color="#9fb7ff" />

      <Stars radius={60} depth={40} count={touch ? 1200 : 2600} factor={3.2} saturation={0} fade speed={motion ? 0.5 : 0} />

      <Floor floorY={floorY} colors={colors} scan={scan} touch={touch} />

      <Sparkles
        count={touch ? 60 : 110}
        scale={[18, 8, 12]}
        position={[0, floorY + 4, -1]}
        size={2.6}
        speed={motion ? 0.35 : 0}
        opacity={0.9}
        color={colors.neon}
      />

      <Reactor layout={layout} colors={colors} scan={scan} motion={motion} speaking={speaking} onOrb={onOrb} floorY={floorY} />

      {layout.screens.map((slot, i) => (
        <HoloScreen
          key={slot.id}
          id={slot.id}
          code={CODES[slot.id]}
          title={PANELS.find((p) => p.id === slot.id)?.object ?? slot.id}
          position={slot.position}
          rotationY={slot.rotationY}
          scale={layout.scale}
          phase={i * 1.7}
          floorY={floorY}
          orb={layout.orb}
          colors={colors}
          scan={scan}
          motion={motion}
          onSelect={() => onOpen(slot.id)}
        />
      ))}

      {scan && <ScanSweep floorY={floorY} colors={colors} motion={motion} />}

      <OrbitControls
        makeDefault
        target={layout.target}
        enablePan={false}
        enableZoom={false}
        enableRotate={!touch}
        enableDamping
        rotateSpeed={0.45}
        minAzimuthAngle={-0.55}
        maxAzimuthAngle={0.55}
        minPolarAngle={1.05}
        maxPolarAngle={1.68}
      />

      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur intensity={scan ? 1.5 : 1.15} luminanceThreshold={0.22} luminanceSmoothing={0.25} radius={0.75} />
        <ChromaticAberration offset={caOffset} radialModulation={false} modulationOffset={0} />
        <Vignette offset={0.25} darkness={0.8} />
      </EffectComposer>
    </>
  );
}

/* ---------------- Floor: dark reflective deck with a neon grid ---------------- */

function Floor({ floorY, colors, scan, touch }: { floorY: number; colors: SceneColors; scan: boolean; touch: boolean }) {
  return (
    <>
      <mesh position={[0, floorY - 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[80, 80]} />
        {touch ? (
          <meshStandardMaterial color="#05070c" metalness={0.8} roughness={0.6} />
        ) : (
          <MeshReflectorMaterial
            resolution={512}
            blur={[260, 80]}
            mixBlur={1}
            mixStrength={28}
            roughness={0.9}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.3}
            color="#06080d"
            metalness={0.6}
            mirror={0.5}
          />
        )}
      </mesh>
      <Grid
        position={[0, floorY + 0.005, 0]}
        infiniteGrid
        cellSize={0.6}
        sectionSize={3}
        cellThickness={0.5}
        sectionThickness={1.2}
        cellColor={colors.neon}
        sectionColor={colors.neon}
        fadeDistance={scan ? 45 : 30}
        fadeStrength={1.8}
      />
    </>
  );
}

/* ---------------- Fresnel glow shader (bright edges, see-through middle) ---------------- */

function useFresnel(color: string, power: number, intensity: number) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(color) }, uPower: { value: power }, uIntensity: { value: intensity } },
        vertexShader: /* glsl */ `
          varying vec3 vN; varying vec3 vV;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vN = normalize(normalMatrix * normal);
            vV = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform float uPower; uniform float uIntensity;
          varying vec3 vN; varying vec3 vV;
          void main() {
            float f = pow(1.0 - max(dot(vN, vV), 0.0), uPower);
            gl_FragColor = vec4(uColor * uIntensity, f);
          }`,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );
  useEffect(() => {
    mat.uniforms.uColor.value.set(color);
    mat.uniforms.uIntensity.value = intensity;
  }, [mat, color, intensity]);
  return mat;
}

/* ---------------- Light beam with bands travelling upward ---------------- */

function useBeam(color: string) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(color) }, uTime: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform float uTime; varying vec2 vUv;
          void main() {
            float fade = pow(1.0 - vUv.y, 1.4);
            float bands = 0.65 + 0.35 * sin(vUv.y * 38.0 - uTime * 5.0);
            gl_FragColor = vec4(uColor * 1.6, fade * bands * 0.32);
          }`,
        transparent: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );
  useEffect(() => {
    mat.uniforms.uColor.value.set(color);
  }, [mat, color]);
  return mat;
}

/* ---------------- Reactor platform + energy core ---------------- */

function Reactor({
  layout,
  colors,
  scan,
  motion,
  speaking,
  onOrb,
  floorY,
}: {
  layout: SceneLayout;
  colors: SceneColors;
  scan: boolean;
  motion: boolean;
  speaking: boolean;
  onOrb: () => void;
  floorY: number;
}) {
  const core = useRef<THREE.Group>(null);
  const cage = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const ringC = useRef<THREE.Mesh>(null);
  const segments = useRef<THREE.Group>(null);
  const pulses = useRef<(THREE.Mesh | null)[]>([]);
  const orbiters = useRef<THREE.Points>(null);
  const [hover, setHover] = useState(false);
  const [ox, oy, oz] = layout.orb;
  const s = layout.scale;
  const platformY = floorY + 0.14;

  const halo = useFresnel(colors.neon, 2.2, speaking ? 2.6 : hover ? 2.2 : 1.6);
  const beam = useBeam(colors.neon);

  // Particles orbiting the core in a flat disc
  const orbitGeo = useMemo(() => {
    const n = 160;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = 1.25 + Math.random() * 0.35;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.12;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    beam.uniforms.uTime.value = t;
    const sp = speaking ? 2.4 : 1;
    if (motion) {
      if (cage.current) {
        cage.current.rotation.y += dt * 0.25 * sp;
        cage.current.rotation.x += dt * 0.12 * sp;
      }
      if (ringA.current) ringA.current.rotation.z += dt * 0.5 * sp;
      if (ringB.current) ringB.current.rotation.z -= dt * 0.32 * sp;
      if (ringC.current) ringC.current.rotation.z += dt * 0.18 * sp;
      if (segments.current) segments.current.rotation.y += dt * 0.35;
      if (orbiters.current) orbiters.current.rotation.y -= dt * 0.4 * sp;
      if (core.current) core.current.position.y = oy + Math.sin(t * 1.1) * 0.07;
      // shockwave rings expanding across the floor
      pulses.current.forEach((m, i) => {
        if (!m) return;
        const p = (((t * 0.32 + i / 3) % 1) + 1) % 1;
        const sc = 1 + p * 4.5;
        m.scale.set(sc, sc, sc);
        (m.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.55;
      });
    }
    if (core.current) {
      const target = (hover ? 1.08 : 1) * (speaking ? 1 + Math.sin(t * 10) * 0.05 : 1);
      core.current.scale.lerp(new THREE.Vector3(target, target, target), 0.12);
    }
  });

  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover]);

  return (
    <group position={[ox, 0, oz]} scale={[s, 1, s]}>
      {/* hexagonal reactor base */}
      <mesh position={[0, platformY - 0.04, 0]}>
        <cylinderGeometry args={[1.85, 2.05, 0.2, 6]} />
        <meshStandardMaterial color="#0b0f17" metalness={0.9} roughness={0.3} wireframe={scan} />
      </mesh>
      <mesh position={[0, platformY + 0.08, 0]}>
        <cylinderGeometry args={[1.45, 1.6, 0.12, 6]} />
        <meshStandardMaterial color="#121826" metalness={0.85} roughness={0.25} wireframe={scan} />
      </mesh>
      <mesh position={[0, platformY + 0.145, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 6]}>
        <ringGeometry args={[1.5, 1.58, 6]} />
        <meshBasicMaterial color={colors.neon} toneMapped={false} />
      </mesh>

      {/* rotating light segments */}
      <group ref={segments} position={[0, platformY + 0.15, 0]}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, (i * Math.PI) / 3]}>
            <ringGeometry args={[1.05, 1.25, 32, 1, 0, Math.PI / 4.5]} />
            <meshBasicMaterial color={colors.neon} transparent opacity={0.9} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        ))}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.55, 0.6, 64]} />
          <meshBasicMaterial color={colors.neon} toneMapped={false} />
        </mesh>
      </group>

      {/* shockwave rings on the floor */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(m) => {
            pulses.current[i] = m;
          }}
          position={[0, floorY + 0.02, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[1.9, 1.96, 6]} />
          <meshBasicMaterial color={colors.neon} transparent opacity={0} toneMapped={false} depthWrite={false} />
        </mesh>
      ))}

      {/* energy beam rising from the platform */}
      <mesh position={[0, (platformY + oy) / 2 + 0.1, 0]} material={beam}>
        <cylinderGeometry args={[0.35, 1.05, oy - platformY, 48, 1, true]} />
      </mesh>

      {/* the energy core */}
      <group
        ref={core}
        position={[0, oy, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onOrb();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
      >
        {/* blazing centre */}
        <mesh>
          <sphereGeometry args={[0.3, 32, 32]} />
          <meshBasicMaterial color={colors.neon} toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.2, 24, 24]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
        {/* glass shell */}
        <mesh>
          <sphereGeometry args={[0.62, 48, 48]} />
          <meshPhysicalMaterial
            color={colors.neon}
            transparent
            opacity={0.14}
            roughness={0.05}
            metalness={0.1}
            clearcoat={1}
            depthWrite={false}
            wireframe={scan}
          />
        </mesh>
        {/* fresnel halo */}
        <mesh material={halo}>
          <sphereGeometry args={[0.66, 48, 48]} />
        </mesh>
        {/* rotating wireframe cage */}
        <mesh ref={cage}>
          <icosahedronGeometry args={[0.86, 1]} />
          <meshBasicMaterial color={colors.neon} wireframe transparent opacity={0.45} toneMapped={false} />
        </mesh>
        {/* invisible hit area slightly larger than the shell */}
        <mesh>
          <sphereGeometry args={[0.95, 16, 16]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>

      {/* orbit rings + particle disc */}
      <mesh ref={ringA} position={[0, oy, 0]} rotation={[Math.PI / 2.25, 0.35, 0]}>
        <torusGeometry args={[1.12, 0.012, 8, 160]} />
        <meshBasicMaterial color={colors.neon} toneMapped={false} />
      </mesh>
      <mesh ref={ringB} position={[0, oy, 0]} rotation={[Math.PI / 1.65, -0.45, 0]}>
        <torusGeometry args={[1.3, 0.008, 8, 160]} />
        <meshBasicMaterial color={colors.neon} transparent opacity={0.7} toneMapped={false} />
      </mesh>
      <mesh ref={ringC} position={[0, oy, 0]} rotation={[0.2, 0, 0]}>
        <torusGeometry args={[1.5, 0.006, 8, 160, Math.PI * 1.3]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.5} toneMapped={false} />
      </mesh>
      <points ref={orbiters} position={[0, oy, 0]} rotation={[0.35, 0, 0.15]} geometry={orbitGeo}>
        <pointsMaterial color={colors.neon} size={0.035} sizeAttenuation transparent opacity={0.9} toneMapped={false} />
      </points>

      <Html position={[0, oy + 1.45, 0]} center zIndexRange={[10, 0]} pointerEvents="none">
        <div className={`${styles.orbLabel} ${speaking ? styles.orbLabelLive : ""}`}>
          {speaking ? "◉ TRANSMITTING · tap to stop" : "ENERGY CORE · tap to hear my intro"}
        </div>
      </Html>

      {scan && (
        <Html position={[1.1, oy + 0.9, 0]} zIndexRange={[10, 0]} pointerEvents="none">
          <div className={styles.scanTag}>
            CORE-00 · VOICE INTERFACE
            <br />
            r=0.62 · x:{ox.toFixed(1)} y:{oy.toFixed(1)}
          </div>
        </Html>
      )}
    </group>
  );
}

/* ---------------- Floating holo-screen ---------------- */

function HoloScreen({
  id,
  code,
  title,
  position,
  rotationY,
  scale,
  phase,
  floorY,
  orb,
  colors,
  scan,
  motion,
  onSelect,
}: {
  id: PanelId;
  code: string;
  title: string;
  position: Vec3;
  rotationY: number;
  scale: number;
  phase: number;
  floorY: number;
  orb: Vec3;
  colors: SceneColors;
  scan: boolean;
  motion: boolean;
  onSelect: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  // drei's Line renders a Line2 whose material supports an animated dash offset
  const link = useRef<{ material: { dashOffset: number } } | null>(null);
  const [hover, setHover] = useState(false);
  const w = SCREEN_W * scale;
  const h = SCREEN_H * scale;

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const bob = motion ? Math.sin(t * 0.8 + phase) * 0.07 : 0;
    g.position.y = THREE.MathUtils.lerp(g.position.y, position[1] + bob + (hover ? 0.08 : 0), 0.1);
    const forward = hover ? 0.35 : 0;
    g.position.x = THREE.MathUtils.lerp(g.position.x, position[0] + Math.sin(rotationY) * forward, 0.12);
    g.position.z = THREE.MathUtils.lerp(g.position.z, position[2] + Math.cos(rotationY) * forward, 0.12);
    if (motion && link.current) link.current.material.dashOffset -= dt * (hover ? 1.6 : 0.6);
  });

  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover]);

  const beamHeight = Math.max(position[1] - h / 2 - floorY, 0.1);
  // Energy line from the core to the bottom edge of the screen, arcing slightly upward
  const linkPoints = useMemo<Vec3[]>(() => {
    const start = new THREE.Vector3(orb[0], orb[1], orb[2]);
    const end = new THREE.Vector3(position[0], position[1] - h / 2, position[2]);
    const mid = new THREE.Vector3((start.x + end.x) / 2, Math.max(start.y, end.y) + 0.45, (start.z + end.z) / 2);
    return new THREE.QuadraticBezierCurve3(start, mid, end).getPoints(32).map((p) => [p.x, p.y, p.z] as Vec3);
  }, [orb, position, h]);

  return (
    <group>
      <Line
        ref={link as never}
        points={linkPoints}
        color={colors.neon}
        lineWidth={hover ? 2.2 : 1.2}
        dashed
        dashSize={0.18}
        gapSize={0.22}
        transparent
        opacity={hover ? 1 : 0.6}
        toneMapped={false}
      />

      <group ref={group} position={position} rotation={[0, rotationY, 0]}>
        {/* invisible hit area + glowing neon frame */}
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHover(true);
          }}
          onPointerOut={() => setHover(false)}
        >
          <boxGeometry args={[w, h, 0.04]} />
          <meshBasicMaterial transparent opacity={scan ? 0.06 : 0} color={colors.neon} depthWrite={false} wireframe={scan} />
          <Edges color={colors.neon} lineWidth={hover ? 2.6 : 1.4} threshold={15} toneMapped={false} />
        </mesh>
        {/* glowing underline bar */}
        <mesh position={[0, -h / 2 - 0.07, 0]}>
          <boxGeometry args={[w * 0.6, 0.025, 0.025]} />
          <meshBasicMaterial color={colors.neon} toneMapped={false} />
        </mesh>

        <Html
          transform
          distanceFactor={2.5}
          position={[0, 0, 0.03]}
          zIndexRange={[10, 0]}
          pointerEvents="none"
          className={styles.htmlLayer}
        >
          <div
            className={`${styles.screen} ${hover ? styles.screenHover : ""} ${scan ? styles.screenScan : ""}`}
            style={{ width: SCREEN_W * PX_PER_UNIT, height: SCREEN_H * PX_PER_UNIT, transform: `scale(${scale})` }}
          >
            <div className={styles.screenBar}>
              <span>{code}</span>
              <span>{title}</span>
            </div>
            <div className={styles.screenBody}>
              <ScreenContent id={id} />
            </div>
          </div>
        </Html>

        {scan && (
          <Html position={[w / 2, h / 2 + 0.15, 0]} zIndexRange={[10, 0]} pointerEvents="none">
            <div className={styles.scanTag}>
              {code} · {title.toUpperCase()}
              <br />
              {w.toFixed(1)}×{h.toFixed(1)}u · x:{position[0].toFixed(1)} y:{position[1].toFixed(1)}
            </div>
          </Html>
        )}
      </group>

      {/* floor emitter + projection beam */}
      <mesh position={[position[0], floorY + 0.02, position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.18, 0.3, 6]} />
        <meshBasicMaterial color={colors.neon} toneMapped={false} />
      </mesh>
      <mesh position={[position[0], floorY + beamHeight / 2, position[2]]}>
        <cylinderGeometry args={[0.012, 0.012, beamHeight, 6]} />
        <meshBasicMaterial color={colors.neon} transparent opacity={0.55} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ---------------- Scan mode sweep ---------------- */

function ScanSweep({ floorY, colors, motion }: { floorY: number; colors: SceneColors; motion: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = motion ? state.clock.elapsedTime : 1;
    ref.current.position.y = floorY + ((t * 1.6) % 6.5);
  });
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[24, 14]} />
      <meshBasicMaterial color={colors.neon} transparent opacity={0.12} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
