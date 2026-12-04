import * as THREE from "three";

// The family portrait as a living 3D photo. A hand-painted depth map for this
// picture pushes the velvet curtain back and brings the family forward; the
// view swings with the pointer and drifts on its own, with glitter in front.

const W = 2048, H = 1366;

// Regions of this photograph, in its own pixels, with how near each one is (0 far … 1 near).
function paintDepth() {
  const s = 0.25;
  const c = document.createElement("canvas");
  c.width = W * s;
  c.height = H * s;
  const g = c.getContext("2d");
  g.scale(s, s);
  // Curtain at the back, the centre frame a touch nearer.
  g.fillStyle = "rgb(0,0,0)";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "rgb(26,26,26)";
  g.fillRect(575, 150, 1030, 900);
  // Floor rising toward the viewer.
  const floor = g.createLinearGradient(0, 1140, 0, H);
  floor.addColorStop(0, "rgb(70,70,70)");
  floor.addColorStop(1, "rgb(240,240,240)");
  g.fillStyle = floor;
  g.fillRect(0, 1140, W, H - 1140);
  const blob = (v, x, y, rx, ry) => {
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
  };
  // Decorations: hanging ornaments, the red tree, balloons, rose bear, teddies.
  for (const [x, y, r] of [[200, 90, 95], [440, 110, 60], [455, 215, 55], [85, 375, 95], [1820, 960, 50]]) blob(95, x, y, r, r);
  g.fillStyle = "rgb(105,105,105)";
  g.beginPath();
  g.moveTo(300, 170); g.lineTo(140, 760); g.lineTo(470, 900); g.lineTo(480, 400);
  g.fill();
  blob(110, 1490, 210, 260, 190);
  blob(130, 1680, 800, 190, 240);
  blob(165, 185, 860, 150, 160);
  blob(165, 1890, 780, 160, 210);
  blob(175, 1960, 1000, 110, 120);
  blob(140, 1750, 1150, 260, 90);
  // The family: torsos and legs, then heads a little nearer still.
  for (const [x, y, rx, ry, v] of [
    [520, 900, 205, 430, 205], // seated, left
    [740, 690, 170, 470, 215], // her, in red
    [1035, 760, 165, 450, 205], // dad
    [1220, 520, 150, 250, 190], // standing, middle
    [1370, 930, 270, 330, 225], // mom and the gold gown
    [1470, 760, 150, 420, 210], // standing, right
  ]) blob(v, x, y, rx, ry);
  for (const [x, y, r] of [[475, 395, 85], [745, 225, 90], [1040, 380, 78], [1215, 335, 72], [1250, 625, 75], [1465, 345, 80]]) blob(240, x, y, r * 0.9, r);
  // Soften every edge so the photo stretches smoothly instead of tearing.
  const out = document.createElement("canvas");
  out.width = c.width;
  out.height = c.height;
  const o = out.getContext("2d");
  o.filter = "blur(9px)";
  o.drawImage(c, 0, 0);
  const t = new THREE.CanvasTexture(out);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

function sparkleTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.25, "rgba(255,230,200,.8)");
  gr.addColorStop(1, "rgba(255,200,160,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function createPortrait(host, src, { reduced = () => false } = {}) {
  const img = document.createElement("img");
  img.src = src;
  img.alt = "Ảnh cả gia đình";
  img.className = "portrait-still";
  let gl = null;
  try {
    const c = document.createElement("canvas");
    if (c.getContext("webgl2") || c.getContext("webgl")) gl = c;
  } catch {}
  if (!gl || reduced()) {
    host.append(img);
    return { start() {}, stop() {} };
  }

  const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  gl.className = "portrait-gl";
  host.append(gl);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#2a0608");
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 50);

  const photo = new THREE.TextureLoader().load(src, () => draw());
  photo.colorSpace = THREE.SRGBColorSpace;
  photo.anisotropy = 8;
  const aspect = W / H, PW = 3.2 * aspect, PH = 3.2;
  const uniforms = { uPhoto: { value: photo }, uDepth: { value: paintDepth() }, uAmount: { value: 0.55 }, uTime: { value: 0 } };
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(PW, PH, 320, 214),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
        uniform sampler2D uDepth; uniform float uAmount;
        varying vec2 vUv; varying float vD;
        void main(){
          vUv = uv;
          float d = texture2D(uDepth, uv).r;
          vD = d;
          vec3 p = position + vec3(0., 0., d * uAmount);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
        }`,
      fragmentShader: `
        uniform sampler2D uPhoto; uniform float uTime;
        varying vec2 vUv; varying float vD;
        void main(){
          vec3 c = texture2D(uPhoto, vUv).rgb;
          // A soft light sweeps across now and then, catching the nearest things.
          float sweep = smoothstep(.05, 0., abs(vUv.x - fract(uTime * .05) * 1.6 + .3)) * vD * .07;
          c += vec3(1., .92, .8) * sweep;
          gl_FragColor = vec4(c, 1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
  scene.add(plane);

  // Glitter drifting in front of the family.
  const N = 260;
  const pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * PW * 1.1;
    pos[i * 3 + 1] = (Math.random() - 0.5) * PH * 1.1;
    pos[i * 3 + 2] = 0.4 + Math.random() * 1.6;
    seed[i] = Math.random() * 10;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const glitter = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ size: 0.05, map: sparkleTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: "#ffc9a8" }),
  );
  scene.add(glitter);

  let tx = 0, ty = 0, x = 0, y = 0, last = 0, idle = 0, raf = 0, running = false, t0 = performance.now();
  const aim = (cx, cy) => {
    const r = gl.getBoundingClientRect();
    tx = ((cx - r.left) / r.width - 0.5) * 2;
    ty = ((cy - r.top) / r.height - 0.5) * 2;
    idle = 0;
  };
  gl.addEventListener("pointermove", (e) => (e.pointerType === "mouse" || e.buttons) && aim(e.clientX, e.clientY));
  gl.addEventListener("pointerdown", (e) => aim(e.clientX, e.clientY));
  gl.addEventListener("pointerleave", () => (idle = 99));

  function fit() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Frame the whole photo, with a little margin for the swing.
    const dist = 5.4;
    const vfov = 2 * Math.atan((PH * 0.5) / dist) * (180 / Math.PI);
    const hfov = 2 * Math.atan((PW * 0.5) / dist / camera.aspect) * (180 / Math.PI);
    camera.fov = Math.max(vfov, hfov) * 0.86;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(() => {
    fit();
    draw();
  }).observe(host);

  function draw(now = performance.now()) {
    const time = (now - t0) / 1000;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    idle += dt;
    // Left alone, the view drifts slowly on its own.
    const ax = idle > 2.5 ? Math.sin(time * 0.35) * 0.7 : tx;
    const ay = idle > 2.5 ? Math.sin(time * 0.23) * 0.35 : ty;
    x += (ax - x) * Math.min(1, dt * 3);
    y += (ay - y) * Math.min(1, dt * 3);
    const intro = Math.min(1, time / 2.2);
    const ease = 1 - Math.pow(1 - intro, 3);
    const dist = 5.4 + (1 - ease) * 1.6;
    camera.position.set(x * 0.8, -y * 0.4, dist);
    camera.lookAt(0, 0, 0.35);
    uniforms.uTime.value = time;
    uniforms.uAmount.value = 0.55 * ease;
    const p = geo.attributes.position.array;
    for (let i = 0; i < N; i++) {
      p[i * 3 + 1] -= dt * (0.05 + (seed[i] % 1) * 0.08);
      p[i * 3] += Math.sin(time + seed[i]) * dt * 0.03;
      if (p[i * 3 + 1] < -PH * 0.6) p[i * 3 + 1] = PH * 0.6;
    }
    geo.attributes.position.needsUpdate = true;
    glitter.material.opacity = 0.55 + Math.sin(time * 2) * 0.15;
    renderer.render(scene, camera);
  }
  function loop(now) {
    if (!running) return;
    draw(now);
    raf = requestAnimationFrame(loop);
  }
  // Only animate while it is on screen.
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.05 });
  io.observe(host);
  function start() {
    if (running) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }
  fit();
  return {
    start,
    stop,
    replayIntro() {
      t0 = performance.now();
    },
  };
}
