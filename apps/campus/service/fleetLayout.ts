import type { Picture, WorldSpace } from "../commons/picture.ts";
import { SPACE_LAND } from "./gardenLand.ts";

export const FIGURE_HEIGHT = 1.05;
export const CAMERA_FOV = 42;
export const FOOT_SPAN = 1.55;
export const CANVAS_ASPECT = (1440 - 280) / 900;
export const FRAME_HEIGHT = 900;
export const STUCK_SPRITE_SCALE = 1.2;

export type Spot = { id: string; x: number; z: number; radius: number; height: number };
export type CameraPose = { x: number; y: number; z: number; tx: number; ty: number; tz: number };
export type Point = { x: number; y: number; z: number };

export type FleetLayout = {
  spaces: Spot[];
  teams: Spot[];
  figures: Spot[];
};

const RING = FOOT_SPAN * 1.08;
const TEAM_RADIUS = RING + 0.45;
const SPACE_RADIUS = TEAM_RADIUS * 2.2;
const LABEL_Z = 0.36;
const STUCK_Y = FIGURE_HEIGHT + 0.55;
const FRAME_LIMIT = 0.88;
const FACE_Y = FIGURE_HEIGHT * 0.78;

export function layoutFleet(spaces: WorldSpace[]): FleetLayout {
  const laid: FleetLayout = { spaces: [], teams: [], figures: [] };
  const place = [
    { x: -3.2, z: -1.1 },
    { x: 6.4, z: -4.2 },
  ];
  spaces.forEach((space, i) => {
    const origin = place[i] ?? { x: i * 8, z: -1 };
    laid.spaces.push({ id: space.id, x: origin.x, z: origin.z, radius: SPACE_RADIUS, height: 0 });
    laid.figures.push({
      id: space.skazi.id,
      x: origin.x - 0.4,
      z: origin.z - 0.8,
      radius: 0.42,
      height: FIGURE_HEIGHT + 0.1,
    });
    const n = Math.max(1, space.teams.length);
    const spread = TEAM_RADIUS * 2.15;
    space.teams.forEach((team, t) => {
      const tx = origin.x + (t - (n - 1) / 2) * spread;
      const tz = origin.z;
      laid.teams.push({ id: team.id, x: tx, z: tz, radius: TEAM_RADIUS, height: 0 });
      const lead = team.agents.find((agent) => agent.role === "tm");
      const others = team.agents.filter((agent) => agent.role !== "tm");
      if (lead) {
        laid.figures.push({ id: lead.id, x: tx, z: tz, radius: 0.32, height: FIGURE_HEIGHT });
      }
      others.forEach((agent, a) => {
        const angle = (a / Math.max(1, others.length)) * Math.PI * 2 - Math.PI / 2;
        laid.figures.push({
          id: agent.id,
          x: tx + Math.cos(angle) * RING,
          z: tz + Math.sin(angle) * RING,
          radius: 0.28,
          height: FIGURE_HEIGHT,
        });
      });
    });
  });
  return laid;
}

export function apparentHeight(distance: number, subjectHeight: number, fovDeg = CAMERA_FOV) {
  const visible = 2 * distance * Math.tan((fovDeg * Math.PI) / 360);
  return subjectHeight / Math.max(0.001, visible);
}

export function leadPixels(distance: number) {
  return apparentHeight(distance, FIGURE_HEIGHT) * FRAME_HEIGHT;
}

export function visibleBodyPixels(pose: CameraPose, spot: Spot) {
  const head = ndcOf(pose, spot.x, spot.height, spot.z);
  const feet = ndcOf(pose, spot.x, 0, spot.z);
  if (!head.inFront || !feet.inFront) return 0;
  return (Math.abs(head.y - feet.y) / 2) * FRAME_HEIGHT;
}

function ndcOf(pose: CameraPose, x: number, y: number, z: number) {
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
  const sx = sy / CANVAS_ASPECT;
  return { x: (sx * camX) / -camZ, y: (sy * camY) / -camZ, inFront: camZ < 0 };
}

function fits(pose: CameraPose, points: Point[]) {
  return points.every((point) => {
    const p = ndcOf(pose, point.x, point.y, point.z);
    return p.inFront && Math.abs(p.x) <= FRAME_LIMIT && Math.abs(p.y) <= FRAME_LIMIT;
  });
}

function pointsFor(figures: Spot[]): Point[] {
  return figures.flatMap((spot) => [
    { x: spot.x, y: FIGURE_HEIGHT / 2, z: spot.z },
    { x: spot.x - FOOT_SPAN / 2, y: 0.04, z: spot.z + LABEL_Z },
    { x: spot.x + FOOT_SPAN / 2, y: 0.04, z: spot.z + LABEL_Z },
    { x: spot.x, y: STUCK_Y, z: spot.z },
  ]);
}

function bodyPoints(figures: Spot[]): Point[] {
  return figures.map((spot) => ({ x: spot.x, y: FIGURE_HEIGHT / 2, z: spot.z }));
}

function mean(points: Point[], key: keyof Point) {
  return points.reduce((sum, point) => sum + point[key], 0) / Math.max(1, points.length);
}

function frameSpots(points: Point[]): CameraPose {
  const tx = mean(points, "x");
  const tz = mean(points, "z");
  let dist = 2.6;
  for (let i = 0; i < 48; i++) {
    const pose = lookDown(tx, tz, dist);
    if (fits(pose, points)) return pose;
    dist *= 1.08;
  }
  return lookDown(tx, tz, dist);
}

function lookDown(tx: number, tz: number, dist: number): CameraPose {
  return { x: tx, y: 0.2 + dist, z: tz + dist, tx, ty: 0.2, tz };
}

function frameWide(figures: Spot[], lead: Spot | undefined): CameraPose {
  const hill = lead
    ? figures.filter((spot) => Math.hypot(spot.x - lead.x, spot.z - lead.z) <= SPACE_RADIUS * 2)
    : figures;
  const points = bodyPoints(hill.length ? hill : figures);
  const tx = mean(points, "x");
  const tz = mean(points, "z");
  let dist = 2.8;
  let chosen = lookDown(tx, tz, dist);
  for (let i = 0; i < 36; i++) {
    const pose = lookDown(tx, tz, dist);
    const px = lead ? visibleBodyPixels(pose, lead) : 200;
    if (px < 90) break;
    chosen = pose;
    if (fits(pose, points)) return pose;
    dist *= 1.06;
  }
  return chosen;
}

function landCorners(space: Spot): Point[] {
  const land = SPACE_LAND[space.id];
  if (!land) return [];
  const halfW = land.width / 2;
  const halfD = land.height / 2;
  return [
    { x: space.x - halfW, y: 0, z: space.z - halfD },
    { x: space.x + halfW, y: 0, z: space.z - halfD },
    { x: space.x - halfW, y: 0, z: space.z + halfD },
    { x: space.x + halfW, y: 0, z: space.z + halfD },
  ];
}

function leadOn(spots: Spot[]): Spot | undefined {
  return spots.find((spot) => spot.id.endsWith("-tm")) ?? spots[0];
}

function framePerson(spot: Spot): CameraPose {
  return {
    x: spot.x,
    y: FACE_Y + 0.18,
    z: spot.z + 2.8,
    tx: spot.x,
    ty: FACE_Y,
    tz: spot.z,
  };
}

function figuresOn(picture: Picture, layout: FleetLayout): Spot[] {
  if (picture.level === "space") {
    const ids = new Set(picture.teams.flatMap((team) => team.agents.map((agent) => agent.id)));
    return layout.figures.filter((spot) => ids.has(spot.id));
  }
  if (picture.level === "team") {
    const ids = new Set(picture.team.agents.map((agent) => agent.id));
    return layout.figures.filter((spot) => ids.has(spot.id));
  }
  if (picture.level === "agent") {
    return layout.figures.filter((spot) => spot.id === picture.agent.id);
  }
  return layout.figures;
}

export function cameraFor(picture: Picture, layout: FleetLayout): CameraPose {
  if (picture.level === "agent") {
    const spot = layout.figures.find((item) => item.id === picture.agent.id);
    if (spot) return framePerson(spot);
  }
  const spots = figuresOn(picture, layout);
  if (!spots.length) return { x: 0.2, y: 2.05, z: 6, tx: 0.2, ty: FACE_Y, tz: 0 };
  if (picture.level === "island") {
    return frameWide(spots, layout.figures.find((item) => item.id === "spine-tm"));
  }
  if (picture.level === "space") {
    if (picture.spaceId === "space-quiet") {
      const space = layout.spaces.find((item) => item.id === picture.spaceId);
      const points = [...bodyPoints(spots), ...(space ? landCorners(space) : [])];
      return frameSpots(points);
    }
    return frameWide(spots, leadOn(spots));
  }
  return frameSpots(pointsFor(spots));
}

export function distanceTo(pose: CameraPose, x: number, y: number, z: number) {
  return Math.hypot(pose.x - x, pose.y - y, pose.z - z);
}
