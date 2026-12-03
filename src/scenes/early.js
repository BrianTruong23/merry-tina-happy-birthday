import { layer, text, plane, sheet, scarf, seeded } from "./shared.js";

const FRONT = "#fffaf0";
const BACK = "#ece1cb";
// Reflections across each crease. scaleY(-1) is the folded state.
const foldL = (s) => `rotate(-45deg) scaleY(${s}) rotate(45deg)`;
const foldR = (s) => `rotate(45deg) scaleY(${s}) rotate(-45deg)`;
const foldC = (s) => `rotate(72.38deg) scaleY(${s}) rotate(-72.38deg)`;
export const flapTracks = (a, b, c, reverse = false, cFront = FRONT) => {
  const seq = (t0, t1, fn) => {
    const keys = [
      [t0, { transform: fn(1), fill: FRONT, ease: "ease-in-out" }],
      [t0 + (t1 - t0) / 2 - 0.005, { fill: FRONT }],
      [t0 + (t1 - t0) / 2 + 0.005, { fill: BACK }],
      [t1, { transform: fn(-1), fill: BACK }],
    ];
    if (!reverse) return keys;
    return keys.map(([t], i) => [t, { ...keys[keys.length - 1 - i][1], ease: "ease-in-out" }]);
  };
  return [
    [".flap-l", seq(...a, foldL)],
    [".flap-r", seq(...b, foldR)],
    // The wrong fold hesitates, the way a ninth-grader presses a crease she isn't sure of.
    [".flap-c", reverse
      ? [
          [c[0], { transform: foldC(-1), fill: BACK, ease: "cubic-bezier(.5,0,.6,1)" }],
          [c[0] + 0.35, { transform: foldC(-0.82), fill: BACK }],
          [c[0] + 0.55, { transform: foldC(-0.86), fill: BACK, ease: "ease-in-out" }],
          [c[1] - 0.25, { transform: foldC(-0.02), fill: BACK }],
          [c[1] - 0.24, { transform: foldC(0.02), fill: cFront, ease: "cubic-bezier(.2,.8,.3,1.3)" }],
          [c[1], { transform: foldC(1), fill: cFront }],
        ]
      : [
          [c[0], { transform: foldC(1), fill: cFront, ease: "ease-in" }],
          [c[0] + 0.42, { transform: foldC(0.02), fill: cFront }],
          [c[0] + 0.43, { transform: foldC(-0.02), fill: BACK, ease: "cubic-bezier(.2,.8,.3,1.2)" }],
          [c[1], { transform: foldC(-1), fill: BACK }],
        ],
      { origin: "33.3% 50%" }],
  ];
};

const lhpBuilding = `<g transform="translate(372 30) scale(.68)"><g class="lhp"><path d="M535 322V153l125-67 128 67v169" fill="#e8dfcd" stroke="#887b69" stroke-width="2.4"/><path d="M516 159 660 76 807 159" fill="none" stroke="#887b69" stroke-width="3.5"/><path d="M600 320V222q60-61 120 0v98" fill="#f9f2df" stroke="#887b69" stroke-width="2"/><path d="M603 247h112m-88-23v98m24-109v109m26-110v110m24-94v94" stroke="#887b69"/><path d="M538 180h244" stroke="#887b69"/>${text(569, 177, "LÊ HỒNG PHONG", "building-name", 19)}<path d="M510 322V236h-53v86m330 0v-86h53v86" fill="#e8dfcd" stroke="#887b69"/></g></g>`;

const pencil = `<g class="pencil1"><path d="M0 0 3-11 11-6Z" fill="#ead6b4" stroke="#7d6a52" stroke-width=".9"/><path d="M0 0 1.5-5 4.6-3Z" fill="#4c4640"/><path d="M3-11 103-72 111-67 11-6Z" fill="#e2b75a" stroke="#8b765a"/><path d="M103-72 111-67 119-72 111-77Z" fill="#c9c3b4" stroke="#8b765a"/><path d="M111-77 119-72 127-77 119-82Z" fill="#e7a29a" stroke="#8b765a"/></g>`;

export const ch1 = {
  duration: 14000,
  still: 11.3,
  html: () =>
    layer(`
    <g class="desk1">
      ${scarf(705, 342, -8, 0.9)}
      <g transform="rotate(-6 272 205)">
        <rect x="165" y="76" width="215" height="252" fill="#fffcf3" stroke="#cbbda6" filter="url(#softShadow)"/>
        <circle cx="194" cy="107" r="12" fill="none" stroke="#9a6b4f"/><path d="M187 111l7-10 7 10z" fill="#9a6b4f"/>
        ${text(214, 104, "LÊ HỒNG PHONG", "small-label", 11)}${text(214, 117, "TRƯỜNG THPT CHUYÊN", "small-label", 6.5)}
        <path d="M187 143h170M187 156h140M187 169h158" stroke="#d2c8b7"/>
        ${text(187, 216, "Trúng tuyển.", "serif ink-dark", 33)}
        <path d="M187 240h160M187 253h112M187 266h140" stroke="#d2c8b7"/>
        ${text(258, 306, "— Phòng Tuyển sinh", "hand faint", 15)}
      </g>
      ${lhpBuilding}
      ${text(812, 66, "nơi mọi thứ bắt đầu", "hand faint began", 19)}
      <g class="eraser-move"><g transform="translate(626 300)"><g class="eraser-spin"><rect x="-17" y="-9" width="34" height="18" rx="4" fill="#eaa9a2" stroke="#a7716b"/><rect x="6" y="-9" width="11" height="18" rx="3" fill="#86a7c8" stroke="#6d89a6"/></g></g></g>
      <g transform="translate(430 120) scale(1.3)">${sheet({ guide: true })}<g class="sheet-flat"><rect width="140" height="170" fill="#fffaf0" stroke="#b7a993" stroke-width="1.2"/><path d="M8 96H132M8 118H132M8 140H132" stroke="#bfcdd2" stroke-width=".8" opacity=".8"/><text class="hand graphite gotin" x="10" y="113" font-size="25" transform="rotate(-4 50 105)">Em đậu rồi!</text></g></g>
      <g stroke="#6f665c" stroke-width="2.2" stroke-linecap="round" fill="none">
        <path class="joy" d="M433 236l-11-11"/><path class="joy" d="M497 220v-15"/><path class="joy" d="M566 232l12-12"/><path class="joy" d="M576 264l16 2"/>
        <path class="joy" d="M598 222l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#6f665c" stroke-width="1"/>
      </g>
    </g>
    ${pencil}
    <g transform="translate(521 228)"><g class="p1">${plane()}</g></g>`),
  tracks: [
    [".gotin", [[3.05, { clipPath: "inset(-12px 100% -12px -4px)", ease: "cubic-bezier(.2,.75,.3,1)" }], [3.55, { clipPath: "inset(-12px -6px -12px -4px)" }]]],
    [".pencil1", [
      [0, { transform: "translate(690px,205px) rotate(20deg)" }],
      [3.0, { transform: "translate(690px,205px) rotate(20deg)", ease: "cubic-bezier(.5,0,.2,1)" }],
      [3.08, { transform: "translate(442px,266px) rotate(0deg)", ease: "cubic-bezier(.2,.75,.3,1)" }],
      [3.55, { transform: "translate(556px,256px) rotate(-6deg)", ease: "cubic-bezier(.3,0,.6,1)" }],
      [4.1, { transform: "translate(660px,170px) rotate(150deg)", ease: "cubic-bezier(.4,0,.6,1)" }],
      [4.7, { transform: "translate(470px,372px) rotate(196deg)", ease: "cubic-bezier(.3,1.6,.5,1)" }],
      [5.0, { transform: "translate(474px,373px) rotate(190deg)" }],
    ], { box: "view-box", origin: "0px 0px" }],
    [".desk1", [
      [3.48, { transform: "translate(0px,0px) rotate(0deg)" }],
      [3.58, { transform: "translate(1px,-6px) rotate(-.35deg)", ease: "ease-in" }],
      [3.7, { transform: "translate(-1px,2px) rotate(.18deg)" }],
      [3.92, { transform: "translate(0px,0px) rotate(0deg)" }],
    ], { origin: "50% 90%" }],
    [".eraser-move", [[3.62, { transform: "translateX(0px)", ease: "cubic-bezier(.15,.6,.3,1)" }], [6.6, { transform: "translateX(250px)" }]]],
    [".eraser-spin", [[3.62, { transform: "rotate(0deg)", ease: "cubic-bezier(.15,.6,.3,1)" }], [6.6, { transform: "rotate(900deg)" }]]],
    [".joy", [
      [3.55, { opacity: 0, transform: "scale(.2)", ease: "cubic-bezier(.2,.9,.3,1.4)" }],
      [3.85, { opacity: 1, transform: "scale(1)" }],
      [5.2, { opacity: 1, transform: "scale(1)" }],
      [5.9, { opacity: 0, transform: "scale(1.1)" }],
    ], { stagger: 0.04 }],
    [".lhp", [
      [4.9, { opacity: 0, transform: "scaleY(.02) skewX(-10deg)", ease: "cubic-bezier(.2,.9,.3,1.18)" }],
      [5.0, { opacity: 1 }],
      [6.1, { opacity: 1, transform: "scaleY(1) skewX(0deg)" }],
    ], { origin: "50% 100%" }],
    [".began", [[5.8, { opacity: 0 }], [6.6, { opacity: 1 }]]],
    [".sheet-flat", [[6.85, { opacity: 1 }], [7.15, { opacity: 0 }]]],
    ...flapTracks([7.0, 7.6], [7.75, 8.35], [9.05, 9.85]),
    [".fold-guide", [[8.5, { opacity: 0 }], [8.8, { opacity: 1 }], [9.9, { opacity: 1 }], [10.2, { opacity: 0 }]]],
    [".sheet-body", [
      [10.05, { transform: "scaleX(1)", opacity: 1, ease: "cubic-bezier(.6,0,.4,1)" }],
      [10.45, { transform: "scaleX(.06)", opacity: 1 }],
      [10.55, { transform: "scaleX(.04)", opacity: 0 }],
    ]],
    [".p1", [
      [10.35, { transform: "translate(0px,0px) rotate(0deg) scale(.3)", opacity: 0, ease: "cubic-bezier(.2,.9,.3,1.25)" }],
      [10.8, { transform: "translate(0px,0px) rotate(-4deg) scale(1.5)", opacity: 1 }],
      [11.8, { transform: "translate(0px,0px) rotate(-4deg) scale(1.5)", opacity: 1, ease: "cubic-bezier(.45,0,.55,1)" }],
      [12.3, { transform: "translate(40px,-46px) rotate(-18deg) scale(1.45)", opacity: 1, ease: "linear" }],
      [13.1, { transform: "translate(260px,-82px) rotate(-4deg) scale(1.35)", opacity: 1, ease: "cubic-bezier(.4,0,1,1)" }],
      [13.95, { transform: "translate(620px,-190px) rotate(-16deg) scale(1.2)", opacity: 1 }],
    ]],
    [".p1 .pp-crook", [[10.6, { transform: "rotate(-34deg)" }], [10.95, { transform: "rotate(9deg)", ease: "ease-out" }], [11.25, { transform: "rotate(0deg)" }]], { origin: "74% 67%" }],
  ],
};

// ─── Chapter two: purple ink wicks through a paper campus ────────────────────
const INK_R = 780;
const blob = (() => {
  const pts = [];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r = INK_R * (1 + 0.06 * Math.sin(5 * a + 1) + 0.04 * Math.sin(11 * a + 2) + 0.025 * Math.sin(23 * a));
    pts.push(`${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`);
  }
  const rnd = seeded(7);
  let hairs = "";
  for (let i = 0; i < 90; i++) {
    const a = rnd() * Math.PI * 2;
    const r0 = INK_R * (0.93 + rnd() * 0.05);
    const r1 = r0 + INK_R * (0.04 + rnd() * 0.07);
    const bend = (rnd() - 0.5) * 0.05;
    hairs += `M${(Math.cos(a) * r0).toFixed(1)} ${(Math.sin(a) * r0).toFixed(1)}L${(Math.cos(a + bend) * r1).toFixed(1)} ${(Math.sin(a + bend) * r1).toFixed(1)}`;
  }
  return `<path d="M${pts.join("L")}Z" fill="url(#inkGrad)"/><path d="${hairs}" stroke="#8e6aa6" stroke-width="2.2" opacity=".45" fill="none"/>`;
})();
const fibres = (() => {
  const rnd = seeded(3);
  let d = "";
  for (let i = 0; i < 170; i++) {
    const x = rnd() * 1000, y = rnd() * 390, a = rnd() * Math.PI, l = 6 + rnd() * 14;
    d += `M${x.toFixed(0)} ${y.toFixed(0)}l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}`;
  }
  return `<path d="${d}" stroke="#bfae96" stroke-width=".7" opacity=".55" fill="none"/>`;
})();
const campus = (flat) => {
  const wall = flat ? "none" : "#efe2d8", roof = flat ? "none" : "#7b5a92", win = flat ? "none" : "#bba7cc";
  const st = flat ? `stroke="#9d8aae" stroke-width="1.6"` : `stroke="#7e6488" stroke-width="1.6"`;
  const cls = flat ? "flat-b" : "bld";
  return `
  <g class="${cls}"><path d="M262 330V262h88v68Z" fill="${wall}" ${st}/><path d="M252 264l54-30 54 30z" fill="${roof}" ${st}/><path d="M276 280h16v22h-16zM320 280h16v22h-16z" fill="${win}" ${st}/></g>
  <g class="${cls}"><path fill-rule="evenodd" d="M430 330V218h160v112ZM488 330v-38a22 22 0 0 1 44 0v38Z" fill="${wall}" ${st}/><path d="M484 218v-54h52v54" fill="${wall}" ${st}/><path d="M478 166q32-50 64 0z" fill="${roof}" ${st}/><path d="M510 118V96" ${st}/><path d="M510 96h16l-4 5 4 5h-16" fill="${flat ? "none" : "#9b7bb0"}" ${st}/><path d="M446 240h22v30h-22zM552 240h22v30h-22zM497 180h26v26h-26z" fill="${win}" ${st}/>${text(491, 236, "TCU", flat ? "building-name lilac" : "building-name purple", 17)}</g>
  <g class="${cls}"><path d="M644 330V240h118v90Z" fill="${wall}" ${st}/><path d="M634 242h138l-12-17H646z" fill="${roof}" ${st}/><path d="M660 258h18v24h-18zM694 258h18v24h-18zM728 258h18v24h-18zM660 294h18v24h-18zM728 294h18v24h-18z" fill="${win}" ${st}/></g>
  <g class="${cls}"><path d="M806 330V272h80v58Z" fill="${wall}" ${st}/><path d="M798 274l48-27 48 27z" fill="${roof}" ${st}/><path d="M836 298h20v32h-20z" fill="${win}" ${st}/></g>`;
};
const STAND = [1.95, 3.3, 4.5, 5.5];

export const ch2 = {
  duration: 12500,
  still: 11.6,
  html: () => `
    <div class="l-sky tcu-sky"></div>
    <div class="l-ground">${layer(`${fibres}
      <g transform="translate(190 300)"><g class="ink">${blob}</g></g>
      ${campus(true)}
      <g transform="rotate(-4 190 290)"><rect x="112" y="248" width="156" height="98" fill="#fbf6ee" stroke="#a796b5"/>${text(128, 275, "TEXAS CHRISTIAN UNIVERSITY", "small-label", 7)}${text(128, 302, "Chào mừng em!", "hand purple", 21)}<circle cx="236" cy="322" r="13" fill="#6d4a86"/><path d="M230 322h12M236 316v12" stroke="#d9c7e4" stroke-width="1.6"/></g>`)}</div>
    ${layer(`${campus(false)}
      <g transform="translate(316 356)"><g class="p2">${plane()}</g></g>`, "l-stand")}
    ${layer(text(180, 60, "cả thế giới đang chờ em.", "hand purple tcu-note", 30))}`,
  tracks: [
    [".p2", [
      [0, { transform: "translate(-430px,-230px) rotate(-14deg) scale(1.05)", ease: "cubic-bezier(.3,.55,.4,1)" }],
      [1.5, { transform: "translate(-30px,-14px) rotate(10deg) scale(1)", ease: "ease-out" }],
      [1.9, { transform: "translate(0px,0px) rotate(0deg) scale(1)" }],
    ]],
    [".p2 .pp-crook", [[1.9, { fill: "#e6dcc8" }], [2.6, { fill: "#c7abd6" }]]],
    [".ink", [[1.3, { transform: "scale(.01)", ease: "linear" }], [5.9, { transform: "scale(.92)", ease: "ease-out" }], [7.2, { transform: "scale(1)" }]], { box: "view-box", origin: "0px 0px" }],
    [".bld", (i) => [
      [STAND[i] + 0.1, { opacity: 0, transform: "scaleY(.02) skewX(-12deg)", ease: "cubic-bezier(.2,.9,.3,1.25)" }],
      [STAND[i] + 0.18, { opacity: 1 }],
      [STAND[i] + 1.0, { opacity: 1, transform: "scaleY(1) skewX(0deg)" }],
    ], { origin: "50% 100%" }],
    [".flat-b", (i) => [[STAND[i] + 0.1, { opacity: 1 }], [STAND[i] + 0.7, { opacity: 0.12 }]]],
    [".l-ground", [
      [6.4, { transform: "perspective(820px) rotateX(0deg)", ease: "cubic-bezier(.45,0,.2,1)" }],
      [10.6, { transform: "perspective(820px) rotateX(66deg)" }],
    ], { box: "border-box", origin: "50% 100%" }],
    [".l-sky", [[6.9, { opacity: 0 }], [10.2, { opacity: 1 }]]],
    [".l-stand", [
      [6.4, { transform: "scale(1)", ease: "cubic-bezier(.45,0,.2,1)" }],
      [10.8, { transform: "scale(1.5)" }],
    ], { box: "border-box", origin: "51% 84.6%" }],
    [".tcu-note", [[9.6, { opacity: 0 }], [10.8, { opacity: 1 }]]],
  ],
};

// ─── Chapter three: the same plaza, twice ────────────────────────────────────
const spainBuildings = (sketch) => {
  if (sketch) {
    const s = `stroke="#8a8174" stroke-width="1.5" fill="none" pathLength="1" class="sk-draw"`;
    return `<path ${s} d="M120 330V150h220v180"/><path ${s} d="M135 330v-40a20 20 0 0 1 40 0v40M185 330v-40a20 20 0 0 1 40 0v40M235 330v-40a20 20 0 0 1 40 0v40"/>
    <path ${s} d="M400 330V200h150v130M445 200V112h60v88M440 114q35-50 70 0"/><path ${s} d="M600 330V160h170"/>
    <path ${s} d="M610 228l18-30h150l18 30"/><path ${s} d="M470 330v-22h90v22M515 304q-20-30-40 6"/>
    <path d="M770 160h130v170" stroke="#a69d90" stroke-width="1.2" stroke-dasharray="4 7" fill="none"/><path d="M40 330h920" stroke="#9c9386" stroke-width="1.2" fill="none"/>`;
  }
  let arches = "", shutters = "";
  for (const x of [135, 185, 235, 285]) arches += `<path d="M${x} 330v-40a20 20 0 0 1 40 0v40z" fill="#b88761"/><path d="M${x + 6} 236h28v30h-28z" fill="#f4e6cf" stroke="#b08a68"/><path d="M${x + 3} 268h34" stroke="#6f5a48" stroke-width="2"/>`;
  for (const x of [618, 680, 742, 804, 858]) shutters += `<path d="M${x} 176h14v24h-14zM${x + 18} 176h14v24h-14z" fill="#6e8b6a"/><path d="M${x} 202h32" stroke="#5f4b3e" stroke-width="2"/>`;
  return `<rect width="1000" height="330" fill="url(#spainSky)"/>
    <path d="M120 330V150h220v180Z" fill="#e8c69a" stroke="#b08a68"/><path d="M112 150h236" stroke="#9c7556" stroke-width="5"/>${arches}
    <path d="M400 330V200h150v130Z" fill="#efd7b2" stroke="#b08a68"/><path d="M445 200V112h60v88Z" fill="#e5c393" stroke="#b08a68"/><path d="M440 114q35-50 70 0z" fill="#c46d4c"/><path d="M462 160a13 13 0 0 1 26 0v24h-26z" fill="#7a5a45"/><circle cx="475" cy="134" r="8" fill="#fff5e3" stroke="#9c7556"/><path d="M430 255a45 45 0 0 1 90 0v75h-90z" fill="#c49b76"/>
    <path d="M600 330V160h300v170Z" fill="#e3b78b" stroke="#b08a68"/>${shutters}<path d="M640 240h120v90H640z" fill="#c9a07c"/>
    <path d="M330 168q135 50 272 4" stroke="#7e6a58" fill="none"/>${[360, 400, 440, 480, 520, 560].map((x, i) => `<circle cx="${x}" cy="${183 + Math.sin(i / 1.6) * 9}" r="4" fill="#f6d778" class="bulb"/>`).join("")}
    <g class="awning-real"><path d="M610 228l18-30h150l18 30z" fill="#c0634a"/><path d="M650 198l-10 30M690 198l-4 30M730 198l4 30M770 198l10 30" stroke="#f5e6d1" stroke-width="12"/><path d="M610 228v10h186v-10" fill="#b4573f"/></g>
    <rect y="330" width="1000" height="60" fill="#e6d2b0"/><path d="M0 352h1000M0 372h1000M90 330l-30 60M260 330l-12 60M430 330v60M600 330l12 60M770 330l30 60" stroke="#d2bb95"/>
    <path d="M470 330v-22h90v22z" fill="#dccbb0" stroke="#a88f74"/><path class="water" d="M515 306q-20-32-42 4M515 306q20-32 42 4M515 306v-26" stroke="#8fbfd0" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g fill="#8b6d58"><path d="M660 312h30v4h-30zM672 316v14M728 312h30v4h-30zM740 316v14" stroke="#8b6d58" stroke-width="2"/></g>`;
};
const walker = (x, y, shirt, s = 1) =>
  `<g class="walker"><g transform="translate(${x} ${y}) scale(${s})"><g class="bob"><path d="M-5 0v-18M5 0v-18" stroke="#4a3f38" stroke-width="5" stroke-linecap="round"/><path d="M-11-17q-1-20 4-26h14q5 6 4 26z" fill="${shirt}"/><circle cy="-50" r="8" fill="#d8ad8a"/><path d="M-8-52q0-10 8-9 9 0 8 10-4-5-8-5t-8 4z" fill="#3e332d"/></g></g></g>`;

export const ch3 = {
  duration: 12500,
  still: 9.4,
  html: () => `
    ${layer(`${spainBuildings(false)}
      ${walker(180, 340, "#5f7f9e")}${walker(380, 346, "#c27b5b", 1.1)}${walker(840, 338, "#8e9c6a", 0.95)}${walker(560, 344, "#b0688a")}
      <g class="pigeons">${[0, 1, 2].map((i) => `<g transform="translate(${645 + i * 18} ${352 - (i % 2) * 4})"><g class="pigeon"><path d="M-7 0q2-8 10-6l4-3 2 3-3 2q0 6-8 5z" fill="#8d8b8f"/></g></g>`).join("")}</g>
      ${text(110, 64, "một chút phiêu lưu", "hand terracotta spain-note", 30)}`, "l-real")}
    ${layer(`<rect width="1000" height="390" fill="#fbf6ea"/><path d="M0 24.5H1000M0 49.5H1000M0 74.5H1000M0 99.5H1000M0 124.5H1000M0 149.5H1000M0 174.5H1000M0 199.5H1000M0 224.5H1000M0 249.5H1000M0 274.5H1000M0 299.5H1000M0 324.5H1000M0 349.5H1000M0 374.5H1000" stroke="#a3b1b2" opacity=".25"/>
      ${spainBuildings(true)}
      ${text(170, 372, "ghi chép — quảng trường, 4 giờ chiều", "hand graphite", 19)}${text(600, 372, "(vẽ tiếp sau…)", "hand faint", 17)}
      <g transform="translate(612 200)"><g class="sk-pencil"><path d="M0 0 3-11 11-6Z" fill="#ead6b4" stroke="#7d6a52"/><path d="M3-11 83-60 91-55 11-6Z" fill="#e2b75a" stroke="#8b765a"/></g></g>`, "l-sketch")}
    ${layer(`<g class="bike-move"><g transform="translate(0 334)">
      <g class="bike-real"><path d="M-74-24 -44-56 -8-56 0-24M-44-56-30-24-74-24M-30-24-8-56M-10-56-14-66h10M-44-56-46-64" stroke="#a8473b" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M-50-64h12" stroke="#3a332e" stroke-width="4" stroke-linecap="round"/>
        <g transform="translate(-74 -24)"><g class="wheel-r"><circle r="24" fill="none" stroke="#3c3a36" stroke-width="3"/><path d="M-24 0H24M0-24V24M-17-17 17 17M17-17-17 17" stroke="#3c3a36" stroke-width=".8"/></g></g>
        <path d="M-44-62q6-30 18-34l12 2-4 30z" fill="#c45f4e"/><circle cx="-20" cy="-104" r="9" fill="#d8ad8a"/><path d="M-29-108q8-12 19-2" stroke="#3e332d" stroke-width="5" fill="none"/><path d="M-22-90 -8-66M-40-62l14 26 -6 14" stroke="#4a3f38" stroke-width="5" stroke-linecap="round" fill="none"/></g>
      <g class="bike-sketch"><path d="M0-24 -10-56h-8" stroke="#8a8174" stroke-width="1.5" fill="none" stroke-dasharray="5 4"/></g>
      <g transform="translate(0 -24)"><g class="wheel-f"><circle class="rim" r="24" fill="none" stroke="#8a8174" stroke-width="2.6"/><path class="spokes" d="M-24 0H24M0-24V24M-17-17 17 17M17-17-17 17" stroke="#8a8174" stroke-width=".9"/></g></g>
    </g></g>
    <g transform="translate(792 318)"><g class="p3">${plane("", true)}</g></g>`, "l-bike")}`,
  tracks: [
    [".sk-draw", [[0.2, { strokeDasharray: "1 1", strokeDashoffset: 1, ease: "ease-in-out" }], [1.5, { strokeDasharray: "1 1", strokeDashoffset: 0 }]], { stagger: 0.42 }],
    [".sk-pencil", [[0, { transform: "translate(-160px,40px) rotate(0deg)" }], [1.2, { transform: "translate(-80px,-30px) rotate(-6deg)" }], [2.4, { transform: "translate(0px,10px) rotate(4deg)" }], [3.6, { transform: "translate(80px,-40px) rotate(-3deg)" }], [4.8, { transform: "translate(130px,20px) rotate(2deg)" }]], { box: "view-box", origin: "0px 0px" }],
    [".l-sketch", [[5.2, { opacity: 1, transform: "translateY(0px)", ease: "cubic-bezier(.5,0,.3,1)" }], [6.3, { opacity: 0, transform: "translateY(80px)" }]], { box: "border-box" }],
    [".l-real", [[5.2, { opacity: 0, transform: "scale(1.14) translateY(30px)", ease: "cubic-bezier(.3,0,.2,1)" }], [6.8, { opacity: 1, transform: "scale(1) translateY(0px)" }]], { box: "border-box", origin: "50% 100%" }],
    // One unbroken roll from the sketch into the real plaza.
    [".bike-move", [[2.0, { transform: "translateX(-90px)", ease: "linear" }], [12.5, { transform: "translateX(1140px)" }]]],
    [".wheel-f, .wheel-r", [[0, { transform: "rotate(0deg)", ease: "linear" }], [1.3, { transform: "rotate(360deg)" }]], { loop: true }],
    [".bike-real", [[5.3, { opacity: 0 }], [6.3, { opacity: 1 }]]],
    [".bike-sketch", [[5.3, { opacity: 1 }], [6.0, { opacity: 0 }]]],
    [".wheel-f .rim, .wheel-f .spokes", [[5.3, { stroke: "#8a8174" }], [6.3, { stroke: "#3c3a36" }]]],
    [".walker", (i) => [[0, { transform: "translateX(0px)", ease: "linear" }], [12.5, { transform: `translateX(${[70, -90, -60, 80][i]}px)` }]]],
    [".bob", [[0, { transform: "translateY(0px)" }], [0.28, { transform: "translateY(-2px)" }], [0.56, { transform: "translateY(0px)" }]], { loop: true }],
    [".pigeon", (i) => [[8.0 + i * 0.07, { transform: "translate(0px,0px) rotate(0deg)", ease: "cubic-bezier(.3,0,.6,1)" }], [9.6, { transform: `translate(${-40 + i * 40}px,-${150 + i * 30}px) rotate(${-20 + i * 15}deg)` }]]],
    [".bulb", [[0, { opacity: 0.55 }], [0.9, { opacity: 1 }], [1.8, { opacity: 0.55 }]], { loop: true, stagger: 0.25 }],
    [".water", [[0, { opacity: 0.6 }], [0.6, { opacity: 1 }], [1.2, { opacity: 0.6 }]], { loop: true }],
    [".spain-note", [[6.8, { opacity: 0 }], [7.8, { opacity: 1 }]]],
    [".p3", [[0, { transform: "translate(-560px,-180px) rotate(-10deg)", ease: "cubic-bezier(.3,.6,.4,1)" }], [1.7, { transform: "translate(-10px,-6px) rotate(6deg)", ease: "ease-out" }], [2.0, { transform: "translate(0px,0px) rotate(0deg)" }], [11.2, { transform: "translate(0px,0px) rotate(0deg)", ease: "cubic-bezier(.5,0,.8,.6)" }], [12.5, { transform: "translate(320px,-150px) rotate(-18deg)" }]]],
  ],
};
