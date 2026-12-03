import * as THREE from "three";

// ─── Time helpers: every chapter is a pure function of its clock ─────────────
export const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const ease = {
  linear: (t) => t,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t,
  outBack: (t) => {
    const c = 1.9;
    return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
  },
  smooth: (t) => t * t * (3 - 2 * t),
};
/** Progress of t through [a, b], eased. */
export const seg = (t, a, b, e = ease.inOut) => e(clamp01((t - a) / (b - a)));
export const lerp = (a, b, k) => a + (b - a) * k;
/**
 * track([[t, value, easeForNextSegment?], ...]) → (t) => value.
 * Values may be numbers or arrays of numbers.
 */
export function track(keys, fallback = ease.inOut) {
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1] = keys[i];
      if (t <= t1) {
        const [t0, v0, e] = keys[i - 1];
        const k = (e || fallback)((t - t0) / (t1 - t0 || 1));
        return Array.isArray(v0) ? v0.map((v, j) => lerp(v, v1[j], k)) : lerp(v0, v1, k);
      }
    }
    return keys[keys.length - 1][1];
  };
}
export const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ─── Materials and textures ──────────────────────────────────────────────────
const cache = new Map();
export const mat = (color, o = {}) => {
  const key = JSON.stringify([color, o.roughness, o.metalness, o.emissive, o.transparent, o.side, o.flat]);
  if (!o.map && !o.noCache && cache.has(key)) return cache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, flatShading: !!o.flat, ...o });
  delete m.noCache;
  if (!o.map && !o.noCache) cache.set(key, m);
  return m;
};
export function canvasTexture(w, h, draw, { repeat, srgb = true } = {}) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  t.userData.canvas = c;
  t.userData.ctx = ctx;
  return t;
}
export const paperTexture = (tint = "#fbf6ea", lines = false) =>
  canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = tint;
    g.fillRect(0, 0, w, h);
    const r = rng(9);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = `rgba(120,100,70,${r() * 0.05})`;
      g.fillRect(r() * w, r() * h, 1 + r() * 2, 1);
    }
    if (lines) {
      g.strokeStyle = "rgba(120,150,165,.28)";
      for (let y = 40; y < h; y += 32) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(w, y);
        g.stroke();
      }
    }
  });
export const woodTexture = (base = "#a8784c") =>
  canvasTexture(1024, 512, (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    const r = rng(4);
    for (let i = 0; i < 140; i++) {
      const y = r() * h;
      g.strokeStyle = `rgba(${r() > 0.5 ? "70,40,20" : "230,190,140"},${0.05 + r() * 0.12})`;
      g.lineWidth = 1 + r() * 3;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= w; x += 64) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 6 * r());
      g.stroke();
    }
  }, { repeat: [1, 1] });

/** A handwritten / printed note. `reveal` redraws it partly written (0..1). */
export function noteTexture(w, h, draw) {
  const t = canvasTexture(w, h, (g) => draw(g, 1));
  let last = 1;
  t.userData.reveal = (k) => {
    k = clamp01(k);
    if (Math.abs(k - last) < 0.004) return;
    last = k;
    draw(t.userData.ctx, k);
    t.needsUpdate = true;
  };
  return t;
}
export const HAND = "Notebook, 'Caveat', cursive";

/** Write `text` with a pen, revealing left-to-right by `k`. */
export function penText(g, text, x, y, size, color, k, font = HAND, extra = "") {
  g.save();
  g.font = `${extra} ${size}px ${font}`;
  const wdt = g.measureText(text).width;
  g.beginPath();
  g.rect(x - 10, y - size * 1.2, (wdt + 20) * k, size * 1.8);
  g.clip();
  g.fillStyle = color;
  g.fillText(text, x, y);
  g.restore();
}

// ─── Scene scaffolding ───────────────────────────────────────────────────────
export function gradientBackground(stops) {
  return canvasTexture(4, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    stops.forEach(([o, c]) => gr.addColorStop(o, c));
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
}
export function lightRig(scene, o = {}) {
  const hemi = new THREE.HemisphereLight(o.sky || "#fff4e2", o.ground || "#8a7a68", o.hemi ?? 1.15);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(o.sunColor || "#fff1d6", o.sun ?? 2.2);
  sun.position.set(...(o.dir || [4, 8, 5]));
  sun.castShadow = true;
  const s = o.area || 6;
  Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 0.5, far: 60 });
  sun.shadow.mapSize.set(o.shadowSize || 1536, o.shadowSize || 1536);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 4;
  if (o.target) sun.target.position.set(...o.target);
  scene.add(sun, sun.target);
  return { hemi, sun };
}
export function shadowed(obj, cast = true, receive = true) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = cast;
      o.receiveShadow = receive;
    }
  });
  return obj;
}
export const box = (w, h, d, m, x = 0, y = 0, z = 0) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  return mesh;
};
export const cyl = (rt, rb, h, m, seg = 16) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
export const sphere = (r, m, ws = 18, hs = 14) => new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), m);
export const capsule = (r, len, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 14), m);

// ─── People ──────────────────────────────────────────────────────────────────
/*
 * A jointed figure about 1.65 units tall, feet at y = 0, facing +z.
 * Joints: hips, spine, neck, head, shoulderL/R → elbowL/R, hipL/R → kneeL/R.
 * Positive shoulder.x swings an arm forward; shoulder.z raises it sideways.
 */
export function person(o = {}) {
  const skin = mat(o.skin || "#e7bf9c");
  const top = mat(o.top || "#e9e1d3");
  const bottom = mat(o.bottom || "#3d3f4a");
  const hairM = mat(o.hairColor || "#221b18", { roughness: 0.6 });
  const shoe = mat(o.shoes || "#2a2524");
  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = 0.92;
  root.add(hips);
  const J = { root, hips };

  const leg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(0.09 * side, 0, 0);
    const thigh = capsule(0.075, 0.32, o.gown ? mat(o.gown) : bottom);
    thigh.position.y = -0.22;
    const knee = new THREE.Group();
    knee.position.y = -0.44;
    const shin = capsule(0.06, 0.32, o.skirt ? skin : bottom);
    shin.position.y = -0.2;
    const foot = box(0.1, 0.07, 0.22, shoe, 0, -0.43, 0.05);
    knee.add(shin, foot);
    hip.add(thigh, knee);
    hips.add(hip);
    return { hip, knee };
  };
  const L = leg(1), R = leg(-1);
  J.hipL = L.hip; J.kneeL = L.knee; J.hipR = R.hip; J.kneeR = R.knee;

  const spine = new THREE.Group();
  hips.add(spine);
  J.spine = spine;
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), o.skirt ? mat(o.skirt) : bottom);
  pelvis.scale.set(1.05, 0.6, 0.8);
  spine.add(pelvis);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.3, 6, 16), top);
  torso.scale.set(1.08, 1, 0.72);
  torso.position.y = 0.27;
  spine.add(torso);
  if (o.skirt) {
    const sk = cyl(0.17, 0.27, 0.36, mat(o.skirt), 20);
    sk.position.y = -0.14;
    spine.add(sk);
  }
  if (o.gown) {
    const gown = cyl(0.19, 0.34, 1.06, mat(o.gown), 22);
    gown.position.y = -0.18;
    spine.add(gown);
    const yoke = cyl(0.2, 0.19, 0.42, mat(o.gown), 22);
    yoke.position.y = 0.26;
    spine.add(yoke);
  }
  const neck = new THREE.Group();
  neck.position.y = 0.55;
  spine.add(neck);
  J.neck = neck;
  const neckMesh = cyl(0.045, 0.05, 0.1, skin);
  neckMesh.position.y = 0.03;
  neck.add(neckMesh);
  const head = new THREE.Group();
  head.position.y = 0.17;
  neck.add(head);
  J.head = head;
  const skull = sphere(0.11, skin, 24, 18);
  skull.scale.set(0.92, 1.08, 0.98);
  head.add(skull);
  const eyeM = mat("#241b17", { roughness: 0.3 });
  for (const s of [-1, 1]) {
    const e = sphere(0.012, eyeM, 8, 6);
    e.position.set(0.038 * s, 0.01, 0.098);
    head.add(e);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.005, 6, 12, Math.PI), mat("#a0574f"));
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.04, 0.1);
  head.add(smile);
  // Hair
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.118, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), hairM);
  cap.position.y = 0.012;
  cap.rotation.x = -0.18;
  head.add(cap);
  if (o.hair === "long") {
    const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.32, 4, 12), hairM);
    back.scale.set(1.15, 1, 0.5);
    back.position.set(0, -0.15, -0.06);
    head.add(back);
    for (const s of [-1, 1]) {
      const side = capsule(0.035, 0.22, hairM);
      side.position.set(0.1 * s, -0.11, 0.01);
      head.add(side);
    }
  } else if (o.hair === "bob") {
    const back = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), hairM);
    back.scale.set(1, 0.8, 0.9);
    back.position.set(0, -0.02, -0.03);
    head.add(back);
  }
  if (o.glasses) {
    const gm = mat("#1f1f1f", { roughness: 0.4 });
    for (const s of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.005, 6, 16), gm);
      ring.position.set(0.04 * s, 0.01, 0.106);
      head.add(ring);
    }
  }
  if (o.hat) {
    const hm = mat(o.hat);
    const brim = cyl(0.2, 0.2, 0.015, hm, 24);
    brim.position.y = 0.08;
    const crown = cyl(0.1, 0.12, 0.1, hm, 20);
    crown.position.y = 0.13;
    head.add(brim, crown);
  }
  if (o.mortarboard) {
    const mb = new THREE.Group();
    const board = box(0.3, 0.015, 0.3, mat("#3b2350"));
    board.rotation.y = Math.PI / 4;
    const skullcap = cyl(0.12, 0.12, 0.07, mat("#4a2c63"), 18);
    skullcap.position.y = -0.04;
    const tassel = cyl(0.006, 0.006, 0.14, mat("#d1ad5b"), 6);
    tassel.position.set(0.12, -0.06, 0.05);
    mb.add(board, skullcap, tassel);
    mb.position.y = 0.11;
    head.add(mb);
    J.cap = mb;
  }
  if (o.scarf) {
    const sm = mat(o.scarf, { roughness: 0.9 });
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.04, 10, 20), sm);
    wrap.rotation.x = Math.PI / 2;
    wrap.position.y = 0.04;
    neck.add(wrap);
    const tail = box(0.07, 0.3, 0.03, sm, 0.05, -0.12, 0.1);
    tail.rotation.z = 0.08;
    neck.add(tail);
  }

  const arm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(0.2 * side, 0.43, 0);
    const upper = capsule(0.05, 0.22, o.gown ? mat(o.gown) : top);
    upper.position.y = -0.14;
    const elbow = new THREE.Group();
    elbow.position.y = -0.28;
    const fore = capsule(0.042, 0.2, o.shortSleeves ? skin : o.gown ? mat(o.gown) : top);
    fore.position.y = -0.12;
    const hand = sphere(0.045, skin, 10, 8);
    hand.position.y = -0.27;
    elbow.add(fore, hand);
    shoulder.add(upper, elbow);
    spine.add(shoulder);
    shoulder.rotation.z = 0.08 * side;
    return { shoulder, elbow, hand };
  };
  const AL = arm(1), AR = arm(-1);
  J.shoulderL = AL.shoulder; J.elbowL = AL.elbow; J.handL = AL.hand;
  J.shoulderR = AR.shoulder; J.elbowR = AR.elbow; J.handR = AR.hand;
  root.scale.setScalar(o.scale || 1);
  shadowed(root);
  root.userData.joints = J;
  return root;
}
/** A simple walk cycle; `amt` 0 stands still. */
export function walk(p, phase, amt = 1) {
  const J = p.userData.joints;
  const s = Math.sin(phase) * amt;
  J.hipL.rotation.x = s * 0.5;
  J.hipR.rotation.x = -s * 0.5;
  J.kneeL.rotation.x = Math.max(0, -s) * 0.7;
  J.kneeR.rotation.x = Math.max(0, s) * 0.7;
  J.shoulderL.rotation.x = -s * 0.4;
  J.shoulderR.rotation.x = s * 0.4;
  J.hips.position.y = 0.92 + Math.abs(Math.cos(phase)) * 0.025 * amt;
}
export function sit(p) {
  const J = p.userData.joints;
  J.hips.position.y = 0.5;
  J.hipL.rotation.x = J.hipR.rotation.x = -1.45;
  J.kneeL.rotation.x = J.kneeR.rotation.x = 1.45;
}

// ─── The little paper plane ──────────────────────────────────────────────────
/*
 * Built nose-first along +x, wings spread on ±z, keel hanging down.
 * Its near wing was folded slightly wrong in ninth grade, so the tip
 * (userData.crook) bends up at an angle. That crooked tip is how you know it.
 */
export function paperPlane({ stain = false, scale = 1 } = {}) {
  const g = new THREE.Group();
  const paper = new THREE.MeshStandardMaterial({ color: "#fbf6ea", roughness: 0.9, side: THREE.DoubleSide, map: PAPER() });
  const shade = new THREE.MeshStandardMaterial({ color: "#e9e0cd", roughness: 0.9, side: THREE.DoubleSide });
  const tri = (pts, m) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts.flat(), 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(pts.flatMap(([x, , z]) => [x * 0.5 + 0.5, z * 0.5 + 0.5]), 2));
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, m);
  };
  const nose = [0.5, 0, 0];
  g.add(tri([nose, [-0.42, 0.02, -0.34], [-0.36, 0, -0.02]], paper)); // far wing
  g.add(tri([nose, [-0.36, 0, -0.02], [-0.4, -0.13, 0]], shade)); // keel, far half
  g.add(tri([nose, [-0.4, -0.13, 0], [-0.36, 0, 0.02]], shade)); // keel, near half
  g.add(tri([nose, [-0.36, 0, 0.02], [-0.3, 0.02, 0.3]], paper)); // near wing, folded short
  // The crooked tip, hinged on the near wing's trailing edge.
  const crook = new THREE.Group();
  crook.position.set(-0.3, 0.02, 0.3);
  const tipM = new THREE.MeshStandardMaterial({ color: stain ? "#cdb3dc" : "#fbf6ea", roughness: 0.9, side: THREE.DoubleSide, map: PAPER() });
  crook.add(tri([[0, 0, 0], [-0.06, 0, -0.27], [-0.17, 0.02, 0.06]], tipM));
  crook.rotation.set(0.5, 0.15, 0.32);
  g.add(crook);
  g.userData.crook = crook;
  g.userData.tip = tipM;
  g.scale.setScalar(scale);
  shadowed(g, true, false);
  return g;
}
let paperTex = null;
export const PAPER = () => (paperTex ||= paperTexture("#fbf6ea"));

// ─── The ninth-grade sheet, folded on real creases ───────────────────────────
/*
 * The same sheet as the hand-drawn version: 140 × 170 units, creases
 * (70,0)-(0,70), (70,0)-(140,70), and the wrong one (70,0)-(124,170).
 * Each flap rotates about its own crease line. fold(l, r, c) takes 0..1 each.
 */
export function foldingSheet(frontTex, { stain = false } = {}) {
  const S = 1 / 100;
  const group = new THREE.Group();
  const front = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.92 });
  const back = new THREE.MeshStandardMaterial({ color: "#ece2cd", roughness: 0.95, side: THREE.BackSide });
  const tint = stain ? new THREE.MeshStandardMaterial({ map: frontTex, color: "#efe2f2", roughness: 0.92 }) : front;
  const piece = (poly, pivot, m = front) => {
    const shape = poly.map(([x, y]) => new THREE.Vector2(x, y));
    const tris = THREE.ShapeUtils.triangulateShape(shape, []);
    const pos = [], uv = [];
    for (const t of tris) {
      let [a, b, c] = t.map((k) => poly[k]);
      // Front faces +y: make each triangle counter-clockwise seen from above.
      const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (cross > 0) [b, c] = [c, b];
      for (const [x, y] of [a, b, c]) {
        pos.push((x - pivot[0]) * S, 0, (y - pivot[1]) * S);
        uv.push(x / 140, 1 - y / 170);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    const holder = new THREE.Group();
    holder.position.set((pivot[0] - 70) * S, 0, (pivot[1] - 85) * S);
    holder.add(new THREE.Mesh(geo, m), new THREE.Mesh(geo, back));
    group.add(holder);
    return holder;
  };
  piece([[70, 0], [140, 70], [92.2, 70], [124, 170], [0, 170], [0, 70]], [70, 85]);
  const flap = (poly, a, b, m, lift) => {
    const h = piece(poly, a, m);
    h.position.y = lift;
    const axis = new THREE.Vector3((b[0] - a[0]) * S, 0, (b[1] - a[1]) * S).normalize();
    // Choose the direction that lifts the flap up off the desk first.
    const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length - a[0];
    const cz = poly.reduce((s, p) => s + p[1], 0) / poly.length - a[1];
    const lifts = axis.z * cx - axis.x * cz > 0 ? 1 : -1;
    return { h, axis, sign: lifts };
  };
  const flaps = [
    flap([[0, 0], [70, 0], [0, 70]], [70, 0], [0, 70], front, 0.002),
    flap([[70, 0], [140, 0], [140, 70]], [70, 0], [140, 70], front, 0.003),
    flap([[92.2, 70], [140, 70], [140, 170], [124, 170]], [70, 0], [124, 170], tint, 0.004),
  ];
  const q = new THREE.Quaternion();
  group.userData.fold = (...amounts) => {
    flaps.forEach((f, i) => {
      q.setFromAxisAngle(f.axis, f.sign * amounts[i] * Math.PI * 0.985);
      f.h.quaternion.copy(q);
    });
  };
  group.userData.fold(0, 0, 0);
  shadowed(group, true, true);
  return group;
}

/** Text the sheet carries: "I got in!" and, later, a second handwriting. */
export function sheetTexture(init = {}) {
  const state = { gotIn: 1, sis: 0, ...init };
  const t = canvasTexture(560, 680, () => {});
  const g = t.userData.ctx;
  const draw = () => {
    g.fillStyle = "#fbf7ec";
    g.fillRect(0, 0, 560, 680);
    g.strokeStyle = "rgba(120,150,165,.35)";
    g.lineWidth = 2;
    for (const y of [384, 472, 560]) {
      g.beginPath();
      g.moveTo(32, y);
      g.lineTo(528, y);
      g.stroke();
    }
    g.save();
    g.translate(40, 452);
    g.rotate(-0.07);
    penText(g, "Em đậu rồi!", 0, 0, 92, "#5d554c", state.gotIn, HAND, "600");
    g.restore();
    if (state.sis > 0) {
      g.save();
      g.translate(70, 610);
      g.rotate(-0.05);
      penText(g, "Em làm được rồi!", 0, 0, 62, "#2f57a8", state.sis, "Lora, Georgia, serif", "italic 600");
      g.restore();
    }
    t.needsUpdate = true;
  };
  draw();
  t.userData.set = (k) => {
    if (Math.abs((k.gotIn ?? state.gotIn) - state.gotIn) < 0.004 && Math.abs((k.sis ?? state.sis) - state.sis) < 0.004) return;
    Object.assign(state, k);
    draw();
  };
  t.userData.redraw = draw;
  return t;
}

// ─── Small props shared by several chapters ──────────────────────────────────
export function desk({ w = 6, d = 3.4, tex = woodTexture("#9a6b43") } = {}) {
  const g = new THREE.Group();
  const top = box(w, 0.08, d, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), 0, -0.04, 0);
  top.receiveShadow = true;
  g.add(top);
  return g;
}
export function pencil(color = "#e2b75a") {
  const g = new THREE.Group();
  const body = cyl(0.028, 0.028, 0.9, mat(color, { flat: true }), 6);
  body.rotation.z = Math.PI / 2;
  const wood = cyl(0.028, 0.003, 0.09, mat("#ecd6b2"), 6);
  wood.rotation.z = -Math.PI / 2;
  wood.position.x = -0.495;
  const ferrule = cyl(0.03, 0.03, 0.06, mat("#c9c3b4", { metalness: 0.6, roughness: 0.3 }), 10);
  ferrule.rotation.z = Math.PI / 2;
  ferrule.position.x = 0.48;
  const eraser = cyl(0.028, 0.028, 0.06, mat("#e7a29a"), 10);
  eraser.rotation.z = Math.PI / 2;
  eraser.position.x = 0.54;
  g.add(body, wood, ferrule, eraser);
  // Put the pivot at the tip so writing moves feel right.
  g.children.forEach((c) => (c.position.x += 0.54));
  return shadowed(g);
}
export function scarfProp() {
  const m = mat("#2f57a8", { roughness: 0.95 });
  const g = new THREE.Group();
  // A scarf dropped in a loose S on the table, fringe at both ends.
  const curve = new THREE.CatmullRomCurve3([[-0.9, 0.05, 0.3], [-0.4, 0.09, -0.25], [0.2, 0.07, 0.05], [0.6, 0.09, 0.4], [1.0, 0.05, 0.1]].map((p) => new THREE.Vector3(...p)));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.16, 10), m);
  tube.scale.y = 0.35;
  g.add(tube);
  const fringe = mat("#26498f");
  for (const [x, z, r] of [[-0.95, 0.35, 2.3], [1.05, 0.08, 0.6]]) {
    for (let i = 0; i < 5; i++) {
      const f = box(0.02, 0.015, 0.16, fringe, x + Math.cos(r) * 0.06 * (i - 2), 0.03, z + Math.sin(r) * 0.06 * (i - 2));
      f.rotation.y = r;
      f.translateZ(0.1);
      g.add(f);
    }
  }
  return shadowed(g);
}
/** A flat card with a canvas texture (letters, badges, signs). */
export function card(w, h, tex, o = {}) {
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, transparent: !!o.transparent, side: o.double ? THREE.DoubleSide : THREE.FrontSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
export const disposeScene = (scene) =>
  scene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of ms) {
      if (m.map && m.map !== paperTex) m.map.dispose();
      if (!cacheHas(m)) m.dispose();
    }
  });
const cacheHas = (m) => {
  for (const v of cache.values()) if (v === m) return true;
  return false;
};

// ─── Motion helpers ──────────────────────────────────────────────────────────
const X = new THREE.Vector3(1, 0, 0);
const tmpQ = new THREE.Quaternion();
/** Point an object's +x (a plane's nose) along `dir`, then bank by `roll`. */
export function aim(obj, dir, roll = 0) {
  const d = dir.clone().normalize();
  obj.quaternion.setFromUnitVectors(X, d);
  tmpQ.setFromAxisAngle(d, roll);
  obj.quaternion.premultiply(tmpQ);
}
/** Sample a smooth path through points with Catmull-Rom; returns position and direction. */
export function pathAt(points, k) {
  const curve = points._curve || (points._curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))));
  const kk = clamp01(k);
  return { pos: curve.getPointAt(kk), dir: curve.getTangentAt(Math.min(kk, 0.999)) };
}
export function lookCam(cam, pos, at) {
  cam.position.set(...pos);
  cam.lookAt(...at);
}

// ─── Buildings ───────────────────────────────────────────────────────────────
/** Lê Hồng Phong: ochre colonial walls, red tile roofs, arched windows, a clock tower. */
export function lhpSchool() {
  const g = new THREE.Group();
  const wall = mat("#e6bf6f"), trim = mat("#f5ead2"), roof = mat("#9b3f2c", { roughness: 0.7 }), dark = mat("#5b4a3c"), glass = mat("#6f7f86", { roughness: 0.3 });
  const wing = (x, w, h, d) => {
    const b = new THREE.Group();
    b.add(box(w, h, d, wall, 0, h / 2, 0));
    b.add(box(w + 0.3, 0.25, d + 0.3, trim, 0, h, 0));
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, (d + 0.6) * 0.72, 1.8, 4, 1), roof);
    r.rotation.y = Math.PI / 4;
    r.scale.set(w / d, 1, 1);
    r.position.y = h + 1.0;
    b.add(r);
    for (let fl = 0; fl < 2; fl++) {
      for (let i = 0; i < Math.floor(w / 1.6); i++) {
        const wx = -w / 2 + 0.9 + i * 1.6;
        const wy = 1.3 + fl * (h / 2);
        b.add(box(0.7, 1.4, 0.1, glass, wx, wy, d / 2 + 0.02));
        const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.1, 14, 1, false, 0, Math.PI), glass);
        arch.rotation.set(Math.PI / 2, 0, Math.PI / 2);
        arch.position.set(wx, wy + 0.7, d / 2 + 0.02);
        b.add(arch);
        b.add(box(0.9, 0.08, 0.18, trim, wx, wy - 0.74, d / 2 + 0.06));
      }
    }
    b.position.x = x;
    return b;
  };
  g.add(wing(-7.5, 9, 5.6, 4), wing(7.5, 9, 5.6, 4));
  const center = wing(0, 6, 7, 5);
  g.add(center);
  // Clock tower
  const tower = new THREE.Group();
  tower.add(box(2.2, 3.2, 2.2, wall, 0, 8.6, 0));
  tower.add(box(2.5, 0.2, 2.5, trim, 0, 10.2, 0));
  const tr = new THREE.Mesh(new THREE.ConeGeometry(1.75, 2.2, 4), roof);
  tr.rotation.y = Math.PI / 4;
  tr.position.y = 11.4;
  tower.add(tr);
  const clock = cyl(0.6, 0.6, 0.08, trim, 24);
  clock.rotation.x = Math.PI / 2;
  clock.position.set(0, 9, 1.13);
  tower.add(clock);
  const hand = box(0.05, 0.45, 0.03, dark, 0, 9.15, 1.19);
  tower.add(hand);
  g.add(tower);
  // Gate and steps
  g.add(box(2.4, 3, 0.3, dark, 0, 1.5, 2.55));
  g.add(box(4, 0.3, 1.5, trim, 0, 0.15, 3.2));
  return shadowed(g);
}

/** Trees: a soft canopy on a trunk; `bare` gives winter branches (Madrid in March). */
export function tree({ h = 4, r = 1.6, color = "#6f8f4f", bare = false, seed = 1 } = {}) {
  const g = new THREE.Group();
  const bark = mat("#6e5a48");
  const trunk = cyl(0.12 * h / 4, 0.2 * h / 4, h * 0.6, bark, 8);
  trunk.position.y = h * 0.3;
  g.add(trunk);
  const rnd = rng(seed * 97 + 3);
  if (bare) {
    for (let i = 0; i < 9; i++) {
      const b = cyl(0.02, 0.06, h * (0.3 + rnd() * 0.25), bark, 5);
      b.position.y = h * (0.55 + rnd() * 0.15);
      b.rotation.set((rnd() - 0.5) * 1.4, rnd() * 6, (rnd() - 0.5) * 1.4);
      b.translateY(h * 0.15);
      g.add(b);
    }
  } else {
    const leaf = mat(color, { flat: true });
    for (let i = 0; i < 5; i++) {
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r * (0.55 + rnd() * 0.35), 1), leaf);
      s.position.set((rnd() - 0.5) * r, h * 0.7 + rnd() * r * 0.6, (rnd() - 0.5) * r);
      g.add(s);
    }
  }
  return shadowed(g);
}
