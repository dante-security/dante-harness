import * as THREE from "three";

export type LandSpec = {
  url: string;
  width: number;
  height: number;
  grassV: readonly [number, number];
};

/** Soft pad under a team — cloud or grass crop, not a painted landscape mural. */
export function makeLandPlane(
  width: number,
  height: number,
  map: THREE.Texture | null = null,
  grassV: readonly [number, number] = [0, 1],
) {
  const geometry = new THREE.CircleGeometry(Math.max(width, height) / 2, 48);
  const uv = geometry.getAttribute("uv");
  const [v0, v1] = grassV;
  for (let i = 0; i < uv.count; i++) {
    uv.setY(i, v0 + uv.getY(i) * (v1 - v0));
  }
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      // High alpha cut so soft pad edges cannot paint over figure sprites.
      alphaTest: 0.45,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: 4,
      polygonOffsetUnits: 4,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.06;
  mesh.renderOrder = -20;
  return mesh;
}

/** Soft cloud pads only — no painted landscape murals under the cast. */
export const SPACE_LAND: Record<string, LandSpec> = {
  "space-harness": {
    url: "/brand/scenes/cloud-logo-bed.webp",
    width: 4.6,
    height: 4.6,
    grassV: [0, 1],
  },
  "space-quiet": {
    url: "/brand/scenes/cloud-logo-bed.webp",
    width: 4.0,
    height: 4.0,
    grassV: [0, 1],
  },
};

export const TEAM_PAD: LandSpec = {
  url: "/brand/scenes/cloud-logo-bed.webp",
  width: 3.2,
  height: 3.2,
  grassV: [0, 1],
};

export const CLOUD_CUTOUTS = [
  { url: "/brand/scenes/cloud-wide.webp", x: -9, y: 5.6, z: -18, scale: 8 },
  { url: "/brand/scenes/cloud-bank.webp", x: 8, y: 4.8, z: -16, scale: 6 },
  { url: "/brand/scenes/cloud-low.webp", x: -1, y: 3.6, z: -14, scale: 5 },
  { url: "/brand/scenes/cloud-round.webp", x: 5, y: 6.2, z: -19, scale: 4 },
];
