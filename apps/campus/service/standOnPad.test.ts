import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { standOnPad } from "./standOnPad.ts";

describe("standOnPad", () => {
  it("standOnPad.centersTheMesh", () => {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    geometry.translate(1, 0, 2);
    const mesh = new THREE.Mesh(geometry);
    standOnPad(mesh, 1, 10);
    mesh.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(mesh);
    const center = box.getCenter(new THREE.Vector3());
    assert.ok(Math.abs(center.x) < 1e-6, `center.x ${center.x}`);
    assert.ok(Math.abs(center.z) < 1e-6, `center.z ${center.z}`);
    assert.ok(Math.abs(box.min.y) < 1e-6, `feet ${box.min.y}`);
  });

  it("standOnPad.keepsTheHeight", () => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(4, 1, 4));
    standOnPad(mesh, 1.05, 0.32);
    mesh.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(mesh);
    const size = box.getSize(new THREE.Vector3());
    assert.ok(Math.abs(size.y - 1.05) < 1e-6, `height ${size.y}`);
    assert.ok(Math.abs(box.min.y) < 1e-6, `feet ${box.min.y}`);
  });
});
