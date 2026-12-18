import type { Picture, WorldSpace } from "../commons/picture.ts";

export const FIGURE_HEIGHT = 1.05;
export const CAMERA_FOV = 42;
export const FOOT_SPAN = 0.72;

export type Spot = { id: string; x: number; z: number; radius: number; height: number };
export type CameraPose = { x: number; y: number; z: number; tx: number; ty: number; tz: number };

export type FleetLayout = {
  spaces: Spot[];
  teams: Spot[];
  figures: Spot[];
};

const RING = FOOT_SPAN / (2 * Math.sin(Math.PI / 5)) * 1.02;
const TEAM_RADIUS = RING + 0.32;
const TEAM_GAP = TEAM_RADIUS * 2 + 0.2;
const SPACE_RADIUS = 1.15;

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

export function cameraFor(picture: Picture, layout: FleetLayout): CameraPose {
  if (picture.level === "space") {
    const spot = layout.spaces.find((item) => item.id === picture.spaceId);
    if (spot) return { x: spot.x, y: 2.2, z: spot.z + 3.8, tx: spot.x, ty: 0.7, tz: spot.z + 1.2 };
  }
  if (picture.level === "team") {
    const spot = layout.teams.find((item) => item.id === picture.team.id);
    if (spot) return { x: spot.x, y: 1.75, z: spot.z + 2.7, tx: spot.x, ty: 0.75, tz: spot.z };
  }
  if (picture.level === "agent") {
    const spot = layout.figures.find((item) => item.id === picture.agent.id);
    if (spot) return { x: spot.x, y: 1.5, z: spot.z + 2.2, tx: spot.x, ty: 0.85, tz: spot.z };
  }
  return { x: 0.15, y: 2.75, z: 6.9, tx: 0.15, ty: 0.7, tz: 0 };
}

export function distanceTo(pose: CameraPose, x: number, y: number, z: number) {
  return Math.hypot(pose.x - x, pose.y - y, pose.z - z);
}
