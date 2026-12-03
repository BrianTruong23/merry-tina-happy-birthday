import * as THREE from "three";
import { disposeScene } from "./kit.js";

export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const DESIGN_ASPECT = 1000 / 390;

/*
 * One WebGL canvas, handed from page to page. Chapters are pure functions of
 * time: build() returns { scene, camera, update(t) }, and the story engine
 * calls seek(t) on every tick, so pausing and jumping cost nothing.
 */
export function createStage3D(chapters, gift) {
  const canvas = document.createElement("canvas");
  canvas.className = "gl";
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  let world = null, host = null, lastT = 0, aspect = DESIGN_ASPECT;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let liveUntil = 0, liveRaf = 0;
  // Interactive bits (like the rhino easter egg) animate on wall-clock time,
  // so keep drawing for a moment even when the story is paused.
  function keepAlive(ms) {
    liveUntil = Math.max(liveUntil, performance.now() + ms);
    if (liveRaf) return;
    const loop = () => {
      draw();
      liveRaf = performance.now() < liveUntil ? requestAnimationFrame(loop) : 0;
    };
    liveRaf = requestAnimationFrame(loop);
  }
  const ro = new ResizeObserver(() => {
    fit();
    draw();
  });

  function fit() {
    if (!host || !world) return;
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    aspect = w / h;
  }
  // Phones are narrower than the design: widen the lens just enough that the
  // middle 80% of each composition still fits.
  function frame(cam) {
    const base = cam.userData.fov ?? cam.fov;
    cam.userData.fov = base;
    let fov = base;
    if (aspect < DESIGN_ASPECT) {
      const hfov = 2 * Math.atan(Math.tan((base * Math.PI) / 360) * DESIGN_ASPECT) * 0.8;
      fov = Math.max(base, (2 * Math.atan(Math.tan(hfov / 2) / aspect) * 180) / Math.PI);
    }
    cam.fov = fov;
    cam.aspect = aspect;
    cam.updateProjectionMatrix();
  }
  function draw() {
    if (!world) return;
    world.update(lastT);
    frame(world.camera);
    renderer.render(world.scene, world.camera);
  }
  function unmount() {
    if (!world) return;
    disposeScene(world.scene);
    world.dispose?.();
    world = null;
  }
  return {
    canvas,
    mount(i, el) {
      unmount();
      host = el;
      el.appendChild(canvas);
      ro.disconnect();
      ro.observe(el);
      world = chapters[i].build(gift);
      lastT = 0;
      fit();
    },
    seek(t) {
      lastT = t;
      draw();
    },
    /** Pass a tap to the chapter; returns what it did, or null. */
    tap(x, y) {
      if (!world?.tap) return null;
      const r = canvas.getBoundingClientRect();
      ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, world.camera);
      const res = world.tap(raycaster);
      if (res) keepAlive(2200);
      return res;
    },
    /** The current frame as an image, so a page can turn away with it. */
    snapshot() {
      draw();
      return canvas.toDataURL("image/jpeg", 0.86);
    },
    release() {
      ro.disconnect();
      unmount();
      canvas.remove();
      host = null;
    },
  };
}

/** Handwritten notes laid over a 3D chapter, in the page's 1000 × 390 space. */
export function notesLayer(notes = []) {
  const html = `<svg class="layer l-notes" viewBox="0 0 1000 390" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${notes
    .map(([x, y, text, cls, size], i) => `<text class="hand ${cls} n${i}" x="${x}" y="${y}" font-size="${size}">${text}</text>`)
    .join("")}</svg>`;
  const tracks = notes.map(([, , , , , tIn, tOut], i) => {
    const keys = [[tIn, { opacity: 0 }], [tIn + 0.9, { opacity: 1 }]];
    if (tOut) keys.push([tOut, { opacity: 1 }], [tOut + 0.7, { opacity: 0 }]);
    return [`.l-notes .n${i}`, keys];
  });
  return { html, tracks };
}
