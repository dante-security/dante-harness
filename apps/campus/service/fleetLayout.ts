import type { Picture, WorldSpace } from "../commons/picture.ts";

export const FIGURE_HEIGHT = 1.05;
export const CAMERA_FOV = 42;
export const FOOT_SPAN = 1.55;
export const CANVAS_ASPECT = (1440 - 280) / 900;

export type Spot = { id: string; x: number; z: number; radius: number; height: number };
export type CameraPose = { x: number; y: number; z: number; tx: number; ty: number; tz: number };
export type Point = { x: number; y: number; z: number };

export type FleetLayout = {
  spaces: Spot[];
  teams: Spot[];
  figures: Spot[];
};

const BODY_SPAN = 1.85;
const RING = BODY_SPAN / (2 * Math.sin(Math.PI / 5));
const TEAM_RADIUS = RING + 0.32;
const TEAM_GAP = TEAM_RADIUS * 2 + 0.2;
const SPACE_RADIUS = 1.15;
const LABEL_Z = 0.36;
const STUCK_Y = FIGURE_HEIGHT + 0.55;
const FRAME_LIMIT = 0.88;

export function layoutFleet(spaces: WorldSpace[]): FleetLayout {
  const laid: FleetLayout = { spaces: [], teams: [], figures: [] };
  const blocks = spaces.map((space) => (Math.max(1, space.teams.length) - 1) * TEAM_GAP);
  const gaps = spaces.length > 1 ? TEAM_GAP : 0;
  const total = blocks.reduce((sum, w) => sum + w, 0) + gaps * Math.max(0, spaces.length - 1);
  let cursor = -total / 2;
  spaces.forEach((space, i) => {
    const width = blocks[i];
    const sx = cursor + width / 2;
    const sz = -2.15;
    laid.spaces.push({ id: space.id, x: sx, z: sz, radius: SPACE_RADIUS, height: 0 });
    laid.figures.push({
      id: space.skazi.id,
      x: sx,
      z: sz,
      radius: 0.42,
      height: FIGURE_HEIGHT + 0.1,
    });
    space.teams.forEach((team, t) => {
      const tx = cursor + t * TEAM_GAP;
      const tz = 0.95;
      laid.teams.push({ id: team.id, x: tx, z: tz, radius: TEAM_RADIUS, height: 0 });
      team.agents.forEach((agent, a) => {
        const angle = (a / Math.max(1, team.agents.length)) * Math.PI * 2 - Math.PI / 2;
        laid.figures.push({
          id: agent.id,
          x: tx + Math.cos(angle) * RING,
          z: tz + Math.sin(angle) * RING,
          radius: 0.28,
          height: FIGURE_HEIGHT,
        });
      });
    });
    cursor += width + (i < spaces.length - 1 ? TEAM_GAP : 0);
  });
  return laid;
}

export function apparentHeight(distance: number, subjectHeight: number, fovDeg = CAMERA_FOV) {
  const visible = 2 * distance * Math.tan((fovDeg * Math.PI) / 360);
  return subjectHeight / Math.max(0.001, visible);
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

function frameSpots(points: Point[]): CameraPose {
  const n = Math.max(1, points.length);
  const tx = points.reduce((sum, point) => sum + point.x, 0) / n;
  const ty = points.reduce((sum, point) => sum + point.y, 0) / n;
  const tz = points.reduce((sum, point) => sum + point.z, 0) / n;
  const lookY = Math.max(0.55, Math.min(ty, 1));
  const maxZ = Math.max(...points.map((point) => point.z));
  let dist = 2.2;
  for (let i = 0; i < 48; i++) {
    const y = Math.min(8, lookY + dist * 0.32);
    const pose: CameraPose = { x: tx, y, z: Math.max(maxZ + 1.15, tz + dist), tx, ty: lookY, tz };
    if (fits(pose, points)) return pose;
    dist *= 1.12;
  }
  return { x: tx, y: Math.min(8, lookY + dist * 0.32), z: tz + dist, tx, ty: lookY, tz };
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
  const spots = figuresOn(picture, layout);
  if (!spots.length) return { x: 0.15, y: 2.75, z: 6.9, tx: 0.15, ty: 0.7, tz: 0 };
  return frameSpots(pointsFor(spots));
}

export function distanceTo(pose: CameraPose, x: number, y: number, z: number) {
  return Math.hypot(pose.x - x, pose.y - y, pose.z - z);
}
