// The flight home: a small, gentle canvas game. The paper plane (crooked tip and
// all) carries her, Mom and me from Dallas–Fort Worth to Tân Sơn Nhất. You steer;
// storms only cause a bump, never a crash, because this flight always lands.

import { drawItem, ITEMS } from "./items.js";

const FLIGHT = 26; // seconds of cruising
const LANDING = 6.5; // seconds of approach and touchdown
const SKY = [
  [0, "#ee9f72", "#f8d8ae"],
  [0.22, "#a983ad", "#efc0ae"],
  [0.42, "#263259", "#4c4f7b"],
  [0.72, "#1b2546", "#3c4470"],
  [0.87, "#cf8f9d", "#f4c9ad"],
  [1, "#f1bb72", "#fbe4bd"],
];
const MILESTONES = [
  [0.02, "Rời Dallas–Fort Worth"],
  [0.2, "Bay qua Thái Bình Dương"],
  [0.5, "Qua đường đổi ngày — chào ngày mai"],
  [0.78, "Sắp tới rồi"],
  [0.95, "Việt Nam"],
];

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const skyAt = (p) => {
  for (let i = 1; i < SKY.length; i++) {
    if (p <= SKY[i][0]) {
      const [p0, t0, b0] = SKY[i - 1], [p1, t1, b1] = SKY[i];
      const t = (p - p0) / (p1 - p0);
      return [mix(t0, t1, t), mix(b0, b1, t)];
    }
  }
  return [SKY.at(-1)[1], SKY.at(-1)[2]];
};

export function createFlight(canvas, hooks) {
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, dpr = 1;
  let raf = 0, last = 0, running = false, paused = false;
  let S; // world state
  const keys = new Set();
  const stars = Array.from({ length: 90 }, () => [Math.random(), Math.random() * 0.62, Math.random() * 1.6 + 0.4, Math.random() * 6]);

  function reset() {
    S = {
      t: 0, phase: "cruise", land: 0,
      y: 0.42, target: 0.42, vy: 0, tilt: 0, x: 0.24,
      storms: [], lanterns: [], sparks: [], clouds: [],
      nextStorm: 2.2, nextLantern: 1.2, nextCloud: 0,
      lanterns_caught: 0, bumps: 0, hurt: 0, shake: 0, bubble: 0, say: "ối!",
      scroll: 0, shield: 0, turbo: 0, bag: false, diors: 0,
      got: { matcha: 0, molly: 0, padthai: 0 },
    };
    for (let i = 0; i < 7; i++) S.clouds.push(cloud(Math.random()));
  }
  const cloud = (x = 1.15) => ({ x, y: 0.08 + Math.random() * 0.55, s: 0.6 + Math.random() * 1.1, depth: 0.25 + Math.random() * 0.5 });

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (S && !running) draw();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // ─── Input: pointer, touch and keys all steer the same target ──────────────
  const steer = (e) => {
    if (!running || S.phase !== "cruise") return;
    const r = canvas.getBoundingClientRect();
    S.target = clamp((e.clientY - r.top) / r.height, 0.1, 0.8);
  };
  canvas.addEventListener("pointermove", steer);
  canvas.addEventListener("pointerdown", (e) => {
    if (!running) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {}
    steer(e);
  });
  const onKey = (e) => {
    if (!running) return;
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "w", "s"].includes(k)) {
      e.preventDefault();
      e.type === "keydown" ? keys.add(k) : keys.delete(k);
    }
  };
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKey);

  // ─── Simulation ────────────────────────────────────────────────────────────
  function update(dt) {
    S.t += dt;
    const p = clamp(S.t / FLIGHT, 0, 1);
    const speed = (S.phase === "cruise" ? 0.3 : 0.3 * (1 - smooth(0, 1, S.land / LANDING))) * (S.turbo > 0 ? 1.5 : 1);
    S.scroll += speed * dt;

    if (keys.has("arrowup") || keys.has("w")) S.target = clamp(S.target - 0.85 * dt, 0.1, 0.8);
    if (keys.has("arrowdown") || keys.has("s")) S.target = clamp(S.target + 0.85 * dt, 0.1, 0.8);

    if (S.phase === "cruise") {
      // Storms come thickest over the middle of the ocean and clear before home.
      const density = p < 0.08 ? 0 : p > 0.9 ? 0 : 0.55 + Math.sin(p * Math.PI) * 0.75;
      S.nextStorm -= dt * density;
      if (S.nextStorm <= 0) {
        const r = 0.075 + Math.random() * 0.055;
        S.storms.push({ x: 1.2, y: 0.14 + Math.random() * 0.6, r, seed: Math.random() * 10, bolt: 0 });
        S.nextStorm = 1.35 + Math.random() * 0.9;
      }
      S.nextLantern -= dt;
      if (S.nextLantern <= 0 && p < 0.96) {
        const r = Math.random();
        const type = r < 0.36 ? "matcha" : r < 0.68 ? "molly" : "padthai";
        S.lanterns.push({ x: 1.1, y: 0.14 + Math.random() * 0.6, bob: Math.random() * 6, got: 0, type });
        S.nextLantern = 0.9 + Math.random() * 0.8;
      }
      if (S.t >= FLIGHT) {
        S.phase = "land";
        S.landFrom = { y: S.y, x: S.x };
      }
    } else {
      S.land += dt;
      const k = smooth(0, 1, S.land / LANDING);
      S.target = S.landFrom.y + (0.79 - S.landFrom.y) * k;
      S.x = S.landFrom.x + (0.46 - S.landFrom.x) * smooth(0.1, 1, S.land / LANDING);
      if (S.land >= LANDING) {
        stop();
        hooks.onLand?.({ lanterns: S.lanterns_caught, bumps: S.bumps });
        return;
      }
    }

    const prevY = S.y;
    S.y += (S.target - S.y) * Math.min(1, dt * 4.5);
    S.vy = (S.y - prevY) / Math.max(dt, 0.001);
    S.tilt += (clamp(S.vy * 0.55, -0.5, 0.5) - S.tilt) * Math.min(1, dt * 8);

    const px = S.x * w, py = S.y * h, pr = h * 0.045;
    for (const s of S.storms) {
      s.x -= speed * dt * 1.25 * (h / w) * 1.6;
      s.bolt = Math.max(0, s.bolt - dt);
      if (Math.random() < dt * 0.35) s.bolt = 0.18;
      const dx = s.x * w - px, dy = s.y * h - py;
      if (S.hurt <= 0 && S.shield > 0 && !s.blocked && Math.hypot(dx, dy) < s.r * h * 0.95 + pr) {
        s.blocked = true;
        S.say = "khiên hoa nhài! 🌼";
        S.bubble = 1.2;
      } else if (S.hurt <= 0 && S.shield <= 0 && !s.blocked && Math.hypot(dx, dy) < s.r * h * 0.95 + pr) {
        S.say = "ối!";
        S.bumps++;
        S.hurt = 1.3;
        S.shake = hooks.reducedMotion?.() ? 0 : 0.45;
        S.bubble = 1.4;
        S.target = clamp(S.y + (dy > 0 ? -0.16 : 0.16), 0.1, 0.8);
        hooks.onChange?.(snapshot());
      }
    }
    for (const l of S.lanterns) {
      l.x -= speed * dt * 1.25 * (h / w) * 1.6;
      if (!l.got && Math.hypot(l.x * w - px, (l.y + Math.sin(S.t * 2 + l.bob) * 0.012) * h - py) < h * 0.07) {
        l.got = 1;
        if (l.type === "lantern") S.lanterns_caught++;
        else {
          S.got[l.type]++;
          if (l.type === "matcha") S.turbo = 2.5;
          if (l.type === "molly") S.shield = 6;
          if (l.type === "padthai") S.bumps = Math.max(0, S.bumps - 1);
          S.say = { matcha: "matcha latte! tăng tốc", molly: "Molly Tea! có khiên", padthai: "pad thai! hết say máy bay" }[l.type];
          S.bubble = 1.4;
        }
        for (let i = 0; i < 9; i++) S.sparks.push({ x: l.x * w, y: l.y * h, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.7) * 160, life: 0.7 });
        hooks.onChange?.(snapshot());
      }
    }
    for (const c of S.clouds) c.x -= speed * dt * c.depth * (h / w) * 1.6;
    S.storms = S.storms.filter((s) => s.x > -0.3);
    S.lanterns = S.lanterns.filter((l) => l.x > -0.1 && !l.got);
    S.clouds = S.clouds.filter((c) => c.x > -0.4);
    while (S.clouds.length < 7) S.clouds.push(cloud());
    for (const sp of S.sparks) {
      sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.vy += 220 * dt; sp.life -= dt;
    }
    S.sparks = S.sparks.filter((sp) => sp.life > 0);
    S.hurt = Math.max(0, S.hurt - dt);
    S.shield = Math.max(0, S.shield - dt);
    S.turbo = Math.max(0, S.turbo - dt);
    S.shake = Math.max(0, S.shake - dt);
    S.bubble = Math.max(0, S.bubble - dt);
    hooks.onProgress?.(S.phase === "cruise" ? p : 1, S.phase);
  }

  // ─── Drawing ───────────────────────────────────────────────────────────────
  function draw() {
    const p = clamp(S.t / FLIGHT, 0, 1);
    const night = smooth(0.3, 0.45, p) * (1 - smooth(0.76, 0.9, p));
    ctx.save();
    if (S.shake > 0) ctx.translate((Math.random() - 0.5) * 10 * S.shake, (Math.random() - 0.5) * 10 * S.shake);
    const [top, bottom] = skyAt(p);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    ctx.fillStyle = g;
    ctx.fillRect(-20, -20, w + 40, h + 40);

    if (night > 0.01) {
      for (const [sx, sy, sr, tw] of stars) {
        ctx.globalAlpha = night * (0.55 + 0.45 * Math.sin(S.t * 1.7 + tw));
        ctx.fillStyle = "#fff8e6";
        ctx.beginPath();
        ctx.arc(((sx - S.scroll * 0.02) % 1 + 1) % 1 * w, sy * h, sr, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = night;
      ctx.fillStyle = "#fbf3dc";
      ctx.beginPath();
      ctx.arc(w * 0.78, h * 0.18, h * 0.05, 0, 7);
      ctx.fill();
      ctx.fillStyle = top;
      ctx.beginPath();
      ctx.arc(w * 0.78 + h * 0.022, h * 0.17, h * 0.045, 0, 7);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    // Sun: setting over Texas, rising over Saigon.
    const sunA = 1 - smooth(0.08, 0.3, p) + smooth(0.86, 1, p);
    if (sunA > 0.01) {
      ctx.globalAlpha = Math.min(1, sunA) * 0.9;
      ctx.fillStyle = "#fbd38a";
      ctx.beginPath();
      ctx.arc(w * (p < 0.5 ? 0.82 : 0.86), h * (p < 0.5 ? 0.62 + p * 0.6 : 0.6 - (p - 0.86) * 1.8), h * 0.08, 0, 7);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    for (const c of S.clouds) drawCloud(c.x * w, c.y * h, h * 0.05 * c.s, night, 0.35 + c.depth * 0.5);
    drawGround(p);

    for (const s of S.storms) drawStorm(s);
    for (const l of S.lanterns) {
      const ly = (l.y + Math.sin(S.t * 2 + l.bob) * 0.012) * h;
      if (l.type === "lantern") drawLantern(l.x * w, ly, h * 0.03);
      else drawItem(ctx, l.type, l.x * w, ly, h * 0.085);
    }
    for (const sp of S.sparks) {
      ctx.globalAlpha = Math.max(0, sp.life / 0.7);
      ctx.fillStyle = "#ffd36e";
      ctx.fillRect(sp.x - 2, sp.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;

    drawPlane(S.x * w, S.y * h, h / 330, S.tilt, S.hurt);

    // Milestone captions drift through the top of the sky.
    for (const [at, label] of MILESTONES) {
      const a = smooth(at, at + 0.02, p) * (1 - smooth(at + 0.07, at + 0.1, p));
      if (a > 0.01) {
        ctx.globalAlpha = a;
        ctx.fillStyle = night > 0.5 ? "#f6ead2" : "#5d4a52";
        ctx.font = `italic ${Math.max(14, h * 0.042)}px Lora, Georgia, serif`;
        ctx.textAlign = "center";
        ctx.fillText(label, w / 2, h * 0.11);
        ctx.globalAlpha = 1;
      }
    }
    if (S.t < 3.8 && S.phase === "cruise") {
      ctx.globalAlpha = 1 - smooth(3, 3.8, S.t);
      ctx.font = `600 ${Math.max(13, h * 0.038)}px Arial`;
      const msg = "Di ngón tay, chuột hoặc ↑ ↓ để lái";
      const tw = ctx.measureText(msg).width + 28;
      ctx.fillStyle = "rgba(60,45,40,.6)";
      ctx.beginPath();
      ctx.roundRect((w - tw) / 2, h * 0.2, tw, h * 0.07, 16);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.fillText(msg, w / 2, h * 0.245);
      ctx.globalAlpha = 1;
    }
    if (S.phase === "land") {
      const a = smooth(2.5, 3.5, S.land);
      ctx.globalAlpha = a;
      ctx.fillStyle = "#7a3b48";
      ctx.font = `${Math.max(26, h * 0.085)}px Notebook, cursive`;
      ctx.textAlign = "center";
      ctx.fillText("Chào mừng về nhà!", w / 2, h * 0.2);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function drawCloud(x, y, r, night, alpha) {
    ctx.globalAlpha = alpha * (1 - night * 0.55);
    ctx.fillStyle = night > 0.5 ? "#8a8fb5" : "#fffaf1";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.arc(x + r * 1.1, y - r * 0.35, r * 1.2, 0, 7);
    ctx.arc(x + r * 2.3, y, r * 0.9, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawStorm(s) {
    const x = s.x * w, y = s.y * h, r = s.r * h;
    ctx.fillStyle = "rgba(120,132,170,.35)";
    for (let i = 0; i < 6; i++) ctx.fillRect(x - r * 0.7 + i * r * 0.28, y + r * 0.45 + ((S.t * 90 + i * 13) % (r * 0.8)), 2, r * 0.3);
    ctx.fillStyle = "#5f6585";
    ctx.beginPath();
    ctx.arc(x - r * 0.55, y + r * 0.1, r * 0.55, 0, 7);
    ctx.arc(x, y - r * 0.2, r * 0.75, 0, 7);
    ctx.arc(x + r * 0.6, y + r * 0.05, r * 0.6, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#4b5070";
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.35, r * 1.05, r * 0.3, 0, 0, 7);
    ctx.fill();
    if (s.bolt > 0 && !hooks.reducedMotion?.()) {
      ctx.strokeStyle = "#ffe48a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + r * 0.1, y + r * 0.4);
      ctx.lineTo(x - r * 0.15, y + r * 0.8);
      ctx.lineTo(x + r * 0.08, y + r * 0.8);
      ctx.lineTo(x - r * 0.1, y + r * 1.2);
      ctx.stroke();
    }
  }

  function drawLantern(x, y, r) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 2.6);
    glow.addColorStop(0, "rgba(255,190,90,.55)");
    glow.addColorStop(1, "rgba(255,190,90,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.6, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#d9493c";
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.8, r, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "#f2a65a";
    ctx.lineWidth = 1;
    for (const k of [-0.4, 0, 0.4]) {
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.8 * Math.abs(k) + 0.5, r, 0, 0, 7);
      ctx.stroke();
    }
    ctx.fillStyle = "#e5b450";
    ctx.fillRect(x - r * 0.45, y - r * 1.12, r * 0.9, r * 0.22);
    ctx.fillRect(x - r * 0.45, y + r * 0.9, r * 0.9, r * 0.22);
    ctx.strokeStyle = "#e5b450";
    ctx.beginPath();
    ctx.moveTo(x, y + r * 1.1);
    ctx.lineTo(x, y + r * 1.7);
    ctx.stroke();
  }

  function drawGround(p) {
    const base = h * 0.86;
    // Texas plains at the start, ocean in the middle, Việt Nam at the end.
    const land0 = 1 - smooth(0.04, 0.1, p);
    const home = S.phase === "land" ? 1 : smooth(0.94, 1, p);
    const night = smooth(0.3, 0.45, p) * (1 - smooth(0.76, 0.9, p));
    ctx.fillStyle = mix("#6f9bb0", "#1e2a4a", night);
    ctx.fillRect(0, base, w, h - base);
    ctx.strokeStyle = night > 0.5 ? "rgba(200,210,255,.25)" : "rgba(255,255,255,.45)";
    ctx.lineWidth = 1.5;
    for (let row = 0; row < 3; row++) {
      ctx.beginPath();
      const y = base + 10 + row * (h - base) / 3;
      for (let x = -40; x < w + 40; x += 34) {
        const xx = x - ((S.scroll * w * (0.8 + row * 0.3)) % 34);
        ctx.moveTo(xx, y);
        ctx.quadraticCurveTo(xx + 8, y - 4, xx + 16, y);
      }
      ctx.stroke();
    }
    if (land0 > 0.01) {
      ctx.globalAlpha = land0;
      ctx.fillStyle = "#c9b07a";
      ctx.fillRect(0, base - 4, w, h - base + 4);
      ctx.fillStyle = "#a88f5c";
      for (let i = 0; i < 6; i++) ctx.fillRect(((i * 170 - S.scroll * w) % (w + 200) + w + 200) % (w + 200) - 100, base - 18, 40, 18);
      ctx.globalAlpha = 1;
    }
    if (home > 0.01) {
      const off = (1 - home) * w * 0.9;
      ctx.save();
      ctx.translate(off, 0);
      ctx.fillStyle = "#7fa56a";
      ctx.fillRect(w * 0.25, base - 6, w, h - base + 6);
      // Saigon skyline: Bitexco with its helipad, Landmark 81, and friends.
      ctx.fillStyle = "#8d7f9b";
      const sky = [[0.56, 0.1, 0.18], [0.62, 0.05, 0.12], [0.74, 0.06, 0.22], [0.86, 0.05, 0.14], [0.92, 0.07, 0.1]];
      for (const [bx, bw, bh] of sky) ctx.fillRect(w * bx, base - h * bh, w * bw * 0.6, h * bh);
      ctx.beginPath();
      ctx.moveTo(w * 0.68, base);
      ctx.lineTo(w * 0.69, base - h * 0.36);
      ctx.lineTo(w * 0.705, base - h * 0.36);
      ctx.lineTo(w * 0.715, base);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(w * 0.7, base - h * 0.29, w * 0.022, h * 0.012, 0, 0, 7);
      ctx.fill();
      ctx.fillRect(w * 0.8, base - h * 0.46, w * 0.03, h * 0.46);
      ctx.fillRect(w * 0.805, base - h * 0.5, w * 0.02, h * 0.04);
      // Runway and the family, waving.
      ctx.fillStyle = "#6b6a72";
      ctx.fillRect(w * 0.25, base - 6, w * 0.6, 10);
      ctx.strokeStyle = "#f2eee2";
      ctx.setLineDash([14, 12]);
      ctx.beginPath();
      ctx.moveTo(w * 0.26, base - 1);
      ctx.lineTo(w * 0.84, base - 1);
      ctx.stroke();
      ctx.setLineDash([]);
      const wave = Math.sin(S.t * 6) * 0.5;
      const shirts = ["#2f2f38", "#d86e5a", "#e9e2d4", "#c24b4b", "#2c3e64"];
      shirts.forEach((c, i) => {
        const fx = w * (0.88 + i * 0.022), fy = base - 4, s = h / 360;
        ctx.fillStyle = c;
        ctx.fillRect(fx - 5 * s, fy - 26 * s, 10 * s, 18 * s);
        ctx.fillStyle = "#3b3330";
        ctx.fillRect(fx - 4 * s, fy - 8 * s, 3 * s, 8 * s);
        ctx.fillRect(fx + 1 * s, fy - 8 * s, 3 * s, 8 * s);
        ctx.fillStyle = "#e3b898";
        ctx.beginPath();
        ctx.arc(fx, fy - 32 * s, 6 * s, 0, 7);
        ctx.fill();
        ctx.strokeStyle = c;
        ctx.lineWidth = 3 * s;
        ctx.beginPath();
        ctx.moveTo(fx + 4 * s, fy - 24 * s);
        ctx.lineTo(fx + (10 + wave * 4) * s, fy - 38 * s);
        ctx.stroke();
      });
      ctx.restore();
    }
  }

  function drawPlane(x, y, s, tilt, hurt) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(s, s);
    if (hurt > 0 && Math.floor(hurt * 10) % 2 === 0) ctx.globalAlpha = 0.65;
    if (S.shield > 0) {
      ctx.fillStyle = "rgba(255,240,245,.3)";
      ctx.strokeStyle = "rgba(240,170,190,.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -2, 58, 34, 0, 0, 7);
      ctx.fill();
      ctx.stroke();
    }
    if (S.turbo > 0) {
      ctx.fillStyle = "rgba(156,191,95,.55)";
      for (let i = 1; i < 5; i++) ctx.fillRect(-46 - i * 14, -3 + (i % 2) * 6, 10, 3);
    }
    const poly = (pts, fill) => {
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = "#6c5b54";
      ctx.lineWidth = 1.6;
      ctx.lineJoin = "round";
      ctx.stroke();
    };
    // Passengers ride on the far wing: her (blue scarf), Mom, and me.
    const heads = [[-8, "#2c2522", "#2f57a8"], [-22, "#3d2f2a", null], [6, "#2a2420", null]];
    heads.forEach(([hx, hair, scarf], i) => {
      ctx.fillStyle = "#e8c2a1";
      ctx.beginPath();
      ctx.arc(hx, -14, 5.2, 0, 7);
      ctx.fill();
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.arc(hx, -16, 5.4, Math.PI, 0);
      ctx.fill();
      if (i === 0) ctx.fillRect(hx - 5.4, -16, 2.2, 8);
      if (scarf) {
        ctx.fillStyle = scarf;
        ctx.fillRect(hx - 5, -9.5, 10, 3);
      }
      if (i === 2) {
        ctx.strokeStyle = "#222";
        ctx.lineWidth = 0.9;
        ctx.strokeRect(hx - 4.4, -15.4, 3.4, 2.6);
        ctx.strokeRect(hx + 0.8, -15.4, 3.4, 2.6);
      }
    });
    poly([46, 0, -40, -18, -12, 2], "#fffaf0");
    poly([46, 0, -12, 2, -21, 13], "#e3d9c6");
    poly([46, 0, -14, 3, -34, 19], "#f7f0e2");
    poly([-24, 11, -34, 19, -43, 7], "#cdb5d9");
    ctx.restore();
    if (S.bubble > 0) {
      ctx.globalAlpha = Math.min(1, S.bubble);
      ctx.fillStyle = "#fffdf6";
      ctx.strokeStyle = "#8a7d70";
      const bx = x + 22 * s, by = y - 46 * s;
      ctx.font = "18px Notebook, cursive";
      const bw = ctx.measureText(S.say).width + 22;
      ctx.beginPath();
      ctx.roundRect(bx, by - 22, bw, 24, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#7a3b48";
      ctx.textAlign = "center";
      ctx.fillText(S.say, bx + bw / 2, by - 4);
      ctx.globalAlpha = 1;
    }
  }

  function frame(now) {
    raf = 0;
    if (!running || paused) return;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    update(dt);
    if (!running) return;
    draw();
    raf = requestAnimationFrame(frame);
  }
  const snapshot = () => ({ lanterns: S.lanterns_caught, bumps: S.bumps, got: { ...S.got } });

  function start() {
    reset();
    resize();
    running = true;
    paused = false;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
    raf = 0;
    keys.clear();
  }
  function setPaused(v) {
    if (!running) return;
    paused = v;
    if (!paused) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }
  function preview() {
    reset();
    resize();
    S.t = 0.6;
    draw();
  }
  return {
    start, stop, preview, setPaused,
    get paused() { return paused; },
    get running() { return running; },
    snapshot,
    // Test hook: jump to a moment in the flight.
    _jump(t) { S.t = t; if (t >= FLIGHT) { S.phase = "land"; S.landFrom = { y: S.y, x: S.x }; S.land = t - FLIGHT; S.t = FLIGHT; } draw(); },
  };
}
