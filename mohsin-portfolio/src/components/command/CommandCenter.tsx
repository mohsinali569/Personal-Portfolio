"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  MeshReflectorMaterial,
  MeshTransmissionMaterial,
  OrbitControls,
  RoundedBox,
  Sparkles,
} from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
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

/**
 * The 3D workspace: frosted-glass windows floating in a softly lit studio around a glass sphere.
 * Real materials, soft shadows and reflections; one accent colour used sparingly.
 */
export default function CommandCenter({ onOpen, onOrb, speaking, caseLogCount }: Props) {
  const colors = useSceneColors();
  const [inspect, setInspect] = useState(false);
  const [motion, setMotion] = useState(true);
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    setMotion(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  return (
    <div className={styles.stage}>
      <Canvas
        className={styles.canvas}
        dpr={[1, 1.75]}
        gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
        camera={{ position: [0, 1.6, 12], fov: 45, near: 0.1, far: 80 }}
        aria-hidden="true"
      >
        <Scene
          colors={colors}
          inspect={inspect}
          motion={motion}
          touch={touch}
          speaking={speaking}
          onOpen={onOpen}
          onOrb={onOrb}
        />
      </Canvas>
      <Hud
        inspect={inspect}
        onToggleInspect={() => setInspect((s) => !s)}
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
  inspect: boolean;
  motion: boolean;
  touch: boolean;
  speaking: boolean;
  onOpen: (id: PanelId) => void;
  onOrb: () => void;
}

function Scene({ colors, inspect, motion, touch, speaking, onOpen, onOrb }: SceneProps) {
  const { size, camera } = useThree();
  const layout = useMemo(() => layoutFor(size.width / Math.max(size.height, 1)), [size.width, size.height]);
  const intro = useRef(motion ? 0 : 1);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = layout.fov;
    cam.updateProjectionMatrix();
    if (intro.current >= 1) cam.position.set(...layout.camera);
  }, [camera, layout]);

  // A gentle dolly-in on first load, like a camera settling on a set.
  useFrame((_, dt) => {
    if (intro.current >= 1) return;
    intro.current = Math.min(1, intro.current + dt / 2);
    const e = 1 - Math.pow(1 - intro.current, 3);
    const [x, y, z] = layout.camera;
    camera.position.set(x, y + (1 - e) * 0.8, z + (1 - e) * 3.2);
  });

  const floorY = layout.floorY;

  return (
    <>
      <color attach="background" args={[colors.space]} />
      <fog attach="fog" args={[colors.space, 14, 30]} />

      {/* Studio lighting: soft key, fill and rim, plus light panels for realistic reflections */}
      <ambientLight intensity={0.15} />
      <spotLight position={[0, 9, 5]} angle={0.5} penumbra={1} intensity={60} color="#ffffff" />
      <pointLight position={[layout.orb[0], layout.orb[1], layout.orb[2]]} intensity={speaking ? 6 : 2.5} distance={5} color={colors.neon} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 6, 2]} scale={[10, 2, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.2} position={[-7, 2, 1]} scale={[3, 6, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.2} position={[7, 2, 1]} scale={[3, 6, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer form="ring" intensity={1.5} color={colors.neon} position={[0, 2, -8]} scale={4} />
      </Environment>

      {/* a few slow dust motes catching the light */}
      <Sparkles count={touch ? 20 : 36} scale={[14, 5, 8]} position={[0, floorY + 3, 0]} size={1.4} speed={motion ? 0.15 : 0} opacity={0.35} color="#ffffff" />

      <Floor floorY={floorY} touch={touch} />
      <ContactShadows position={[0, floorY + 0.005, 0]} opacity={0.55} scale={18} blur={2.6} far={6} resolution={512} />

      <Centerpiece layout={layout} colors={colors} inspect={inspect} motion={motion} touch={touch} speaking={speaking} onOrb={onOrb} floorY={floorY} />

      {layout.screens.map((slot, i) => (
        <GlassWindow
          key={slot.id}
          id={slot.id}
          title={PANELS.find((p) => p.id === slot.id)?.label ?? slot.id}
          position={slot.position}
          rotationY={slot.rotationY}
          scale={layout.scale}
          phase={i * 1.7}
          colors={colors}
          inspect={inspect}
          motion={motion}
          onSelect={() => onOpen(slot.id)}
        />
      ))}

      <OrbitControls
        makeDefault
        target={layout.target}
        enablePan={false}
        enableZoom={false}
        enableRotate={!touch}
        enableDamping
        rotateSpeed={0.4}
        minAzimuthAngle={-0.5}
        maxAzimuthAngle={0.5}
        minPolarAngle={1.1}
        maxPolarAngle={1.62}
      />

      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur intensity={0.45} luminanceThreshold={0.85} luminanceSmoothing={0.2} />
        <Vignette offset={0.3} darkness={0.55} />
      </EffectComposer>
    </>
  );
}

/* ---------------- Matte floor with a soft, blurred reflection ---------------- */

function Floor({ floorY, touch }: { floorY: number; touch: boolean }) {
  return (
    <mesh position={[0, floorY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[60, 60]} />
      {touch ? (
        <meshStandardMaterial color="#121418" roughness={0.85} metalness={0.2} />
      ) : (
        <MeshReflectorMaterial
          resolution={512}
          blur={[400, 120]}
          mixBlur={1}
          mixStrength={6}
          roughness={1}
          depthScale={0.8}
          minDepthThreshold={0.5}
          maxDepthThreshold={1.4}
          color="#121418"
          metalness={0.25}
          mirror={0.35}
        />
      )}
    </mesh>
  );
}

/* ---------------- Glass sphere on an aluminium pedestal ---------------- */

function Centerpiece({
  layout,
  colors,
  inspect,
  motion,
  touch,
  speaking,
  onOrb,
  floorY,
}: {
  layout: SceneLayout;
  colors: SceneColors;
  inspect: boolean;
  motion: boolean;
  touch: boolean;
  speaking: boolean;
  onOrb: () => void;
  floorY: number;
}) {
  const sphere = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const [hover, setHover] = useState(false);
  const [ox, oy, oz] = layout.orb;
  const sc = layout.scale;
  // The sphere hovers ~15 cm above the pedestal on every layout.
  const pedestalH = Math.max(0.4, oy - 0.68 * sc - 0.15 - floorY);
  const pedestalTop = floorY + pedestalH;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (sphere.current) {
      sphere.current.position.y = oy + (motion ? Math.sin(t * 0.9) * 0.05 : 0);
      sphere.current.rotation.y = motion ? t * 0.15 : 0;
      const k = (hover ? 1.04 : 1) * sc;
      sphere.current.scale.lerp(new THREE.Vector3(k, k, k), 0.1);
    }
    // the inner light "breathes", and pulses with the voice while speaking
    const pulse = speaking ? 1.2 + Math.abs(Math.sin(t * 7)) * 1.4 : 0.55 + Math.sin(t * 1.4) * 0.15;
    if (glow.current) glow.current.emissiveIntensity = pulse;
    if (ring.current) ring.current.emissiveIntensity = speaking ? 1.4 : hover ? 1 : 0.55;
  });

  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover]);

  return (
    <group position={[ox, 0, oz]}>
      {/* pedestal: brushed aluminium with a thin light ring */}
      <mesh position={[0, floorY + pedestalH / 2, 0]}>
        <cylinderGeometry args={[0.8 * sc, 0.95 * sc, pedestalH, 96]} />
        <meshStandardMaterial color="#2a2d33" metalness={0.9} roughness={0.32} wireframe={inspect} />
      </mesh>
      <mesh position={[0, pedestalTop + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6 * sc, 0.63 * sc, 96]} />
        <meshStandardMaterial ref={ring} color={colors.neon} emissive={colors.neon} emissiveIntensity={0.55} toneMapped={false} />
      </mesh>

      {/* the sphere */}
      <group
        ref={sphere}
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
        <mesh>
          <sphereGeometry args={[0.68, 96, 96]} />
          {touch || inspect ? (
            <meshPhysicalMaterial
              color="#ffffff"
              transmission={1}
              thickness={0.8}
              roughness={0.08}
              ior={1.45}
              clearcoat={1}
              transparent
              opacity={inspect ? 0.25 : 1}
              wireframe={inspect}
            />
          ) : (
            <MeshTransmissionMaterial
              samples={6}
              resolution={512}
              thickness={0.9}
              roughness={0.06}
              ior={1.45}
              chromaticAberration={0.03}
              anisotropicBlur={0.1}
              distortion={0.12}
              distortionScale={0.3}
              temporalDistortion={0.05}
              backside
              backsideThickness={0.4}
              color="#ffffff"
            />
          )}
        </mesh>
        {/* soft light inside the glass */}
        <mesh>
          <sphereGeometry args={[0.14, 48, 48]} />
          <meshStandardMaterial ref={glow} color={colors.neon} emissive={colors.neon} emissiveIntensity={1} toneMapped={false} />
        </mesh>
      </group>

      <Html position={[0, floorY - 0.05, 1.35]} center zIndexRange={[10, 0]} pointerEvents="none">
        <div className={`${styles.orbLabel} ${speaking ? styles.orbLabelLive : ""}`}>
          {speaking ? "Playing intro · tap the sphere to stop" : "Tap the sphere for a short intro"}
        </div>
      </Html>

      {inspect && (
        <Html position={[0.95, oy + 0.75, 0]} zIndexRange={[10, 0]} pointerEvents="none">
          <div className={styles.inspectTag}>
            Glass sphere · voice intro
            <br />
            ⌀ 1.36 m · pedestal ⌀ 2.1 m
          </div>
        </Html>
      )}
    </group>
  );
}

/* ---------------- Frosted-glass window ---------------- */

function GlassWindow({
  id,
  title,
  position,
  rotationY,
  scale,
  phase,
  colors,
  inspect,
  motion,
  onSelect,
}: {
  id: PanelId;
  title: string;
  position: Vec3;
  rotationY: number;
  scale: number;
  phase: number;
  colors: SceneColors;
  inspect: boolean;
  motion: boolean;
  onSelect: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const w = SCREEN_W * scale;
  const h = SCREEN_H * scale;

  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const bob = motion ? Math.sin(t * 0.6 + phase) * 0.04 : 0;
    g.position.y = THREE.MathUtils.lerp(g.position.y, position[1] + bob + (hover ? 0.05 : 0), 0.08);
    const forward = hover ? 0.25 : 0;
    g.position.x = THREE.MathUtils.lerp(g.position.x, position[0] + Math.sin(rotationY) * forward, 0.1);
    g.position.z = THREE.MathUtils.lerp(g.position.z, position[2] + Math.cos(rotationY) * forward, 0.1);
  });

  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover]);

  return (
    <group ref={group} position={position} rotation={[0, rotationY, 0]}>
      {/* the glass slab: gives the window real thickness, edge highlights and a shadow on the floor */}
      <RoundedBox
        args={[w, h, 0.05]}
        radius={0.1}
        smoothness={6}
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
        <meshPhysicalMaterial
          color={hover ? colors.neon : "#cfd8e6"}
          transparent
          opacity={inspect ? 0.08 : 0.16}
          roughness={0.35}
          metalness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.2}
          wireframe={inspect}
        />
      </RoundedBox>

      <Html
        transform
        distanceFactor={2.5}
        position={[0, 0, 0.03]}
        zIndexRange={[10, 0]}
        pointerEvents="none"
        className={styles.htmlLayer}
      >
        <div
          className={`${styles.window} ${hover ? styles.windowHover : ""} ${inspect ? styles.windowInspect : ""}`}
          style={{ width: SCREEN_W * PX_PER_UNIT, height: SCREEN_H * PX_PER_UNIT, transform: `scale(${scale})` }}
        >
          <div className={styles.windowBar}>
            <span className={styles.windowDots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>{title}</span>
            <span className={styles.windowOpen}>Open ↗</span>
          </div>
          <div className={styles.windowBody}>
            <ScreenContent id={id} />
          </div>
        </div>
      </Html>

      {inspect && (
        <Html position={[w / 2 - 0.1, h / 2 + 0.2, 0]} zIndexRange={[10, 0]} pointerEvents="none">
          <div className={styles.inspectTag}>
            {title} window
            <br />
            {w.toFixed(1)} × {h.toFixed(1)} m · frosted glass
          </div>
        </Html>
      )}
    </group>
  );
}
