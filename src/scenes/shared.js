// Shared drawing pieces for the notebook scenes.
// Every scene is drawn on a 1000 × 390 page. On phones the page is cropped to
// roughly x 160–840, so the important action stays inside that band.

export const layer = (content, cls = "") =>
  `<svg class="layer ${cls}" viewBox="0 0 1000 390" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${content}</svg>`;

export const text = (x, y, s, cls = "", size = 18, extra = "") =>
  `<text x="${x}" y="${y}" class="${cls}" font-size="${size}" ${extra}>${s}</text>`;

/*
 * The little paper plane. Its near wing was folded slightly wrong in ninth
 * grade, so the tip sticks up at an angle: that crooked tip (.pp-crook) is how
 * the viewer recognises it everywhere. `stain` adds the purple TCU ink that
 * soaked into the tip in chapter two.
 */
export const plane = (cls = "", stain = false) =>
  `<g class="pp ${cls}">
    <path class="pp-far" d="M46 0-40-18-12 2Z" fill="#fffaf0" stroke="#6c5b54" stroke-width="1.4" stroke-linejoin="round"/>
    <path class="pp-keel" d="M46 0-12 2-21 13Z" fill="#e3d9c6" stroke="#6c5b54" stroke-width="1.2" stroke-linejoin="round"/>
    <path class="pp-near" d="M46 0-14 3-34 19Z" fill="#f7f0e2" stroke="#6c5b54" stroke-width="1.4" stroke-linejoin="round"/>
    <path class="pp-crook${stain ? " stained" : ""}" d="M-24 11-34 19-43 7Z" fill="${stain ? "#cdb5d9" : "#e6dcc8"}" stroke="#6c5b54" stroke-width="1.3" stroke-linejoin="round"/>
  </g>`;

/*
 * The ninth-grade sheet that becomes the plane, drawn 140 × 170.
 * Creases: the centre fold, two corner folds, and one fold that was meant to
 * follow the dotted guide (70,0)-(118,170) but landed on (70,0)-(124,170).
 * Chapter one folds it; chapter seven opens it along the same lines.
 */
export const CREASE_WRONG = "M70 0 124 170";
export const sheet = ({ cls = "", sis = false, stain = false, guide = false } = {}) =>
  `<g class="sheet ${cls}">
    <g class="sheet-body">
      <path class="sheet-base" d="M70 0 140 70H92.2L124 170H0V70Z" fill="#fffaf0" stroke="#b7a993" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M8 96H100M8 118H106M8 140H113" stroke="#bfcdd2" stroke-width=".8" opacity=".8"/>
      <path class="sheet-creases" d="M70 0V170M70 0 0 70M70 0 140 70M70 0 124 170" stroke="#cbbca2" stroke-width=".9" fill="none"/>
      <text class="hand graphite gotin" x="10" y="113" font-size="25" transform="rotate(-4 50 105)">Em đậu rồi!</text>
      ${sis ? `<text class="hand sis-ink sis-note" x="17" y="153" font-size="18.5" transform="rotate(-3 60 150)">Em làm được rồi!</text>` : ""}
      ${guide ? `<path class="fold-guide" d="M70 0 118 170" stroke="#8d8273" stroke-width="1" stroke-dasharray="2 4" fill="none"/>` : ""}
      <path class="flap flap-l" d="M0 0H70L0 70Z" fill="#fffaf0" stroke="#b7a993" stroke-width="1.1" stroke-linejoin="round"/>
      <path class="flap flap-r" d="M70 0H140V70Z" fill="#fffaf0" stroke="#b7a993" stroke-width="1.1" stroke-linejoin="round"/>
      <path class="flap flap-c" d="M92.2 70H140V170H124Z" fill="${stain ? "#f3ebf1" : "#fffaf0"}" stroke="#b7a993" stroke-width="1.1" stroke-linejoin="round"/>
    </g>
  </g>`;

// Her: long dark hair and, more often than not, the bright blue scarf.
export const girl = (x, y, { top = "#efe5d4", s = 1, cls = "", scarf = true, look = "" } = {}) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="girl ${cls}">
    <path d="M-17-93q-5 36 1 50h32q6-14 1-50z" fill="#2c2522"/>
    <path d="M-8 0v-34M8 0v-34" stroke="#4b4039" stroke-width="7" stroke-linecap="round"/>
    <path d="M-21-36q-2-31 6-41h30q8 10 6 41z" fill="${top}" stroke="#7d6e60" stroke-width="1.2"/>
    <g class="girl-head ${look}">
      <circle cy="-91" r="15" fill="#e8c2a1"/>
      <circle cx="-5" cy="-91" r="1.5" fill="#3a302b"/><circle cx="5" cy="-91" r="1.5" fill="#3a302b"/>
      <path d="M-4-84q4 3 8 0" stroke="#9b5e57" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <path d="M-17-92q0-23 17-21 19-1 17 23-7-13-17-13t-17 11z" fill="#2c2522"/>
    </g>
    ${scarf ? `<path class="scarf" d="M-16-77q16 10 32 0l-1 8q-15 9-30 0z" fill="#2f57a8"/><path class="scarf" d="M5-73l7 27-8 2-5-27z" fill="#26498f"/><path d="M5-47h8M5-45h8" stroke="#6f8fd0" stroke-width=".8"/>` : ""}
  </g></g>`;

// The blue scarf on its own, draped over something nearby.
export const scarf = (x, y, r = 0, s = 1) =>
  `<g class="loose-scarf" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 8C30-4 62 22 96 6c10 6 12 14 8 22C70 44 36 18 2 30-4 22-4 14 0 8Z" fill="#2f57a8"/><path d="M10 16c26-6 52 16 86 2" stroke="#5b7fc6" stroke-width="1.3" fill="none"/><path d="M84 16c18 10 34 6 50 16l-6 12c-16-8-34-4-50-16Z" fill="#26498f"/><path d="M130 34l8 6M127 39l6 8M123 42l4 8" stroke="#2f57a8" stroke-width="2" stroke-linecap="round"/></g>`;

export const ground = (y = 330, color = "#b7a998") =>
  `<path d="M40 ${y}Q480 ${y - 9} 960 ${y}" stroke="${color}" fill="none" stroke-width="1.2"/>`;

/*
 * choreograph(root, tracks) turns a list of tracks into paused Web Animations.
 * A track is [selector, keys, options]. keys are [seconds, style] pairs on the
 * chapter's own clock; `ease` inside a style sets the easing of the segment
 * that follows it. The story engine owns time: it seeks every animation to the
 * chapter clock, so pausing, page turns, chapter jumps and reduced-motion
 * stills all come from the same timeline.
 */
export function choreograph(root, tracks) {
  const anims = [];
  for (const [selector, keys, o = {}] of tracks) {
    root.querySelectorAll(selector).forEach((el, i) => {
      const k = typeof keys === "function" ? keys(i, el) : keys;
      if (!k) return;
      if (o.box || o.origin || k.some(([, s]) => "transform" in s)) {
        el.style.transformBox = o.box || "fill-box";
        el.style.transformOrigin = o.origin || "50% 50%";
      }
      const t0 = k[0][0];
      const t1 = k[k.length - 1][0];
      const span = Math.max(t1 - t0, 0.001);
      const frames = k.map(([t, style]) => {
        const { ease, ...rest } = style;
        return { ...rest, offset: (t - t0) / span, easing: ease || o.ease || "ease-in-out" };
      });
      const a = el.animate(frames, {
        delay: (t0 + (o.stagger || 0) * i) * 1000,
        duration: span * 1000,
        fill: "both",
        iterations: o.loop ? Infinity : 1,
      });
      a.pause();
      anims.push(a);
    });
  }
  return anims;
}

// Deterministic randomness keeps each scene identical on every replay.
export const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
