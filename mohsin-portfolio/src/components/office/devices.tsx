"use client";

import { Html } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import styles from "./office.module.css";

/*
 * Office equipment built from simple shapes with realistic materials
 * (there are no free photo-scanned models of modern monitors, headsets or desk phones).
 */

const ALU = { color: "#b9bdc3", metalness: 0.85, roughness: 0.32 } as const;
const BLACK_PLASTIC = { color: "#17181b", metalness: 0.1, roughness: 0.45 } as const;
const SOFT_TOUCH = { color: "#222327", metalness: 0, roughness: 0.85 } as const;

/** Hover + click behaviour shared by every interactive object. */
export function useInteractive(onSelect?: () => void) {
  const [hover, setHover] = useState(false);
  useEffect(() => {
    if (!onSelect) return;
    document.body.style.cursor = hover ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover, onSelect]);
  const handlers = onSelect
    ? {
        onClick: (e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect();
        },
        onPointerOver: (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHover(true);
        },
        onPointerOut: () => setHover(false),
      }
    : {};
  return { hover, handlers };
}

/** A small label that appears above an object on hover. */
export function HoverHint({ show, text, y }: { show: boolean; text: string; y: number }) {
  if (!show) return null;
  return (
    <Html position={[0, y, 0]} center zIndexRange={[20, 0]} pointerEvents="none">
      <div className={styles.hint}>{text}</div>
    </Html>
  );
}

/* ---------------- Monitor ---------------- */

export function Monitor({
  position,
  rotationY = 0,
  width = 0.62,
  height = 0.36,
  label,
  dim,
  night,
  onSelect,
  children,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
  label: string;
  dim: boolean;
  night: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  const { hover, handlers } = useInteractive(onSelect);
  const screenY = 0.13 + height / 2 + 0.012;
  const px = 1333; // HTML drawn at 1333 px per metre (distanceFactor 0.3)
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.006, 0.02]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.012, 0.17]} />
        <meshStandardMaterial {...ALU} />
      </mesh>
      <mesh position={[0, 0.14, -0.035]} castShadow>
        <boxGeometry args={[0.05, 0.27, 0.022]} />
        <meshStandardMaterial {...ALU} />
      </mesh>
      <mesh position={[0, screenY, -0.008]} castShadow {...handlers}>
        <boxGeometry args={[width + 0.016, height + 0.016, 0.03]} />
        <meshStandardMaterial {...BLACK_PLASTIC} />
      </mesh>
      <mesh position={[0, screenY, 0.0075]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial color="#000" emissive="#dfe6f2" emissiveIntensity={night ? 0.55 : 0.25} />
      </mesh>
      <Html
        transform
        occlude="blending"
        distanceFactor={0.3}
        position={[0, screenY, 0.009]}
        zIndexRange={[10, 0]}
        pointerEvents="none"
        className={styles.htmlLayer}
      >
        <div
          className={dim ? styles.dimmed : undefined}
          style={{ width: width * px, height: height * px, overflow: "hidden", display: "flex", flexDirection: "column" }}
        >
          {children}
        </div>
      </Html>
      <HoverHint show={hover} text={label} y={screenY + height / 2 + 0.07} />
    </group>
  );
}

/* ---------------- Wall-mounted TV ---------------- */

export function WallTV({
  position,
  width = 1.45,
  height = 0.82,
  label,
  dim,
  night,
  onSelect,
  children,
}: {
  position: [number, number, number];
  width?: number;
  height?: number;
  label: string;
  dim: boolean;
  night: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  const { hover, handlers } = useInteractive(onSelect);
  const px = 727; // distanceFactor 0.55
  return (
    <group position={position}>
      <mesh position={[0, 0, -0.02]} castShadow {...handlers}>
        <boxGeometry args={[width + 0.02, height + 0.02, 0.04]} />
        <meshStandardMaterial {...BLACK_PLASTIC} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.001]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial color="#000" emissive="#9fb3d1" emissiveIntensity={night ? 0.35 : 0.12} />
      </mesh>
      <Html
        transform
        occlude="blending"
        distanceFactor={0.55}
        position={[0, 0, 0.003]}
        zIndexRange={[10, 0]}
        pointerEvents="none"
        className={styles.htmlLayer}
      >
        <div
          className={dim ? styles.dimmed : undefined}
          style={{ width: width * px, height: height * px, overflow: "hidden", display: "flex", flexDirection: "column" }}
        >
          {children}
        </div>
      </Html>
      <HoverHint show={hover} text={label} y={height / 2 + 0.1} />
    </group>
  );
}

/* ---------------- Keyboard + mouse ---------------- */

export function Keyboard({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  const keys = useRef<THREE.InstancedMesh>(null);
  const cols = 15;
  const rows = 5;
  useEffect(() => {
    const m = keys.current;
    if (!m) return;
    const o = new THREE.Object3D();
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        o.position.set(-0.196 + c * 0.028, 0.013, -0.052 + r * 0.026);
        o.updateMatrix();
        m.setMatrixAt(i++, o.matrix);
      }
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.005, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.44, 0.01, 0.14]} />
        <meshStandardMaterial {...ALU} />
      </mesh>
      <instancedMesh ref={keys} args={[undefined, undefined, cols * rows]} castShadow>
        <boxGeometry args={[0.023, 0.006, 0.021]} />
        <meshStandardMaterial {...SOFT_TOUCH} />
      </instancedMesh>
      <mesh position={[0.32, 0.013, 0.01]} scale={[0.032, 0.016, 0.055]} castShadow>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color="#e7e8ea" roughness={0.35} />
      </mesh>
    </group>
  );
}

/* ---------------- Headset on a stand (plays the intro) ---------------- */

export function HeadsetStand({
  position,
  rotationY = 0,
  speaking,
  accent,
  onSelect,
}: {
  position: [number, number, number];
  rotationY?: number;
  speaking: boolean;
  accent: string;
  onSelect: () => void;
}) {
  const { hover, handlers } = useInteractive(onSelect);
  const led = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((s) => {
    if (led.current) led.current.emissiveIntensity = speaking ? 2 + Math.sin(s.clock.elapsedTime * 10) * 1.5 : 0.6;
  });
  return (
    <group position={position} rotation={[0, rotationY, 0]} {...handlers}>
      <mesh position={[0, 0.006, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.065, 0.07, 0.012, 48]} />
        <meshStandardMaterial {...ALU} />
      </mesh>
      <mesh position={[0, 0.13, 0]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.25, 16]} />
        <meshStandardMaterial {...ALU} />
      </mesh>
      <mesh position={[0, 0.255, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.01, 0.01, 0.07, 16]} />
        <meshStandardMaterial {...ALU} />
      </mesh>
      <mesh position={[0, 0.21, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <torusGeometry args={[0.085, 0.011, 16, 48, Math.PI]} />
        <meshStandardMaterial {...SOFT_TOUCH} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[0, 0.2, side * 0.085]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.042, 0.042, 0.03, 32]} />
            <meshStandardMaterial {...BLACK_PLASTIC} />
          </mesh>
          <mesh position={[0, 0, -side * 0.018]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.036, 0.036, 0.012, 32]} />
            <meshStandardMaterial color="#2c2d31" roughness={0.95} />
          </mesh>
        </group>
      ))}
      <mesh position={[0.04, 0.16, 0.1]} rotation={[0, 0, -0.9]} castShadow>
        <cylinderGeometry args={[0.004, 0.004, 0.11, 8]} />
        <meshStandardMaterial {...BLACK_PLASTIC} />
      </mesh>
      <mesh position={[0.085, 0.13, 0.1]}>
        <sphereGeometry args={[0.008, 16, 16]} />
        <meshStandardMaterial ref={led} color={accent} emissive={accent} emissiveIntensity={0.6} toneMapped={false} />
      </mesh>
      <HoverHint show={hover} text={speaking ? "Stop the intro" : "Play a short intro"} y={0.36} />
    </group>
  );
}

/* ---------------- Desk phone (opens Contact) ---------------- */

export function DeskPhone({
  position,
  rotationY = 0,
  accent,
  onSelect,
}: {
  position: [number, number, number];
  rotationY?: number;
  accent: string;
  onSelect: () => void;
}) {
  const { hover, handlers } = useInteractive(onSelect);
  const keys = useMemo(() => {
    const out: [number, number][] = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) out.push([-0.026 + c * 0.026, -0.03 + r * 0.02]);
    return out;
  }, []);
  return (
    <group position={position} rotation={[0, rotationY, 0]} {...handlers}>
      <group rotation={[-0.32, 0, 0]} position={[0, 0.03, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.2, 0.035, 0.18]} />
          <meshStandardMaterial {...BLACK_PLASTIC} />
        </mesh>
        <mesh position={[0.045, 0.0181, -0.045]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.07, 0.035]} />
          <meshStandardMaterial color="#000" emissive={accent} emissiveIntensity={0.5} toneMapped={false} />
        </mesh>
        {keys.map(([x, z], i) => (
          <mesh key={i} position={[0.045 + x, 0.019, 0.025 + z]} castShadow>
            <boxGeometry args={[0.018, 0.005, 0.013]} />
            <meshStandardMaterial color="#3a3c41" roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[-0.055, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <capsuleGeometry args={[0.022, 0.13, 8, 16]} />
          <meshStandardMaterial {...BLACK_PLASTIC} />
        </mesh>
      </group>
      <HoverHint show={hover} text="Contact" y={0.16} />
    </group>
  );
}

/* ---------------- Brass name plate on a walnut block (opens About) ---------------- */

export function NamePlate({
  position,
  rotationY = 0,
  name,
  title,
  walnut,
  onSelect,
}: {
  position: [number, number, number];
  rotationY?: number;
  name: string;
  title: string;
  walnut: THREE.MeshStandardMaterialParameters;
  onSelect: () => void;
}) {
  const { hover, handlers } = useInteractive(onSelect);
  const w = 0.34;
  return (
    <group position={position} rotation={[0, rotationY, 0]} {...handlers}>
      <mesh position={[0, 0.012, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.03, 0.024, 0.07]} />
        <meshStandardMaterial {...walnut} />
      </mesh>
      <group position={[0, 0.06, 0.005]} rotation={[-0.22, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[w, 0.075, 0.006]} />
          <meshStandardMaterial color="#c9a45c" metalness={1} roughness={0.28} />
        </mesh>
        <Html transform distanceFactor={0.25} position={[0, 0, 0.0035]} zIndexRange={[10, 0]} pointerEvents="none" className={styles.htmlLayer}>
          <div className={styles.plate} style={{ width: w * 1600, height: 0.075 * 1600 }}>
            <span className={styles.plateName}>{name}</span>
            <span className={styles.plateTitle}>{title}</span>
          </div>
        </Html>
      </group>
      <HoverHint show={hover} text="About me" y={0.17} />
    </group>
  );
}
