import * as THREE from "three";
import { seg, track, ease, lerp, mat, box, cyl, sphere, canvasTexture, paperPlane, lightRig, shadowed, person, walk, aim, rng, gradientBackground } from "./kit.js";

// South Africa. A ranger turns a rhino sketch toward her; it won't fold. She
// draws one line, it stands up, and then a very real rhino gets its vitamins.

const RHINO_2D = "M206 56C212 38 196 24 170 22C148 18 118 18 96 22C80 24 68 28 60 34C48 34 32 40 24 48L10 34L18 56C10 60 8 68 14 72C22 76 36 74 48 72L56 78L56 100L70 100L72 82C92 86 140 86 160 82L162 100L176 100L178 80C192 76 200 68 206 56Z";
const halfTexture = (mirror) =>
  canvasTexture(640, 240, (g, w, h) => {
    g.fillStyle = "#fbf7ec";
    g.fillRect(0, 0, w, h);
    g.save();
    if (mirror) {
      g.translate(0, h);
      g.scale(1, -1);
    }
    g.translate(48, 14);
    g.scale(2.25, 2.2);
    g.strokeStyle = "#5f574d";
    g.lineWidth = 1.5;
    g.lineJoin = "round";
    g.stroke(new Path2D(RHINO_2D));
    g.stroke(new Path2D("M34 40 30 29 41 38M62 32 60 18 70 28M74 40q6 20 0 38M150 28q6 24 0 50"));
    g.beginPath();
    g.arc(40, 52, 2, 0, 7);
    g.fill();
    g.restore();
  });

function rhino() {
  const skin = new THREE.MeshStandardMaterial({ color: "#8f897f", roughness: 0.92, transparent: true });
  const dark = new THREE.MeshStandardMaterial({ color: "#6d665d", roughness: 0.9, transparent: true });
  const horn = new THREE.MeshStandardMaterial({ color: "#e8dcc6", roughness: 0.6, transparent: true });
  const g = new THREE.Group();
  const body = new THREE.Group();
  const torso = sphere(1, skin, 28, 20);
  torso.scale.set(1.5, 0.72, 0.66);
  torso.position.y = 1.05;
  const hump = sphere(0.62, skin, 20, 14);
  hump.position.set(-0.6, 1.32, 0);
  hump.scale.set(1, 0.8, 0.95);
  const rump = sphere(0.68, skin, 20, 14);
  rump.position.set(0.85, 1.12, 0);
  body.add(torso, hump, rump);
  const head = new THREE.Group();
  head.position.set(-1.5, 0.95, 0);
  const skull = sphere(0.45, skin, 20, 14);
  skull.scale.set(1.3, 0.78, 0.72);
  const snout = sphere(0.3, skin, 16, 12);
  snout.position.set(-0.42, -0.12, 0);
  snout.scale.set(1, 0.8, 0.85);
  const h1 = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.62, 12), horn);
  h1.position.set(-0.5, 0.3, 0);
  h1.rotation.z = 0.35;
  const h2 = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 10), horn);
  h2.position.set(-0.16, 0.34, 0);
  h2.rotation.z = 0.2;
  const ears = [-1, 1].map((s) => {
    const e = new THREE.Group();
    e.position.set(0.28, 0.32, 0.2 * s);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 8), skin);
    cone.position.y = 0.12;
    e.add(cone);
    head.add(e);
    return e;
  });
  for (const s of [-1, 1]) {
    const eye = sphere(0.035, new THREE.MeshStandardMaterial({ color: "#1c1714", roughness: 0.3, transparent: true }), 8, 6);
    eye.position.set(-0.2, 0.08, 0.3 * s);
    head.add(eye);
  }
  head.add(skull, snout, h1, h2);
  body.add(head);
  for (const [x, z] of [[-0.85, 0.3], [-0.85, -0.3], [0.85, 0.3], [0.85, -0.3]]) {
    const leg = cyl(0.17, 0.15, 0.8, skin, 12);
    leg.position.set(x, 0.4, z);
    const foot = cyl(0.17, 0.18, 0.1, dark, 12);
    foot.position.set(x, 0.05, z);
    g.add(leg, foot);
  }
  const tail = new THREE.Group();
  tail.position.set(1.5, 1.2, 0);
  const tl = cyl(0.025, 0.035, 0.5, dark, 6);
  tl.position.y = -0.25;
  tail.add(tl);
  body.add(tail);
  g.add(body);
  g.userData = { body, ears, tail, mats: [skin, dark, horn] };
  return shadowed(g);
}

function acacia(seed) {
  const g = new THREE.Group();
  const bark = mat("#5e4a38");
  const trunk = cyl(0.15, 0.25, 3.2, bark, 8);
  trunk.position.y = 1.6;
  trunk.rotation.z = 0.08;
  g.add(trunk);
  const r = rng(seed);
  for (const s of [-1, 1]) {
    const br = cyl(0.06, 0.12, 2, bark, 6);
    br.position.set(s * 0.5, 3.4, 0);
    br.rotation.z = -s * 0.7;
    g.add(br);
  }
  const canopy = cyl(3.2, 2.6, 0.55, mat("#76804a", { flat: true }), 10);
  canopy.position.y = 4.3;
  canopy.scale.z = 0.75 + r() * 0.2;
  const top = cyl(2, 2.4, 0.35, mat("#86915a", { flat: true }), 9);
  top.position.y = 4.7;
  g.add(canopy, top);
  return shadowed(g);
}

export const ch4 = {
  easterEgg: true,
  notes: [[690, 126, "vitamin đã tiêm xong!", "blue-ink", 25, 7.4]],
  build() {
    const scene = new THREE.Scene();
    scene.background = gradientBackground([[0, "#e9b27a"], [0.55, "#f5d6a4"], [1, "#f8e8cc"]]);
    scene.fog = new THREE.Fog("#f2d4a6", 30, 110);
    const camera = new THREE.PerspectiveCamera(38, 2.56, 0.1, 300);
    lightRig(scene, { dir: [-9, 7, 6], sunColor: "#ffe2b5", sun: 2.4, hemi: 1.0, sky: "#fff0d8", ground: "#a7865a", area: 12 });

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat("#d7bc84"));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    for (const [x, z, s] of [[-30, -50, 18], [10, -70, 26], [45, -55, 20]]) {
      const hill = sphere(1, mat("#c6a56c"), 24, 12);
      hill.scale.set(s * 1.6, s * 0.25, s);
      hill.position.set(x, -1, z);
      scene.add(hill);
    }
    for (const [x, z, sd] of [[-8, -5, 2], [9, -11, 5], [16, -3, 7], [-15, -14, 9]]) {
      const a = acacia(sd);
      a.position.set(x, 0, z);
      a.rotation.y = sd;
      scene.add(a);
    }
    const grass = new THREE.InstancedMesh(new THREE.ConeGeometry(0.05, 0.3, 4), mat("#b49553"), 360);
    const r = rng(12), m4 = new THREE.Matrix4();
    for (let i = 0; i < 360; i++) {
      m4.makeTranslation((r() - 0.5) * 40, 0.15, (r() - 0.5) * 24 - 3);
      grass.setMatrixAt(i, m4);
    }
    scene.add(grass);

    // The rhinos, there from the start: a mother, her calf, and one more.
    const mom = rhino();
    mom.position.set(0, 0, 0.6);
    scene.add(mom);
    const calf = rhino();
    calf.scale.setScalar(0.55);
    calf.position.set(-2.6, 0, 1.7);
    calf.rotation.y = -0.4;
    scene.add(calf);
    const far = rhino();
    far.scale.setScalar(0.9);
    far.position.set(6.5, 0, -6);
    far.rotation.y = Math.PI + 0.3;
    scene.add(far);
    // More of the herd, scattered across the savanna.
    const extra = [[-6.5, -3.5, 0.9, 0.6], [4.2, -9, 0.85, 2.8], [10.5, -4.5, 0.95, 3.6], [-11, -9.5, 0.8, 0.2], [13.5, -12, 0.9, 2.2], [-2.8, -12.5, 0.75, 1.3]].map(([x, z, s, ry]) => {
      const b = rhino();
      b.scale.setScalar(s);
      b.position.set(x, 0, z);
      b.rotation.y = ry;
      scene.add(b);
      return b;
    });
    const herd = [mom, calf, far, ...extra];
    for (const b of herd) for (const m of b.userData.mats) m.transparent = false;

    // Easter egg: tap a rhino to give it vitamins too. Her rhino is the first.
    const heartGeo = new THREE.ExtrudeGeometry(heartShapeFor(), { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 });
    const shotM = new THREE.MeshStandardMaterial({ color: "#ffcf6b", emissive: "#ffb43c", emissiveIntensity: 1.3 });
    const state = herd.map((b, i) => {
      const h = new THREE.Mesh(heartGeo, mat("#c94f60", { roughness: 0.5 }));
      h.visible = false;
      scene.add(h);
      const fx = Array.from({ length: 6 }, () => {
        const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), shotM);
        s.visible = false;
        scene.add(s);
        return s;
      });
      return { b, h, fx, at: i === 0 ? -1 : 0 };
    });
    const topOf = (b) => new THREE.Box3().setFromObject(b).max.y;
    function tap(ray) {
      const hits = ray.intersectObjects(herd, true);
      if (!hits.length) return null;
      let o = hits[0].object;
      while (o && !herd.includes(o)) o = o.parent;
      const st = state.find((s) => s.b === o);
      if (!st) return null;
      const already = st.at !== 0;
      if (!already) st.at = performance.now();
      return { already, count: state.filter((s) => s.at !== 0).length, total: herd.length };
    }

    const ranger = person({ hair: "short", hairColor: "#1d1714", top: "#8f8a5e", bottom: "#5a553f", skin: "#7a4e33", hat: "#b6a879" });
    ranger.position.set(-4.4, 0, 2.4);
    ranger.rotation.y = 0.9;
    scene.add(ranger);
    const RJ = ranger.userData.joints;
    const her = person({ hair: "long", top: "#d9c7a6", bottom: "#4b4f5a", scarf: "#2f57a8" });
    scene.add(her);
    const HJ = her.userData.joints;
    const syringe = new THREE.Group();
    const barrel = cyl(0.045, 0.045, 0.32, new THREE.MeshStandardMaterial({ color: "#eef3f5", roughness: 0.2, transparent: true, opacity: 0.85 }), 12);
    const vit = cyl(0.036, 0.036, 0.26, mat("#f0a64b"), 10);
    const needle = cyl(0.006, 0.006, 0.14, mat("#b8c2c8", { metalness: 0.8, roughness: 0.3 }), 4);
    needle.position.y = -0.23;
    syringe.add(barrel, vit, needle);
    syringe.position.y = -0.3;
    syringe.rotation.x = Math.PI / 2;
    HJ.handR.add(syringe);

    const sparkM = new THREE.MeshStandardMaterial({ color: "#ffcf6b", emissive: "#ffb43c", emissiveIntensity: 1.4 });
    const sparks = Array.from({ length: 7 }, (_, i) => {
      const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.06), sparkM);
      s.position.set(0.7 + (i % 3) * 0.2, 1.2, 1.1 + (i % 2) * 0.1);
      scene.add(s);
      return s;
    });
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.3);
    heartShape.bezierCurveTo(-0.5, 0.05, -0.32, 0.42, 0, 0.18);
    heartShape.bezierCurveTo(0.32, 0.42, 0.5, 0.05, 0, -0.3);
    const heart = new THREE.Mesh(new THREE.ExtrudeGeometry(heartShape, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), mat("#c94f60", { roughness: 0.5 }));
    heart.position.set(0.1, 2.5, 0.8);
    scene.add(heart);
    const bird = new THREE.Group();
    const bb = sphere(0.1, mat("#7a5b3f"), 10, 8);
    bb.scale.set(1.5, 1, 1);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.1, 6), mat("#d6482f"));
    beak.rotation.z = Math.PI / 2;
    beak.position.x = -0.17;
    bird.add(bb, beak);
    scene.add(shadowed(bird));
    const plane = paperPlane({ stain: true, scale: 0.9 });
    scene.add(plane);

    const camPos = track([[0, [0.6, 2.7, 11]], [2.6, [0.6, 2.7, 11], ease.inOut], [4.4, [1.8, 2.0, 6.6]], [7.6, [1.8, 2.0, 6.6], ease.inOut], [10.2, [-1.2, 2.1, 7.4]], [12.6, [-1.2, 2.1, 7.4], ease.inOut], [14.6, [-0.6, 2.5, 8.8]]]);
    const camAt = track([[0, [0, 0.9, 0]], [2.6, [0, 0.9, 0], ease.inOut], [4.4, [0.7, 1.1, 0.8]], [7.6, [0.7, 1.1, 0.8], ease.inOut], [10.2, [0, 0.9, 1.2]], [12.6, [0, 0.9, 1.2], ease.inOut], [14.6, [0.4, 2.6, -1]]]);
    const herPos = track([[0, [3.6, 2.6]], [2.4, [3.6, 2.6]], [4.2, [1.25, 1.75]], [9.6, [1.25, 1.75]]]);
    const calfPos = track([[0, [-2.6, 1.7]], [7.6, [-2.6, 1.7], ease.inOut], [9.6, [0.2, 2.5]]]);

    function update(t) {
      const now = performance.now();
      for (const s of state) {
        const done = s.at !== 0;
        s.h.visible = done && (s.at > 0 || t > 6.9);
        if (!done) continue;
        const age = s.at > 0 ? (now - s.at) / 1000 : t - 6.9;
        const p = s.b.position;
        const top = topOf(s.b);
        const pop = ease.outBack(Math.min(1, Math.max(0, age / 0.5)));
        s.h.scale.setScalar(Math.max(0.001, pop * (age < 1.2 ? 1 : 0.55)) * (s.b === mom ? 0 : 1));
        s.h.position.set(p.x, top + 0.5 + Math.sin(now / 400 + p.x) * 0.06, p.z);
        s.h.rotation.y = now / 900;
        s.fx.forEach((f, i) => {
          const k = Math.min(1, Math.max(0, (age - i * 0.06) / 1.2));
          f.visible = s.at > 0 && k > 0 && k < 1;
          f.position.set(p.x + Math.cos(i * 1.05) * 0.5 * k, top - 0.3 + k * 1.3, p.z + Math.sin(i * 1.05) * 0.5 * k);
          f.scale.setScalar(1 - k * 0.7);
        });
      }
      // Grazing: heads dip and lift on their own rhythm.
      for (const [b, ph] of [[mom, 0], [calf, 1.7], [far, 3.1]]) {
        b.userData.body.scale.y = 1 + Math.sin(t * 2.6 + ph) * 0.012;
        b.userData.body.children[3].rotation.z = 0.12 + Math.sin(t * 0.9 + ph) * 0.1;
      }
      mom.userData.ears.forEach((e, i) => (e.rotation.x = (Math.sin(seg(t, 6.1, 6.7) * Math.PI * 2) * 0.6 + Math.sin(t * 1.3 + i) * 0.05) * (i ? 1 : -1)));
      mom.userData.tail.rotation.x = Math.sin(seg(t, 6.3, 7.2) * Math.PI * 3) * 0.6 + Math.sin(t * 2) * 0.1;
      calf.userData.tail.rotation.x = Math.sin(t * 3) * 0.3;
      far.position.x = 6.5 - t * 0.18;

      const [cx, cz] = calfPos(t);
      calf.position.set(cx, 0, cz);
      calf.rotation.y = t > 7.6 && t < 9.6 ? -0.3 : t >= 9.6 ? -0.2 + Math.sin(t * 2) * 0.05 : -0.4;

      // She walks to the mother's flank and gives the vitamin shot.
      const [hx, hz] = herPos(t);
      her.position.set(hx, 0, hz);
      walk(her, t * 7, t > 2.4 && t < 4.2 ? 1 : 0);
      her.rotation.y = t < 9.6 ? -2.55 : -2.55 + seg(t, 9.6, 10.4) * 1.3;
      HJ.shoulderR.rotation.x = track([[0, -0.3], [4.2, -0.4], [4.7, -1.4], [5.0, -1.55], [6.1, -1.55], [6.6, -0.4], [9.8, -0.4], [10.4, -1.1]])(t);
      HJ.elbowR.rotation.x = -0.3;
      HJ.shoulderL.rotation.x = t > 10.4 ? -0.9 + Math.sin(t * 5) * 0.1 : -0.1;
      syringe.visible = t < 7;
      vit.scale.y = 1 - seg(t, 5.05, 6.0, ease.linear) * 0.92;
      vit.position.y = -0.13 * (1 - vit.scale.y);

      RJ.shoulderR.rotation.x = t > 7 && t < 9 ? -2.6 : -0.2;
      RJ.shoulderR.rotation.z = t > 7 && t < 9 ? -0.3 : 0;
      RJ.head.rotation.y = Math.sin(t * 0.6) * 0.2;

      sparks.forEach((s, i) => {
        const k = seg(t, 6.0 + i * 0.1, 7.4 + i * 0.1, ease.out);
        s.visible = k > 0 && k < 1;
        s.position.y = 1.25 + k * 1.2;
        s.rotation.y = t * 3;
        s.scale.setScalar(1 - k * 0.6);
      });
      const hk = seg(t, 6.9, 7.35, ease.outBack);
      heart.visible = hk > 0;
      heart.scale.setScalar(Math.max(0.001, hk));
      heart.rotation.y = Math.sin(t * 2) * 0.3;
      const bk = seg(t, 6.2, 7.3, ease.out);
      bird.position.set(lerp(-7, 0.3, bk), lerp(5.5, 1.85, bk) + (bk < 1 ? Math.sin(bk * 20) * 0.05 : 0), lerp(-2, 0.6, bk));
      bird.visible = t > 6.2;

      const pk = seg(t, 12.6, 15, ease.linear);
      plane.position.set(lerp(-14, 14, pk), 4.4 + Math.sin(pk * 6) * 0.3, lerp(-3, -1, pk));
      aim(plane, new THREE.Vector3(1, Math.cos(pk * 6) * 0.08, 0.07), Math.sin(pk * 5) * 0.3);
      plane.visible = t > 12.5;

      camera.position.set(...camPos(t));
      camera.lookAt(...camAt(t));
    }
    return { scene, camera, update, tap };
  },
};

function heartShapeFor() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.3);
  s.bezierCurveTo(-0.5, 0.05, -0.32, 0.42, 0, 0.18);
  s.bezierCurveTo(0.32, 0.42, 0.5, 0.05, 0, -0.3);
  return s;
}
