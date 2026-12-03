import * as THREE from "three";
import { seg, track, ease, lerp, box, cyl, sphere, canvasTexture, paperPlane, lightRig, shadowed, person, walk, aim, rng, HAND, penText } from "./kit.js";

// Madrid, from her photos: cream-and-ochre streets, iron balconies, bare plane
// trees, a café terrace, a harpist, and the Almudena's grey dome at the end.
// It begins as her pencil sketch and turns real when she looks up.

const PAPER = new THREE.Color("#f7f3e9");

export const ch3 = {
  notes: [[110, 64, "một chút phiêu lưu", "terracotta", 30, 6.9]],
  build() {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 2.56, 0.05, 400);
    scene.add(camera);
    const { hemi, sun } = lightRig(scene, { dir: [-10, 16, 6], area: 16, sun: 2.4, hemi: 1.1, sky: "#eaf2ff", target: [0, 0, -4] });

    // Every coloured material starts as paper and remembers its real colour.
    const tinted = [];
    const local = new Map();
    const M = (color, o = {}) => {
      const key = color + JSON.stringify(o);
      if (local.has(key)) return local.get(key);
      const m = new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.85, ...o });
      tinted.push({ m, real: new THREE.Color(color) });
      local.set(key, m);
      return m;
    };
    // Pencil lines, revealed in three passes like a sketch in progress.
    const pencils = [0, 1, 2].map(() => new THREE.LineBasicMaterial({ color: "#5f5850", transparent: true, opacity: 0 }));
    const world = new THREE.Group();
    scene.add(world);
    const sketch = (obj, pass) => {
      obj.traverse((o) => {
        if (o.isMesh && !o.userData.noLines) o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 28), pencils[pass]));
      });
      return obj;
    };

    // Sky dome: paper in the sketch, Madrid blue when real.
    const skyU = { uMix: { value: 0 } };
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(300, 24, 12),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, uniforms: skyU,
        vertexShader: "varying float vY; void main(){ vY = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
        fragmentShader: "uniform float uMix; varying float vY; void main(){ vec3 paper = vec3(.968,.953,.914); vec3 sky = mix(vec3(.93,.95,.98), vec3(.33,.55,.88), smoothstep(-.05,.6,vY)); gl_FragColor = vec4(mix(paper, sky, uMix),1.); }",
      }),
    );
    scene.add(sky);

    // Street, sidewalks and the two rows of buildings.
    const road = new THREE.Mesh(new THREE.PlaneGeometry(8, 160), M("#8d8780"));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0, -50);
    road.receiveShadow = true;
    road.userData.noLines = true;
    world.add(road);
    for (const s of [-1, 1]) {
      const walkway = box(3.4, 0.16, 160, M("#d4cab9"), s * 5.7, 0.08, -50);
      walkway.receiveShadow = true;
      world.add(sketch(walkway, 0));
    }
    const facade = ["#efe3c9", "#e9cf9b", "#f1e2b8", "#ead8b4", "#f3e8d2"];
    const iron = M("#2f2f33"), win = M("#3c4048", { roughness: 0.3 }), cornice = M("#f7f1e3");
    const r = rng(21);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const z = 6 - i * 9.4, h = 13 + r() * 5, dpt = 9;
        const b = new THREE.Group();
        b.add(box(6, h, dpt, M(facade[(i + (s > 0 ? 2 : 0)) % facade.length]), 0, h / 2, 0));
        b.add(box(6.4, 0.45, dpt + 0.2, cornice, 0, h, 0));
        const face = -s * 3.01;
        for (let fl = 1; fl < Math.floor(h / 2.6); fl++) {
          for (let k = -1; k <= 1; k++) {
            const wz = k * 2.7;
            const wnd = box(0.08, 1.6, 0.9, win, face, fl * 2.6 + 0.4, wz);
            b.add(wnd);
            if (fl < 5) {
              b.add(box(0.5, 0.06, 1.3, iron, face - s * 0.25, fl * 2.6 - 0.45, wz));
              b.add(box(0.04, 0.5, 1.3, iron, face - s * 0.5, fl * 2.6 - 0.2, wz));
            }
          }
        }
        b.position.set(s * 10, 0, z);
        world.add(sketch(shadowed(b), i < 3 ? 0 : i < 6 ? 1 : 2));
      }
    }
    // Bare plane trees in a row along both pavements.
    const bark = M("#7a6a58");
    for (const s of [-1, 1]) {
      for (let i = 0; i < 10; i++) {
        const tr = new THREE.Group();
        const trunk = cyl(0.14, 0.22, 6.5, bark, 8);
        trunk.position.y = 3.25;
        tr.add(trunk);
        const rr = rng(i * 7 + (s > 0 ? 3 : 1));
        for (let k = 0; k < 7; k++) {
          const br = cyl(0.03, 0.08, 2.6 + rr() * 1.6, bark, 5);
          br.position.y = 5.4 + rr() * 1.4;
          br.rotation.set((rr() - 0.5) * 1.3, rr() * 6, (rr() - 0.5) * 1.3);
          br.translateY(1.2);
          tr.add(br);
        }
        tr.position.set(s * 4.6, 0.16, 4 - i * 8);
        world.add(sketch(shadowed(tr), 1));
      }
    }
    // Café terrace with wicker chairs under an orange awning.
    const wicker = M("#c9a46a"), wood = M("#b88a52"), awningM = M("#e07a3c");
    const terrace = new THREE.Group();
    const awning = box(3.2, 0.12, 6.5, awningM, -5.4, 3.3, 3.2);
    awning.rotation.z = -0.18;
    terrace.add(awning);
    for (const z of [0.6, 5.8]) {
      const post = cyl(0.05, 0.05, 3.2, iron, 6);
      post.position.set(-4.0, 1.75, z);
      terrace.add(post);
    }
    const tables = [[-5.4, 1.4], [-5.1, 3.6], [-5.6, 5.6]];
    for (const [x, z] of tables) {
      const top = cyl(0.48, 0.48, 0.05, wood, 20);
      top.position.set(x, 0.92, z);
      const leg = cyl(0.04, 0.04, 0.76, iron, 6);
      leg.position.set(x, 0.54, z);
      terrace.add(top, leg);
      for (const a of [0.4, 2.6]) {
        const ch = new THREE.Group();
        const seat = cyl(0.26, 0.24, 0.08, wicker, 14);
        seat.position.y = 0.6;
        const back = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.05, 6, 14, Math.PI), wicker);
        back.position.set(0, 0.88, -0.22);
        const legs = cyl(0.2, 0.22, 0.56, wicker, 10);
        legs.position.y = 0.3;
        ch.add(seat, back, legs);
        ch.position.set(x + Math.cos(a) * 0.8, 0.16, z + Math.sin(a) * 0.8);
        ch.rotation.y = -a + Math.PI / 2;
        terrace.add(ch);
      }
    }
    for (const z of [0.2, 6.4]) {
      const pot = box(0.6, 0.6, 0.6, M("#6e6258"), -4.1, 0.46, z);
      const bush = sphere(0.55, M("#5f7d4a"), 10, 8);
      bush.position.set(-4.1, 1.15, z);
      terrace.add(pot, bush);
    }
    world.add(sketch(shadowed(terrace), 0));

    // The harpist on his bench.
    const harpist = person({ hair: "short", hairColor: "#3a3330", top: "#26324a", bottom: "#2f4f7a", hat: "#e8dcc4", skin: "#c99a74", scale: 1 });
    harpist.traverse((o) => { if (o.isMesh) { const c = o.material.color.getHex(); o.material = M("#" + c.toString(16).padStart(6, "0")); } });
    const HJ = harpist.userData.joints;
    HJ.hips.position.y = 0.5;
    HJ.hipL.rotation.x = HJ.hipR.rotation.x = -1.45;
    HJ.kneeL.rotation.x = HJ.kneeR.rotation.x = 1.45;
    harpist.position.set(5.3, 0.16, 1.2);
    harpist.rotation.y = -1.1;
    const bench = box(0.5, 0.08, 1.8, wood, 5.5, 0.62, 1.4);
    const harp = new THREE.Group();
    const pillar = cyl(0.04, 0.05, 1.7, wood, 8);
    pillar.position.set(0, 0.85, 0.32);
    const sound = box(0.1, 1.5, 0.16, wood, 0, 0.75, -0.25);
    sound.rotation.x = -0.3;
    const neck = box(0.07, 0.1, 0.7, wood, 0, 1.62, 0.05);
    neck.rotation.x = 0.2;
    const strings = new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(Array.from({ length: 9 }, (_, i) => [new THREE.Vector3(0, 0.25 + i * 0.12, -0.2 + i * 0.02), new THREE.Vector3(0, 1.55, -0.18 + i * 0.06)]).flat()),
      new THREE.LineBasicMaterial({ color: "#d8c9a2" }),
    );
    harp.add(pillar, sound, neck, strings);
    harp.position.set(4.8, 0.16, 1.4);
    harp.rotation.y = -0.6;
    world.add(sketch(harpist, 1), sketch(shadowed(harp), 1), sketch(bench, 1));

    // Almudena Cathedral closing the view.
    const stone = M("#e6dccb"), slate = M("#4d5664", { roughness: 0.55 });
    const cath = new THREE.Group();
    cath.add(box(30, 13, 16, stone, 0, 6.5, 0));
    cath.add(box(31, 0.8, 16.5, cornice, 0, 13.2, 0));
    for (const x of [-11, 11]) {
      cath.add(box(5, 20, 5, stone, x, 10, 6));
      const cap = new THREE.Mesh(new THREE.ConeGeometry(2.4, 4, 4), slate);
      cap.position.set(x, 22, 6);
      cap.rotation.y = Math.PI / 4;
      cath.add(cap);
    }
    const drum = cyl(6, 6.2, 7, stone, 28);
    drum.position.y = 16.5;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(6.4, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), slate);
    dome.position.y = 20;
    const lantern = cyl(1.2, 1.4, 3.2, stone, 12);
    lantern.position.y = 27.5;
    const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.6, 12), slate);
    lanternCap.position.y = 30.4;
    const cross = box(0.25, 2, 0.25, iron, 0, 32.6, 0);
    cath.add(drum, dome, lantern, lanternCap, cross);
    for (let i = 0; i < 12; i++) {
      const pin = new THREE.Mesh(new THREE.ConeGeometry(0.4, 2.2, 6), stone);
      pin.position.set(-14 + i * 2.55, 14.6, 8);
      cath.add(pin);
    }
    for (let i = 0; i < 6; i++) {
      const arch = cyl(1.3, 1.3, 0.3, win, 16);
      arch.rotation.x = Math.PI / 2;
      arch.position.set(-6.5 + i * 2.6, 8, 8.05);
      cath.add(arch);
    }
    cath.position.set(0, 0, -86);
    world.add(sketch(shadowed(cath), 2));

    // People, and pigeons that scatter when the bike goes past.
    const walkers = [
      { o: { hair: "long", hairColor: "#9a6a44", top: "#c9a27a", bottom: "#3b3a40" }, x: 4.3, z0: 6, v: -1.1 },
      { o: { hair: "short", top: "#2d2f36", bottom: "#2d2f36" }, x: 4.9, z0: 7.2, v: -1.05 },
      { o: { hair: "bob", top: "#8a3d3d", bottom: "#4a4f5c" }, x: -4.6, z0: -14, v: 0.9 },
      { o: { hair: "short", top: "#6b7c5a", bottom: "#33363f" }, x: 5.2, z0: -22, v: 1.0 },
      { o: { hair: "long", top: "#e0d6c4", bottom: "#5b6378" }, x: -5.0, z0: -6, v: -0.8 },
    ].map((w) => {
      const p = person({ ...w.o, scale: 1.02 });
      p.traverse((o) => { if (o.isMesh) { const c = o.material.color.getHex(); o.material = M("#" + c.toString(16).padStart(6, "0")); } });
      world.add(p);
      return { ...w, p };
    });
    const pigeons = Array.from({ length: 5 }, (_, i) => {
      const pg = sphere(0.12, M("#8a8890"), 8, 6);
      pg.scale.set(1.4, 0.9, 0.9);
      pg.position.set(1 + i * 0.5, 0.12, -1.2 - (i % 2) * 0.6);
      world.add(pg);
      return pg;
    });

    // The bicycle that rolls from the sketch into the real street.
    const bike = new THREE.Group();
    const frameM = M("#b03a2e"), tyre = M("#2a2a2a");
    const wheel = () => {
      const w = new THREE.Group();
      w.add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 8, 28), tyre));
      const spokes = new THREE.LineSegments(
        new THREE.BufferGeometry().setFromPoints(Array.from({ length: 8 }, (_, i) => [new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos((i * Math.PI) / 4) * 0.33, Math.sin((i * Math.PI) / 4) * 0.33, 0)]).flat()),
        pencils[0].clone(),
      );
      spokes.material.opacity = 1;
      w.add(spokes);
      return w;
    };
    const wf = wheel(), wr = wheel();
    wf.position.set(0.55, 0.34, 0);
    wr.position.set(-0.55, 0.34, 0);
    const bar = (a, b) => {
      const v = new THREE.Vector3().subVectors(b, a);
      const m = cyl(0.025, 0.025, v.length(), frameM, 6);
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
      return m;
    };
    const V = (x, y) => new THREE.Vector3(x, y, 0);
    bike.add(wf, wr, bar(V(-0.55, 0.34), V(-0.05, 0.34)), bar(V(-0.05, 0.34), V(0.45, 0.85)), bar(V(-0.55, 0.34), V(-0.2, 0.85)), bar(V(-0.2, 0.85), V(0.45, 0.85)), bar(V(0.45, 0.85), V(0.55, 0.34)), bar(V(-0.05, 0.34), V(-0.2, 0.85)));
    const rider = person({ hair: "short", top: "#d06a4a", bottom: "#3a4256", scale: 0.95 });
    rider.traverse((o) => { if (o.isMesh) { const c = o.material.color.getHex(); o.material = M("#" + c.toString(16).padStart(6, "0")); } });
    const RJ = rider.userData.joints;
    RJ.hips.position.y = 0.55;
    RJ.spine.rotation.x = 0.35;
    RJ.shoulderL.rotation.x = RJ.shoulderR.rotation.x = -1.1;
    rider.position.set(-0.25, 0.32, 0);
    rider.rotation.y = Math.PI / 2;
    bike.add(rider);
    world.add(sketch(shadowed(bike), 0));

    // Her notebook in the foreground, and the plane resting on the café table.
    const notesTex = canvasTexture(1024, 512, (g, w, h) => {
      g.fillStyle = "#fbf7ec";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(120,150,165,.35)";
      g.lineWidth = 2;
      for (let y = 60; y < h; y += 44) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      penText(g, "ghi chép — con phố, 4 giờ chiều", 40, 150, 54, "#5d554c", 1);
      penText(g, "(vẽ tiếp sau…)", 560, 330, 46, "#a8997f", 1);
    });
    const notebook = new THREE.Group();
    const page = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshStandardMaterial({ map: notesTex, roughness: 0.95 }));
    notebook.add(page);
    const cover = box(2.5, 1.3, 0.02, new THREE.MeshStandardMaterial({ color: "#784653" }), 0, 0, -0.02);
    notebook.add(cover);
    notebook.position.set(0.1, -0.78, -1.5);
    notebook.rotation.x = -1.05;
    camera.add(notebook);
    const plane = paperPlane({ stain: true, scale: 0.8 });
    scene.add(plane);

    const fly = track([[0, [-12, 5, 9]], [1.6, [-4.9, 1.2, 3.8], ease.out], [2.0, [-5.0, 1.02, 3.65]]]);
    const look = track([[0, [0, 2.4, -30]], [5.2, [0, 2.6, -30], ease.inOut], [6.8, [-0.4, 7, -40]], [12.5, [-0.2, 7.4, -40]]]);
    const camPos = track([[0, [0.8, 1.75, 9.5]], [5.2, [0.8, 1.75, 9.5], ease.inOut], [6.8, [0.6, 1.95, 9.2]], [12.5, [0.4, 2.0, 8.2]]]);

    function update(t) {
      const real = seg(t, 5.2, 6.6, ease.inOut);
      for (const { m, real: c } of tinted) m.color.lerpColors(PAPER, c, real);
      pencils.forEach((m, i) => (m.opacity = seg(t, 0.2 + i * 1.5, 1.6 + i * 1.5) * 0.9 * (1 - real)));
      skyU.uMix.value = real;
      hemi.intensity = lerp(1.6, 1.1, real);
      sun.intensity = lerp(1.2, 2.4, real);
      scene.fog = null;

      notebook.position.y = lerp(-0.78, -1.9, seg(t, 5.1, 6.3, ease.in));
      // One unbroken roll, sketch to street.
      const bx = lerp(-12, 15, seg(t, 2.0, 12.5, ease.linear));
      bike.position.set(bx, 0, 1.0);
      wf.rotation.z = wr.rotation.z = -(bx + 12) / 0.34;
      RJ.hipL.rotation.x = -1.2 + Math.sin(bx * 3) * 0.35;
      RJ.hipR.rotation.x = -1.2 - Math.sin(bx * 3) * 0.35;
      RJ.kneeL.rotation.x = 1.2 + Math.cos(bx * 3) * 0.3;
      RJ.kneeR.rotation.x = 1.2 - Math.cos(bx * 3) * 0.3;

      for (const w of walkers) {
        const z = w.z0 + w.v * t;
        w.p.position.set(w.x, 0.16, z);
        w.p.rotation.y = w.v > 0 ? 0 : Math.PI;
        walk(w.p, t * 5.5 + w.x, 1);
        w.p.visible = real > 0.4;
      }
      pigeons.forEach((pg, i) => {
        const k = seg(t, 7.6 + i * 0.06, 9.4, ease.in);
        pg.position.y = 0.12 + k * (6 + i);
        pg.position.x = 1 + i * 0.5 + k * (i - 2) * 2;
        pg.visible = real > 0.4;
      });
      HJ.shoulderL.rotation.x = -0.9 + Math.sin(t * 7) * 0.08;
      HJ.shoulderR.rotation.x = -1.0 + Math.cos(t * 6) * 0.08;
      HJ.elbowL.rotation.x = HJ.elbowR.rotation.x = -0.8;

      plane.position.set(...fly(t));
      aim(plane, new THREE.Vector3(1, t < 1.6 ? -0.3 : 0, 0.5), t < 1.6 ? 0.25 : 0);
      camera.position.set(...camPos(t));
      camera.lookAt(...look(t));
    }
    return { scene, camera, update };
  },
};
