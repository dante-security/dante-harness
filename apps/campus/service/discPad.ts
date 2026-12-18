import * as THREE from "three";

export const DISC_HEIGHT = 0.36;

export function makeDiscPad(radius: number, side: THREE.Material, top: THREE.Material) {
  const disc = new THREE.Group();
  const inset = radius * 0.08;
  const height = DISC_HEIGHT;
  const wall = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(radius, 0),
        new THREE.Vector2(radius, height - inset),
        new THREE.Vector2(radius - inset * 0.5, height - inset * 0.2),
        new THREE.Vector2(radius - inset, height),
      ],
      48,
    ),
    side,
  );
  const surface = new THREE.Mesh(new THREE.CircleGeometry(radius - inset, 48), top);
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = height;
  disc.add(wall, surface);
  return disc;
}

export function padMeshes(disc: THREE.Group): THREE.Mesh[] {
  return disc.children.filter((child): child is THREE.Mesh => child instanceof THREE.Mesh);
}
