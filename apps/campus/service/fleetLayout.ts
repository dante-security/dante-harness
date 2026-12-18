import type { Picture, WorldSpace } from "../commons/picture.ts";

export const FIGURE_HEIGHT = 1.05;
export const CAMERA_FOV = 42;

export type Spot = { id: string; x: number; z: number; radius: number; height: number };
export type CameraPose = { x: number; y: number; z: number; tx: number; ty: number; tz: number };

export type FleetLayout = {
  spaces: Spot[];
  teams: Spot[];
  figures: Spot[];
};

const OPEN_X = 2.4;

export function layoutFleet(spaces: WorldSpace[]): FleetLayout {
  const laid: FleetLayout = { spaces: [], teams: [], figures: [] };
  spaces.forEach((space, i) => {
    const sx = (i - (spaces.length - 1) / 2) * 4.1 + OPEN_X;
    const sz = -0.45;
    laid.spaces.push({ id: space.id, x: sx, z: sz, radius: space.teams.length > 1 ? 1.55 : 1.35, height: 0 });
    laid.figures.push({
      id: space.skazi.id,
      x: sx,
      z: sz - 0.7,
      radius: 0.42,
      height: FIGURE_HEIGHT + 0.1,
    });
    const teamSpan = 1.5;
    space.teams.forEach((team, t) => {
      const tx = sx + (t - (space.teams.length - 1) / 2) * teamSpan;
      const tz = 1.05;
      laid.teams.push({ id: team.id, x: tx, z: tz, radius: 0.7, height: 0 });
      team.agents.forEach((agent, a) => {
        const angle = (a / team.agents.length) * Math.PI * 2 - Math.PI / 2;
        laid.figures.push({
          id: agent.id,
          x: tx + Math.cos(angle) * 0.34,
          z: tz + Math.sin(angle) * 0.34,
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

export function cameraFor(picture: Picture, layout: FleetLayout): CameraPose {
  if (picture.level === "space") {
    const spot = layout.spaces.find((item) => item.id === picture.spaceId);
    if (spot) return { x: spot.x - 0.8, y: 2.1, z: spot.z + 3.6, tx: spot.x, ty: 0.7, tz: spot.z };
  }
  if (picture.level === "team") {
    const spot = layout.teams.find((item) => item.id === picture.team.id);
    if (spot) return { x: spot.x - 0.55, y: 1.7, z: spot.z + 2.55, tx: spot.x, ty: 0.75, tz: spot.z };
  }
  if (picture.level === "agent") {
    const spot = layout.figures.find((item) => item.id === picture.agent.id);
    if (spot) {
      return { x: spot.x - 0.7, y: 1.45, z: spot.z + 2.15, tx: spot.x, ty: 0.85, tz: spot.z };
    }
  }
  return { x: OPEN_X, y: 2.55, z: 6.3, tx: OPEN_X, ty: 0.7, tz: 0.1 };
}

export function distanceTo(pose: CameraPose, x: number, y: number, z: number) {
  return Math.hypot(pose.x - x, pose.y - y, pose.z - z);
}
