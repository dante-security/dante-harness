import type { Click } from "../commons/picture.ts";

export type PickHit = {
  click: Click;
  /** Higher wins. Figures beat land. */
  rank: number;
};

/** Prefer an agent figure over a land pad when both are under the ray. */
export function preferredClick(hits: PickHit[]): Click {
  let best: PickHit | null = null;
  for (const hit of hits) {
    if (!best || hit.rank > best.rank) best = hit;
  }
  return best?.click ?? { kind: "out" };
}

export function pickRankFor(click: Click): number {
  if (click.kind === "agent") return 3;
  if (click.kind === "team") return 2;
  if (click.kind === "space") return 1;
  return 0;
}
