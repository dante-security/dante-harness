import type { Picture, WorldSpace } from "../commons/picture.ts";
import { SPACE_LAND } from "./gardenLand.ts";

/** Tall enough that a close three-quarter shot reads as a game character. */
export const FIGURE_HEIGHT = 1.55;
export const CAMERA_FOV = 40;
export const FOOT_SPAN = 1.25;
export const CANVAS_ASPECT = (1440 - 280) / 900;
export const FRAME_HEIGHT = 900;
export const STUCK_SPRITE_SCALE = 1.15;
/** Name plate sits above the head so faces stay clear. */
export const LABEL_Z = 0;
export const LABEL_Y = FIGURE_HEIGHT + 0.28;

export type Spot = { id: string; x: number; z: number; radius: number; height: number };
export type CameraPose = { x: number; y: number; z: number; tx: number; ty: number; tz: number };
export type Point = { x: number; y: number; z: number };

export type FleetLayout = {
  spaces: Spot[];
  teams: Spot[];
  figures: Spot[];
};

const RING = 1.35;
const TEAM_RADIUS = RING + 0.4;
const SPACE_GAP = 6.2;
const FRAME_LIMIT = 0.92;
const FACE_Y = FIGURE_HEIGHT * 0.7;
const STUCK_Y = FIGURE_HEIGHT + 0.55;
/** Lead body height on the wide shot — game-readable, not a speck. */
const MIN_LEAD_PX = 130;

export function layoutFleet(spaces: WorldSpace[]): FleetLayout {
  const laid: FleetLayout = { spaces: [], teams: [], figures: [] };
  const nSpaces = Math.max(1, spaces.length);
  spaces.forEach((space, i) => {
    const originX = (i - (nSpaces - 1) / 2) * SPACE_GAP;
    const originZ = 0;
    laid.spaces.push({
      id: space.id,
      x: originX,
      z: originZ,
      radius: Math.min(TEAM_RADIUS * 2.0, SPACE_GAP / 2 - 0.25),
      height: 0,
    });
    laid.figures.push({
      id: space.skazi.id,
      x: originX,
      z: originZ - 2.6,
      radius: 0.45,
      height: FIGURE_HEIGHT + 0.12,
    });
    const teams = space.teams;
    const teamCount = Math.max(1, teams.length);
    const teamSpread = TEAM_RADIUS * 2.3;
    teams.forEach((team, t) => {
      const tx = originX + (t - (teamCount - 1) / 2) * teamSpread;
      const tz = originZ + 0.2;
      laid.teams.push({ id: team.id, x: tx, z: tz, radius: TEAM_RADIUS, height: 0 });
      const lead = team.agents.find((agent) => agent.role === "tm");
      const others = team.agents.filter((agent) => agent.role !== "tm");
      if (lead) {
        laid.figures.push({ id: lead.id, x: tx, z: tz, radius: 0.38, height: FIGURE_HEIGHT });
      }
      others.forEach((agent, a) => {
        const angle = (a / Math.max(1, others.length)) * Math.PI * 2 - Math.PI / 2;
        laid.figures.push({
          id: agent.id,
          x: tx + Math.cos(angle) * RING,
          z: tz + Math.sin(angle) * RING,
          radius: 0.32,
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

function bodyPoints(figures: Spot[], withLabels = false): Point[] {
  return figures.flatMap((spot) => {
    const points: Point[] = [
      { x: spot.x, y: FIGURE_HEIGHT / 2, z: spot.z },
      { x: spot.x, y: 0, z: spot.z },
      { x: spot.x, y: STUCK_Y, z: spot.z },
    ];
    if (withLabels) {
      points.push(
        { x: spot.x, y: LABEL_Y, z: spot.z + LABEL_Z },
        { x: spot.x - FOOT_SPAN / 2, y: LABEL_Y, z: spot.z + LABEL_Z },
        { x: spot.x + FOOT_SPAN / 2, y: LABEL_Y, z: spot.z + LABEL_Z },
      );
    }
    return points;
  });
}

function mean(points: Point[], key: keyof Point) {
  return points.reduce((sum, point) => sum + point[key], 0) / Math.max(1, points.length);
}

/** Three-quarter view — people read as characters, not top-down dots. */
function lookAtCrowd(tx: number, tz: number, dist: number): CameraPose {
  return {
    x: tx,
    y: Math.max(1.6, dist * 0.34),
    z: tz + dist,
    tx,
    ty: FACE_Y * 0.9,
    tz,
  };
}

function frameSpots(points: Point[], minLead?: Spot): CameraPose {
  const tx = mean(points, "x");
  const tz = mean(points, "z");
  let dist = 3.4;
  let chosen = lookAtCrowd(tx, tz, dist);
  let fitted: CameraPose | null = null;
  for (let i = 0; i < 48; i++) {
    const pose = lookAtCrowd(tx, tz, dist);
    const px = minLead ? visibleBodyPixels(pose, minLead) : 999;
    if (fits(pose, points)) {
      fitted = pose;
      if (px >= MIN_LEAD_PX) return pose;
      break;
    }
    if (px >= MIN_LEAD_PX) chosen = pose;
    dist *= 1.065;
  }
  return fitted ?? chosen;
}

function landCorners(space: Spot): Point[] {
  const land = SPACE_LAND[space.id];
  if (!land) return [];
  const r = Math.max(land.width, land.height) / 2;
  return [
    { x: space.x - r * 0.65, y: 0, z: space.z - r * 0.65 },
    { x: space.x + r * 0.65, y: 0, z: space.z - r * 0.65 },
    { x: space.x - r * 0.65, y: 0, z: space.z + r * 0.65 },
    { x: space.x + r * 0.65, y: 0, z: space.z + r * 0.65 },
  ];
}

function leadOn(spots: Spot[]): Spot | undefined {
  return spots.find((spot) => spot.id.endsWith("-tm")) ?? spots[0];
}

function framePerson(spot: Spot): CameraPose {
  return {
    x: spot.x,
    y: FACE_Y + 0.7,
    z: spot.z + 3.9,
    tx: spot.x,
    ty: FACE_Y,
    tz: spot.z,
  };
}

function figuresOn(picture: Picture, layout: FleetLayout): Spot[] {
  if (picture.level === "space") {
    const ids = new Set(picture.teams.flatMap((team) => team.agents.map((agent) => agent.id)));
    ids.add(picture.skazi.id);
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
  if (!spots.length) return lookAtCrowd(0, 0, 6);
  const lead = leadOn(spots);
  if (picture.level === "island") {
    return frameSpots(bodyPoints(spots, false), lead);
  }
  if (picture.level === "space") {
    const space = layout.spaces.find((item) => item.id === picture.spaceId);
    const points = [...bodyPoints(spots, true), ...(space ? landCorners(space) : [])];
    return frameSpots(points, lead);
  }
  return frameSpots(bodyPoints(spots, true), lead);
}

export function distanceTo(pose: CameraPose, x: number, y: number, z: number) {
  return Math.hypot(pose.x - x, pose.y - y, pose.z - z);
}
