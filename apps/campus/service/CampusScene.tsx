"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Click, Picture } from "../commons/picture.ts";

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
      const done = (obj: THREE.Object3D) => {
        obj.traverse((node) => {
          const mesh = node as THREE.Mesh;
          if (mesh.isMesh && mesh.geometry) mesh.geometry.userData.keep = true;
        });
        resolve(obj);
      };
      if (spec.fbx) new FBXLoader().load(spec.url, done, undefined, reject);
      else new GLTFLoader().load(spec.url, (gltf) => done(gltf.scene), undefined, reject);
    });
  }
  return sources[role];
}

function placeFigure(role: string, at: THREE.Vector3, scale: number, parent: THREE.Group) {
  const stand = new THREE.Group();
  stand.position.copy(at);
  parent.add(stand);
  loadFigure(role)
    .then((src) => {
      const model = src.clone(true);
      const box = new THREE.Box3().setFromObject(model);
      const height = Math.max(0.001, box.max.y - box.min.y);
      model.scale.multiplyScalar(scale / height);
      model.position.y = -box.min.y * (scale / height);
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
      scene.background = tex;
    });
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
    camera.position.set(0, 7, 14);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI / 2.1;
    scene.add(new THREE.HemisphereLight(0xa6dcff, 0x0b0b0d, 1.1));
    const sun = new THREE.DirectionalLight(0xfff6e8, 1.8);
    sun.position.set(-8, 14, -6);
    scene.add(sun);

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(40, 64),
      new THREE.MeshStandardMaterial({ color: "#101219", roughness: 1 }),
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    const world = new THREE.Group();
    scene.add(world);
    const pickables: THREE.Object3D[] = [];
    const padGeo = new THREE.CylinderGeometry(1.4, 1.4, 0.08, 32);
    const padMat = new THREE.MeshStandardMaterial({ color: "#1c2430", roughness: 0.8 });

    function clearWorld() {
      while (world.children.length) {
        const child = world.children[0];
        world.remove(child);
      }
      pickables.length = 0;
    }

    function addPad(x: number, z: number, click: Click) {
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.set(x, 0.04, z);
      pad.userData.click = click;
      world.add(pad);
      pickables.push(pad);
      return pad;
    }

    function paint(picture: Picture) {
      clearWorld();
      if (picture.level === "island") {
        picture.spaces.forEach((space, i) => {
          const x = (i - (picture.spaces.length - 1) / 2) * 6;
          addPad(x, 0, { kind: "space", spaceId: space.id });
          placeFigure("skazi", new THREE.Vector3(x, 0.08, 0), 1.6, world);
        });
        camera.position.set(0, 8, 16);
        controls.target.set(0, 0.5, 0);
        return;
      }
      if (picture.level === "space") {
        placeFigure("skazi", new THREE.Vector3(0, 0.08, -2.2), 2.2, world);
        picture.teams.forEach((team, i) => {
          const x = (i - (picture.teams.length - 1) / 2) * 5;
          addPad(x, 1.6, { kind: "team", teamId: team.id });
          const lead = team.agents[0];
          if (lead) placeFigure(lead.role, new THREE.Vector3(x, 0.08, 1.6), 1.1, world);
        });
        camera.position.set(0, 7, 14);
        controls.target.set(0, 0.6, 0);
        return;
      }
      if (picture.level === "team") {
        placeFigure("skazi", new THREE.Vector3(0, 0.08, -3), 1.8, world);
        picture.team.agents.forEach((agent, i) => {
          const x = (i - 2) * 1.8;
          addPad(x, 1.2, { kind: "agent", agentId: agent.id });
          placeFigure(agent.role, new THREE.Vector3(x, 0.08, 1.2), 1.2, world);
        });
        camera.position.set(0, 6, 12);
        controls.target.set(0, 0.5, 0);
        return;
      }
      placeFigure(picture.agent.role, new THREE.Vector3(0, 0.08, 0), 2.4, world);
      camera.position.set(0, 4.5, 8);
      controls.target.set(0, 1, 0);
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

    let frame = 0;
    const tick = () => {
      frame = requestAnimationFrame(tick);
      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    paintRef.current = paint;

    return () => {
      cancelAnimationFrame(frame);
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
      {picture.level === "agent" ? <AgentHud picture={picture} onClick={onClick} /> : null}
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
            {space.skaziName} {space.skaziLive} · {space.teamCount} teams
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
      {props.picture.skazi.stuck ? <p className="stuck">{props.picture.skazi.stuck}</p> : null}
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
          {agent.stuck ? <div className="stuck">{agent.stuck}</div> : null}
        </button>
      ))}
      <ul className="arrows">
        {props.picture.team.arrows.map((arrow) => (
          <li key={`${arrow.from}-${arrow.to}-${arrow.line}`}>
            {arrow.from} → {arrow.to}: {arrow.line}
          </li>
        ))}
      </ul>
    </>
  );
}

function AgentHud(props: {
  picture: Extract<Picture, { level: "agent" }>;
  onClick: (click: Click) => void;
}) {
  const agent = props.picture.agent;
  return (
    <>
      <h1>{agent.name}</h1>
      {agent.mailWith ? <p>waiting on {agent.mailWith}</p> : null}
      {agent.mailLine ? <p>{agent.mailLine}</p> : null}
      {agent.stuck ? <p className="stuck">{agent.stuck}</p> : null}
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
