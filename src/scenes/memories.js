import { layer } from "./shared.js";

// Real photos, taped into each chapter of the notebook. They sit on their own
// top layer so they never block the drawings, and a tap opens them full size.
const src = (name) => `/photos/${name}`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const polaroid = (file, x, y, w, h, rot, caption) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><g class="memory" tabindex="0" role="button" aria-label="Mở ảnh: ${esc(caption)}" data-src="${src(file)}" data-caption="${esc(caption)}">
    <rect x="-7" y="-7" width="${w + 14}" height="${h + 36}" fill="#fffdf6" stroke="#e7dccb" filter="url(#softShadow)"/>
    <image href="${src(file)}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>
    <text class="hand graphite" x="${w / 2}" y="${h + 21}" font-size="14" text-anchor="middle">${esc(caption)}</text>
    <rect x="${w / 2 - 24}" y="-14" width="48" height="15" fill="#d8c9a48c" transform="rotate(-5 ${w / 2} -7)"/>
  </g></g>`;

let clip = 0;
const sticker = (file, cx, cy, r, caption, tilt = 0) => {
  const id = `mem-clip-${++clip}`;
  return `<g transform="translate(${cx} ${cy}) rotate(${tilt})"><g class="memory" tabindex="0" role="button" aria-label="Mở ảnh: ${esc(caption)}" data-src="${src(file)}" data-caption="${esc(caption)}">
    <clipPath id="${id}"><circle r="${r}"/></clipPath>
    <circle r="${r + 5}" fill="#fffdf6" stroke="#e7dccb" filter="url(#softShadow)"/>
    <image href="${src(file)}" x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/>
    <text class="hand graphite" y="${r + 19}" font-size="14" text-anchor="middle">${esc(caption)}</text>
  </g></g>`;
};

const appear = (t, stagger = 0.35) => [
  ".memory",
  [
    [t, { opacity: 0, transform: "translateY(-16px) rotate(-7deg) scale(1.1)", ease: "cubic-bezier(.2,.8,.3,1.15)" }],
    [t + 0.7, { opacity: 1, transform: "translateY(0px) rotate(0deg) scale(1)" }],
  ],
  { stagger },
];

// One entry per chapter, in story order.
export const MEMORIES = [
  {
    html: () => polaroid("lhp-friends-dinner.jpg", 676, 222, 132, 94, 6, "anh em chân gà mãi đỉnh") + sticker("places/hs-friends.jpg", 818, 62, 34, "LHP ♡", -5),
    tracks: [appear(6.3)],
  },
  {
    html: () => polaroid("tcu-stadium-friends.jpg", 640, 24, 120, 88, 5, "nắng bể cái đầu") + polaroid("tcu-mirror.jpg", 800, 150, 74, 102, -6, "có cười quá ko"),
    tracks: [appear(10.5, 0.4)],
  },
  {
    html: () => polaroid("madrid-friends.jpg", 640, 26, 126, 96, -4, "hội Madrid") + sticker("madrid-almudena.jpg", 818, 70, 36, "nhà thờ Almudena", 6),
    tracks: [appear(7.1)],
  },
  { html: () => sticker("places/south-africa.jpg", 330, 72, 38, "Nam Phi", -4), tracks: [appear(12.1)] },
  { html: () => sticker("places/florida.jpg", 214, 74, 34, "ghế cạnh cửa sổ", -6) + sticker("places/chicago.jpg", 300, 104, 30, "", 5), tracks: [appear(2.4)] },
  {
    html: () => polaroid("neeley-graduation.jpg", 188, 32, 92, 124, -5, "Neeley, khoá ’26") + polaroid("mom-grad-sign.jpg", 714, 36, 92, 124, 6, "fan cứng nhất của em"),
    tracks: [appear(11.4, 0.4)],
  },
  { html: () => "", tracks: [] },
];

export const memoryLayer = (i) => layer(MEMORIES[i].html(), "l-memories");
