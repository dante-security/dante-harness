"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { AgentPicture, Click, Picture } from "../commons/picture.ts";
import { standOnPad } from "./standOnPad.ts";
import { countLine } from "./panelWords.ts";
import { DISC_HEIGHT, makeDiscPad, padMeshes } from "./discPad.ts";
import { SKY_TOWARD_PAGE, darkenSkyTowardPage, gradeSkyWithDisc } from "./skyGrade.ts";
import { CAMERA_FOV, cameraFor, layoutFleet } from "./fleetLayout.ts";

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

function stuckSprite(text: string) {
  return canvasSprite(640, 120, (c) => {
    c.fillStyle = "rgba(156, 25, 25, 0.9)";
    c.fillRect(0, 0, 640, 120);
    c.fillStyle = "#f5f3ec";
    c.font = "600 28px Supreme, Helvetica, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, 320, 60);
  }, 0.55);
}

function footSprite(name: string, state: string) {
  return canvasSprite(512, 90, (c) => {
    c.fillStyle = "#f5f3ec";
    c.font = "600 26px Supreme, Helvetica, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(name, 256, 28);
    c.font = "500 20px Supreme, Helvetica, sans-serif";
    c.fillText(state, 256, 62);
  }, 0.72);
}

function placeFigure(
  agent: Pick<AgentPicture, "role" | "name" | "state" | "stuck" | "id">,
  at: THREE.Vector3,
  height: number,
  padRadius: number,
  parent: THREE.Group,
  pickables: THREE.Object3D[],
) {
  const stand = new THREE.Group();
  stand.position.copy(at);
  stand.userData.click = { kind: "agent", agentId: agent.id };
  parent.add(stand);
  pickables.push(stand);
  const feet = footSprite(agent.name, agent.state);
  feet.position.set(0, 0.04, 0.36);
  stand.add(feet);
  if (agent.stuck) {
    const badge = stuckSprite(agent.stuck);
    badge.position.y = height + 0.35;
    stand.add(badge);
  }
  loadFigure(agent.role)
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
  origin.y = 0.95;
  const dest = to.clone();
  dest.y = 0.95;
  const mid = origin.clone().lerp(dest, 0.5);
  mid.y = 1.65;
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
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 200);
    camera.position.set(-1.35, 2.45, 5.35);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI / 2.15;
    scene.add(new THREE.HemisphereLight(0xfff6e8, 0x1a1f28, 1.2));
    const sun = new THREE.DirectionalLight(0xfff6e8, 1.8);
    sun.position.set(-8, 14, -6);
    scene.add(sun);

    const discSide = new THREE.MeshStandardMaterial({ color: "#2a221c", roughness: 0.9 });
    const discTop = new THREE.MeshStandardMaterial({
      color: "#ffffff",
      roughness: 0.92,
      metalness: 0,
    });
    const discHeight = DISC_HEIGHT;
    new THREE.TextureLoader().load("/brand/scenes/sky-texture.webp", (tex) => {
      const img = tex.image as HTMLImageElement;
      const w = img.width;
      const h = img.height;
      const draw = () => {
        const cv = document.createElement("canvas");
        cv.width = w;
        cv.height = h;
        const ctx = cv.getContext("2d");
        if (!ctx) return null;
        ctx.drawImage(img, 0, 0);
        return { cv, ctx, data: ctx.getImageData(0, 0, w, h) };
      };
      const sky = draw();
      if (sky) {
        darkenSkyTowardPage(sky.data.data, SKY_TOWARD_PAGE);
        sky.ctx.putImageData(sky.data, 0, 0);
        const bg = new THREE.CanvasTexture(sky.cv);
        bg.colorSpace = THREE.SRGBColorSpace;
        bg.mapping = THREE.EquirectangularReflectionMapping;
        scene.background = bg;
      }
      const grade = draw();
      if (grade) {
        gradeSkyWithDisc(grade.data.data);
        grade.ctx.putImageData(grade.data, 0, 0);
        const map = new THREE.CanvasTexture(grade.cv);
        map.colorSpace = THREE.SRGBColorSpace;
        discTop.map = map;
        discTop.needsUpdate = true;
      }
    });

    const world = new THREE.Group();
    scene.add(world);
    const pickables: THREE.Object3D[] = [];

    function clearWorld() {
      while (world.children.length) world.remove(world.children[0]);
      pickables.length = 0;
    }

    function addPad(x: number, z: number, radius: number, click: Click | null) {
      const disc = makeDiscPad(radius, discSide, discTop);
      disc.position.set(x, 0, z);
      if (click) {
        for (const mesh of padMeshes(disc)) {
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

    function buildWorld(picture: Picture) {
      clearWorld();
      const layout = layoutFleet(picture.spaces);
      const at = new Map<string, THREE.Vector3>();
      for (const space of picture.spaces) {
        const spaceSpot = layout.spaces.find((item) => item.id === space.id);
        if (spaceSpot) addPad(spaceSpot.x, spaceSpot.z, spaceSpot.radius, { kind: "space", spaceId: space.id });
        const skaziSpot = layout.figures.find((item) => item.id === space.skazi.id);
        if (skaziSpot) {
          const skaziAt = new THREE.Vector3(skaziSpot.x, discHeight, skaziSpot.z);
          at.set(space.skazi.id, skaziAt);
          placeFigure(space.skazi, skaziAt, skaziSpot.height, skaziSpot.radius, world, pickables);
        }
        for (const team of space.teams) {
          const teamSpot = layout.teams.find((item) => item.id === team.id);
          if (teamSpot) addPad(teamSpot.x, teamSpot.z, teamSpot.radius, { kind: "team", teamId: team.id });
          for (const agent of team.agents) {
            const figureSpot = layout.figures.find((item) => item.id === agent.id);
            if (!figureSpot) continue;
            const pos = new THREE.Vector3(figureSpot.x, discHeight, figureSpot.z);
            at.set(agent.id, pos);
            placeFigure(agent, pos, figureSpot.height, figureSpot.radius, world, pickables);
          }
          for (const arrow of team.arrows) {
            const from = at.get(arrow.from);
            const to = at.get(arrow.to);
            if (from && to) mailArrow(from, to, world);
          }
        }
      }
    }

    function paint(picture: Picture) {
      if (!world.children.length) buildWorld(picture);
      const cam = cameraFor(picture, layoutFleet(picture.spaces));
      frame(cam.x, cam.y, cam.z, cam.tx, cam.ty, cam.tz);
    }

    paint(pictureRef.current);

    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    function onPointerDown(event: PointerEvent) {
      downX = event.clientX;
      downY = event.clientY;
    }
    function onPointerUp(event: PointerEvent) {
      if (Math.hypot(event.clientX - downX, event.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(pickables, true)[0];
      let obj: THREE.Object3D | null | undefined = hit?.object;
      while (obj && !obj.userData.click) obj = obj.parent;
      onClickRef.current((obj?.userData.click as Click | undefined) ?? { kind: "out" });
    }
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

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
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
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
          <h1>
            <button type="button" data-space={space.id} onClick={() => props.onClick({ kind: "space", spaceId: space.id })}>
              {space.label}
            </button>
          </h1>
          {countLine(space) ? <p>{countLine(space)}</p> : null}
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
      <h1>{props.picture.skazi.name}</h1>
      {props.picture.skazi.mailWith ? <p>Waiting on {props.picture.skazi.mailWith}</p> : null}
      {props.picture.teams.map((team) => (
        <div className="item" key={team.id}>
          <button type="button" data-team={team.id} onClick={() => props.onClick({ kind: "team", teamId: team.id })}>
            {team.name}
          </button>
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
      <h1>{props.picture.team.name}</h1>
      {props.picture.team.agents.map((agent) => (
        <div className="item" key={agent.id}>
          <button
            type="button"
            data-agent={agent.id}
            onClick={() => props.onClick({ kind: "agent", agentId: agent.id })}
          >
            {agent.name}
          </button>
          <p>{agent.state}</p>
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
      <h1>{agent.name}</h1>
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
