import * as THREE from "three";
import { seg, track, ease, lerp, mat, box, cyl, canvasTexture, card, paperPlane, lightRig, shadowed, gradientBackground, tree, aim, rng, HAND } from "./kit.js";

const PW = 26, PD = 15; // the paper campus
const ORIGIN = [-8.5, 3.6]; // the acceptance letter's purple seal
const BUILDINGS = [
  { x: -4.2, z: 0.6, w: 4, h: 3.2, d: 2.6 },
  { x: 1.2, z: -1.6, w: 6.4, h: 4.4, d: 3.4, portico: true, tower: true },
  { x: 7.0, z: -0.4, w: 4.6, h: 3.6, d: 2.8, portico: true },
  { x: 10.6, z: 2.4, w: 3, h: 2.8, d: 2.4 },
];
const R_MAX = 23;
const inkRadius = track([[1.3, 0, ease.linear], [5.9, R_MAX * 0.92, ease.out], [7.2, R_MAX]]);
const reach = (b) => {
  const d = Math.hypot(b.x - ORIGIN[0], b.z - ORIGIN[1]);
  return 1.3 + (d / (R_MAX * 0.92)) * 4.6;
};

function gableRoof(w, d, h, m) {
  const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]);
  const geo = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
  geo.translate(0, 0, -w / 2);
  const mesh = new THREE.Mesh(geo, m);
  mesh.rotation.y = Math.PI / 2;
  return mesh;
}
// Cream brick, terracotta roofs, white columns and purple flags.
function tcuBuilding(b) {
  const brick = mat("#e6d2b2"), roof = mat("#a0523a", { roughness: 0.7 }), white = mat("#f5f0e6"), glass = mat("#55606e", { roughness: 0.25 }), purple = mat("#5b3a86", { side: THREE.DoubleSide });
  const g = new THREE.Group();
  g.add(box(b.w, b.h, b.d, brick, 0, b.h / 2, -b.d / 2));
  g.add(box(b.w + 0.2, 0.18, b.d + 0.2, white, 0, b.h, -b.d / 2));
  const r = gableRoof(b.w + 0.3, b.d + 0.4, b.d * 0.38, roof);
  r.position.set(0, b.h + 0.09, -b.d / 2);
  g.add(r);
  for (let fl = 0; fl < Math.floor(b.h / 1.4); fl++) {
    for (let x = -b.w / 2 + 0.6; x < b.w / 2 - 0.3; x += 0.9) {
      if (b.portico && Math.abs(x) < 1.3) continue;
      g.add(box(0.42, 0.7, 0.06, glass, x, 0.8 + fl * 1.4, 0.01));
      g.add(box(0.52, 0.08, 0.1, white, x, 0.42 + fl * 1.4, 0.04));
    }
  }
  if (b.portico) {
    for (let i = 0; i < 4; i++) {
      const c = cyl(0.12, 0.14, b.h * 0.72, white, 12);
      c.position.set(-1.05 + i * 0.7, b.h * 0.36, 0.7);
      g.add(c);
    }
    const ped = gableRoof(0.4, 2.8, 0.7, white);
    ped.rotation.y = 0;
    ped.position.set(0, b.h * 0.72, 0.55);
    g.add(ped);
    g.add(box(2.9, 0.15, 1.1, white, 0, 0.07, 0.55));
  }
  if (b.tower) {
    g.add(box(1.4, 1.8, 1.4, brick, 0, b.h + 1.3, -b.d / 2));
    g.add(box(1.6, 0.14, 1.6, white, 0, b.h + 2.25, -b.d / 2));
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.72, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), roof);
    dome.position.set(0, b.h + 2.3, -b.d / 2);
    g.add(dome);
    const pole = cyl(0.025, 0.025, 1.3, white, 6);
    pole.position.set(0, b.h + 3.5, -b.d / 2);
    g.add(pole);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.42), purple);
    flag.position.set(0.36, b.h + 3.9, -b.d / 2);
    g.add(flag);
  }
  g.position.set(b.x, 0, b.z);
  return shadowed(g);
}

function campusPaper() {
  return canvasTexture(1560, 900, (g, w, h) => {
    g.fillStyle = "#fbf6ea";
    g.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 900; i++) {
      const x = r() * w, y = r() * h, a = r() * Math.PI, l = 8 + r() * 22;
      g.strokeStyle = `rgba(170,150,120,${0.08 + r() * 0.12})`;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    const toPx = (x, z) => [((x + PW / 2) / PW) * w, ((z + PD / 2) / PD) * h];
    // Footpaths and the flat drawings the buildings will stand up from.
    g.strokeStyle = "rgba(150,130,175,.55)";
    g.setLineDash([10, 9]);
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(...toPx(-11, 5));
    g.bezierCurveTo(...toPx(-3, 3), ...toPx(3, 3.5), ...toPx(12, 5.5));
    g.stroke();
    g.setLineDash([]);
    g.strokeStyle = "rgba(130,105,160,.8)";
    g.lineWidth = 3;
    for (const b of BUILDINGS) {
      const [x0, y0] = toPx(b.x - b.w / 2, b.z - b.d);
      const [x1, y1] = toPx(b.x + b.w / 2, b.z);
      g.strokeRect(x0, y0, x1 - x0, y1 - y0);
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo((x0 + x1) / 2, y0 - (y1 - y0) * 0.35);
      g.lineTo(x1, y0);
      g.stroke();
    }
  });
}

// Purple ink that wicks outward along the paper fibres.
function inkPaperMaterial(map) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.95 });
  m.userData.uniforms = { uRadius: { value: 0 }, uOrigin: { value: new THREE.Vector2(...ORIGIN) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, m.userData.uniforms);
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uRadius; uniform vec2 uOrigin;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
        float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*vn(p); p*=2.03; a*=.5; } return s; }`,
      )
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        vec2 P = vec2((vMapUv.x - .5) * ${PW.toFixed(1)}, (.5 - vMapUv.y) * ${PD.toFixed(1)});
        float fib = fbm(vec2(P.x * 9., P.y * 2.2)) * .9 + fbm(P * 1.4) * 1.6;
        float d = length(P - uOrigin) + fib - 1.2;
        float ink = smoothstep(uRadius, uRadius - 1.6, d) * step(.01, uRadius);
        float edge = smoothstep(.55, 0., abs(d - uRadius)) * step(.01, uRadius);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.52, .38, .66), ink * (.5 + .2 * fbm(P * 6.)));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.36, .22, .5), edge * .45);`,
      );
  };
  return m;
}

export const ch2 = {
  notes: [[180, 60, "cả thế giới đang chờ em.", "purple", 30, 9.8]],
  build() {
    const scene = new THREE.Scene();
    scene.background = gradientBackground([[0, "#b9a6d6"], [0.55, "#e9e2f0"], [1, "#f7f1e6"]]);
    scene.fog = new THREE.Fog("#ece4ee", 40, 120);
    const camera = new THREE.PerspectiveCamera(40, 2.56, 0.1, 300);
    lightRig(scene, { dir: [-6, 14, 8], area: 16, sun: 2.3, hemi: 1.05, sky: "#f6efff", ground: "#9b8f80" });

    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat("#a9b98a"));
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.y = -0.02;
    lawn.receiveShadow = true;
    scene.add(lawn);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2, r = 48 + (i % 3) * 8;
      const tr = tree({ h: 5 + (i % 4), r: 2.4, seed: i, color: i % 2 ? "#7b9a58" : "#6b8a4d" });
      tr.position.set(Math.cos(a) * r, 0, Math.sin(a) * r * 0.7 - 12);
      scene.add(tr);
    }

    const inkM = inkPaperMaterial(campusPaper());
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(PW, PD), inkM);
    paper.rotation.x = -Math.PI / 2;
    paper.receiveShadow = true;
    scene.add(paper);

    const letterTex = canvasTexture(640, 400, (g, w, h) => {
      g.fillStyle = "#fffaf2";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#6d4a86";
      g.font = "600 26px Arial";
      g.fillText("TEXAS CHRISTIAN UNIVERSITY", 40, 66);
      g.font = `72px ${HAND}`;
      g.fillText("Chào mừng em!", 40, 190);
      g.strokeStyle = "#d8cfe2";
      g.lineWidth = 3;
      for (const y of [240, 280, 320]) { g.beginPath(); g.moveTo(40, y); g.lineTo(420, y); g.stroke(); }
      g.beginPath();
      g.arc(540, 320, 46, 0, 7);
      g.fill();
      g.strokeStyle = "#e5d9ee";
      g.lineWidth = 6;
      g.beginPath(); g.moveTo(514, 320); g.lineTo(566, 320); g.moveTo(540, 294); g.lineTo(540, 346); g.stroke();
    });
    const letter = card(4.4, 2.75, letterTex);
    letter.rotation.set(-Math.PI / 2, 0, 0.07);
    letter.position.set(ORIGIN[0] - 1.6, 0.02, ORIGIN[1] - 0.8);
    scene.add(letter);

    const buildings = BUILDINGS.map((b) => {
      const g = tcuBuilding(b);
      scene.add(g);
      return { g, at: reach(b) + 0.1 };
    });

    const plane = paperPlane({ scale: 1.8 });
    scene.add(plane);
    const tip = plane.userData.tip;
    const white = new THREE.Color("#fbf6ea"), purple = new THREE.Color("#c3a3d6");

    const camPos = track([[0, [0, 19, 0.6]], [6.2, [0, 18, 0.8], ease.inOut], [10.6, [0.8, 1.5, 12.5]], [12.5, [0.8, 1.35, 10.8]]]);
    const camAt = track([[0, [0, 0, 0]], [6.2, [0, 0, 0], ease.inOut], [10.6, [1.0, 2.4, -6]], [12.5, [1.0, 2.6, -6]]]);
    const fly = track([[0, [-22, 9, 9]], [1.5, [-5.2, 0.9, 6.3], ease.out], [1.9, [-4.8, 0.28, 6.0]]]);

    function update(t) {
      inkM.userData.uniforms.uRadius.value = inkRadius(t);
      for (const b of buildings) {
        const k = seg(t, b.at, b.at + 0.95, ease.outBack);
        // Lying in the paper, then hinged upright and filled out.
        b.g.rotation.x = lerp(-Math.PI / 2, 0, k);
        b.g.scale.set(1, 1, lerp(0.04, 1, seg(t, b.at, b.at + 0.6)));
        b.g.visible = t >= b.at;
      }
      const p = fly(t);
      plane.position.set(...p);
      if (t < 1.9) aim(plane, new THREE.Vector3(1, t < 1.5 ? -0.35 : -0.05, -0.2), 0.2);
      else aim(plane, new THREE.Vector3(1, 0, -0.25), 0);
      tip.color.lerpColors(white, purple, seg(t, 1.95, 2.6));
      camera.position.set(...camPos(t));
      camera.lookAt(...camAt(t));
    }
    return { scene, camera, update };
  },
};
