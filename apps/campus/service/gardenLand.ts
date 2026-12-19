import * as THREE from "three";

export type LandSpec = {
  url: string;
  width: number;
  height: number;
  grassV: readonly [number, number];
};

export function makeLandPlane(
  width: number,
  height: number,
  map: THREE.Texture | null = null,
  grassV: readonly [number, number] = [0, 1],
) {
  const geometry = new THREE.PlaneGeometry(width, height);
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
      alphaTest: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0;
  return mesh;
}

export const SPACE_LAND: Record<string, LandSpec> = {
  "space-harness": {
    url: "/brand/scenes/garden-hill-tree.webp",
    width: 7.4,
    height: 5.4,
    grassV: [0.25, 0.42],
  },
  "space-quiet": {
    url: "/brand/scenes/cloud-logo-bed.webp",
    width: 5.8,
    height: 3.6,
    grassV: [0, 1],
  },
};

export const CLOUD_CUTOUTS = [
  { url: "/brand/scenes/cloud-wide.webp", x: -8, y: 5.2, z: -16, scale: 7 },
  { url: "/brand/scenes/cloud-bank.webp", x: 7, y: 4.4, z: -14, scale: 5.5 },
  { url: "/brand/scenes/cloud-low.webp", x: -2, y: 3.2, z: -12, scale: 4.5 },
  { url: "/brand/scenes/cloud-round.webp", x: 4, y: 5.8, z: -17, scale: 3.6 },
];
