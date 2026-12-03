import * as THREE from "three";
import { seg, track, ease, lerp, mat, box, canvasTexture, paperPlane, lightRig, person, aim, rng, gradientBackground } from "./kit.js";

// Graduation: follow one cap into an empty sky, hold, then pull back until the
// whole stadium and a sky full of caps fit in the frame.

const CAPS = 420;
export const ch6 = {
  notes: [[396, 64, "em làm được rồi.", "purple", 34, 11.8]],
  build() {
    const scene = new THREE.Scene();
    scene.background = gradientBackground([[0, "#5f8fd0"], [0.55, "#a9c6e8"], [1, "#e9eef2"]]);
    scene.fog = new THREE.Fog("#dfe8ef", 160, 420);
    const camera = new THREE.PerspectiveCamera(40, 2.56, 0.1, 900);
    lightRig(scene, { dir: [30, 60, 40], area: 70, sun: 2.5, hemi: 1.1, sky: "#f2f6ff", ground: "#7d8a64", shadowSize: 2048 });

    // The stadium: field, stands full of family, and a rim.
    const fieldTex = canvasTexture(1100, 640, (g, w, h) => {
      g.fillStyle = "#5f9a4a";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 22; i++) {
        g.fillStyle = i % 2 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.04)";
        g.fillRect(i * 50, 0, 50, h);
      }
      g.strokeStyle = "rgba(255,255,255,.8)";
      g.lineWidth = 4;
      g.strokeRect(50, 40, w - 100, h - 80);
      for (let x = 100; x < w - 50; x += 50) {
        g.beginPath(); g.moveTo(x, 40); g.lineTo(x, h - 40); g.stroke();
      }
      g.fillStyle = "#4d2a78";
      g.fillRect(50, 40, 50, h - 80);
      g.fillRect(w - 100, 40, 50, h - 80);
      g.fillStyle = "#fff";
      g.font = "bold 160px Lora, Georgia";
      g.textAlign = "center";
      g.fillText("TCU", w / 2, h / 2 + 55);
    });
    const field = new THREE.Mesh(new THREE.PlaneGeometry(110, 64), new THREE.MeshStandardMaterial({ map: fieldTex, roughness: 0.95 }));
    field.rotation.x = -Math.PI / 2;
    field.receiveShadow = true;
    scene.add(field);
    const track_ = new THREE.Mesh(new THREE.PlaneGeometry(150, 100), mat("#8c7f74"));
    track_.rotation.x = -Math.PI / 2;
    track_.position.y = -0.02;
    scene.add(track_);
    const crowdTex = canvasTexture(1024, 256, (g, w, h) => {
      g.fillStyle = "#6f6a76";
      g.fillRect(0, 0, w, h);
      const r = rng(3);
      const cols = ["#4d2a78", "#5f3a8f", "#f2efe8", "#e3b898", "#8a5c3c", "#2b2b30", "#c9a2e0"];
      for (let i = 0; i < 9000; i++) {
        g.fillStyle = cols[Math.floor(r() * cols.length)];
        g.fillRect(r() * w, r() * h, 3, 4);
      }
    }, { repeat: [10, 1] });
    const stands = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.74, 1, 96, 1, true), new THREE.MeshStandardMaterial({ map: crowdTex, side: THREE.DoubleSide, roughness: 1 }));
    stands.scale.set(96, 22, 66);
    stands.position.y = 11;
    scene.add(stands);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 96), mat("#e7e3ea"));
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(96, 66, 30);
    rim.position.y = 22.4;
    scene.add(rim);
    for (const [x, z] of [[-80, -55], [80, -55], [-80, 55], [80, 55]]) {
      scene.add(box(2, 40, 2, mat("#9aa0a8"), x, 20, z), box(10, 5, 2, mat("#eef0f3", { emissive: "#fffbe8", emissiveIntensity: 0.4 }), x, 42, z));
    }
    const outside = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), mat("#8fa06e"));
    outside.rotation.x = -Math.PI / 2;
    outside.position.y = -0.1;
    scene.add(outside);

    // Graduates in purple, row after row.
    const rows = 14, cols = 26, n = rows * cols;
    const gowns = new THREE.InstancedMesh(new THREE.ConeGeometry(0.34, 1.3, 10), mat("#4f2e78"), n);
    const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 10, 8), mat("#ffffff"), n);
    const hats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.03, 0.34), mat("#3b2350"), n);
    const skins = ["#e8c2a1", "#c99a74", "#8a5c3c", "#f0cfb0", "#b9825e"].map((c) => new THREE.Color(c));
    const spots = [];
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s1 = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
    const r = rng(8);
    let k = 0;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const x = -17 + j * 1.35 + (r() - 0.5) * 0.3, z = -6 + i * 1.45 + (r() - 0.5) * 0.3;
        if (Math.abs(x) < 1.6 && z > 12) continue;
        spots.push([x, z]);
        m4.compose(v.set(x, 0.65, z), q.identity(), s1);
        gowns.setMatrixAt(k, m4);
        m4.compose(v.set(x, 1.45, z), q.identity(), s1);
        heads.setMatrixAt(k, m4);
        heads.setColorAt(k, skins[Math.floor(r() * skins.length)]);
        m4.compose(v.set(x, 1.6, z), q.setFromEuler(new THREE.Euler(0, Math.PI / 4, 0)), s1);
        hats.setMatrixAt(k, m4);
        k++;
      }
    }
    for (const im of [gowns, heads, hats]) {
      im.count = k;
      im.castShadow = true;
      scene.add(im);
    }

    // Her, front and centre, blue scarf under the gown.
    const her = person({ hair: "long", gown: "#4f2e78", top: "#4f2e78", scarf: "#2f57a8", mortarboard: true });
    her.position.set(0, 0, 18);
    scene.add(her);
    const J = her.userData.joints;
    const herCap = new THREE.Group();
    const board = box(0.34, 0.02, 0.34, mat("#3b2350"));
    board.rotation.y = Math.PI / 4;
    const tassel = box(0.012, 0.16, 0.012, mat("#d1ad5b"), 0.14, -0.08, 0.05);
    const skull = box(0.22, 0.08, 0.22, mat("#4a2c63"), 0, -0.05, 0);
    herCap.add(board, tassel, skull);
    herCap.scale.setScalar(2.4);
    scene.add(herCap);

    // A sky full of caps, each thrown from somewhere in the crowd.
    const flying = new THREE.InstancedMesh(new THREE.BoxGeometry(0.36, 0.03, 0.36), mat("#3f2560"), CAPS);
    const throws = Array.from({ length: CAPS }, () => {
      const [x, z] = spots[Math.floor(r() * spots.length)];
      return { x, z, t0: 6.6 + r() * 6.0, up: 9 + r() * 8, dx: (r() - 0.5) * 5, dz: (r() - 0.5) * 5, spin: (r() - 0.5) * 12, tilt: r() * 6 };
    });
    scene.add(flying);

    const plane = paperPlane({ stain: true, scale: 3.2 });
    scene.add(plane);

    const capY = track([[2.2, 1.95, ease.out], [4.8, 30], [7.2, 31.5, ease.in], [11.4, 2.3]]);
    const capX = track([[2.2, 0], [4.8, 0.4], [7.2, 0.6], [11.4, 0.8]]);
    const camPos = track([[0, [0, 1.75, 23]], [2.2, [0, 1.75, 23], ease.inOut], [4.8, [0, 25, 24.5]], [7.2, [0, 26.5, 24.5], ease.inOut], [11.4, [0, 58, 104]], [15, [14, 54, 100]]]);
    const look = track([[7.2, 0], [11.4, 1, ease.inOut]]);

    function update(t) {
      // The throw.
      const up = seg(t, 1.9, 2.3, ease.outBack);
      J.shoulderL.rotation.x = J.shoulderR.rotation.x = -2.8 * up;
      J.shoulderL.rotation.z = -0.3 * up;
      J.shoulderR.rotation.z = 0.3 * up;
      J.head.rotation.x = -0.35 * seg(t, 2.2, 3.4);
      J.cap.visible = t < 2.2;
      herCap.visible = t >= 2.2;
      const cy = capY(t);
      herCap.position.set(capX(t), cy + 0.03, 18);
      herCap.rotation.set(Math.sin(t * 1.3) * 0.5, t * (t < 4.8 ? 6 : t < 7.2 ? 0.8 : 3), Math.cos(t * 1.1) * 0.3);

      // Hundreds more on the way down.
      throws.forEach((c, i) => {
        const tau = t - c.t0;
        if (tau < 0 || tau > 4.6) {
          m4.makeScale(0, 0, 0);
        } else {
          const vy = Math.sqrt(2 * 9.8 * c.up);
          const y = Math.max(1.6, 1.6 + vy * tau - 4.9 * tau * tau);
          v.set(c.x + c.dx * tau * 0.3, y, c.z + c.dz * tau * 0.3);
          q.setFromEuler(new THREE.Euler(Math.sin(tau * 3 + c.tilt) * 0.6, c.spin * tau, Math.cos(tau * 2.5) * 0.4));
          m4.compose(v, q, s1);
        }
        flying.setMatrixAt(i, m4);
      });
      flying.instanceMatrix.needsUpdate = true;

      camera.position.set(...camPos(t));
      const w = look(t);
      const capPt = new THREE.Vector3(herCap.position.x, Math.max(cy, 1.6), 18);
      if (t < 2.2) camera.lookAt(0, 1.6, 18);
      else camera.lookAt(lerp(capPt.x, 0, w), lerp(capPt.y, 4, w), lerp(18, 2, w));

      const pk = seg(t, 9, 14, ease.linear);
      plane.visible = t > 9 && t < 14;
      plane.position.set(lerp(-70, 70, pk), 30 + Math.sin(pk * 5) * 2, lerp(25, -10, pk));
      aim(plane, new THREE.Vector3(1, 0.02, -0.25), Math.sin(pk * 6) * 0.3);
    }
    return { scene, camera, update };
  },
};
