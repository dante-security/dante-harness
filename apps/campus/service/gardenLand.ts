import * as THREE from "three";

export function makeLandPlane(width: number, height: number, map: THREE.Texture | null = null) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      alphaTest: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  mesh.position.y = height / 2;
  return mesh;
}

export const SPACE_LAND: Record<string, { url: string; width: number; height: number }> = {
  "space-harness": { url: "/brand/scenes/garden-hill-tree.webp", width: 14, height: 6 },
  "space-quiet": { url: "/brand/scenes/garden-hedges-desk.webp", width: 10, height: 4 },
};

export const TEAM_LAND: Record<string, { url: string; width: number; height: number }> = {
  campus: { url: "/brand/scenes/garden-tree-right.webp", width: 8, height: 4.2 },
};

export const CLOUD_CUTOUTS = [
  { url: "/brand/scenes/cloud-wide.webp", x: -7, y: 5.4, z: -14, scale: 7 },
  { url: "/brand/scenes/cloud-bank.webp", x: 6, y: 4.6, z: -12, scale: 5.5 },
  { url: "/brand/scenes/cloud-low.webp", x: -1.5, y: 3.4, z: -10, scale: 4.5 },
  { url: "/brand/scenes/cloud-round.webp", x: 3.2, y: 6.1, z: -15, scale: 3.6 },
];
