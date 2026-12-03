import * as THREE from "three";
import {
  seg, track, ease, lerp, mat, box, canvasTexture, card, desk, pencil, person, sit, paperPlane, foldingSheet, sheetTexture,
  lightRig, shadowed, gradientBackground, lhpSchool, tree, aim, pathAt, HAND, scarfProp, woodTexture,
} from "./kit.js";

// Ninth grade. The desk stays still while she reads; one pencil stroke, one
// jolt, and then she folds the sheet into a plane — one crease slightly wrong.
export const ch1 = {
  notes: [[790, 66, "nơi mọi thứ bắt đầu", "faint", 21, 5.8]],
  build() {
    const scene = new THREE.Scene();
    scene.background = gradientBackground([[0, "#9cc3e0"], [0.7, "#dbe9ee"], [1, "#f3eadb"]]);
    scene.fog = new THREE.Fog("#e7dfd2", 30, 90);
    const camera = new THREE.PerspectiveCamera(36, 2.56, 0.1, 200);
    const { sun } = lightRig(scene, { dir: [6, 12, 7], area: 10, sun: 2.1, hemi: 1.0 });
    const lamp = new THREE.PointLight("#ffd9a0", 14, 18, 1.6);
    lamp.position.set(-5, 5, -1);
    scene.add(lamp);
    const windowLight = new THREE.DirectionalLight("#d8e8ff", 0.9);
    windowLight.position.set(4, 8, -12);
    scene.add(windowLight);

    // The room: a wall with a window looking out on the school.
    const wallM = mat("#e9dccb");
    const room = new THREE.Group();
    room.add(box(21, 22, 0.4, wallM, -9.5, 3, -9), box(11, 22, 0.4, wallM, 14.5, 3, -9));
    room.add(box(8, 6, 0.4, wallM, 5, 11.5, -9), box(8, 7.5, 0.4, wallM, 5, -2.25, -9));
    const frameM = mat("#f6f0e4");
    room.add(box(8.3, 0.25, 0.6, frameM, 5, 8.5, -9), box(8.3, 0.35, 0.9, frameM, 5, 1.5, -8.8));
    room.add(box(0.25, 7, 0.6, frameM, 1, 5, -9), box(0.25, 7, 0.6, frameM, 9, 5, -9), box(0.15, 7, 0.4, frameM, 5, 5, -9));
    shadowed(room, false, true);
    scene.add(room);
    const outside = new THREE.Group();
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(160, 80), mat("#9db27a"));
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(0, -6, -50);
    outside.add(lawn);
    const school = lhpSchool();
    school.position.set(6, -6, -40);
    school.rotation.y = -0.15;
    outside.add(school);
    for (const [x, z, s] of [[-6, -30, 1.4], [16, -32, 1.2], [-1, -26, 1], [20, -26, 1.3]]) {
      const tr = tree({ h: 6 * s, r: 2.2 * s, seed: x + z });
      tr.position.set(x, -6, z);
      outside.add(tr);
    }
    scene.add(outside);

    // The desk and everything that will jolt with it.
    const deskGroup = new THREE.Group();
    scene.add(deskGroup);
    deskGroup.add(desk({ w: 18, d: 7.6, tex: woodTexture("#9a6b43") }));
    const letterTex = canvasTexture(600, 780, (g, w, h) => {
      g.fillStyle = "#fffcf3";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#9a6b4f";
      g.lineWidth = 4;
      g.beginPath();
      g.arc(90, 92, 36, 0, 7);
      g.stroke();
      g.fillStyle = "#9a6b4f";
      g.beginPath();
      g.moveTo(70, 104); g.lineTo(90, 72); g.lineTo(110, 104); g.fill();
      g.fillStyle = "#6b6156";
      g.font = "600 34px Arial";
      g.fillText("LÊ HỒNG PHONG", 146, 92);
      g.font = "19px Arial";
      g.fillText("TRƯỜNG THPT CHUYÊN", 148, 124);
      g.strokeStyle = "#d2c8b7";
      g.lineWidth = 3;
      for (const y of [200, 236, 272, 470, 506, 542, 578]) {
        g.beginPath(); g.moveTo(60, y); g.lineTo(y > 400 ? 470 : 520, y); g.stroke();
      }
      g.fillStyle = "#4f473f";
      g.font = "96px Lora, Georgia";
      g.fillText("Trúng tuyển.", 56, 400);
      g.fillStyle = "#a8997f";
      g.font = `44px ${HAND}`;
      g.fillText("— Phòng Tuyển sinh", 220, 690);
    });
    const letter = card(2.5, 3.25, letterTex);
    letter.rotation.set(-Math.PI / 2, 0, 0.12);
    letter.position.set(-3.7, 0.012, 0.4);
    deskGroup.add(letter);

    const tex = sheetTexture({ gotIn: 0 });
    const sheetHolder = new THREE.Group();
    sheetHolder.position.set(0.6, 0.02, 0.7);
    sheetHolder.scale.setScalar(1.3);
    const sheet = foldingSheet(tex);
    sheetHolder.add(sheet);
    const guideGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.008, -0.85), new THREE.Vector3(0.48, 0.008, 0.85)]);
    const guideM = new THREE.LineDashedMaterial({ color: "#5d554c", dashSize: 0.04, gapSize: 0.05, transparent: true, opacity: 0 });
    const guide = new THREE.Line(guideGeo, guideM);
    guide.computeLineDistances();
    sheet.add(guide);
    deskGroup.add(sheetHolder);

    const eraser = new THREE.Group();
    eraser.add(box(0.4, 0.17, 0.24, mat("#eaa9a2")), box(0.14, 0.18, 0.25, mat("#86a7c8"), 0.14, 0, 0));
    shadowed(eraser);
    eraser.position.set(2.4, 0.09, 1.9);
    deskGroup.add(eraser);
    const scarf = scarfProp();
    scarf.scale.setScalar(1.6);
    scarf.position.set(-4.2, 0.0, 3.0);
    scarf.rotation.y = 0.4;
    deskGroup.add(scarf);

    const pen = pencil();
    pen.rotation.order = "YZX";
    scene.add(pen);

    // Her, in a white school blouse and navy skirt, sitting across the desk.
    const her = person({ hair: "long", top: "#f6f3ec", bottom: "#27324f", skirt: "#27324f", scale: 5.2 });
    sit(her);
    her.position.set(0.5, -4.35, -4.9);
    scene.add(her);
    const J = her.userData.joints;

    const plane = paperPlane({ scale: 1.6 });
    plane.visible = false;
    scene.add(plane);
    const crookRest = plane.userData.crook.rotation.clone();

    const path = [[0.6, 0.35, 0.7], [1.3, 1.8, -0.8], [3.2, 4.0, -5.2], [5.2, 4.8, -9.6], [6.4, 4.0, -22], [6.6, 1.5, -36]];
    const camPos = track([[0, [-0.4, 5.4, 7.6]], [4.5, [-0.4, 5.4, 7.6]], [6.2, [0.6, 5.6, 8.6]], [6.6, [0.6, 5.6, 8.6]], [7.5, [0.6, 4.6, 5.0]], [11.6, [0.6, 4.6, 5.0]], [13.4, [0.4, 5.2, 7.2]]]);
    const camAt = track([[0, [-0.6, 0.9, -1.6]], [4.5, [-0.6, 0.9, -1.6]], [6.2, [3.2, 3.6, -8]], [6.6, [3.2, 3.6, -8]], [7.5, [0.6, 0.2, -0.2]], [11.6, [0.6, 0.2, -0.2]], [13.4, [4.5, 3.4, -9]]]);

    const shoulder = track([[0, -1.0], [3.5, -1.0, ease.outBack], [3.8, -2.85], [4.6, -2.85], [5.4, -0.7], [6.6, -0.7], [7.0, -1.18], [10.5, -1.18], [11.2, -0.6]]);
    const elbow = track([[0, -1.25], [3.5, -1.25, ease.outBack], [3.8, -0.25], [4.6, -0.25], [5.4, -1.5], [6.6, -1.5], [7.0, -1.0], [10.5, -1.0], [11.2, -1.6]]);
    const spread = track([[0, 0.28], [3.5, 0.28], [3.8, -0.4], [4.6, -0.4], [5.4, 0.2], [10.5, 0.3]]);
    const headX = track([[0, 0.38], [3.5, 0.38], [3.8, -0.3], [4.8, -0.25], [5.6, 0.1], [7.0, 0.45], [10.4, 0.45], [11.0, 0.05], [12.2, -0.15]]);
    const headY = track([[0, 0], [11.6, 0], [13, -0.45]]);
    const jolt = track([[3.48, 0], [3.58, 0.09, ease.in], [3.7, -0.03], [3.92, 0]]);
    const penPos = track([[0, [3.6, 0.05, 0.2]], [3.0, [3.6, 0.05, 0.2], ease.inOut], [3.08, [-0.2, 0.05, 1.07], ease.out], [3.55, [1.1, 0.06, 1.02], ease.out], [4.1, [0.5, 2.4, 1.8], ease.inOut], [4.7, [-1.7, 0.05, 2.7], ease.outBack], [5.0, [-1.7, 0.05, 2.7]]]);
    const penRot = track([[0, [0.55, 0]], [3.0, [0.55, 0]], [3.08, [1.25, 0.95]], [3.55, [1.15, 0.9]], [4.1, [7.5, 0.4]], [4.7, [9.6, 0]]]);

    function update(t) {
      // Writing, then the jolt.
      tex.userData.set({ gotIn: seg(t, 3.05, 3.55, ease.out), sis: 0 });
      deskGroup.position.y = jolt(t);
      deskGroup.rotation.z = jolt(t) * -0.03;
      const pp = penPos(t), pr = penRot(t);
      pen.position.set(pp[0], pp[1] + jolt(t), pp[2]);
      pen.rotation.y = pr[0];
      pen.rotation.z = pr[1];
      const roll = seg(t, 3.62, 6.6, ease.out);
      eraser.position.x = lerp(2.4, 6.0, roll);
      eraser.rotation.z = -roll * 14;

      // Her reaction: completely still, then both arms up.
      for (const [side, s] of [["L", 1], ["R", -1]]) {
        J["shoulder" + side].rotation.x = shoulder(t) + (side === "R" && t > 7 && t < 10.4 ? Math.sin(t * 6) * 0.06 : 0);
        J["shoulder" + side].rotation.z = spread(t) * s * -1;
        J["elbow" + side].rotation.x = elbow(t);
      }
      J.head.rotation.x = headX(t);
      J.head.rotation.y = headY(t);
      J.spine.rotation.x = t > 3.5 && t < 4.6 ? -0.08 : 0.12;
      her.position.y = -4.35 + 0 + (t > 3.6 && t < 4.6 ? Math.abs(Math.sin((t - 3.6) * 9)) * 0.12 : 0);

      // Folding along the creases. The last one hesitates, then lands wrong.
      const c = track([[9.05, 0], [9.45, 0.42, ease.out], [9.6, 0.38], [9.85, 1]])(t);
      sheet.userData.fold(seg(t, 7.0, 7.6), seg(t, 7.75, 8.35), c);
      guideM.opacity = track([[8.5, 0], [8.8, 0.9], [9.9, 0.9], [10.2, 0]])(t);
      const squash = seg(t, 10.05, 10.5, ease.in);
      sheetHolder.scale.set(1.3 * (1 - squash * 0.95), 1.3, 1.3);
      sheetHolder.visible = t < 10.55;

      // The plane: born on the desk, then out of the window toward the school.
      plane.visible = t >= 10.35;
      const grow = seg(t, 10.35, 10.8, ease.outBack);
      plane.scale.setScalar(1.6 * Math.max(0.001, grow));
      const settle = seg(t, 10.6, 11.25, ease.outBack);
      plane.userData.crook.rotation.set(crookRest.x * settle, crookRest.y * settle, crookRest.z * settle);
      const k = seg(t, 11.8, 13.95, (x) => x * x * 0.55 + x * 0.45);
      const { pos, dir } = pathAt(path, k);
      plane.position.copy(pos);
      plane.position.y += t < 11.8 ? Math.sin(t * 2) * 0.02 : 0;
      if (t < 11.8) aim(plane, new THREE.Vector3(0.55, 0.12, -1), 0.15);
      else aim(plane, dir, Math.sin(k * 7) * 0.35);

      const cp = camPos(t), ca = camAt(t);
      camera.position.set(...cp);
      if (t > 11.8) {
        const f = seg(t, 11.8, 13.0);
        camera.lookAt(lerp(ca[0], pos.x, f * 0.5), lerp(ca[1], pos.y, f * 0.5), lerp(ca[2], pos.z, f * 0.5));
      } else camera.lookAt(...ca);
    }
    return { scene, camera, update };
  },
};
