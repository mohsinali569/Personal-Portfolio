"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, OrbitControls, useGLTF, useProgress, useTexture } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { profile } from "@/data/profile";
import type { PanelId } from "@/lib/panels";
import { timeIn } from "@/lib/time";
import { useSceneColors } from "@/hooks/useThemeColors";
import Hud from "@/components/command/Hud";
import { DeskPhone, HeadsetStand, HoverHint, Keyboard, Monitor, NamePlate, WallTV, useInteractive } from "./devices";
import { ExperienceScreen, SkillsScreen } from "./screens";
import styles from "./office.module.css";

/*
 * Mohsin's executive office in 3D. You stand in the room and can look all around (360°).
 * Furniture, floor, walls and lighting use real photo-scanned assets (CC0, Poly Haven):
 * Sofa 02, Mid Century Lounge Chair, Modern Arm Chair 01, Modern Coffee Table 01, Modern Wooden Cabinet,
 * Book Encyclopedia Set 01, Brass Vase 01, Potted Plant 02 & 04, Modern Ceiling Lamp 01, Wall Clock,
 * Herringbone Parquet, Black Walnut Veneer 02, Brown Leather, Painted Plaster Wall and the
 * Small Empty Room 3 HDRI. Light mode = daytime; dark mode = evening with the city lit up.
 */

interface Props {
  onOpen: (id: PanelId) => void;
  onOrb: () => void;
  speaking: boolean;
  caseLogCount: number;
}

const MODELS = [
  "sofa_02",
  "mid_century_lounge_chair",
  "modern_arm_chair_01",
  "modern_coffee_table_01",
  "modern_wooden_cabinet",
  "book_encyclopedia_set_01",
  "brass_vase_01",
  "potted_plant_02",
  "potted_plant_04",
  "modern_ceiling_lamp_01",
  "wall_clock",
] as const;
type ModelId = (typeof MODELS)[number];
const modelUrl = (id: ModelId) => `/models/${id}/${id}.gltf`;

// Room (metres). You start near +z, looking towards the desk and the back wall at BACK_Z.
const BACK_Z = -2.6;
const LEFT_X = -4.2;
const RIGHT_X = 3.8;
const FRONT_Z = 4;
const CEIL_Y = 3.1;
const FEATURE = { x0: -1.9, x1: 1.9 }; // walnut slat wall behind the desk
const DESK = { z: -0.95, w: 2.0, d: 0.95, h: 0.76 };
const GLASS = { z0: -2.5, z1: 2.2 }; // floor-to-ceiling glazing in the right wall

export default function OfficeScene({ onOpen, onOrb, speaking, caseLogCount }: Props) {
  const colors = useSceneColors();
  const [blueprint, setBlueprint] = useState(false);
  const [motion, setMotion] = useState(true);
  const [touch, setTouch] = useState(false);
  const [looked, setLooked] = useState(false);

  useEffect(() => {
    setMotion(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  return (
    <div className={styles.stage} onPointerDown={() => setLooked(true)}>
      <Canvas
        className={styles.canvas}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        shadows="soft"
        dpr={[1, 1.6]}
        gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping }}
        camera={{ position: [0.55, 1.6, 3.2], fov: 62, near: 0.05, far: 80 }}
        aria-hidden="true"
      >
        <Suspense fallback={<LoadingProgress />}>
          <Office
            night={colors.dark}
            accent={colors.neon}
            blueprint={blueprint}
            motion={motion}
            touch={touch}
            speaking={speaking}
            caseLogCount={caseLogCount}
            onOpen={onOpen}
            onOrb={onOrb}
          />
        </Suspense>
      </Canvas>
      {!looked && <p className={styles.dragHint}>Drag to look around the office · 360°</p>}
      <Hud
        inspect={blueprint}
        onToggleInspect={() => setBlueprint((b) => !b)}
        onOpen={onOpen}
        onOrb={onOrb}
        speaking={speaking}
        caseLogCount={caseLogCount}
      />
    </div>
  );
}

function LoadingProgress() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className={styles.loading}>
        Opening the office… {Math.round(progress)}%
        <div className={styles.loadingBar}>
          <span style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
      </div>
    </Html>
  );
}

/* ---------------- Where you stand, and where you first look ---------------- */

function framing(aspect: number) {
  const eye = [0.55, 1.6, 1.75] as const;
  const look = [-0.15, 1.2, -1.3] as const;
  const fov = aspect >= 1.25 ? 62 : aspect >= 0.85 ? 68 : 78;
  return { eye, look, fov };
}

/* ---------------- Materials from the scans ---------------- */

type SurfaceName = "herringbone_parquet" | "black_walnut_veneer_02" | "brown_leather" | "painted_plaster_wall";

function useSurface(name: SurfaceName, repeat: [number, number]) {
  const tex = useTexture({
    map: `/textures/${name}_diff.jpg`,
    roughnessMap: `/textures/${name}_rough.jpg`,
    normalMap: `/textures/${name}_nor.jpg`,
  });
  return useMemo(() => {
    const out = { map: tex.map.clone(), roughnessMap: tex.roughnessMap.clone(), normalMap: tex.normalMap.clone() };
    out.map.colorSpace = THREE.SRGBColorSpace;
    for (const t of Object.values(out)) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
      t.anisotropy = 8;
      t.needsUpdate = true;
    }
    return out;
  }, [tex, repeat]);
}

/* ---------------- The office ---------------- */

interface OfficeProps extends Props {
  night: boolean;
  accent: string;
  blueprint: boolean;
  motion: boolean;
  touch: boolean;
}

function Office({ night, accent, blueprint, motion, touch, speaking, caseLogCount, onOpen, onOrb }: OfficeProps) {
  const { size, camera, scene } = useThree();
  const f = useMemo(() => framing(size.width / Math.max(size.height, 1)), [size.width, size.height]);
  const intro = useRef(motion ? 0 : 1);

  // The orbit target sits just in front of your eyes, so dragging turns your head rather than
  // circling the room: a true 360° look-around from one spot.
  const target = useMemo(() => {
    const eye = new THREE.Vector3(...f.eye);
    const dir = new THREE.Vector3(...f.look).sub(eye).normalize();
    return eye.clone().add(dir.multiplyScalar(0.06));
  }, [f]);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = f.fov;
    cam.updateProjectionMatrix();
    if (intro.current >= 1) cam.position.set(f.eye[0], f.eye[1], f.eye[2]);
  }, [camera, f]);

  // walk in from the door on first load
  useFrame((_, dt) => {
    if (intro.current >= 1) return;
    intro.current = Math.min(1, intro.current + dt / 2.4);
    const e = 1 - Math.pow(1 - intro.current, 3);
    camera.position.set(f.eye[0], f.eye[1], f.eye[2] + (1 - e) * 1.5);
  });

  // Blueprint view: every surface drawn as a thin wireframe in the accent colour
  useEffect(() => {
    scene.overrideMaterial = blueprint ? new THREE.MeshBasicMaterial({ color: accent, wireframe: true }) : null;
    return () => {
      scene.overrideMaterial = null;
    };
  }, [blueprint, accent, scene]);

  const walnut = useSurface("black_walnut_veneer_02", [1, 1]);
  // the scan is lighter than real black walnut, so tint it to a rich dark brown
  const walnutMat = useMemo(() => ({ ...walnut, roughness: 0.5, color: "#8a6247" }), [walnut]);
  const top = DESK.h;

  const credenza = useModel("modern_wooden_cabinet");
  const credenzaZ = BACK_Z + credenza.size.z / 2 + 0.06;

  return (
    <>
      <color attach="background" args={[night ? "#0b0f17" : "#dfe6ee"]} />

      <Lighting night={night} />
      <Room night={night} />
      <FeatureWall night={night} />
      <GlassWall />
      <CityView night={night} />
      <FrontWall walnut={walnutMat} night={night} />

      {/* ---- executive desk ---- */}
      <ExecutiveDesk walnut={walnutMat} />
      <Prop id="mid_century_lounge_chair" position={[0.05, 0, DESK.z - 0.85]} rotationY={0.15} />
      <NamePlate
        position={[0.15, top, DESK.z + DESK.d / 2 - 0.1]}
        name={profile.name}
        title={profile.title}
        walnut={walnutMat}
        onSelect={() => onOpen("about")}
      />
      <Monitor
        position={[-0.55, top, DESK.z - 0.2]}
        rotationY={0.55}
        width={0.66}
        height={0.38}
        label="Skills"
        dim={blueprint}
        night={night}
        onSelect={() => onOpen("skills")}
      >
        <SkillsScreen />
      </Monitor>
      <Keyboard position={[-0.35, top, DESK.z + 0.08]} />
      <DeskPhone position={[0.68, top, DESK.z + 0.1]} rotationY={-0.35} accent={accent} onSelect={() => onOpen("contact")} />
      <HeadsetStand position={[0.78, top, DESK.z - 0.25]} rotationY={-0.6} speaking={speaking} accent={accent} onSelect={onOrb} />
      <Prop id="potted_plant_04" position={[-0.88, top, DESK.z + 0.28]} height={0.22} />

      {/* ---- feature wall: TV over a walnut credenza ---- */}
      <Placed model={credenza} position={[0, 0, credenzaZ]} />
      <Prop id="brass_vase_01" position={[-credenza.size.x / 2 + 0.25, credenza.size.y, credenzaZ]} height={0.42} />
      <Prop id="potted_plant_02" position={[credenza.size.x / 2 - 0.28, credenza.size.y, credenzaZ]} height={0.5} />
      <WallTV
        position={[0, 1.72, BACK_Z + 0.07]}
        width={1.5}
        height={0.85}
        label="Experience"
        dim={blueprint}
        night={night}
        onSelect={() => onOpen("experience")}
      >
        <ExperienceScreen />
      </WallTV>
      <Prop id="modern_ceiling_lamp_01" position={[0, CEIL_Y + 0.55, DESK.z]} hangFromTop />

      {/* ---- built-in bookshelf (case logs) and clock ---- */}
      <Bookshelf walnut={walnutMat} caseLogCount={caseLogCount} />
      <WallClock position={[2.75, 2.1, BACK_Z + 0.02]} />

      {/* ---- lounge corner + reading chair (lighter on phones) ---- */}
      <Rug position={[-2.55, 0.004, 0.75]} night={night} />
      <Prop id="sofa_02" position={[-3.65, 0, 0.75]} rotationY={Math.PI / 2} />
      <Prop id="modern_coffee_table_01" position={[-2.45, 0, 0.75]} rotationY={Math.PI / 2} />
      {!touch && <Prop id="modern_arm_chair_01" position={[2.65, 0, 0.9]} rotationY={-2.3} />}

      <OrbitControls
        makeDefault
        target={target}
        enablePan={false}
        enableZoom={false}
        enableRotate
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={-0.45}
        minAzimuthAngle={-Infinity}
        maxAzimuthAngle={Infinity}
        minPolarAngle={1.15}
        maxPolarAngle={1.95}
      />
    </>
  );
}

/* ---------------- Lighting: day vs evening ---------------- */

function Lighting({ night }: { night: boolean }) {
  return (
    <>
      {/* real interior light probe for natural reflections on wood, leather, brass and glass */}
      <Environment files="/hdri/small_empty_room_3_1k.hdr" environmentIntensity={night ? 0.16 : 0.7} />
      <hemisphereLight args={[night ? "#3a4660" : "#f3f6ff", night ? "#1c140c" : "#b99f80", night ? 0.22 : 0.4]} />

      {/* sun through the glass wall (day) / cool city glow (night) */}
      <directionalLight
        position={[10, night ? 4 : 6, 0.6]}
        intensity={night ? 0.3 : 3}
        color={night ? "#8fa6d6" : "#fff0d8"}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={5}
        shadow-camera-bottom={-4}
        shadow-camera-near={1}
        shadow-camera-far={22}
      />

      {/* pendant over the desk: warm, mostly in the evening */}
      <pointLight
        position={[0, CEIL_Y - 0.8, DESK.z]}
        intensity={night ? 5 : 0.5}
        distance={6}
        decay={2}
        color="#ffcf98"
        castShadow={night}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.001}
      />
      {/* warm wash from the hidden LED strip above the walnut wall */}
      <pointLight position={[0, CEIL_Y - 0.15, BACK_Z + 0.35]} intensity={night ? 3 : 0.8} distance={4} decay={2} color="#ffc98a" />
      {/* lounge corner glow */}
      <pointLight position={[-2.6, 2.2, 0.6]} intensity={night ? 2.2 : 0.4} distance={5} decay={2} color="#ffd6a8" />
      {/* soft fill near the door, so the room behind you isn't dark */}
      <pointLight position={[0.5, 2.6, 3]} intensity={night ? 1.6 : 0.6} distance={6} decay={2} color={night ? "#ffe2c0" : "#ffffff"} />
    </>
  );
}

/* ---------------- Room shell ---------------- */

function useWallMaterial(night: boolean) {
  const plaster = useSurface("painted_plaster_wall", [3, 1.2]);
  const normalScale = useMemo(() => new THREE.Vector2(0.25, 0.25), []);
  return {
    color: night ? "#b8afa3" : "#ece6dd",
    roughnessMap: plaster.roughnessMap,
    normalMap: plaster.normalMap,
    roughness: 0.92,
    normalScale,
  };
}

function Room({ night }: { night: boolean }) {
  const floor = useSurface("herringbone_parquet", [5, 4.5]);
  const wall = useWallMaterial(night);
  const width = RIGHT_X - LEFT_X;
  const depth = FRONT_Z - BACK_Z;
  const midX = (LEFT_X + RIGHT_X) / 2;
  const midZ = (BACK_Z + FRONT_Z) / 2;

  return (
    <group>
      {/* herringbone parquet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[midX, 0, midZ]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial {...floor} roughness={0.82} envMapIntensity={0.6} color="#d9c2a6" />
      </mesh>
      {/* back wall either side of the walnut feature wall */}
      <mesh position={[(LEFT_X + FEATURE.x0) / 2, CEIL_Y / 2, BACK_Z]} receiveShadow>
        <planeGeometry args={[FEATURE.x0 - LEFT_X, CEIL_Y]} />
        <meshStandardMaterial {...wall} />
      </mesh>
      <mesh position={[(FEATURE.x1 + RIGHT_X) / 2, CEIL_Y / 2, BACK_Z]} receiveShadow>
        <planeGeometry args={[RIGHT_X - FEATURE.x1, CEIL_Y]} />
        <meshStandardMaterial {...wall} />
      </mesh>
      {/* left wall */}
      <mesh position={[LEFT_X, CEIL_Y / 2, midZ]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[depth, CEIL_Y]} />
        <meshStandardMaterial {...wall} />
      </mesh>
      {/* right wall: solid section between the glazing and the front wall */}
      <mesh position={[RIGHT_X, CEIL_Y / 2, (GLASS.z1 + FRONT_Z) / 2]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[FRONT_Z - GLASS.z1, CEIL_Y]} />
        <meshStandardMaterial {...wall} />
      </mesh>
      {/* ceiling */}
      <mesh position={[midX, CEIL_Y, midZ]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color={night ? "#c9c2b7" : "#f3efe8"} roughness={1} />
      </mesh>
      {/* dark bronze skirting */}
      <mesh position={[midX, 0.05, BACK_Z + 0.008]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.1, 0.016]} />
        <meshStandardMaterial color="#3a2f26" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[LEFT_X + 0.008, 0.05, midZ]} castShadow receiveShadow>
        <boxGeometry args={[0.016, 0.1, depth]} />
        <meshStandardMaterial color="#3a2f26" roughness={0.5} metalness={0.3} />
      </mesh>
    </group>
  );
}

/* ---------------- Walnut slat feature wall with a hidden warm LED strip ---------------- */

function FeatureWall({ night }: { night: boolean }) {
  const walnut = useSurface("black_walnut_veneer_02", [0.15, 2.5]);
  const slats = useRef<THREE.InstancedMesh>(null);
  const slatW = 0.05;
  const gap = 0.022;
  const count = Math.floor((FEATURE.x1 - FEATURE.x0) / (slatW + gap));
  useEffect(() => {
    const m = slats.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const start = FEATURE.x0 + slatW / 2 + (FEATURE.x1 - FEATURE.x0 - count * (slatW + gap) + gap) / 2;
    for (let i = 0; i < count; i++) {
      o.position.set(start + i * (slatW + gap), CEIL_Y / 2, BACK_Z + 0.035);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [count]);
  return (
    <group>
      <mesh position={[(FEATURE.x0 + FEATURE.x1) / 2, CEIL_Y / 2, BACK_Z + 0.004]} receiveShadow>
        <planeGeometry args={[FEATURE.x1 - FEATURE.x0, CEIL_Y]} />
        <meshStandardMaterial color="#1a1410" roughness={0.9} />
      </mesh>
      <instancedMesh ref={slats} args={[undefined, undefined, count]} castShadow receiveShadow>
        <boxGeometry args={[slatW, CEIL_Y, 0.04]} />
        <meshStandardMaterial {...walnut} roughness={0.55} color="#8a6247" />
      </instancedMesh>
      <mesh position={[(FEATURE.x0 + FEATURE.x1) / 2, CEIL_Y - 0.02, BACK_Z + 0.09]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[FEATURE.x1 - FEATURE.x0, 0.04]} />
        <meshStandardMaterial color="#000" emissive="#ffc98a" emissiveIntensity={night ? 3 : 1} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ---------------- Executive desk: walnut, waterfall edges, brass trim, leather pad ---------------- */

function ExecutiveDesk({ walnut }: { walnut: THREE.MeshStandardMaterialParameters }) {
  const leather = useSurface("brown_leather", [1.5, 1]);
  const brass = { color: "#c9a45c", metalness: 1, roughness: 0.3 } as const;
  const t = 0.055;
  return (
    <group position={[0, 0, DESK.z]}>
      <mesh position={[0, DESK.h - t / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[DESK.w, t, DESK.d]} />
        <meshStandardMaterial {...walnut} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (DESK.w / 2 - t / 2), (DESK.h - t) / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[t, DESK.h - t, DESK.d]} />
          <meshStandardMaterial {...walnut} />
        </mesh>
      ))}
      <mesh position={[0, DESK.h * 0.55, DESK.d / 2 - 0.12]} castShadow receiveShadow>
        <boxGeometry args={[DESK.w - 2 * t, DESK.h * 0.62, 0.03]} />
        <meshStandardMaterial {...walnut} />
      </mesh>
      <mesh position={[0, DESK.h - t / 2, DESK.d / 2 + 0.0015]}>
        <boxGeometry args={[DESK.w, 0.012, 0.003]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      <mesh position={[0.05, DESK.h + 0.003, -0.18]} receiveShadow castShadow>
        <boxGeometry args={[0.95, 0.006, 0.48]} />
        <meshStandardMaterial {...leather} roughness={0.75} />
      </mesh>
    </group>
  );
}

/* ---------------- Floor-to-ceiling glazing ---------------- */

function GlassWall() {
  const frame = { color: "#1d1f22", metalness: 0.6, roughness: 0.35 } as const;
  const len = GLASS.z1 - GLASS.z0;
  const mullions = 4;
  return (
    <group position={[RIGHT_X, 0, 0]}>
      {Array.from({ length: mullions + 1 }, (_, i) => GLASS.z0 + (len * i) / mullions).map((z, i) => (
        <mesh key={i} position={[0, CEIL_Y / 2, z]} castShadow>
          <boxGeometry args={[0.06, CEIL_Y, 0.05]} />
          <meshStandardMaterial {...frame} />
        </mesh>
      ))}
      {[0.03, CEIL_Y - 0.03].map((y) => (
        <mesh key={y} position={[0, y, (GLASS.z0 + GLASS.z1) / 2]}>
          <boxGeometry args={[0.07, 0.06, len]} />
          <meshStandardMaterial {...frame} />
        </mesh>
      ))}
      {/* solid wall strip between the back wall and the glazing */}
      <mesh position={[0.001, CEIL_Y / 2, (BACK_Z + GLASS.z0) / 2]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[GLASS.z0 - BACK_Z, CEIL_Y]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.8} />
      </mesh>
      <mesh position={[0.02, CEIL_Y / 2, (GLASS.z0 + GLASS.z1) / 2]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[len, CEIL_Y]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.1} roughness={0.03} metalness={0} />
      </mesh>
    </group>
  );
}

/* ---------------- City skyline outside, day or night ---------------- */

function skylineTexture(night: boolean) {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const g = c.getContext("2d")!;
  const sky = g.createLinearGradient(0, 0, 0, c.height);
  if (night) {
    sky.addColorStop(0, "#060a14");
    sky.addColorStop(0.62, "#17223b");
    sky.addColorStop(1, "#3b2f3d");
  } else {
    sky.addColorStop(0, "#86b2e2");
    sky.addColorStop(0.6, "#cde0f1");
    sky.addColorStop(1, "#eef2f4");
  }
  g.fillStyle = sky;
  g.fillRect(0, 0, c.width, c.height);
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const layers = night
    ? [
        { base: 0.74, maxH: 0.32, color: "#1a2135", win: 0.25 },
        { base: 0.9, maxH: 0.46, color: "#10151f", win: 0.45 },
      ]
    : [
        { base: 0.74, maxH: 0.32, color: "#a9b8c7", win: 0 },
        { base: 0.9, maxH: 0.46, color: "#8b98a8", win: 0 },
      ];
  for (const L of layers) {
    let x = 0;
    while (x < c.width) {
      const w = 60 + rnd() * 150;
      const h = (0.08 + rnd() * L.maxH) * c.height;
      const top = L.base * c.height - h;
      g.fillStyle = L.color;
      g.fillRect(x, top, w, c.height - top);
      if (L.win > 0) {
        for (let wy = top + 14; wy < c.height - 10; wy += 22) {
          for (let wx = x + 10; wx < x + w - 10; wx += 18) {
            if (rnd() < L.win) {
              g.fillStyle = rnd() < 0.7 ? "rgba(255,214,150,0.85)" : "rgba(200,225,255,0.7)";
              g.fillRect(wx, wy, 8, 11);
            }
          }
        }
      }
      x += w + rnd() * 12;
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function CityView({ night }: { night: boolean }) {
  const tex = useMemo(() => skylineTexture(night), [night]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh position={[RIGHT_X + 9, 2.4, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <planeGeometry args={[34, 16]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
}

/* ---------------- Front wall (behind you at the start): walnut door, artwork ---------------- */

function artworkTexture() {
  // a quiet abstract painting: warm washes and two confident strokes
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 700;
  const g = c.getContext("2d")!;
  g.fillStyle = "#efe7da";
  g.fillRect(0, 0, c.width, c.height);
  const blobs: [number, number, number, string][] = [
    [300, 380, 320, "rgba(176,120,72,0.55)"],
    [640, 300, 280, "rgba(52,72,92,0.5)"],
    [780, 520, 200, "rgba(201,164,92,0.55)"],
    [180, 160, 160, "rgba(120,88,64,0.35)"],
  ];
  for (const [x, y, r, col] of blobs) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, col);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, c.width, c.height);
  }
  g.strokeStyle = "rgba(30,28,26,0.75)";
  g.lineCap = "round";
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(120, 560);
  g.bezierCurveTo(360, 380, 560, 640, 900, 240);
  g.stroke();
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(200, 120);
  g.bezierCurveTo(420, 260, 600, 80, 860, 160);
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function FrontWall({ walnut, night }: { walnut: THREE.MeshStandardMaterialParameters; night: boolean }) {
  const wall = useWallMaterial(night);
  const art = useMemo(() => artworkTexture(), []);
  useEffect(() => () => art.dispose(), [art]);
  const door = { x: 2.3, w: 1.0, h: 2.25 };
  const leftLen = door.x - door.w / 2 - LEFT_X;
  const rightLen = RIGHT_X - (door.x + door.w / 2);
  const bronze = { color: "#3a2f26", metalness: 0.3, roughness: 0.5 } as const;
  return (
    <group position={[0, 0, FRONT_Z]}>
      {/* wall around the door opening (faces into the room) */}
      <mesh position={[LEFT_X + leftLen / 2, CEIL_Y / 2, 0]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[leftLen, CEIL_Y]} />
        <meshStandardMaterial {...wall} />
      </mesh>
      <mesh position={[RIGHT_X - rightLen / 2, CEIL_Y / 2, 0]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[rightLen, CEIL_Y]} />
        <meshStandardMaterial {...wall} />
      </mesh>
      <mesh position={[door.x, (door.h + CEIL_Y) / 2, 0]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[door.w, CEIL_Y - door.h]} />
        <meshStandardMaterial {...wall} />
      </mesh>
      {/* walnut door, bronze frame, brass handle */}
      <mesh position={[door.x, door.h / 2, -0.02]} castShadow receiveShadow>
        <boxGeometry args={[door.w, door.h, 0.04]} />
        <meshStandardMaterial {...walnut} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[door.x + sd * (door.w / 2 + 0.025), door.h / 2, -0.03]} castShadow>
          <boxGeometry args={[0.05, door.h + 0.05, 0.03]} />
          <meshStandardMaterial {...bronze} />
        </mesh>
      ))}
      <mesh position={[door.x, door.h + 0.025, -0.03]} castShadow>
        <boxGeometry args={[door.w + 0.1, 0.05, 0.03]} />
        <meshStandardMaterial {...bronze} />
      </mesh>
      <mesh position={[door.x - door.w / 2 + 0.1, 1.05, -0.07]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.16, 16]} />
        <meshStandardMaterial color="#c9a45c" metalness={1} roughness={0.25} />
      </mesh>
      {/* large framed artwork */}
      <group position={[-1.0, 1.65, -0.03]}>
        <mesh castShadow>
          <boxGeometry args={[1.62, 1.14, 0.04]} />
          <meshStandardMaterial color="#141210" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, -0.021]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.5, 1.02]} />
          <meshStandardMaterial map={art} roughness={0.85} />
        </mesh>
      </group>
      {/* bronze skirting */}
      <mesh position={[(LEFT_X + RIGHT_X) / 2, 0.05, -0.008]} castShadow receiveShadow>
        <boxGeometry args={[RIGHT_X - LEFT_X, 0.1, 0.016]} />
        <meshStandardMaterial {...bronze} />
      </mesh>
      {/* tall plant in the corner by the door */}
      <Prop id="potted_plant_02" position={[-3.6, 0, -0.45]} height={0.95} />
    </group>
  );
}

/* ---------------- Rug under the lounge corner ---------------- */

function Rug({ position, night }: { position: [number, number, number]; night: boolean }) {
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[2.6, 2]} />
      <meshStandardMaterial color={night ? "#2a2724" : "#4a453f"} roughness={1} />
    </mesh>
  );
}

/* ---------------- Real models ---------------- */

interface LoadedModel {
  object: THREE.Group;
  size: THREE.Vector3;
  root: THREE.Object3D;
}

/** Loads a model, turns on shadows, and moves its origin to the centre of its base. */
function useModel(id: ModelId): LoadedModel {
  const { scene } = useGLTF(modelUrl(id));
  return useMemo(() => {
    const root = scene.clone(true);
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    root.position.set(-center.x, -box.min.y, -center.z);
    const object = new THREE.Group();
    object.add(root);
    return { object, size, root };
  }, [scene]);
}

function Prop({
  id,
  position,
  rotationY = 0,
  height,
  hangFromTop,
}: {
  id: ModelId;
  position: [number, number, number];
  rotationY?: number;
  /** scale the model so it's this tall (metres) */
  height?: number;
  /** position marks the top of the model instead of its base (for hanging lamps) */
  hangFromTop?: boolean;
}) {
  const loaded = useModel(id);
  return <Placed model={loaded} position={position} rotationY={rotationY} height={height} hangFromTop={hangFromTop} />;
}

function Placed({
  model,
  position,
  rotationY = 0,
  height,
  hangFromTop,
}: {
  model: LoadedModel;
  position: [number, number, number];
  rotationY?: number;
  height?: number;
  hangFromTop?: boolean;
}) {
  const s = height ? height / model.size.y : 1;
  const y = hangFromTop ? position[1] - model.size.y * s : position[1];
  return <primitive object={model.object} position={[position[0], y, position[2]]} rotation={[0, rotationY, 0]} scale={s} />;
}

/* ---------------- Wall clock showing Rawalpindi time ---------------- */

function WallClock({ position }: { position: [number, number, number] }) {
  const clock = useModel("wall_clock");
  const hands = useMemo(() => {
    const find = (n: string) => clock.root.getObjectByName(n) ?? null;
    return { h: find("wall_clock_hours_hand"), m: find("wall_clock_minute_hand"), s: find("wall_clock_second_hand") };
  }, [clock]);
  // the face points along the model's thinnest axis
  const thin = clock.size.z < clock.size.y && clock.size.z < clock.size.x ? "z" : clock.size.y < clock.size.x ? "y" : "x";
  const base = useMemo(
    () => ({ h: hands.h?.rotation.clone(), m: hands.m?.rotation.clone(), s: hands.s?.rotation.clone() }),
    [hands],
  );

  useFrame(() => {
    const t = timeIn(profile.timeZone, new Date());
    const set = (o: THREE.Object3D | null, r: THREE.Euler | undefined, turns: number) => {
      if (!o || !r) return;
      o.rotation.copy(r);
      o.rotation[thin] = r[thin] - turns * Math.PI * 2;
    };
    set(hands.h, base.h, ((t.h % 12) + t.m / 60) / 12);
    set(hands.m, base.m, (t.m + t.s / 60) / 60);
    set(hands.s, base.s, t.s / 60);
  });

  const faceRotation: [number, number, number] = thin === "y" ? [Math.PI / 2, 0, 0] : thin === "x" ? [0, -Math.PI / 2, 0] : [0, 0, 0];
  const s = 0.36 / Math.max(clock.size.x, clock.size.y, clock.size.z);
  const depth = Math.min(clock.size.x, clock.size.y, clock.size.z) * s;
  return (
    <group position={[position[0], position[1], position[2] + depth / 2]}>
      <group rotation={faceRotation} scale={s}>
        <primitive object={clock.object} position={[0, -clock.size.y / 2, 0]} />
      </group>
    </group>
  );
}

/* ---------------- Built-in walnut bookshelf with leather-bound books (case logs) ---------------- */

function Bookshelf({ walnut, caseLogCount }: { walnut: THREE.MeshStandardMaterialParameters; caseLogCount: number }) {
  const books = useModel("book_encyclopedia_set_01");
  const books2 = useModel("book_encyclopedia_set_01");
  const books3 = useModel("book_encyclopedia_set_01");
  const books4 = useModel("book_encyclopedia_set_01");
  const vase = useModel("brass_vase_01");
  const go = caseLogCount > 0 ? () => (window.location.href = "/work") : undefined;
  const { hover, handlers } = useInteractive(go);
  const W = 1.7;
  const H = 2.5;
  const D = 0.36;
  const t = 0.03;
  const shelves = [0.42, 0.95, 1.48, 2.01];
  const x = LEFT_X + 0.25 + W / 2;
  const z = BACK_Z + D / 2 + 0.01;
  const bookScale = Math.min(0.75 / books.size.x, 0.3 / books.size.y);
  return (
    <group position={[x, 0, z]} {...handlers}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (W / 2 - t / 2), H / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[t, H, D]} />
          <meshStandardMaterial {...walnut} />
        </mesh>
      ))}
      <mesh position={[0, H - t / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, t, D]} />
        <meshStandardMaterial {...walnut} />
      </mesh>
      <mesh position={[0, H / 2, -D / 2 + 0.005]} receiveShadow>
        <boxGeometry args={[W, H, 0.01]} />
        <meshStandardMaterial color="#21180f" roughness={0.8} />
      </mesh>
      {[0.05, ...shelves].map((y) => (
        <mesh key={y} position={[0, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[W - 2 * t, t, D]} />
          <meshStandardMaterial {...walnut} />
        </mesh>
      ))}
      <primitive object={books.object} position={[-0.25, shelves[1] + t / 2, 0.02]} scale={bookScale} />
      <primitive object={books2.object} position={[0.2, shelves[2] + t / 2, 0.02]} scale={bookScale} />
      <primitive object={books3.object} position={[0.3, 0.05 + t / 2, 0.02]} scale={bookScale} />
      <primitive object={books4.object} position={[-0.3, shelves[0] + t / 2, 0.02]} scale={bookScale} />
      <primitive object={vase.object} position={[-0.45, shelves[3] + t / 2, 0]} scale={0.34 / vase.size.y} />
      <HoverHint show={hover} text={`Case logs (${caseLogCount})`} y={H + 0.12} />
    </group>
  );
}

MODELS.forEach((id) => useGLTF.preload(modelUrl(id)));
