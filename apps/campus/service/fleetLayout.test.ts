import { describe, it } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FleetFileFacade } from "../dataaccess/fleetFileFacade.ts";
import { FleetPictureFacade } from "../businesslogic/fleetPictureFacade.ts";
import type { Picture } from "../commons/picture.ts";
import {
  apparentHeight,
  CAMERA_FOV,
  cameraFor,
  distanceTo,
  FIGURE_HEIGHT,
  FOOT_SPAN,
  LABEL_Y,
  LABEL_Z,
  layoutFleet,
  STUCK_SPRITE_SCALE,
  visibleBodyPixels,
  type CameraPose,
  type FleetLayout,
  type Spot,
} from "./fleetLayout.ts";
import { SPACE_LAND } from "./gardenLand.ts";

const fixturePath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../fixtures/fleet.sample.json",
);

const ASPECT = (1440 - 280) / 900;

function ndc(pose: CameraPose, x: number, y: number, z: number) {
  const fx = pose.x - pose.tx;
  const fy = pose.y - pose.ty;
  const fz = pose.z - pose.tz;
  const fl = Math.hypot(fx, fy, fz);
  const zx = fx / fl;
  const zy = fy / fl;
  const zz = fz / fl;
  let xx = zz;
  let xy = 0;
  let xz = -zx;
  const xl = Math.hypot(xx, xy, xz);
  xx /= xl;
  xy /= xl;
  xz /= xl;
  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;
  const dx = x - pose.x;
  const dy = y - pose.y;
  const dz = z - pose.z;
  const camX = xx * dx + xy * dy + xz * dz;
  const camY = yx * dx + yy * dy + yz * dz;
  const camZ = zx * dx + zy * dy + zz * dz;
  const sy = 1 / Math.tan((CAMERA_FOV * Math.PI) / 360);
  const sx = sy / ASPECT;
  return { x: (sx * camX) / -camZ, y: (sy * camY) / -camZ, inFront: camZ < 0 };
}

function inCanvas(pose: CameraPose, x: number, y: number, z: number) {
  const p = ndc(pose, x, y, z);
  return p.inFront && Math.abs(p.x) <= 0.92 && Math.abs(p.y) <= 0.92;
}

function labelCorners(spot: Spot) {
  const half = FOOT_SPAN / 2;
  return [
    { x: spot.x - half, y: LABEL_Y, z: spot.z + LABEL_Z },
    { x: spot.x + half, y: LABEL_Y, z: spot.z + LABEL_Z },
  ];
}

async function sample() {
  const snapshot = await new FleetFileFacade().loadFleet(fixturePath);
  const facade = new FleetPictureFacade();
  const island = facade.picture(snapshot, { level: "island" }, 180);
  const layout = layoutFleet(island.spaces);
  return { facade, snapshot, island, layout };
}

function figureOf(layout: FleetLayout, id: string) {
  const spot = layout.figures.find((item) => item.id === id);
  assert.ok(spot, id);
  return spot;
}

describe("fleetLayout", () => {
  it("wideShot.leadIsAtLeast90", async () => {
    const { island, layout } = await sample();
    const cam = cameraFor(island, layout);
    const lead = figureOf(layout, "spine-tm");
    const px = visibleBodyPixels(cam, lead);
    assert.ok(px >= 130, `visible body ${px}`);
  });

  it("layout.labelsSitAboveTheFace", () => {
    assert.ok(LABEL_Y > FIGURE_HEIGHT, `LABEL_Y ${LABEL_Y}`);
    assert.equal(LABEL_Z, 0);
  });

  it("layout.leadStandsInTheCenter", async () => {
    const { island, layout } = await sample();
    const team = layout.teams.find((item) => item.id === "spine");
    const lead = figureOf(layout, "spine-tm");
    assert.ok(team);
    assert.ok(Math.hypot(lead.x - team.x, lead.z - team.z) < 0.05);
  });

  it("layout.fourAroundTheLead", async () => {
    const { island, layout } = await sample();
    const team = island.spaces[0].teams.find((item) => item.id === "spine");
    assert.ok(team);
    const lead = figureOf(layout, "spine-tm");
    const others = team.agents.filter((agent) => agent.role !== "tm").map((agent) => figureOf(layout, agent.id));
    assert.equal(others.length, 4);
    for (const other of others) {
      const gap = Math.hypot(other.x - lead.x, other.z - lead.z);
      assert.ok(gap >= FOOT_SPAN, `${other.id} ${gap}`);
    }
  });

  it("layout.bothHarnessTeamsShareTheHill", async () => {
    const { layout } = await sample();
    const hill = layout.spaces.find((item) => item.id === "space-harness");
    assert.ok(hill);
    const spine = layout.teams.find((item) => item.id === "spine");
    const campus = layout.teams.find((item) => item.id === "campus");
    assert.ok(spine);
    assert.ok(campus);
    assert.ok(Math.hypot(spine.x - hill.x, spine.z - hill.z) < hill.radius);
    assert.ok(Math.hypot(campus.x - hill.x, campus.z - hill.z) < hill.radius);
  });

  it("layout.spacesAreDifferentPlaces", async () => {
    const { layout } = await sample();
    assert.equal(layout.spaces.length, 2);
    const [a, b] = layout.spaces;
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 6, "land between spaces");
    assert.ok(a.radius > layout.teams[0].radius);
    assert.ok(b.radius > layout.teams[0].radius);
  });

  it("layout.wideShotKeepsABody", async () => {
    const { island, layout } = await sample();
    const cam = cameraFor(island, layout);
    const person = figureOf(layout, "spine-eng");
    const dist = distanceTo(cam, person.x, FIGURE_HEIGHT / 2, person.z);
    assert.equal(FIGURE_HEIGHT, 1.55);
    assert.ok(apparentHeight(dist, FIGURE_HEIGHT) >= 0.09, `apparent ${apparentHeight(dist, FIGURE_HEIGHT)}`);
  });

  it("layout.neighborsClear", async () => {
    const { island, layout } = await sample();
    for (const space of island.spaces) {
      for (const team of space.teams) {
        const members = team.agents.map((agent) => figureOf(layout, agent.id));
        for (let i = 0; i < members.length; i++) {
          for (let j = i + 1; j < members.length; j++) {
            const gap = Math.hypot(members[i].x - members[j].x, members[i].z - members[j].z);
            assert.ok(gap >= FOOT_SPAN, `${members[i].id} ${members[j].id} ${gap}`);
          }
        }
      }
    }
  });

  it("layout.bodiesDoNotOverlap", async () => {
    const { island, layout } = await sample();
    for (const space of island.spaces) {
      for (const team of space.teams) {
        const members = team.agents.map((agent) => figureOf(layout, agent.id));
        for (let i = 0; i < members.length; i++) {
          for (let j = i + 1; j < members.length; j++) {
            const gap = Math.hypot(members[i].x - members[j].x, members[i].z - members[j].z);
            const need = members[i].radius + members[j].radius;
            assert.ok(gap >= need, `${members[i].id} ${members[j].id} ${gap}`);
          }
        }
      }
    }
  });

  it("layout.padsDoNotOverlap", async () => {
    const { island, layout } = await sample();
    for (let i = 0; i < layout.spaces.length; i++) {
      for (let j = i + 1; j < layout.spaces.length; j++) {
        const gap = Math.hypot(layout.spaces[i].x - layout.spaces[j].x, layout.spaces[i].z - layout.spaces[j].z);
        assert.ok(
          gap >= layout.spaces[i].radius + layout.spaces[j].radius,
          `${layout.spaces[i].id} ${layout.spaces[j].id} ${gap}`,
        );
      }
    }
    for (const space of island.spaces) {
      const teams = layout.teams.filter((team) => space.teams.some((item) => item.id === team.id));
      for (let i = 0; i < teams.length; i++) {
        for (let j = i + 1; j < teams.length; j++) {
          const gap = Math.hypot(teams[i].x - teams[j].x, teams[i].z - teams[j].z);
          assert.ok(gap >= teams[i].radius + teams[j].radius, `${teams[i].id} ${teams[j].id} ${gap}`);
        }
      }
    }
  });

  it("layout.labelsReadAtWide", async () => {
    const { island, layout } = await sample();
    const cam = cameraFor(island, layout);
    const person = figureOf(layout, "spine-eng");
    const dist = distanceTo(cam, person.x, 0.04, person.z);
    const visible = 2 * dist * Math.tan((CAMERA_FOV * Math.PI) / 360) * ASPECT;
    const apparent = FOOT_SPAN / visible;
    assert.ok(FOOT_SPAN >= 1.0, `FOOT_SPAN ${FOOT_SPAN}`);
    assert.ok(apparent >= 0.07, `label apparent ${apparent}`);
  });

  it("layout.wideFitsNamesAndStuck", async () => {
    const { island, layout } = await sample();
    const cam = cameraFor(island, layout);
    for (const spot of layout.figures) {
      assert.ok(inCanvas(cam, spot.x, FIGURE_HEIGHT / 2, spot.z), spot.id);
    }
  });

  it("layout.spaceClickKeepsBothTeams", async () => {
    const { facade, snapshot, layout } = await sample();
    const picture = facade.picture(snapshot, { level: "space", spaceId: "space-harness" }, 180);
    const cam = cameraFor(picture, layout);
    assert.equal(picture.level, "space");
    if (picture.level !== "space") return;
    const maxZ = Math.max(
      ...picture.teams.flatMap((team) => team.agents.map((agent) => figureOf(layout, agent.id).z)),
    );
    assert.ok(cam.z > maxZ, `camera ${cam.z} behind ring ${maxZ}`);
    const lead = figureOf(layout, "spine-tm");
    assert.ok(visibleBodyPixels(cam, lead) >= 90, `lead ${visibleBodyPixels(cam, lead)}`);
    for (const team of picture.teams) {
      for (const agent of team.agents) {
        const spot = figureOf(layout, agent.id);
        assert.ok(inCanvas(cam, spot.x, FIGURE_HEIGHT / 2, spot.z), agent.id);
      }
    }
  });

  it("layout.teamClickKeepsFive", async () => {
    const { facade, snapshot, layout } = await sample();
    const picture = facade.picture(
      snapshot,
      { level: "team", spaceId: "space-harness", teamId: "spine" },
      180,
    );
    const cam = cameraFor(picture, layout);
    assert.equal(picture.level, "team");
    if (picture.level !== "team") return;
    assert.equal(picture.team.agents.length, 5);
    for (const agent of picture.team.agents) {
      const spot = figureOf(layout, agent.id);
      assert.ok(inCanvas(cam, spot.x, FIGURE_HEIGHT / 2, spot.z), agent.id);
      for (const corner of labelCorners(spot)) {
        assert.ok(inCanvas(cam, corner.x, corner.y, corner.z), `${agent.id} label`);
      }
    }
  });

  it("layout.harnessClickComesInTo90", async () => {
    const { facade, snapshot, layout } = await sample();
    const picture = facade.picture(snapshot, { level: "space", spaceId: "space-harness" }, 180);
    const cam = cameraFor(picture, layout);
    const lead = figureOf(layout, "spine-tm");
    const px = visibleBodyPixels(cam, lead);
    assert.ok(px >= 90, `harness lead ${px}`);
  });

  it("stuck.wordsYouCanRead", () => {
    assert.ok(STUCK_SPRITE_SCALE >= 0.9, `scale ${STUCK_SPRITE_SCALE}`);
  });

  it("layout.quietPadStaysInFrame", async () => {
    const { facade, snapshot, layout } = await sample();
    const picture = facade.picture(snapshot, { level: "space", spaceId: "space-quiet" }, 180);
    const cam = cameraFor(picture, layout);
    const space = layout.spaces.find((item) => item.id === "space-quiet");
    assert.ok(space);
    const land = SPACE_LAND["space-quiet"];
    for (const dx of [-0.7, 0.7]) {
      for (const dz of [-0.7, 0.7]) {
        const x = space.x + (dx * land.width) / 2;
        const z = space.z + (dz * land.height) / 2;
        assert.ok(inCanvas(cam, x, 0, z), `pad ${x} ${z}`);
      }
    }
  });

  it("layout.personClickCentersTheBody", async () => {
    const { facade, snapshot, layout } = await sample();
    const picture: Picture = facade.picture(
      snapshot,
      { level: "agent", spaceId: "space-harness", teamId: "spine", agentId: "spine-sec" },
      180,
    );
    const cam = cameraFor(picture, layout);
    const spot = figureOf(layout, "spine-sec");
    const p = ndc(cam, spot.x, FIGURE_HEIGHT / 2, spot.z);
    assert.ok(p.inFront, "in front");
    assert.ok(Math.abs(p.x) < 0.25, `x ${p.x}`);
    assert.ok(Math.abs(p.y) < 0.35, `y ${p.y}`);
    assert.ok(inCanvas(cam, spot.x, FIGURE_HEIGHT + 0.55, spot.z), "stuck");
  });
});
