import * as THREE from "three";

export function standOnPad(model: THREE.Object3D, height: number, padRadius: number) {
  model.position.set(0, 0, 0);
  model.rotation.set(0, 0, 0);
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  let scale = height / Math.max(0.001, size.y);
  const xz = Math.max(size.x, size.z) * scale;
  const maxXz = padRadius * 1.15;
  if (xz > maxXz) scale *= maxXz / xz;
  model.scale.multiplyScalar(scale);
  model.updateMatrixWorld(true);
  box.setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= box.min.y;
}
