"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Click, Picture } from "../commons/picture.ts";
import { teamCountLabel } from "./teamCountLabel.ts";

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

function seatOnPad(model: THREE.Object3D, height: number, padRadius: number) {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  let scale = height / Math.max(0.001, size.y);
  const xz = Math.max(size.x, size.z) * scale;
  const maxXz = padRadius * 1.15;
  if (xz > maxXz) scale *= maxXz / xz;
  model.scale.multiplyScalar(scale);
  model.updateMatrixWorld(true);
  box.setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= box.min.y;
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
  return canvasSprite(512, 96, (c) => {
    c.fillStyle = "rgba(11, 11, 13, 0.78)";
    c.fillRect(0, 0, 512, 96);
    c.fillStyle = "#f5f3ec";
    c.font = "600 36px Supreme, Helvetica, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, 256, 48);
  }, 1.6);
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
      seatOnPad(model, height, padRadius);
      if (role === "tm") model.position.z += padRadius * 0.35;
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
  origin.y = 1.15;
  const dest = to.clone();
  dest.y = 1.15;
  const dir = dest.clone().sub(origin);
  const length = Math.max(0.4, dir.length() - 0.35);
  if (length < 0.2) return;
  dir.normalize();
  parent.add(new THREE.ArrowHelper(dir, origin, length, 0xa6dcff, 0.32, 0.18));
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
    renderer.setClearColor(0x243044);
    renderer.domElement.style.display = "block";
    hostEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x385b86);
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
    scene.add(new THREE.HemisphereLight(0xa6dcff, 0x1a1f28, 1.2));
    const sun = new THREE.DirectionalLight(0xfff6e8, 1.8);
    sun.position.set(-8, 14, -6);
    scene.add(sun);

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(48, 64),
      new THREE.MeshStandardMaterial({ color: "#243044", roughness: 1 }),
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    const world = new THREE.Group();
    scene.add(world);
    const pickables: THREE.Object3D[] = [];
    const padMat = new THREE.MeshStandardMaterial({ color: "#3a4a5c", roughness: 0.75 });
    const islandMat = new THREE.MeshStandardMaterial({ color: "#4a5d73", roughness: 0.7 });

    function clearWorld() {
      while (world.children.length) world.remove(world.children[0]);
      pickables.length = 0;
    }

    function addPad(x: number, z: number, radius: number, click: Click | null, mat = padMat) {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.1, 40), mat);
      pad.position.set(x, 0.05, z);
      if (click) {
        pad.userData.click = click;
        pickables.push(pad);
      }
      world.add(pad);
      return pad;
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
          addPad(x, 0, 3.2, { kind: "space", spaceId: space.id }, islandMat);
          placeFigure("skazi", space.skaziName, null, new THREE.Vector3(x, 0.1, 0), 1.8, 3.2, world);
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
        const skaziAt = new THREE.Vector3(0, 0.1, -3.2);
        at.set(picture.skazi.id, skaziAt);
        placeFigure("skazi", picture.skazi.name, picture.skazi.stuck, skaziAt, 2.0, 1.4, world);
        picture.teams.forEach((team, i) => {
          const x = (i - (picture.teams.length - 1) / 2) * 7;
          addPad(x, 2.2, 2.2, { kind: "team", teamId: team.id }, islandMat);
          const lead = team.agents[0];
          if (lead) {
            const pos = new THREE.Vector3(x, 0.1, 2.2);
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
        const skaziAt = new THREE.Vector3(0, 0.1, -4.2);
        at.set(picture.skazi.id, skaziAt);
        placeFigure("skazi", picture.skazi.name, picture.skazi.stuck, skaziAt, 1.7, 1.3, world);
        picture.team.agents.forEach((agent, i) => {
          const x = (i - 2) * 2.7;
          addPad(x, 1.1, 1.2, { kind: "agent", agentId: agent.id });
          const pos = new THREE.Vector3(x, 0.1, 1.1);
          at.set(agent.id, pos);
          placeFigure(agent.role, agent.name, agent.stuck, pos, 1.2, 1.2, world);
        });
        for (const arrow of picture.team.arrows) {
          const from = at.get(arrow.from);
          const to = at.get(arrow.to);
          if (from && to) mailArrow(from, to, world);
        }
        frame(0, 9.5, 13, 0, 0.4, 0.4);
        return;
      }
      addPad(0, 0, 1.6, null);
      placeFigure(
        picture.agent.role,
        picture.agent.name,
        picture.agent.stuck,
        new THREE.Vector3(0, 0.1, 0),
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

function Hud(props: { picture: Picture; onClick: (click: Click) => void }) {
  const { picture, onClick } = props;
  return (
    <aside className="campus-hud" data-level={picture.level}>
      {picture.level === "island" ? <IslandHud picture={picture} onClick={onClick} /> : null}
      {picture.level === "space" ? <SpaceHud picture={picture} onClick={onClick} /> : null}
      {picture.level === "team" ? <TeamHud picture={picture} onClick={onClick} /> : null}
      {picture.level === "agent" ? <AgentHud picture={picture} /> : null}
      {picture.level !== "island" ? (
        <button className="out" data-out="true" type="button" onClick={() => onClick({ kind: "out" })}>
          Back
        </button>
      ) : null}
    </aside>
  );
}

function IslandHud(props: {
  picture: Extract<Picture, { level: "island" }>;
  onClick: (click: Click) => void;
}) {
  return (
    <>
      <h1>Fleet</h1>
      {props.picture.spaces.map((space) => (
        <button
          key={space.id}
          type="button"
          data-space={space.id}
          onClick={() => props.onClick({ kind: "space", spaceId: space.id })}
        >
          <strong>{space.label}</strong>
          <div>
            {space.skaziName} {space.skaziLive} · {teamCountLabel(space.teamCount)}
          </div>
          <div>
            working {space.workingTeams} · with-you {space.withYouTeams} · waiting {space.waitingTeams} ·
            stuck {space.stuckTeams}
          </div>
          {space.doneTeamNames.length ? <div>done {space.doneTeamNames.join(", ")}</div> : null}
          {space.shipStamp ? <div>ship {space.shipStamp}</div> : null}
        </button>
      ))}
    </>
  );
}

function SpaceHud(props: {
  picture: Extract<Picture, { level: "space" }>;
  onClick: (click: Click) => void;
}) {
  const waitingOn = props.picture.skazi.mailWith
    ? `waiting on ${props.picture.skazi.mailWith}`
    : props.picture.skazi.mail;
  return (
    <>
      <h1>{props.picture.label}</h1>
      <p>
        {props.picture.skazi.name} {waitingOn}
      </p>
      {props.picture.teams.map((team) => (
        <button
          key={team.id}
          type="button"
          data-team={team.id}
          onClick={() => props.onClick({ kind: "team", teamId: team.id })}
        >
          {team.name} · {team.task}
        </button>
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
      <h1>{props.picture.team.name}</h1>
      <p>{props.picture.team.task}</p>
      {props.picture.team.agents.map((agent) => (
        <button
          key={agent.id}
          type="button"
          data-agent={agent.id}
          onClick={() => props.onClick({ kind: "agent", agentId: agent.id })}
        >
          {agent.name} · live {agent.live} · mail {agent.mail}
        </button>
      ))}
    </>
  );
}

function AgentHud(props: { picture: Extract<Picture, { level: "agent" }> }) {
  const agent = props.picture.agent;
  return (
    <>
      <h1>{agent.name}</h1>
      {agent.mailWith ? <p>waiting on {agent.mailWith}</p> : null}
      {agent.mailLine ? <p>{agent.mailLine}</p> : null}
      <dl className="lanes">
        {agent.lanes.map((lane) => (
          <div key={lane.label}>
            <dt>{lane.label}</dt>
            <dd>{lane.value || "—"}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
