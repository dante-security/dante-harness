"use client";

import { useState } from "react";
import type { FleetSnapshot, Selection } from "../commons/fleet.ts";
import type { Click, Picture } from "../commons/picture.ts";
import { CampusScene } from "./CampusScene";
import { FleetClickFacade } from "./fleetClickFacade.ts";

export function CampusApp(props: {
  snapshot: FleetSnapshot;
  stuckAfterS: number;
  picture: Picture;
}) {
  const [selection, setSelection] = useState<Selection>({ level: "island" });
  const [picture, setPicture] = useState<Picture>(props.picture);

  function onClick(click: Click) {
    const next = new FleetClickFacade().apply(props.snapshot, selection, click, props.stuckAfterS);
    setSelection(next.selection);
    setPicture(next.picture);
  }

  return <CampusScene picture={picture} onClick={onClick} />;
}
