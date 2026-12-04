import "./style.css";
import { choreograph } from "./scenes/shared.js";
import { ch1, ch2, ch3 } from "./scenes/early.js";
import { ch4, ch5, ch6, ch7 } from "./scenes/later.js";
import { MEMORIES, memoryLayer } from "./scenes/memories.js";
import { createFlight } from "./flight.js";
import { answer as tiffAnswer, SUGGESTIONS as TIFF_SUGGESTIONS } from "./tiffbot.js";
import { passportHTML, initPassport } from "./passport.js";
import { createStage3D, webglAvailable, notesLayer } from "./three/stage3d.js";
import { createPortrait } from "./three/portrait.js";
import { createMusic } from "./music.js";
import { ch1 as ch1_3d } from "./three/ch1.js";
import { ch2 as ch2_3d } from "./three/ch2.js";
import { ch3 as ch3_3d } from "./three/ch3.js";
import { ch4 as ch4_3d } from "./three/ch4.js";
import { ch5 as ch5_3d } from "./three/ch5.js";
import { ch6 as ch6_3d } from "./three/ch6.js";
import { ch7 as ch7_3d } from "./three/ch7.js";

// ─── PERSONALIZE YOUR GIFT HERE ───────────────────────────────────────────────
export const GIFT = {
  sisterName: "Hoa",
  // YouTube video id of the background music: "hai mươi hai (22)" — AMEE x Hứa Kim Tuyền.
  music: "n2iFnPaAsnU",
  musicStart: 30, // seconds into the song where the music begins (and loops back to)
  senderName: "Thắng",
  // Photos live in /public. Swap in any picture of her (for example, favourites
  // saved from her Instagram) by dropping the file into /public/photos and
  // pointing these paths at it.
  photos: {
    keepsake: "hoa.png", // the taped photo beside the closed notebook
    letter: ["photos/instax-siblings.jpg", "photos/boston-ponchos.jpg"], // tucked into the letter
    family: ["photos/family-group.jpg", "photos/family-living-room.jpg", "photos/family-group-laughing.jpg"], // waiting at home
  },
  // Each chapter's own photos are taped in by src/scenes/memories.js.
  chapters: [
    {
      label: "Lớp 9",
      title: "Gia đình tự hào khi em vào Lê Hồng Phong.",
      place: "Lê Hồng Phong",
      caption: "",
    },
    {
      label: "TCU",
      title: "Và khi em đi du học, ai cũng ngỡ ngàng.",
      place: "Texas Christian University",
      caption: "",
    },
    {
      label: "Madrid",
      title: "Em sinh ra để bay, và em đã bay đến nhiều nơi như là Madrid của Spain.",
      place: "Madrid, Tây Ban Nha",
      caption: "",
    },
    {
      label: "Châu Phi",
      title: "Em thấy chán quá nên em qua Châu Phi tiêm vitamin.",
      place: "Nam Phi",
      caption: "",
    },
    {
      label: "Thực tập ở AA",
      title: "E nhận được offer của AA, cả nhà như được nghe tin trúng số.",
      place: "American Airlines",
      caption: "Ở AA, em làm nên nhiều kỳ tích như là TIFF-BOT (chatbot hỗ trợ người dùng với tất cả documents).",
    },
    {
      // Not in the wording you sent — written to match; change it freely.
      label: "Tốt nghiệp",
      title: "Rồi em tốt nghiệp, mũ tung bay kín cả bầu trời.",
      place: "TCU",
      caption: "",
    },
    {
      label: "Offer quay lại",
      title: "Và cô gái năm nào nay đã đi làm.",
      place: "American Airlines",
      caption: "",
    },
  ],
  letter: [
    "Tina ơi,",
    "Cô gái năm nào nay đã lên 22 tuổi rồi. Ngày ấy thật ngô ngơ mà nay đã ra gì và này nọ.",
    "Thật tự hào khi là người anh, người bạn đồng hành trong suốt 22 năm qua. Chúng mình đã đi thật nhiều ngọt bùi đắng cay để rồi có những kỉ niệm thật đáng nhớ. Không biết đã có bao chuyến đi đáng nhớ rồi nhỉ! Thật sự không đếm xuể. Nào là Hawaii nè. Nào là Texas nè. Nào là Boston nè.",
    "Chúc Na tuổi mới tràn đầy sức khoẻ, trẻ đẹp và gặp thật nhiều may mắn trong cuộc sống.",
    "Hãy nhớ rằng nếu có thất bại gì thì gia đình luôn ở bên Na nhé.",
    "Yêu,\n{sender}",
  ],
};
// ─── END PERSONALIZATION ─────────────────────────────────────────────────────

const SCENES = [ch1, ch2, ch3, ch4, ch5, ch6, ch7];
// Three.js versions of each chapter. Reduced motion, or a device without
// WebGL, gets the hand-drawn SVG pages instead.
const SCENES_3D = [ch1_3d, ch2_3d, ch3_3d, ch4_3d, ch5_3d, ch6_3d, ch7_3d];
const hasGL = webglAvailable();
let stage3d = null;
const use3D = (i) => hasGL && !reduced && !!SCENES_3D[i];
let live3D = false;
const LAST = SCENES.length - 1;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const iconPlane = `<svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="m4 17 31-12-10 30-7-12-14-6Z" stroke="currentColor" stroke-width="1.5"/><path d="M18 23 35 5" stroke="currentColor" stroke-width="1.5"/></svg>`;
// Just the tail of the plane, crooked tip and all, for the closed notebook.
const peekTip = `<svg viewBox="-46 -22 34 46" aria-hidden="true"><path d="M-12 2-40-18-12 2-21 13Z" fill="#fffaf0" stroke="#6c5b54" stroke-width="1.6" stroke-linejoin="round"/><path d="M-14 3-34 19-24 11Z" fill="#f7f0e2" stroke="#6c5b54" stroke-width="1.6"/><path d="M-24 11-34 19-43 7Z" fill="#e6dcc8" stroke="#6c5b54" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

const app = document.querySelector("#app");
app.innerHTML = `
<svg class="defs" aria-hidden="true" width="0" height="0"><defs>
  <filter id="inked" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.55" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
  <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="2" dy="5" stdDeviation="4" flood-color="#5e4736" flood-opacity=".14"/></filter>
  <radialGradient id="inkGrad"><stop offset="0" stop-color="#8e6aa6" stop-opacity=".42"/><stop offset=".8" stop-color="#9b78b2" stop-opacity=".3"/><stop offset="1" stop-color="#7c5a96" stop-opacity=".5"/></radialGradient>
  <linearGradient id="spainSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4dcb8"/><stop offset="1" stop-color="#faf0e0"/></linearGradient>
  <linearGradient id="saSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2d3a2"/><stop offset="1" stop-color="#f9ecd5"/></linearGradient>
  <linearGradient id="aaSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe0e6"/><stop offset="1" stop-color="#eef3ef"/></linearGradient>
  <linearGradient id="gradSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9cde3"/><stop offset=".7" stop-color="#e6ecf0"/><stop offset="1" stop-color="#f4efe6"/></linearGradient>
</defs></svg>
<main>
  <section class="intro" aria-labelledby="page-title"><div class="intro-inner"><h1 id="page-title">Nhìn xem chiếc <em>máy bay giấy</em><br>nhỏ này đã bay xa thế nào.</h1></div></section>
  <section class="experience" aria-label="Cuốn sổ kể chuyện của em">
    <div id="cover-view" class="cover-view">
      <button class="notebook-cover" id="open-book" aria-label="Mở cuốn sổ và bắt đầu câu chuyện"><span class="peek">${peekTip}</span><span class="spine"></span><span class="cover-plane">${iconPlane}</span><span class="cover-invitation">Em ơi, mở ra nè. <span>↗</span></span></button>
      <div class="keepsake"><span class="tape"></span><img src="${esc(GIFT.photos.keepsake)}" alt="${esc(GIFT.sisterName)} cười tươi với chiếc khăn quàng xanh"/></div>
    </div>
    <div id="story-view" class="story-view" hidden>
      <div class="chapter-heading" id="chapter-heading"><span id="chapter-kicker" class="eyebrow"></span><h2 id="chapter-title"></h2></div>
      <div class="book" id="book">
        <div class="stage" id="stage" tabindex="-1" aria-label="Cảnh trong truyện. Chạm để tạm dừng hoặc xem tiếp.">
          <div class="page" id="page-a"></div><div class="page" id="page-b"></div>
          <span class="pause-badge" aria-hidden="true">Ⅱ&nbsp; tạm dừng · chạm để xem tiếp</span>
          <button id="sis-envelope" class="sis-envelope" hidden aria-label="Mở phong thư gửi Em"><span class="env-flap"></span><span class="env-name">Gửi em.</span><span class="env-seal">♡</span></button>
        </div>
        <div class="book-bottom"><span id="scene-place"></span><span id="page-number"></span></div>
      </div>
      <p class="chapter-caption" id="chapter-caption" aria-live="polite"></p>
      <div class="story-controls" id="story-controls">
        <button class="control" id="prev" aria-label="Chương trước" title="Chương trước (←)">←</button>
        <button class="control play-control" id="play" aria-label="Tạm dừng" title="Tạm dừng / tiếp tục (Space)">Ⅱ</button>
        <div class="timeline" role="group" aria-label="Các chương">${GIFT.chapters.map((c, i) => `<button class="chapter-step" data-chapter="${i}" aria-label="Chương ${i + 1}: ${esc(c.label)}" title="${esc(c.label)}"><span class="step-track"><i></i></span><span class="step-number">0${i + 1}</span></button>`).join("")}</div>
        <button class="control" id="next" aria-label="Chương sau" title="Chương sau (→)">→</button>
        <span class="control-divider"></span>
        <button class="control game-jump" id="to-game" aria-label="Chơi trò chơi: đưa em về nhà" title="Trò chơi: đưa em về nhà">🎮</button>
        <button class="control letter-jump" id="to-letter" aria-label="Đến thẳng lá thư" title="Đến thẳng lá thư">✉</button>
        <button class="control replay" id="replay" aria-label="Xem lại từ đầu" title="Xem lại từ đầu">↺</button>
      </div>
      <p class="experience-footnote" id="view-hint"></p>
    </div>
    <section id="letter-view" class="letter-view" hidden aria-label="Lá thư gửi em gái">
      <div class="letter-toolbar"><span class="eyebrow">GỬI EM, TỪ ANH</span><button class="text-button" id="show-letter">Xem cả lá thư</button></div>
      <article class="letter-paper" id="letter-paper">
        <figure class="letter-photo"><span class="tape"></span><img src="${esc(GIFT.photos.letter[0])}" alt="${esc(GIFT.sisterName)} và anh, làm mặt xấu"/></figure>
        <div id="letter-text"></div>
      </article>
      <figure class="letter-photo bottom"><span class="tape"></span><img src="${esc(GIFT.photos.letter[1])}" alt="Hai anh em mặc áo mưa tím, cười toe"/><figcaption>Hồi chiều trời mưa</figcaption></figure>
      <div class="letter-actions"><button id="fly-home" class="pill-button solid">🎮 &nbsp;Trò chơi: đưa em về nhà</button><button id="letter-replay" class="pill-button">↺ &nbsp;Xem lại câu chuyện</button></div>
    </section>
    <section id="flight-view" class="flight-view" hidden aria-label="Bay đưa em về Việt Nam">
      <div class="flight-hud">
        <div class="route" aria-hidden="true"><span>DFW</span><span class="route-line"><i id="route-plane">✈</i></span><span>SGN</span></div>
        <span class="hud-count" id="lantern-count" aria-live="polite"></span>
        <button class="control" id="flight-pause" aria-label="Tạm dừng chuyến bay">Ⅱ</button>
        <button class="text-button" id="flight-skip">Bỏ qua — về nhà luôn →</button>
      </div>
      <div class="flight-stage">
        <canvas id="flight-canvas" aria-label="Chiếc máy bay giấy đang bay về nhà. Điều khiển bằng ngón tay, chuột, hoặc phím mũi tên lên xuống."></canvas>
        <div class="flight-intro" id="flight-intro">
          <h2 id="intro-title">Bay về Việt Nam!</h2>
          <button id="takeoff" class="pill-button solid">Cất cánh ✈</button>
        </div>
        <span class="flight-paused" id="flight-paused" hidden>Ⅱ&nbsp; tạm dừng · chạm để xem tiếp</span>
      </div>
    </section>
    <section id="home-view" class="home-view" hidden aria-labelledby="home-title">
      <span class="eyebrow">TÂN SƠN NHẤT · VỀ NHÀ</span>
      <h2 id="home-title">Chào mừng về nhà, ${esc(GIFT.sisterName)}.</h2>
      <p id="home-result" class="home-result"></p>
      <div class="vouchers" id="vouchers" aria-label="Phiếu quà tặng"></div>
      <div class="family-photos">${GIFT.photos.family.map((f, i) => `<figure class="fam fam-${i}"><span class="tape"></span><img src="${esc(f)}" alt="Cả nhà ở Việt Nam" loading="lazy"/></figure>`).join("")}</div>
      <div class="portrait-block">
        <span class="eyebrow">ẢNH GIA ĐÌNH · 3D</span>
        <div class="portrait" id="portrait"></div>
        <p class="portrait-hint">Di chuột hoặc kéo ngón tay để nhìn quanh cả nhà</p>
      </div>
      <p class="home-sub">Cả nhà đã chờ em. Và trong túi em còn một thứ nữa.</p>
      ${passportHTML(GIFT)}
      <button id="home-replay" class="pill-button">↺ &nbsp;Xem lại câu chuyện</button>
    </section>
  </section>
</main>
<div id="tiff-view" class="tiff-view" hidden role="dialog" aria-modal="true" aria-labelledby="tiff-title">
  <div class="tiff-window">
    <div class="tiff-head"><strong id="tiff-title">TIFF-BOT</strong><span>hỏi mình về mọi tài liệu</span><button id="tiff-close" aria-label="Đóng TIFF-BOT">✕</button></div>
    <div class="tiff-log" id="tiff-log" aria-live="polite"></div>
    <div class="tiff-chips" id="tiff-chips">${TIFF_SUGGESTIONS.map((q) => `<button type="button">${esc(q)}</button>`).join("")}</div>
    <form class="tiff-form" id="tiff-form"><input id="tiff-input" type="text" autocomplete="off" placeholder="Nhập câu hỏi…" aria-label="Câu hỏi cho TIFF-BOT"/><button type="submit">Gửi</button></form>
  </div>
</div>
<div id="photo-view" class="photo-view" hidden role="dialog" aria-modal="true" aria-label="Ảnh"><figure><img id="photo-img" alt=""/><figcaption id="photo-cap"></figcaption></figure><button id="photo-close" class="pill-button">Đóng ✕</button></div>
`;

// Canvas textures in the 3D scenes draw with the handwriting font, so load it
// (including its Vietnamese glyphs) up front.
document.fonts?.load("40px Notebook", "Chào mừng ờ ữ ặ").catch(() => {});

// ─── Story engine ────────────────────────────────────────────────────────────
const $ = (s) => document.querySelector(s);
const reducedQuery = matchMedia("(prefers-reduced-motion: reduce)");
let reduced = reducedQuery.matches;
const pages = [$("#page-a"), $("#page-b")];
const steps = [...document.querySelectorAll(".chapter-step")];
const state = { mode: "cover", index: 0, elapsed: 0, paused: false, front: 0, holding: false, heldDone: false };
// Moments where the story waits for her to play: the rhinos, and TIFF-BOT.
const HOLDS = {
  3: { at: 12.4, html: `<p>🦏 Đến lượt bạn! Chạm vào các bạn tê giác để tiêm vitamin.</p><button class="hold-go" type="button">Đi tiếp →</button>` },
  4: { at: 10.4, html: `<p>💬 Hỏi TIFF-BOT thử một câu nhé!</p><button class="hold-tiff" type="button">Hỏi TIFF-BOT</button><button class="hold-go" type="button">Đi tiếp →</button>` },
};
let anims = [];
let raf = 0, last = 0, turn = null, openTimer = 0, letterTimers = [];

function setMode(mode) {
  state.mode = mode;
  document.body.dataset.mode = mode;
}

function seek(seconds) {
  const ms = seconds * 1000;
  for (const a of anims) a.currentTime = ms;
  if (live3D) stage3d.seek(seconds);
}

function loop(now) {
  raf = 0;
  const dt = last ? Math.min(now - last, 64) : 0;
  last = now;
  if (state.mode !== "story" || state.paused || reduced) return;
  const scene = SCENES[state.index];
  state.elapsed = Math.min(state.elapsed + dt, scene.duration);
  const hold = HOLDS[state.index];
  if (hold && !state.heldDone && state.elapsed >= hold.at * 1000) {
    state.elapsed = hold.at * 1000;
    seek(hold.at);
    enterHold(hold);
    return;
  }
  seek(state.elapsed / 1000);
  steps[state.index].style.setProperty("--progress", `${(state.elapsed / scene.duration) * 100}%`);
  if (state.elapsed >= scene.duration) {
    if (state.index < LAST) go(state.index + 1);
    else endStory();
    return;
  }
  schedule();
}
function schedule() {
  if (!raf) raf = requestAnimationFrame(loop);
}
function stopClock() {
  cancelAnimationFrame(raf);
  raf = 0;
  last = 0;
}

// Finishing an in-flight page turn instantly is what keeps taps responsive.
function finishTurn() {
  if (!turn) return;
  const { anim, leaving } = turn;
  turn = null;
  anim.cancel();
  clearPage(leaving);
}
function clearPage(page) {
  page.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  page.innerHTML = "";
  page.className = "page";
  page.hidden = true;
}

function mountScene(i, direction) {
  finishTurn();
  const leaving = pages[state.front];
  const entering = pages[1 - state.front];
  state.front = 1 - state.front;
  // The leaving page keeps its paused animations, so it turns away exactly as it was.
  clearPage(entering);
  entering.hidden = false;
  entering.className = `page ch${i + 1}`;
  // If the leaving page holds the live 3D canvas, freeze it as a photograph first.
  if (live3D && stage3d.canvas.parentNode && leaving.contains(stage3d.canvas)) {
    const img = new Image();
    img.className = "gl-snap";
    img.alt = "";
    img.src = stage3d.snapshot();
    stage3d.canvas.replaceWith(img);
  }
  if (use3D(i)) {
    const notes = notesLayer(SCENES_3D[i].notes);
    const egg = SCENES_3D[i].easterEgg
      ? `<div class="egg" aria-live="polite"><span class="egg-hint">🦏 Chạm vào tê giác để tiêm vitamin</span><span class="egg-count" hidden></span></div>`
      : "";
    entering.innerHTML = `<div class="l-3d"></div>${notes.html}${memoryLayer(i)}${egg}${tiffButton(i)}`;
    stage3d ||= createStage3D(SCENES_3D, GIFT);
    stage3d.mount(i, entering.querySelector(".l-3d"));
    live3D = true;
    anims = choreograph(entering, [...notes.tracks, ...MEMORIES[i].tracks]);
  } else {
    if (live3D) stage3d.release();
    live3D = false;
    entering.innerHTML = SCENES[i].html(GIFT) + memoryLayer(i) + tiffButton(i);
    anims = choreograph(entering, [...SCENES[i].tracks, ...MEMORIES[i].tracks]);
  }
  // A turned-away page is a still photograph of where you left it.
  const turning = direction !== 0 && !reduced && leaving.childElementCount;
  if (!turning) {
    clearPage(leaving);
    entering.style.zIndex = 1;
    return;
  }
  const forward = direction > 0;
  leaving.style.zIndex = forward ? 2 : 1;
  entering.style.zIndex = forward ? 1 : 2;
  const mover = forward ? leaving : entering;
  const closed = { transform: "rotateY(-100deg)", opacity: 0.4 };
  const open = { transform: "rotateY(0deg)", opacity: 1 };
  const anim = mover.animate(forward ? [open, closed] : [closed, open], {
    duration: 820,
    easing: "cubic-bezier(.55,.05,.35,1)",
  });
  turn = { anim, leaving };
  anim.onfinish = () => {
    if (turn && turn.anim === anim) finishTurn();
  };
}

function setChapterText(i, animate) {
  const c = GIFT.chapters[i];
  $("#chapter-kicker").textContent = `CHƯƠNG 0${i + 1} · ${c.label.toUpperCase()}`;
  $("#chapter-title").textContent = c.title;
  $("#chapter-caption").textContent = c.caption;
  $("#scene-place").textContent = c.place;
  $("#page-number").textContent = `0${i + 1} — 0${SCENES.length}`;
  if (animate && !reduced) {
    const fade = [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }];
    $("#chapter-heading").animate(fade, { duration: 520, easing: "ease-out", delay: 180, fill: "backwards" });
    $("#chapter-caption").animate(fade, { duration: 620, easing: "ease-out", delay: 320, fill: "backwards" });
  }
}

function go(n, opts = {}) {
  const i = Math.max(0, Math.min(LAST, n));
  clearTimeout(openTimer);
  clearLetterTimers();
  const from = state.mode;
  const direction = opts.direction ?? (from === "story" || from === "end" ? Math.sign(i - state.index) || 1 : 0);
  const wasHidden = $("#story-view").hidden;
  setMode("story");
  state.index = i;
  state.elapsed = 0;
  state.paused = false;
  state.holding = false;
  state.heldDone = false;
  flight.stop();
  showOnly("#story-view");
  $("#sis-envelope").hidden = true;
  $("#cover-view").classList.remove("opening");
  mountScene(i, wasHidden ? 0 : direction);
  seek(reduced ? SCENES[i].still : 0);
  setChapterText(i, !wasHidden);
  if (wasHidden && !reduced) $("#story-view").animate([{ opacity: 0, transform: "translateY(14px) scale(.985)" }, { opacity: 1, transform: "none" }], { duration: 700, easing: "cubic-bezier(.2,.7,.3,1)" });
  updateControls();
  if (reduced && i === LAST) endStory();
  else {
    last = 0;
    schedule();
  }
}

function endStory() {
  stopClock();
  setMode("end");
  state.elapsed = SCENES[LAST].duration;
  seek(reduced ? SCENES[LAST].still : SCENES[LAST].duration / 1000);
  const env = $("#sis-envelope");
  env.hidden = false;
  if (!reduced) env.animate([{ opacity: 0, transform: "translateY(18px) rotate(-12deg)" }, { opacity: 1, transform: "rotate(-5deg)" }], { duration: 700, easing: "cubic-bezier(.2,.8,.3,1.2)" });
  env.focus({ preventScroll: true });
  updateControls();
}

function enterHold(hold) {
  stopClock();
  state.paused = true;
  state.holding = true;
  const card = document.createElement("div");
  card.className = "hold-card";
  card.innerHTML = hold.html;
  pages[state.front].append(card);
  updateControls();
  card.querySelector("button")?.focus({ preventScroll: true });
}
function exitHold() {
  pages.forEach((p) => p.querySelector(".hold-card")?.remove());
  state.holding = false;
  state.heldDone = true;
}
function togglePause(force) {
  if (state.mode !== "story" || reduced) return;
  if (state.holding) {
    if (force === true) return;
    exitHold();
  }
  state.paused = typeof force === "boolean" ? force : !state.paused;
  if (state.paused) stopClock();
  else schedule();
  updateControls();
}

function updateControls() {
  const { mode, index, paused } = state;
  const inStory = mode === "story" || mode === "end";
  $("#prev").disabled = !inStory || index === 0;
  $("#next").disabled = !inStory;
  $("#next").setAttribute("aria-label", index === LAST ? "Mở lá thư" : "Chương sau");
  $("#play").hidden = reduced;
  $("#play").disabled = mode !== "story";
  $("#play").textContent = paused ? "▷" : "Ⅱ";
  $("#play").setAttribute("aria-label", paused ? "Tiếp tục" : "Tạm dừng");
  $("#book").classList.toggle("is-paused", paused && mode === "story" && !reduced && !state.holding);
  $("#view-hint").textContent = reduced
    ? "LẬT TRANG BẰNG ← → HOẶC CÁC MỐC CHƯƠNG"
    : mode === "end"
      ? "PHONG THƯ NÀY LÀ CỦA EM · CHẠM HOẶC BẤM ENTER"
      : "CHẠM VÀO TRANG ĐỂ DỪNG · ← → ĐỂ LẬT";
  steps.forEach((step, i) => {
    step.classList.toggle("active", inStory && i === index);
    step.classList.toggle("complete", inStory && i < index);
    step.setAttribute("aria-current", inStory && i === index ? "step" : "false");
    if (i !== index || !inStory) step.style.setProperty("--progress", inStory && i < index ? "100%" : "0%");
    else step.style.setProperty("--progress", `${(state.elapsed / SCENES[i].duration) * 100}%`);
  });
}

const music = createMusic(GIFT.music, GIFT.musicStart);
function openBook() {
  if (state.mode !== "cover") return;
  music.start();
  state.paused = false;
  if (reduced) {
    go(0);
    return;
  }
  setMode("opening");
  $("#cover-view").classList.add("opening");
  // The tip slips back inside, the cover swings, and the first page is already there.
  openTimer = setTimeout(() => {
    go(0, { direction: 0 });
    $("#stage").focus({ preventScroll: true });
  }, 1250);
}

// ─── The letter ──────────────────────────────────────────────────────────────
function clearLetterTimers() {
  letterTimers.forEach(clearTimeout);
  letterTimers = [];
}
function openLetter() {
  clearTimeout(openTimer);
  stopClock();
  finishTurn();
  clearLetterTimers();
  setMode("letter");
  flight.stop();
  showOnly("#letter-view");
  const paragraphs = GIFT.letter.map((p) => p.replaceAll("{sister}", GIFT.sisterName).replaceAll("{sender}", GIFT.senderName));
  let n = 0;
  $("#letter-text").innerHTML = paragraphs
    .map((p, i) => {
      const cls = i === 0 ? "salutation" : i === paragraphs.length - 1 ? "signature" : "";
      const parts = i === paragraphs.length - 1 ? [p] : p.split(/(?<=[.!?”])\s+(?=\p{Lu}|[“‘])/u);
      return `<p class="${cls}">${parts.map((s) => `<span class="ll" data-n="${n++}">${esc(s).replaceAll("\n", "<br>")}</span>`).join(" ")}</p>`;
    })
    .join("");
  const lines = [...document.querySelectorAll(".ll")];
  // The salutation and the first sentence are already waiting on the paper.
  lines.slice(0, 2).forEach((l) => l.classList.add("shown"));
  $("#show-letter").disabled = false;
  $("#show-letter").textContent = "Xem cả lá thư";
  const paper = $("#letter-paper");
  paper.classList.remove("unfold");
  if (reduced) {
    showFullLetter();
  } else {
    void paper.offsetWidth;
    paper.classList.add("unfold");
    lines.slice(2).forEach((l, k) => letterTimers.push(setTimeout(() => {
      l.classList.add("shown");
      if (k === lines.length - 3) markLetterDone();
    }, 1900 + k * 1750)));
  }
  $("#letter-view").scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
  $("#show-letter").focus({ preventScroll: true });
  updateControls();
}
function markLetterDone() {
  $("#show-letter").textContent = "Của em hết đó ♡";
  $("#show-letter").disabled = true;
}
function showFullLetter() {
  clearLetterTimers();
  document.querySelectorAll(".ll").forEach((l) => l.classList.add("shown"));
  markLetterDone();
}

// ─── Vouchers: what she caught on the flight, worth $140 in all ─────────────
function renderVouchers(got) {
  const split = voucherSplit(got);
  const caught = split.some((v) => v.count);
  $("#vouchers").innerHTML = `
    <p class="voucher-lead">${caught ? "Mọi thứ em nhặt được trên đường bay đã thành phiếu quà thật:" : "Quà của em, chia đều ba món:"}</p>
    <div class="voucher-row">${split
      .map((v) => `<div class="voucher v-${v.k}"><span class="v-stub">${v.emoji}</span><span class="v-body"><small>PHIẾU QUÀ</small><strong>${v.name}</strong><em>${caught ? `${v.count} đã nhặt` : "chia đều"}</em></span><span class="v-amount">$${v.dollars}</span></div>`)
      .join("")}</div>
    <p class="voucher-total">Tổng cộng <b>$${VOUCHER_TOTAL}</b> · quà sinh nhật từ ${esc(GIFT.senderName)} ♡</p>`;
}

// ─── Easter egg: how many rhinos got their vitamins ─────────────────────────
function showRhinoCount({ already, count, total }) {
  const page = pages[state.front];
  const box = page.querySelector(".egg");
  if (!box) return;
  let all = Number(localStorage.getItem("rhinoVitamins") || 0);
  if (!already) localStorage.setItem("rhinoVitamins", String(++all));
  const msg = already
    ? `Bạn này tiêm rồi nha! · ${count}/${total} tê giác`
    : count === total
      ? `🎉 Cả đàn ${total}/${total} khoẻ re! · tổng cộng ${all} mũi vitamin`
      : `💉 ${count}/${total} tê giác đã tiêm vitamin · tổng cộng ${all} mũi`;
  box.querySelector(".egg-hint").hidden = true;
  const c = box.querySelector(".egg-count");
  c.hidden = false;
  c.textContent = msg;
  c.classList.remove("bump");
  void c.offsetWidth;
  c.classList.add("bump");
  box.classList.toggle("all-done", count === total);
}

// ─── Easter egg: chat with TIFF-BOT ──────────────────────────────────────────
const tiffButton = (i) => (i === 4 ? `<button class="tiff-open" type="button">💬 Hỏi TIFF-BOT</button>` : "");
let tiffResume = false;
function tiffSay(text, who) {
  const p = document.createElement("p");
  p.className = `tiff-msg ${who}`;
  p.textContent = text;
  $("#tiff-log").append(p);
  $("#tiff-log").scrollTop = $("#tiff-log").scrollHeight;
}
function openTiff() {
  tiffResume = state.mode === "story" && !state.paused && !reduced;
  if (tiffResume) togglePause(true);
  if (!$("#tiff-log").childElementCount) tiffSay(`Xin chào! Mình là TIFF-BOT, chatbot chị ${GIFT.sisterName} làm ở American Airlines. Hỏi mình gì cũng được nè. 🤖`, "bot");
  $("#tiff-view").hidden = false;
  $("#tiff-input").focus({ preventScroll: true });
}
function closeTiff() {
  if ($("#tiff-view").hidden) return;
  $("#tiff-view").hidden = true;
  if (tiffResume) togglePause(false);
  pages[state.front].querySelector(".tiff-open")?.focus({ preventScroll: true });
}
function askTiff(q) {
  q = q.trim();
  if (!q) return;
  tiffSay(q, "me");
  const typing = document.createElement("p");
  typing.className = "tiff-msg bot typing";
  typing.textContent = "…";
  $("#tiff-log").append(typing);
  setTimeout(() => {
    typing.remove();
    tiffSay(tiffAnswer(q), "bot");
  }, reduced ? 0 : 550);
}

// ─── Photos ──────────────────────────────────────────────────────────────────
let photoResume = false, photoReturn = null;
function openPhoto(src, caption) {
  photoResume = state.mode === "story" && !state.paused && !reduced;
  if (photoResume) togglePause(true);
  photoReturn = document.activeElement;
  $("#photo-img").src = src;
  $("#photo-img").alt = caption || "Photo";
  $("#photo-cap").textContent = caption || "";
  $("#photo-view").hidden = false;
  $("#photo-close").focus({ preventScroll: true });
}
function closePhoto() {
  if ($("#photo-view").hidden) return;
  $("#photo-view").hidden = true;
  if (photoResume) togglePause(false);
  photoReturn?.focus?.({ preventScroll: true });
}

// ─── One last flight, and home ───────────────────────────────────────────────
// ─── The game: fly her home, collecting treats that turn into vouchers ──────
const VOUCHER_TOTAL = 140;
const TREATS = [
  ["matcha", "🍵", "Matcha latte"],
  ["molly", "🧋", "Molly Tea"],
  ["padthai", "🍜", "Pad Thai"],
];
const tally = (got = {}) => TREATS.map(([k, e]) => `${e} ${got[k] || 0}`).join("   ");
/** Always $140 in total, shared in proportion to what she caught (evenly if nothing). */
function voucherSplit(got = {}) {
  const counts = TREATS.map(([k]) => got[k] || 0);
  const sum = counts.reduce((a, b) => a + b, 0);
  const weights = sum ? counts : counts.map(() => 1);
  const wsum = weights.reduce((a, b) => a + b, 0);
  const raw = weights.map((w) => (VOUCHER_TOTAL * w) / wsum);
  const dollars = raw.map(Math.floor);
  let left = VOUCHER_TOTAL - dollars.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - Math.floor(v), i]).sort((x, y) => y[0] - x[0]).forEach(([, i]) => left-- > 0 && dollars[i]++);
  return TREATS.map(([k, emoji, name], i) => ({ k, emoji, name, count: counts[i], dollars: dollars[i] }));
}
const flight = createFlight($("#flight-canvas"), {
  reducedMotion: () => reduced,
  onProgress(p) {
    $("#route-plane").style.left = `${p * 100}%`;
  },
  onChange: (r) => ($("#lantern-count").textContent = tally(r.got)),
  onLand: (result) => setTimeout(() => goHome(result), 400),
});
const passport = initPassport(document.querySelector("#home-view"), { reduced: () => reduced });

function showOnly(id) {
  for (const v of ["#cover-view", "#story-view", "#letter-view", "#flight-view", "#home-view"]) $(v).hidden = v !== id;
}
function openFlight() {
  clearLetterTimers();
  stopClock();
  finishTurn();
  setMode("flight");
  showOnly("#flight-view");
  $("#flight-paused").hidden = true;
  $("#route-plane").style.left = "0%";
  $("#lantern-count").textContent = tally();
  $("#flight-intro").hidden = false;
  $("#flight-view").scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
  requestAnimationFrame(() => flight.preview());
  $("#takeoff").focus({ preventScroll: true });
}
function takeOff() {
  $("#flight-intro").hidden = true;
  flight.start();
  $("#flight-canvas").focus({ preventScroll: true });
}
const activeGame = () => flight;
function toggleFlightPause(force) {
  if (!flight.running) return;
  const v = typeof force === "boolean" ? force : !flight.paused;
  flight.setPaused(v);
  $("#flight-paused").hidden = !v;
  $("#flight-pause").textContent = v ? "▷" : "Ⅱ";
}
let portrait = null;
function goHome(result) {
  flight.stop();
  setMode("home");
  showOnly("#home-view");
  passport.reset();
  const { bumps = 0 } = result || {};
  const ride = result == null
    ? "Bỏ qua đồ ăn sân bay, về thẳng nhà luôn."
    : bumps === 0
      ? "Không xóc một lần nào. Mẹ ngủ suốt cả chuyến."
      : bumps <= 3
        ? "Xóc vài lần, nên Mẹ nắm tay cả nhà."
        : "Chuyến bay hơi xóc, nhưng cả nhà đều về đến nơi an toàn.";
  $("#home-result").textContent = ride;
  portrait ||= createPortrait($("#portrait"), "photos/family-portrait.jpg", { reduced: () => reduced });
  portrait.replayIntro?.();
  renderVouchers(result?.got);
  $("#home-view").scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
  $("#home-title").setAttribute("tabindex", "-1");
  $("#home-title").focus({ preventScroll: true });
}

function replay() {
  flight.stop();
  if (live3D) stage3d.release();
  live3D = false;
  passport.reset();
  clearTimeout(openTimer);
  clearLetterTimers();
  stopClock();
  finishTurn();
  anims.forEach((a) => a.cancel());
  anims = [];
  pages.forEach(clearPage);
  setMode("cover");
  Object.assign(state, { index: 0, elapsed: 0, paused: false });
  $("#cover-view").classList.remove("opening");
  showOnly("#cover-view");
  $("#letter-text").innerHTML = "";
  updateControls();
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  $("#open-book").focus({ preventScroll: true });
}

// ─── Input ───────────────────────────────────────────────────────────────────
const next = () => (state.index === LAST ? openLetter() : go(state.index + 1));
const prev = () => state.index > 0 && go(state.index - 1);
$("#open-book").addEventListener("click", openBook);
$("#prev").addEventListener("click", prev);
$("#next").addEventListener("click", next);
$("#play").addEventListener("click", () => togglePause());
$("#replay").addEventListener("click", replay);
$("#letter-replay").addEventListener("click", replay);
$("#to-letter").addEventListener("click", openLetter);
$("#sis-envelope").addEventListener("click", (e) => {
  e.stopPropagation();
  openLetter();
});
$("#show-letter").addEventListener("click", showFullLetter);
$("#fly-home").addEventListener("click", openFlight);
$("#to-game").addEventListener("click", openFlight);
$("#takeoff").addEventListener("click", takeOff);
$("#flight-pause").addEventListener("click", () => toggleFlightPause());
$("#flight-paused").addEventListener("click", () => toggleFlightPause(false));
$("#flight-skip").addEventListener("click", () => goHome(null));
$("#home-replay").addEventListener("click", replay);
$("#photo-close").addEventListener("click", closePhoto);
$("#tiff-close").addEventListener("click", closeTiff);
$("#tiff-view").addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    e.stopPropagation();
    closeTiff();
  }
});
$("#tiff-view").addEventListener("click", (e) => e.target === e.currentTarget && closeTiff());
$("#tiff-form").addEventListener("submit", (e) => {
  e.preventDefault();
  askTiff($("#tiff-input").value);
  $("#tiff-input").value = "";
});
$("#tiff-chips").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) askTiff(b.textContent);
});
$("#photo-view").addEventListener("click", (e) => e.target === e.currentTarget && closePhoto());
$("#stage").addEventListener("click", (e) => {
  if (e.target.closest(".hold-go")) {
    e.stopPropagation();
    togglePause(false);
    return;
  }
  if (e.target.closest(".hold-tiff")) {
    e.stopPropagation();
    openTiff();
    return;
  }
  if (e.target.closest(".tiff-open")) {
    e.stopPropagation();
    openTiff();
    return;
  }
  if (e.target.closest("button")) return;
  const memory = e.target.closest(".memory");
  if (memory) {
    openPhoto(memory.dataset.src, memory.dataset.caption);
    return;
  }
  if (live3D) {
    const res = stage3d.tap(e.clientX, e.clientY);
    if (res) {
      showRhinoCount(res);
      return;
    }
  }
  if (state.mode === "story" && !state.holding) togglePause();
});
steps.forEach((step, i) => step.addEventListener("click", () => go(i)));
document.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const onButton = e.target.closest?.("button");
  if (!$("#tiff-view").hidden) {
    if (e.key === "Escape") closeTiff();
    return;
  }
  if (!$("#photo-view").hidden) {
    if (e.key === "Escape") closePhoto();
    return;
  }
  const memory = e.target.closest?.(".memory");
  if (memory && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    openPhoto(memory.dataset.src, memory.dataset.caption);
    return;
  }
  if (state.mode === "flight") {
    if (e.key === "Enter" && !$("#flight-intro").hidden && !onButton) takeOff();
    else if ((e.key.toLowerCase() === "p" || e.key === "Escape" || e.key === " ") && flight.running) {
      e.preventDefault();
      toggleFlightPause();
    }
    return;
  }
  if (e.key === "ArrowRight" && (state.mode === "story" || state.mode === "end")) {
    e.preventDefault();
    next();
  } else if (e.key === "ArrowLeft" && (state.mode === "story" || state.mode === "end")) {
    e.preventDefault();
    prev();
  } else if (e.key === " " && !onButton && state.mode === "story") {
    e.preventDefault();
    togglePause();
  } else if (e.key === "Enter" && !onButton && state.mode === "end") {
    e.preventDefault();
    openLetter();
  } else if (e.key === "Enter" && !onButton && state.mode === "cover") {
    openBook();
  }
});
// A hidden tab should never skip a meaningful moment.
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state.mode === "story" && !state.paused) togglePause(true);
  if (document.hidden && state.mode === "flight" && activeGame().running) toggleFlightPause(true);
});
reducedQuery.addEventListener("change", (e) => {
  reduced = e.matches;
  if (state.mode === "story" || state.mode === "end" || state.mode === "opening") go(state.index, { direction: 0 });
  else if (state.mode === "letter" && reduced) showFullLetter();
  updateControls();
});
setMode("cover");
updateControls();

// Development-only hook for checking frames; stripped from production builds.
if (import.meta.env.DEV) {
  window.__story = {
    state,
    flight,
    openFlight,
    voucherSplit,
    goHome,
    go,
    at(ch, seconds) {
      go(ch, { direction: 0 });
      finishTurn();
      togglePause(true);
      state.elapsed = seconds * 1000;
      seek(seconds);
    },
  };
}
