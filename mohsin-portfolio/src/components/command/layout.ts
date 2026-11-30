import type { PanelId } from "@/lib/panels";

export type Vec3 = [number, number, number];

export interface ScreenSlot {
  id: PanelId;
  position: Vec3;
  rotationY: number;
}

export interface SceneLayout {
  screens: ScreenSlot[];
  /** Size multiplier for screens on smaller viewports */
  scale: number;
  orb: Vec3;
  /** Height of the grid floor */
  floorY: number;
  camera: Vec3;
  target: Vec3;
  fov: number;
}

/** Screen size in world units (before `scale`). */
export const SCREEN_W = 2.8;
export const SCREEN_H = 1.8;
/** CSS pixels per world unit for the HTML drawn on each screen (matches Html distanceFactor 2.5). */
export const PX_PER_UNIT = 160;

/**
 * Where everything sits, based on the canvas shape:
 * wide screens get an arc of four screens, phones get a 2×2 stack around the orb.
 */
export function layoutFor(aspect: number): SceneLayout {
  if (aspect >= 1.25) {
    return {
      scale: 1,
      orb: [0, 0.33, 0.7],
      floorY: -1.45,
      camera: [0, 0.95, 8.6],
      target: [0, 0.5, 0],
      fov: 45,
      screens: [
        { id: "about", position: [-4.5, 1.55, -0.45], rotationY: 0.5 },
        { id: "skills", position: [-1.6, 2.05, -1.5], rotationY: 0.16 },
        { id: "experience", position: [1.6, 2.05, -1.5], rotationY: -0.16 },
        { id: "contact", position: [4.5, 1.55, -0.45], rotationY: -0.5 },
      ],
    };
  }
  if (aspect >= 0.85) {
    return {
      scale: 0.8,
      orb: [0, 0.2, 0.6],
      floorY: -1.55,
      camera: [0, 1.4, 11],
      target: [0, 0.8, 0],
      fov: 45,
      screens: [
        { id: "about", position: [-3.1, 1.0, -0.4], rotationY: 0.42 },
        { id: "skills", position: [-1.3, 2.35, -1.6], rotationY: 0.12 },
        { id: "experience", position: [1.3, 2.35, -1.6], rotationY: -0.12 },
        { id: "contact", position: [3.1, 1.0, -0.4], rotationY: -0.42 },
      ],
    };
  }
  return {
    scale: 0.88,
    orb: [0, 1.15, 0.4],
    floorY: -2.1,
    camera: [0, 0.6, 9.6],
    target: [0, 0.45, 0],
    fov: 55,
    screens: [
      { id: "about", position: [-1.31, 3.25, -0.8], rotationY: 0.08 },
      { id: "skills", position: [1.31, 3.25, -0.8], rotationY: -0.08 },
      { id: "experience", position: [-1.31, -0.95, -0.4], rotationY: 0.08 },
      { id: "contact", position: [1.31, -0.95, -0.4], rotationY: -0.08 },
    ],
  };
}
