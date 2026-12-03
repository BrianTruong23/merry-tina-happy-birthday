import * as THREE from "three";
import {
  seg, track, ease, lerp, mat, box, cyl, canvasTexture, card, desk, paperPlane, foldingSheet, sheetTexture,
  lightRig, shadowed, gradientBackground, aim, pathAt, HAND, scarfProp, woodTexture,
} from "./kit.js";

// The return offer. Back to the scale of a desk: the letter, then the plane
// lands and opens along the very creases she made in ninth grade.

export const ch7 = {
  notes: [[560, 382, "có những điều quay về trọn vẹn.", "graphite", 22, 14.8]],
  build(gift) {
    const scene = new THREE.Scene();
    scene.background = gradientBackground([[0, "#efe4d2"], [1, "#e2d5c0"]]);
    const camera = new THREE.PerspectiveCamera(36, 2.56, 0.1, 200);
    lightRig(scene, { dir: [-5, 11, 6], area: 9, sun: 2.0, hemi: 1.05 });
    const lamp = new THREE.PointLight("#ffd7a0", 10, 16, 1.6);
    lamp.position.set(5, 5, -2);
    scene.add(lamp);
    scene.add(desk({ w: 20, d: 9, tex: woodTexture("#8f6240") }));

    // The offer, sliding out of its envelope.
    const env = new THREE.Group();
    const envTex = canvasTexture(600, 380, (g, w, h) => {
      g.fillStyle = "#e9dfcb";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#a48f78";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(0, 0); g.lineTo(w / 2, h * 0.58); g.lineTo(w, 0);
      g.moveTo(0, h); g.lineTo(w * 0.36, h * 0.5);
      g.moveTo(w, h); g.lineTo(w * 0.64, h * 0.5);
      g.stroke();
      g.fillStyle = "#8a7966";
      g.font = `46px ${HAND}`;
      g.fillText(`gửi ${gift.sisterName}`, w * 0.36, h * 0.86);
    });
    const envFront = card(3.0, 1.9, envTex);
    envFront.rotation.x = -Math.PI / 2;
    envFront.position.y = 0.03;
    env.add(envFront);
    env.position.set(-3.6, 0, 1.4);
    env.rotation.y = 0.08;
    scene.add(env);
    const offerTex = canvasTexture(620, 800, (g, w, h) => {
      g.fillStyle = "#fffcf3";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#a45f60";
      g.fillRect(54, 64, 70, 16);
      g.fillStyle = "#6b91a7";
      g.fillRect(54, 88, 70, 16);
      g.fillStyle = "#6b6156";
      g.font = "600 34px Arial";
      g.fillText("American Airlines", 142, 102);
      g.fillStyle = "#4e7286";
      g.font = "84px Lora, Georgia, serif";
      g.fillText("Offer", 54, 268);
      g.fillText("quay lại", 54, 362);
      g.strokeStyle = "#cbd0c6";
      g.lineWidth = 3;
      for (const y of [430, 470, 510, 550]) {
        g.beginPath(); g.moveTo(54, y); g.lineTo(y === 550 ? 380 : 560, y); g.stroke();
      }
      g.fillStyle = "#4e7286";
      g.font = `58px ${HAND}`;
      g.fillText("Chào mừng em quay lại.", 54, 680);
    });
    const offer = card(2.5, 3.2, offerTex);
    offer.rotation.x = -Math.PI / 2;
    scene.add(offer);

    // Things that came along: her badge, the TCU tassel, the scarf, a paper rhino.
    const badgeTex = canvasTexture(480, 300, (g, w, h) => {
      g.fillStyle = "#fffaf0";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#9f5d61";
      g.fillRect(30, 30, 80, 14);
      g.fillStyle = "#65899f";
      g.fillRect(30, 50, 80, 14);
      g.fillStyle = "#567789";
      g.font = "64px Lora, Georgia, serif";
      g.fillText("Thực tập sinh", 30, 170);
      g.fillStyle = "#6b6156";
      g.font = "600 30px Arial";
      g.fillText(gift.sisterName.toUpperCase(), 32, 240);
    });
    const badge = card(1.3, 0.82, badgeTex);
    badge.rotation.set(-Math.PI / 2, 0, -0.25);
    badge.position.set(-1.0, 0.02, 3.0);
    scene.add(badge);
    const tassel = new THREE.Group();
    const cord = cyl(0.03, 0.03, 1.4, mat("#d1ad5b"), 8);
    cord.rotation.z = Math.PI / 2 - 0.5;
    const knot = box(0.18, 0.12, 0.18, mat("#4f2e78"), -0.6, 0, 0.35);
    tassel.add(cord, knot);
    tassel.position.set(-6.4, 0.05, 2.6);
    scene.add(shadowed(tassel));
    const scarf = scarfProp();
    scarf.scale.setScalar(1.5);
    scarf.position.set(5.6, 0, -1.6);
    scarf.rotation.y = -0.6;
    scene.add(scarf);
    const rhinoTex = canvasTexture(400, 200, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.translate(40, 10);
      g.scale(1.4, 1.75);
      g.fillStyle = "#fffaf0";
      g.strokeStyle = "#8c7f6e";
      g.lineWidth = 2;
      const p = new Path2D("M206 56C212 38 196 24 170 22C148 18 118 18 96 22C80 24 68 28 60 34C48 34 32 40 24 48L10 34L18 56C10 60 8 68 14 72C22 76 36 74 48 72L56 78L56 100L70 100L72 82C92 86 140 86 160 82L162 100L176 100L178 80C192 76 200 68 206 56Z");
      g.fill(p);
      g.stroke(p);
    });
    const paperRhino = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshStandardMaterial({ map: rhinoTex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
    paperRhino.position.set(5.2, 0.35, 1.6);
    paperRhino.rotation.y = -0.5;
    paperRhino.castShadow = true;
    scene.add(paperRhino);
    const mug = cyl(0.36, 0.32, 0.8, mat("#f2ede2"), 20);
    mug.position.set(3.6, 0.4, -1.4);
    scene.add(shadowed(mug));

    // The sheet, still folded, waiting under where the plane will land.
    const tex = sheetTexture({ gotIn: 1, sis: 0 });
    const sheetHolder = new THREE.Group();
    sheetHolder.position.set(0.8, 0.02, 0.5);
    sheetHolder.scale.setScalar(1.5);
    const sheet = foldingSheet(tex, { stain: true });
    sheetHolder.add(sheet);
    scene.add(sheetHolder);

    const plane = paperPlane({ stain: true, scale: 1.7 });
    scene.add(plane);
    const path = [[-12, 6, -6], [-6, 4.2, -3], [-1.5, 1.6, 0.2], [0.6, 0.4, 0.5], [0.8, 0.35, 0.5]];

    const camPos = track([[0, [-3.1, 4.6, 4.8]], [5.4, [-3.1, 4.6, 4.8], ease.inOut], [6.6, [0, 6.4, 7.2]], [8.2, [0, 6.4, 7.2], ease.inOut], [9.0, [0.8, 4.9, 4.4]], [12.6, [0.8, 4.9, 4.4], ease.inOut], [16.5, [0.8, 5.5, 3.2]]]);
    const camAt = track([[0, [-3.4, 0, 0.6]], [5.4, [-3.4, 0, 0.6], ease.inOut], [6.6, [0, 0.3, -0.2]], [8.2, [0, 0.3, -0.2], ease.inOut], [9.0, [0.8, 0, 0.4]], [12.6, [0.8, 0, 0.4], ease.inOut], [16.5, [0.8, 0, 0.5]]]);

    function update(t) {
      const out = seg(t, 0.5, 1.9, ease.out);
      offer.position.set(-3.5, 0.04 + out * 0.01, lerp(1.4, -0.9, out));
      offer.rotation.z = 0.05;

      const k = seg(t, 5.8, 7.95, ease.out);
      const { pos, dir } = pathAt(path, k);
      plane.position.copy(pos);
      aim(plane, k < 0.98 ? dir : new THREE.Vector3(1, 0, 0.1), Math.sin(k * 6) * 0.25 * (1 - k));
      plane.visible = t < 8.5;
      plane.scale.setScalar(1.7 * (1 - seg(t, 8.25, 8.5) * 0.4));

      // Open along the ninth-grade creases; the wrong one opens last.
      sheetHolder.visible = t > 8.25;
      sheetHolder.scale.set(1.5 * lerp(0.07, 1, seg(t, 8.4, 8.95, ease.out)), 1.5, 1.5);
      const c = track([[11.0, 1], [11.35, 0.82], [11.55, 0.86], [12.05, 0.02], [12.3, 0]])(t);
      sheet.userData.fold(1 - seg(t, 9.2, 9.8), 1 - seg(t, 9.95, 10.55), c);
      tex.userData.set({ gotIn: 1, sis: seg(t, 12.8, 14.4, ease.inOut) });

      camera.position.set(...camPos(t));
      camera.lookAt(...camAt(t));
    }
    return { scene, camera, update };
  },
};
