import * as THREE from "three";
import { seg, track, ease, lerp, mat, box, cyl, sphere, canvasTexture, card, paperPlane, lightRig, shadowed, gradientBackground, scarfProp, woodTexture } from "./kit.js";

// The internship. For one second, a distant airliner lines up exactly with
// the little paper plane on her desk — same size, nose to nose. Then it goes.

function airliner() {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: "#d9dee2", metalness: 0.55, roughness: 0.32 });
  const belly = mat("#c3c9ce", { metalness: 0.4, roughness: 0.4 });
  const fus = cyl(2, 2, 34, skin, 28);
  fus.rotation.z = Math.PI / 2;
  const nose = sphere(2, skin, 24, 16);
  nose.scale.set(2.4, 1, 1);
  nose.position.x = 17;
  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(2, 7, 24), skin);
  tailCone.rotation.z = Math.PI / 2;
  tailCone.position.set(-20.5, 0.5, 0);
  tailCone.scale.set(1, 1, 0.9);
  const keel = box(30, 0.6, 2.4, belly, -1, -1.75, 0);
  g.add(fus, nose, tailCone, keel);
  const cockpit = box(1.2, 0.5, 2.8, mat("#29323c", { roughness: 0.2 }), 18.2, 0.7, 0);
  cockpit.rotation.z = -0.35;
  g.add(cockpit);
  const wins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.5, 0.1), mat("#2a323b", { roughness: 0.2 }), 52);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 26; i++) {
    for (const s of [-1, 1]) {
      m4.makeTranslation(-13 + i * 1.12, 0.55, s * 1.96);
      wins.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), m4);
    }
  }
  g.add(wins);
  const stripe = box(34, 0.22, 4.06, mat("#b23a3f"), 0, -0.25, 0);
  const stripe2 = box(34, 0.16, 4.07, mat("#2f5f9e"), 0, -0.5, 0);
  g.add(stripe, stripe2);
  const wingShape = new THREE.Shape([new THREE.Vector2(6, 0), new THREE.Vector2(-3, 0), new THREE.Vector2(-9, 16), new THREE.Vector2(-5.5, 16)]);
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape, { depth: 0.35, bevelEnabled: false }), skin);
    wing.rotation.x = s > 0 ? Math.PI / 2 : -Math.PI / 2;
    wing.position.set(0, -1.1 + (s > 0 ? 0.35 : 0), 0);
    g.add(wing);
    const eng = cyl(0.95, 0.85, 4.2, mat("#bfc6cc", { metalness: 0.6, roughness: 0.3 }), 18);
    eng.rotation.z = Math.PI / 2;
    eng.position.set(2.4, -2.2, s * 6.2);
    const intake = cyl(0.8, 0.8, 0.1, mat("#30363c"), 18);
    intake.rotation.z = Math.PI / 2;
    intake.position.set(4.52, -2.2, s * 6.2);
    g.add(eng, intake);
    const stab = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-17, 0), new THREE.Vector2(-21.5, 0), new THREE.Vector2(-23.5, 6), new THREE.Vector2(-21.5, 6)]), { depth: 0.25, bevelEnabled: false }), skin);
    stab.rotation.x = s > 0 ? Math.PI / 2 : -Math.PI / 2;
    stab.position.y = 0.9;
    g.add(stab);
    const gear = cyl(0.45, 0.45, 0.6, mat("#1f1f1f"), 14);
    gear.rotation.x = Math.PI / 2;
    gear.position.set(-1, -3.35, s * 2.2);
    g.add(gear);
  }
  const front = cyl(0.35, 0.35, 0.5, mat("#1f1f1f"), 12);
  front.rotation.x = Math.PI / 2;
  front.position.set(14, -3.4, 0);
  g.add(front);
  const tailTex = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = "#d9dee2";
    c.fillRect(0, 0, w, h);
    ["#b23a3f", "#f2f2f2", "#2f5f9e"].forEach((col, i) => {
      c.fillStyle = col;
      c.fillRect(0, 70 + i * 40, w, 34);
    });
  });
  const fin = new THREE.Mesh(
    new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-14, 1.6), new THREE.Vector2(-21, 1.6), new THREE.Vector2(-24.5, 10), new THREE.Vector2(-20.5, 10)]), { depth: 0.35, bevelEnabled: false }),
    new THREE.MeshStandardMaterial({ map: tailTex, metalness: 0.4, roughness: 0.35 }),
  );
  fin.geometry.computeBoundingBox();
  const uv = fin.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 24.5) / 10.5, (uv.getY(i) - 1.6) / 8.4);
  fin.position.z = -0.17;
  g.add(fin);
  return shadowed(g);
}

const C = new THREE.Vector3(0, 1.33, 0.2); // eye, leaning on the desk
const P = new THREE.Vector3(0, 1.14, -2.4); // the little plane, resting on the sill
const PLANE_LEN = 0.92 * 1.05;
const JET_LEN = 45.8; // nose tip to tail cone
const JET_OFFSET = 3.1; // the jet's length is centred 3.1 behind its origin; the plane's, slightly ahead
const S = JET_LEN / PLANE_LEN;
// The jet sits on the camera's ray through the paper plane, scaled by distance.
const J = C.clone().add(P.clone().sub(C).multiplyScalar(S));

export const ch5 = {
  notes: [[140, 380, "một kiểu cất cánh mới.", "aviation", 24, 9.4]],
  build(gift) {
    const scene = new THREE.Scene();
    scene.background = gradientBackground([[0, "#9fc3dc"], [0.6, "#dbe9ee"], [1, "#eef2ee"]]);
    scene.fog = new THREE.Fog("#e2ebec", 120, 600);
    const camera = new THREE.PerspectiveCamera(38, 2.56, 0.05, 1500);
    lightRig(scene, { dir: [30, 60, -80], target: [0, 0, -160], area: 60, sun: 2.4, hemi: 1.1, sky: "#eef6ff", ground: "#8d8a80", shadowSize: 2048 });
    const desk = new THREE.DirectionalLight("#fff1dc", 1.1);
    desk.position.set(-3, 6, 4);
    scene.add(desk);

    // The gate: a counter under a tall window.
    const wall = mat("#e7e2d8");
    scene.add(box(6.6, 9, 0.3, wall, -10.3, 3.5, -3.3), box(6.6, 9, 0.3, wall, 10.3, 3.5, -3.3), box(14, 2.4, 0.3, wall, 0, 7.0, -3.3));
    const frame = mat("#8d9a9c", { metalness: 0.4, roughness: 0.4 });
    scene.add(box(14, 0.16, 0.4, frame, 0, 0.86, -3.3), box(14, 0.2, 0.4, frame, 0, 5.8, -3.3));
    for (const x of [-7, -2.6, 2.6, 7]) scene.add(box(0.18, 4.8, 0.35, frame, x, 3.4, -3.3));
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(14, 5.0), new THREE.MeshStandardMaterial({ color: "#cfe3ea", transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.2 }));
    glass.position.set(0, 3.4, -3.32);
    scene.add(glass);
    const counter = box(16, 1.0, 1.5, new THREE.MeshStandardMaterial({ map: woodTexture("#c9ae86"), roughness: 0.6 }), 0, 0.5, -2.45);
    counter.receiveShadow = true;
    scene.add(counter);

    // Outside: apron, runway, terminal, tower.
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(1400, 900), mat("#9a9c97"));
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(0, J.y - 3.9, -300);
    apron.receiveShadow = true;
    scene.add(apron);
    for (let i = 0; i < 40; i++) scene.add(box(8, 0.05, 0.6, mat("#f3f0e4"), -400 + i * 22, J.y - 3.85, J.z + 9));
    scene.add(box(1400, 0.05, 30, mat("#a8b884"), 0, J.y - 3.87, J.z - 40));
    const gy = J.y - 3.9;
    scene.add(box(260, 26, 40, mat("#cfd6d6"), 120, gy + 13, -330), box(18, 60, 18, mat("#c4cccc"), -140, gy + 30, -360), box(30, 12, 30, mat("#7f8f95", { roughness: 0.2 }), -140, gy + 66, -360));

    const jet = airliner();
    scene.add(jet);

    // On the counter: the plane, her badge, coffee, and the blue scarf.
    const plane = paperPlane({ stain: true, scale: 1.05 });
    scene.add(plane);
    const badgeTex = canvasTexture(560, 360, (c, w, h) => {
      c.fillStyle = "#fffaf0";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#9f5d61";
      c.fillRect(40, 40, 90, 16);
      c.fillStyle = "#65899f";
      c.fillRect(40, 62, 90, 16);
      c.fillStyle = "#6b6156";
      c.font = "600 34px Arial";
      c.fillText("American Airlines", 150, 76);
      c.fillStyle = "#567789";
      c.font = "96px Lora, Georgia";
      c.fillText("Thực tập sinh", 40, 210);
      c.fillStyle = "#6b6156";
      c.font = "600 34px Arial";
      c.fillText(gift.sisterName.toUpperCase(), 44, 290);
    });
    const badge = card(0.8, 0.52, badgeTex);
    badge.rotation.set(-Math.PI / 2, 0, 0.18);
    badge.position.set(-0.75, 1.005, -1.75);
    scene.add(badge);
    const cup = new THREE.Group();
    const mug = cyl(0.15, 0.13, 0.32, mat("#f6f1e6"), 18);
    mug.position.y = 0.16;
    const coffee = cyl(0.135, 0.135, 0.01, mat("#5b3a26"), 18);
    coffee.position.y = 0.3;
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 8, 14, Math.PI), mat("#f6f1e6"));
    handle.rotation.z = -Math.PI / 2;
    handle.position.set(0.16, 0.16, 0);
    cup.add(mug, coffee, handle);
    cup.position.set(0.95, 1.0, -2.05);
    scene.add(shadowed(cup));
    const steamM = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.3, depthWrite: false });
    const steam = Array.from({ length: 4 }, () => {
      const s = sphere(0.05, steamM, 8, 6);
      scene.add(s);
      return s;
    });
    // Her laptop, running the thing she built: TIFF-BOT.
    const screenTex = canvasTexture(640, 400, (c, w, h) => {
      c.fillStyle = "#f4f6f8";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#2f5f9e";
      c.fillRect(0, 0, w, 56);
      c.fillStyle = "#fff";
      c.font = "700 28px Arial";
      c.fillText("TIFF-BOT", 24, 38);
      c.font = "18px Arial";
      c.fillText("hỏi mình về mọi tài liệu", 190, 36);
      const bubble = (x, y, bw, text, mine) => {
        c.fillStyle = mine ? "#d8e6f6" : "#ffffff";
        c.strokeStyle = "#c9d3dd";
        c.beginPath();
        c.roundRect(x, y, bw, 52, 14);
        c.fill();
        c.stroke();
        c.fillStyle = "#2a3540";
        c.font = "20px Arial";
        c.fillText(text, x + 16, y + 33);
      };
      bubble(200, 84, 410, "Tài liệu quy định hành lý đâu nhỉ?", true);
      bubble(30, 154, 440, "Đây nè — mục 4.2, trang 12 ✈", false);
      bubble(250, 224, 360, "Cảm ơn TIFF-BOT!", true);
      c.fillStyle = "#e3e8ee";
      c.fillRect(20, 330, w - 40, 46);
    });
    const laptop = new THREE.Group();
    laptop.add(box(1.0, 0.04, 0.68, mat("#b9bec4", { metalness: 0.6, roughness: 0.35 }), 0, 0.02, 0));
    const lid = new THREE.Group();
    lid.position.set(0, 0.04, -0.33);
    lid.rotation.x = -0.32;
    lid.add(box(1.0, 0.66, 0.03, mat("#b9bec4", { metalness: 0.6, roughness: 0.35 }), 0, 0.33, -0.016));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.58), new THREE.MeshBasicMaterial({ map: screenTex }));
    scr.position.set(0, 0.33, 0.001);
    lid.add(scr);
    laptop.add(lid);
    laptop.position.set(-1.35, 1.0, -2.25);
    laptop.rotation.y = 0.5;
    scene.add(shadowed(laptop));
    const scarf = scarfProp();
    scarf.scale.setScalar(0.55);
    scarf.position.set(1.55, 1.0, -2.0);
    scene.add(scarf);
    const glowTex = canvasTexture(128, 128, (c, w, h) => {
      const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, "rgba(255,250,230,.9)");
      gr.addColorStop(1, "rgba(255,250,230,0)");
      c.fillStyle = gr;
      c.fillRect(0, 0, w, h);
    });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, opacity: 0 }));
    glow.scale.set(2.2, 1.2, 1);
    glow.position.copy(P).add(new THREE.Vector3(0, 0.05, 0.3));
    scene.add(glow);

    const jx = track([[0, -260], [1.0, -260, ease.out], [5.5, 0], [6.5, 0, (x) => x * x * x], [8.6, 120, ease.linear], [10.2, 330]]);
    const climb = (t) => seg(t, 8.0, 10.2, ease.in);
    const fov = track([[0, 38], [3.6, 38, ease.inOut], [5.5, 33], [6.5, 33, ease.inOut], [8.5, 38]]);
    const land = track([[0, [-2.2, 2.0, -1.4]], [1.7, [-0.08, P.y + 0.05, -2.38], ease.out], [2.0, [P.x, P.y, P.z]]]);

    function update(t) {
      const pos = land(t);
      plane.position.set(...pos);
      plane.rotation.set(0, 0, 0);
      if (t < 2) plane.rotation.set(0.15, 0.3 * (1 - seg(t, 0, 2)), -0.25 * (1 - seg(t, 0, 2)));
      // Jet blast through the glass: a little shiver, as if it wanted to follow.
      const shiver = seg(t, 7.5, 8.4);
      plane.rotation.z += Math.sin(shiver * Math.PI * 3) * 0.08 * (1 - shiver);

      const k = climb(t);
      jet.position.set(J.x + JET_OFFSET + jx(t), J.y + k * 70, J.z);
      jet.rotation.set(0, 0, k * 0.22);
      glow.material.opacity = track([[5.4, 0], [5.75, 0.8], [6.3, 0.8], [6.7, 0]])(t);
      steam.forEach((s, i) => {
        const ph = (t * 0.35 + i / 4) % 1;
        s.position.set(0.95 + Math.sin(ph * 6 + i) * 0.04, 1.35 + ph * 0.5, -2.05);
        s.scale.setScalar(0.6 + ph * 1.4);
        s.material.opacity = 0.25 * (1 - ph);
      });
      camera.userData.fov = fov(t);
      camera.position.copy(C);
      camera.lookAt(P.x, P.y + 0.2, P.z - 1);
    }
    return { scene, camera, update };
  },
};
