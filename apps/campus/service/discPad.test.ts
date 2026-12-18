import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { makeDiscPad } from "./discPad.ts";

describe("discPad", () => {
  it("discPad.hasNoFlatCap", () => {
    const pad = makeDiscPad(3.2, new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial());
    pad.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const geom = obj.geometry;
      if (geom instanceof THREE.CylinderGeometry) {
        assert.ok(geom.parameters.height > 0.05, `cap height ${geom.parameters.height}`);
      }
    });
    const top = pad.children.find(
      (child): child is THREE.Mesh =>
        child instanceof THREE.Mesh && child.geometry instanceof THREE.CircleGeometry,
    );
    assert.ok(top, "top is a circle surface");
    const circle = top.geometry as THREE.CircleGeometry;
    assert.ok(Math.abs(circle.parameters.radius - 3.2 * 0.92) < 1e-6);
  });

  it("discPad.easesTheRim", () => {
    const pad = makeDiscPad(2, new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial());
    const wall = pad.children.find(
      (child): child is THREE.Mesh =>
        child instanceof THREE.Mesh && child.geometry instanceof THREE.LatheGeometry,
    );
    assert.ok(wall, "side is a lathe");
    const points = (wall.geometry as THREE.LatheGeometry).parameters.points;
    assert.ok(points[0].x > points[points.length - 1].x);
  });
});
