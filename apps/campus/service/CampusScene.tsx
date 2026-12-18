"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Click, Picture } from "../commons/picture.ts";
import { teamCountLabel } from "./teamCountLabel.ts";
import { standOnPad } from "./standOnPad.ts";
import { countLines, stateWord } from "./panelWords.ts";

const ROLE_FILE: Record<string, { url: string; fbx?: boolean }> = {
  skazi: { url: "/brand/models/skazi.glb" },
  tm: { url: "/brand/models/tm/Meshy_AI_Guardian_Lamb_20261209_texture.fbx", fbx: true },
  arch: { url: "/brand/models/roles/architect.glb" },
  eng: { url: "/brand/models/roles/engineer.glb" },
  cr: { url: "/brand/models/roles/code-reviewer.glb" },
  sec: { url: "/brand/models/roles/security.glb" },
};

const sources: Record<string, Promise<THREE.Object3D>> = {};

function loadFigure(role: string): Promise<THREE.Object3D> {
  const spec = ROLE_FILE[role];
  if (!spec) return Promise.reject(new Error(role));
  if (!sources[role]) {
    sources[role] = new Promise((resolve, reject) => {
      const done = (obj: THREE.Object3D) => resolve(obj);
      if (spec.fbx) new FBXLoader().load(spec.url, done, undefined, reject);
      else new GLTFLoader().load(spec.url, (gltf) => done(gltf.scene), undefined, reject);
    });
  }
  return sources[role];
}

function canvasSprite(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, scale: number) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d");
  if (!c) return new THREE.Sprite();
  draw(c);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false }));
  sprite.scale.set(scale, (h / w) * scale, 1);
  sprite.renderOrder = 2;
  return sprite;
}

function nameSprite(text: string) {
  return canvasSprite(640, 120, (c) => {
    c.font = "600 52px Supreme, Helvetica, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.strokeStyle = "#0b0b0d";
    c.lineWidth = 8;
    c.strokeText(text, 320, 60);
    c.fillStyle = "#f5f3ec";
    c.fillText(text, 320, 60);
  }, 2.2);
}

function stuckSprite(text: string) {
  return canvasSprite(640, 120, (c) => {
    c.fillStyle = "rgba(156, 25, 25, 0.9)";
    c.fillRect(0, 0, 640, 120);
    c.fillStyle = "#f5f3ec";
    c.font = "600 28px Supreme, Helvetica, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, 320, 60);
  }, 2.1);
}

function placeFigure(
  role: string,
  name: string,
  stuck: string | null,
  at: THREE.Vector3,
  height: number,
  padRadius: number,
  parent: THREE.Group,
) {
  const stand = new THREE.Group();
  stand.position.copy(at);
  parent.add(stand);
  const tag = nameSprite(name);
  tag.position.y = height + 0.35;
  stand.add(tag);
  if (stuck) {
    const badge = stuckSprite(stuck);
    badge.position.y = height + 0.85;
    stand.add(badge);
  }
  loadFigure(role)
    .then((src) => {
      const model = src.clone(true);
      standOnPad(model, height, padRadius);
      stand.add(model);
    })
    .catch(() => {
      const fallback = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 16, 12),
        new THREE.MeshStandardMaterial({ color: "#a6dcff" }),
      );
      fallback.position.y = 0.22;
      stand.add(fallback);
    });
  return stand;
}

function mailArrow(from: THREE.Vector3, to: THREE.Vector3, parent: THREE.Group) {
  const origin = from.clone();
  origin.y = 1.25;
  const dest = to.clone();
  dest.y = 1.25;
  const mid = origin.clone().lerp(dest, 0.5);
  mid.y = 2.85;
  const curve = new THREE.QuadraticBezierCurve3(origin, mid, dest);
  const points = curve.getPoints(28);
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: 0xa6dcff }),
  );
  parent.add(line);
  const tip = curve.getPoint(0.92);
  const before = curve.getPoint(0.82);
  const dir = tip.clone().sub(before);
  if (dir.length() < 0.05) return;
  dir.normalize();
  parent.add(new THREE.ArrowHelper(dir, before, 0.42, 0xa6dcff, 0.2, 0.12));
}

export function CampusScene(props: { picture: Picture; onClick: (click: Click) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const onClickRef = useRef(props.onClick);
  onClickRef.current = props.onClick;
  const pictureRef = useRef(props.picture);
  pictureRef.current = props.picture;
  const paintRef = useRef<(picture: Picture) => void>(() => {});

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const hostEl = el;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x0b0b0d);
    renderer.domElement.style.display = "block";
    hostEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0b0d);
    new THREE.TextureLoader().load("/brand/scenes/sky-texture.webp", (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.mapping = THREE.EquirectangularReflectionMapping;
      scene.background = tex;
    });
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    camera.position.set(0, 10, 18);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI / 2.15;
    scene.add(new THREE.HemisphereLight(0xfff6e8, 0x1a1f28, 1.2));
    const sun = new THREE.DirectionalLight(0xfff6e8, 1.8);
    sun.position.set(-8, 14, -6);
    scene.add(sun);

    const discSide = new THREE.MeshStandardMaterial({ color: "#2a221c", roughness: 0.9 });
    const discTop = new THREE.MeshStandardMaterial({ color: "#2a221c", roughness: 0.32 });
    const discHeight = 0.36;

    const world = new THREE.Group();
    scene.add(world);
    const pickables: THREE.Object3D[] = [];

    function clearWorld() {
      while (world.children.length) world.remove(world.children[0]);
      pickables.length = 0;
    }

    function addPad(x: number, z: number, radius: number, click: Click | null) {
      const disc = new THREE.Group();
      disc.position.set(x, 0, z);
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, discHeight, 40),
        discSide,
      );
      body.position.y = discHeight / 2;
      const top = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.98, radius * 0.98, 0.02, 40),
        discTop,
      );
      top.position.y = discHeight + 0.01;
      const lip = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 1.14, radius * 1.2, 0.1, 40),
        discSide,
      );
      lip.position.y = 0.05;
      disc.add(body, top, lip);
      if (click) {
        for (const mesh of [body, top, lip]) {
          mesh.userData.click = click;
          pickables.push(mesh);
        }
      }
      world.add(disc);
      return disc;
    }

    function frame(x: number, y: number, z: number, tx: number, ty: number, tz: number) {
      camera.position.set(x, y, z);
      controls.target.set(tx, ty, tz);
      controls.update();
    }

    function paint(picture: Picture) {
      clearWorld();
      if (picture.level === "island") {
        const span = 9;
        picture.spaces.forEach((space, i) => {
          const x = (i - (picture.spaces.length - 1) / 2) * span;
          addPad(x, 0, 3.2, { kind: "space", spaceId: space.id });
          placeFigure("skazi", space.skaziName, null, new THREE.Vector3(x, discHeight, 0), 1.8, 3.2, world);
          const label = nameSprite(space.label);
          label.position.set(x, 2.5, 2.2);
          world.add(label);
        });
        frame(0, 12, 20, 0, 0.4, 0);
        return;
      }
      if (picture.level === "space") {
        const at = new Map<string, THREE.Vector3>();
        addPad(0, -3.2, 1.4, null);
        const skaziAt = new THREE.Vector3(0, discHeight, -3.2);
        at.set(picture.skazi.id, skaziAt);
        placeFigure("skazi", picture.skazi.name, picture.skazi.stuck, skaziAt, 2.0, 1.4, world);
        picture.teams.forEach((team, i) => {
          const x = (i - (picture.teams.length - 1) / 2) * 7;
          addPad(x, 2.2, 2.2, { kind: "team", teamId: team.id });
          const lead = team.agents[0];
          if (lead) {
            const pos = new THREE.Vector3(x, discHeight, 2.2);
            at.set(lead.id, pos);
            placeFigure(lead.role, lead.name, lead.stuck, pos, 1.3, 2.2, world);
          }
          const label = nameSprite(team.name);
          label.position.set(x, 2.2, 3.6);
          world.add(label);
        });
        frame(0, 10, 18, 0, 0.5, 0);
        return;
      }
      if (picture.level === "team") {
        const at = new Map<string, THREE.Vector3>();
        addPad(0, -4.2, 1.3, null);
        const skaziAt = new THREE.Vector3(0, discHeight, -4.2);
        at.set(picture.skazi.id, skaziAt);
        placeFigure("skazi", picture.skazi.name, picture.skazi.stuck, skaziAt, 1.7, 1.3, world);
        picture.team.agents.forEach((agent, i) => {
          const x = (i - 2) * 2.7;
          addPad(x, 1.1, 1.2, { kind: "agent", agentId: agent.id });
          const pos = new THREE.Vector3(x, discHeight, 1.1);
          at.set(agent.id, pos);
          placeFigure(agent.role, agent.name, agent.stuck, pos, 1.2, 1.2, world);
        });
        for (const arrow of picture.team.arrows) {
          const from = at.get(arrow.from);
          const to = at.get(arrow.to);
          if (from && to) mailArrow(from, to, world);
        }
        frame(0, 8.2, 14.5, 0, 0.7, 0.6);
        return;
      }
      addPad(0, 0, 1.6, null);
      placeFigure(
        picture.agent.role,
        picture.agent.name,
        picture.agent.stuck,
        new THREE.Vector3(0, discHeight, 0),
        2.2,
        1.6,
        world,
      );
      frame(0, 5.5, 10, 0, 1.1, 0);
    }

    paint(pictureRef.current);

    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    function onPointer(event: PointerEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(pickables, false)[0];
      const click = hit?.object.userData.click as Click | undefined;
      if (click) onClickRef.current(click);
    }
    renderer.domElement.addEventListener("pointerdown", onPointer);

    function resize() {
      const w = hostEl.clientWidth || window.innerWidth;
      const h = hostEl.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);

    let frameId = 0;
    const tick = () => {
      frameId = requestAnimationFrame(tick);
      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    paintRef.current = paint;

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      renderer.domElement.removeEventListener("pointerdown", onPointer);
      renderer.dispose();
      hostEl.removeChild(renderer.domElement);
      paintRef.current = () => {};
    };
  }, []);

  useEffect(() => {
    paintRef.current(props.picture);
  }, [props.picture]);

  return (
    <div className="campus-shell">
      <div className="campus-canvas" ref={host} />
      <Hud picture={props.picture} onClick={props.onClick} />
    </div>
  );
}

function Trail(props: {
  picture: Picture;
  onClick: (click: Click) => void;
}) {
  const { picture, onClick } = props;
  const spaceLabel =
    picture.level === "space" ? picture.label : picture.level === "island" ? null : picture.spaceLabel;
  const spaceId = picture.level === "island" ? null : picture.spaceId;
  const teamName =
    picture.level === "team" ? picture.team.name : picture.level === "agent" ? picture.teamName : null;
  const teamId =
    picture.level === "team" ? picture.team.id : picture.level === "agent" ? picture.teamId : null;
  const person = picture.level === "agent" ? picture.agent.name : null;
  return (
    <nav className="trail">
      <button type="button" data-trail="island" onClick={() => onClick({ kind: "island" })}>
        Fleet
      </button>
      {spaceLabel && spaceId ? (
        <>
          {" / "}
          <button type="button" data-space={spaceId} onClick={() => onClick({ kind: "space", spaceId })}>
            {spaceLabel}
          </button>
        </>
      ) : null}
      {teamName && teamId ? (
        <>
          {" / "}
          <button type="button" data-team={teamId} onClick={() => onClick({ kind: "team", teamId })}>
            {teamName}
          </button>
        </>
      ) : null}
      {person ? <> / {person}</> : null}
      {picture.level !== "island" ? (
        <>
          {" · "}
          <button type="button" data-out="true" onClick={() => onClick({ kind: "out" })}>
            Back
          </button>
        </>
      ) : null}
    </nav>
  );
}

function Hud(props: { picture: Picture; onClick: (click: Click) => void }) {
  const { picture, onClick } = props;
  return (
    <aside className="campus-hud" data-level={picture.level}>
      <Trail picture={picture} onClick={onClick} />
      {picture.level === "island" ? <IslandHud picture={picture} onClick={onClick} /> : null}
      {picture.level === "space" ? <SpaceHud picture={picture} onClick={onClick} /> : null}
      {picture.level === "team" ? <TeamHud picture={picture} onClick={onClick} /> : null}
      {picture.level === "agent" ? <AgentHud picture={picture} /> : null}
    </aside>
  );
}

function IslandHud(props: {
  picture: Extract<Picture, { level: "island" }>;
  onClick: (click: Click) => void;
}) {
  return (
    <>
      {props.picture.spaces.map((space) => (
        <div className="item" key={space.id}>
          <button type="button" data-space={space.id} onClick={() => props.onClick({ kind: "space", spaceId: space.id })}>
            {space.label}
          </button>
          <p>{teamCountLabel(space.teamCount)}</p>
          {countLines(space).map((line) => (
            <p key={line}>{line}</p>
          ))}
          {space.doneTeamNames.length ? <p>done {space.doneTeamNames.join(", ")}</p> : null}
          {space.shipStamp ? <p>{space.shipStamp}</p> : null}
        </div>
      ))}
    </>
  );
}

function SpaceHud(props: {
  picture: Extract<Picture, { level: "space" }>;
  onClick: (click: Click) => void;
}) {
  return (
    <>
      <p>{props.picture.skazi.name}</p>
      {props.picture.skazi.mailWith ? <p>Waiting on {props.picture.skazi.mailWith}</p> : null}
      {props.picture.teams.map((team) => (
        <div className="item" key={team.id}>
          <button type="button" data-team={team.id} onClick={() => props.onClick({ kind: "team", teamId: team.id })}>
            {team.name}
          </button>
          {countLines(team).map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      ))}
    </>
  );
}

function TeamHud(props: {
  picture: Extract<Picture, { level: "team" }>;
  onClick: (click: Click) => void;
}) {
  return (
    <>
      {props.picture.team.agents.map((agent) => (
        <div className="item" key={agent.id}>
          <button
            type="button"
            data-agent={agent.id}
            onClick={() => props.onClick({ kind: "agent", agentId: agent.id })}
          >
            {agent.name}
          </button>
          <p>{stateWord(agent)}</p>
          {agent.mailLine ? <p>{agent.mailLine}</p> : null}
        </div>
      ))}
    </>
  );
}

function AgentHud(props: { picture: Extract<Picture, { level: "agent" }> }) {
  const agent = props.picture.agent;
  const laneTitle: Record<string, string> = {
    Live: "Live",
    Mail: "Mail",
    Task: "Step",
    Ship: "Pull request",
  };
  return (
    <>
      {agent.mailWith ? <p>Waiting on {agent.mailWith}</p> : null}
      {agent.mailLine ? <p>{agent.mailLine}</p> : null}
      <dl className="lanes">
        {agent.lanes.map((lane) => (
          <div key={lane.label}>
            <dt>{laneTitle[lane.label]}</dt>
            <dd>{lane.value || "—"}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
