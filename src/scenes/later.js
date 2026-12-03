import { layer, text, plane, sheet, scarf, girl, seeded } from "./shared.js";
import { flapTracks } from "./early.js";

// ─── Chapter four: South Africa, and one line that lets a rhino stand ────────
const RHINO = "M206 56C212 38 196 24 170 22C148 18 118 18 96 22C80 24 68 28 60 34C48 34 32 40 24 48L10 34L18 56C10 60 8 68 14 72C22 76 36 74 48 72L56 78L56 100L70 100L72 82C92 86 140 86 160 82L162 100L176 100L178 80C192 76 200 68 206 56Z";
const rhinoLines = (stroke) =>
  `<path d="${RHINO}" fill="none" stroke="${stroke}" stroke-width="1.7" stroke-linejoin="round"/><path d="M34 40 30 29 41 38M62 32 60 18 70 28M74 40q6 20 0 38M150 28q6 24 0 50" fill="none" stroke="${stroke}" stroke-width="1.3"/><circle cx="40" cy="52" r="2" fill="${stroke}"/>`;
const realRhino = `<g class="rh-breathe">
  <path class="rh-tail" d="M205 58q11 8 6 22" stroke="#6d655d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="${RHINO}" fill="#a39d93" stroke="#6d655d" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M74 40q6 20 0 38M150 28q6 24 0 50M100 26q30-6 60 0" fill="none" stroke="#8b847a" stroke-width="1.4"/>
  <path d="M24 48 10 34 18 56Z" fill="#ece2d2" stroke="#6d655d"/><path d="M34 40 30 29 41 38Z" fill="#ece2d2" stroke="#6d655d"/>
  <path class="rh-ear" d="M62 33 60 18 71 28Z" fill="#a39d93" stroke="#6d655d"/>
  <circle cx="40" cy="52" r="2.3" fill="#2f2a26"/><path d="M64 100h8M168 100h8" stroke="#6d655d" stroke-width="2"/>
</g>`;
const ranger = (x, y) =>
  `<g transform="translate(${x} ${y})"><g class="ranger">
    <path d="M-8 0v-34M8 0v-34" stroke="#5b5243" stroke-width="7" stroke-linecap="round"/>
    <path d="M-21-36q-2-31 6-41h30q8 10 6 41z" fill="#9a9668" stroke="#6f6a4c" stroke-width="1.2"/><path d="M-6-77v22M6-77v22" stroke="#7f7b55"/>
    <circle cy="-91" r="15" fill="#8a5c3c"/><circle cx="-5" cy="-91" r="1.5" fill="#2a1e17"/><circle cx="5" cy="-91" r="1.5" fill="#2a1e17"/><path d="M-4-84q4 3 8 0" stroke="#4d2c22" stroke-width="1.3" fill="none"/>
    <path d="M-26-101h52l-8-4q-2-14-18-14t-18 14z" fill="#b6a879" stroke="#7a6f4c"/>
    <path class="ranger-arm" d="M16-70q22 10 38 6" stroke="#9a9668" stroke-width="8" stroke-linecap="round" fill="none"/>
  </g></g>`;

export const ch4 = {
  duration: 15000,
  still: 12.9,
  html: () =>
    layer(`<rect width="1000" height="290" fill="url(#saSky)"/><circle cx="830" cy="96" r="34" fill="#f3c46e" opacity=".85"/>
    <path d="M0 262q120-26 240-8t260-14 250 10 250-12V290H0z" fill="#d9c08e" opacity=".7"/>
    <rect y="288" width="1000" height="102" fill="#e8d09f"/><path d="M0 290h1000" stroke="#b59b6a"/>
    <g fill="none" stroke="#b39556" stroke-width="1.4">${[60, 210, 330, 690, 880, 940].map((x) => `<path d="M${x} 330l4-12 3 12 5-15 2 15"/>`).join("")}</g>
    <g transform="translate(120 290)"><path d="M0 0q-4-40 6-70M6-70q-20-10-36-24M6-70q18-12 34-28" stroke="#6b5a45" stroke-width="5" fill="none"/><ellipse cx="2" cy="-100" rx="86" ry="18" fill="#7d8c58"/><ellipse cx="-20" cy="-112" rx="44" ry="11" fill="#8d9b66"/></g>
    ${ranger(255, 352)}${text(214, 226, "?", "hand graphite huh", 34)}
    <g class="rh-turn"><g class="rh-paper">
      <rect x="370" y="196" width="260" height="94" fill="#fffaf0" stroke="#b7a993"/>
      <g transform="translate(380 192) scale(1 .96)">${rhinoLines("#6f665c")}</g>
      <g class="rh-bottom"><rect class="rh-back" x="370" y="290" width="260" height="94" fill="#fffaf0" stroke="#b7a993"/><g transform="translate(380 388) scale(1 -.96)">${rhinoLines("#6f665c")}</g></g>
      <path class="her-line" d="M372 290H628" stroke="#2f57a8" stroke-width="2.4" stroke-dasharray="9 6"/>
    </g></g>
    <g class="rh-real"><g transform="translate(380 192) scale(1 .96)">${realRhino}</g></g>
    <g transform="translate(450 205)"><g class="bird"><path d="M-8 0q4-9 13-6l5-4 2 4-4 2q0 6-9 6z" fill="#7a5b3f"/><path d="M11-10l5 1" stroke="#d6482f" stroke-width="2"/></g></g>
    <g class="sa-pencil"><path d="M0 0 3-11 11-6Z" fill="#ead6b4" stroke="#7d6a52"/><path d="M3-11 63-48 71-43 11-6Z" fill="#2f57a8" stroke="#24447f"/></g>
    <g class="sa-her">${girl(760, 322, { top: "#e9dcc4" })}
      <g transform="translate(760 322)"><path d="M-14-70q-14 2-22 10" stroke="#e9dcc4" stroke-width="8" stroke-linecap="round" fill="none"/>
        <g class="syr"><g transform="translate(-74 -60)"><rect x="-6" y="-6" width="34" height="12" rx="3" fill="#f4f7f8" stroke="#7d8d96"/><rect class="vit" x="-4" y="-4" width="26" height="8" fill="#f0a64b"/><path d="M-6 0h-12" stroke="#7d8d96" stroke-width="1.6"/><g class="plunger"><path d="M28 0h14M42-6v12" stroke="#7d8d96" stroke-width="2.4"/></g>${text(2, 16, "VIT", "small-label", 7)}</g></g></g>
    </g>
    <g fill="#e6a23c">${[0, 1, 2, 3, 4].map((i) => `<g transform="translate(${560 + i * 14} ${240 - (i % 2) * 14})"><path class="spark" d="M-1.5-6h3v4.5h4.5v3h-4.5v4.5h-3v-4.5h-4.5v-3h4.5z"/></g>`).join("")}</g>
    <path class="sa-heart" d="M520 160c-6-10-22-6-18 6 3 9 18 16 18 16s15-7 18-16c4-12-12-16-18-6z" fill="#c45d6a"/>
    ${text(690, 126, "vitamin đã tiêm xong!", "hand blue-ink sa-note2", 25)}
    <g transform="translate(450 84)"><g class="p4">${plane("", true)}</g></g>`),
  tracks: [
    [".rh-turn", [[1.1, { transform: "rotate(90deg)", ease: "cubic-bezier(.5,0,.25,1)" }], [2.7, { transform: "rotate(0deg)" }]], { box: "view-box", origin: "500px 290px" }],
    [".ranger-arm", [[1.0, { transform: "rotate(0deg)" }], [1.9, { transform: "rotate(-18deg)" }], [2.8, { transform: "rotate(0deg)" }], [3.2, { transform: "rotate(-10deg)" }], [3.8, { transform: "rotate(0deg)" }]], { origin: "0% 30%" }],
    // Before her line the paper only buckles. After it, the fold works.
    [".rh-bottom", [
      [3.0, { transform: "scaleY(1) skewX(0deg)", ease: "ease-out" }],
      [3.35, { transform: "scaleY(.55) skewX(9deg)" }],
      [3.6, { transform: "scaleY(.7) skewX(-6deg)", ease: "cubic-bezier(.3,1.6,.5,1)" }],
      [4.0, { transform: "scaleY(1) skewX(0deg)" }],
      [6.0, { transform: "scaleY(1) skewX(0deg)", ease: "ease-in-out" }],
      [7.2, { transform: "scaleY(-1) skewX(0deg)" }],
    ], { box: "view-box", origin: "500px 290px" }],
    [".rh-back", [[6.59, { fill: "#fffaf0" }], [6.61, { fill: "#ebe0cb" }]]],
    [".huh", [[3.3, { opacity: 0 }], [3.6, { opacity: 1 }], [4.6, { opacity: 1 }], [5.0, { opacity: 0 }]]],
    [".sa-her", [[3.7, { transform: "translateX(0px)" }], [4.4, { transform: "translateX(-44px)" }], [8.5, { transform: "translateX(-44px)" }], [9.6, { transform: "translateX(-96px)" }]]],
    [".sa-pencil", [
      [4.2, { transform: "translate(700px,250px) rotate(0deg)", opacity: 0 }],
      [4.45, { transform: "translate(372px,290px) rotate(0deg)", opacity: 1, ease: "linear" }],
      [5.35, { transform: "translate(628px,290px) rotate(0deg)", opacity: 1 }],
      [5.7, { transform: "translate(700px,240px) rotate(10deg)", opacity: 0 }],
    ], { box: "view-box", origin: "0px 0px" }],
    [".her-line", [[4.45, { clipPath: "inset(-6px 100% -6px 0px)", ease: "linear" }], [5.35, { clipPath: "inset(-6px 0% -6px 0px)" }]]],
    [".her-line", [[5.4, { strokeWidth: 2.4 }], [5.7, { strokeWidth: 4.5 }], [6.1, { strokeWidth: 2.4 }]]],
    [".rh-turn", [[7.4, { opacity: 1 }], [8.3, { opacity: 0 }]]],
    [".rh-real", [[7.4, { opacity: 0, transform: "scale(.97)" }], [8.4, { opacity: 1, transform: "scale(1)" }]], { origin: "50% 100%" }],
    [".rh-breathe", [[0, { transform: "scaleY(1)" }], [1.2, { transform: "scaleY(1.02)" }], [2.4, { transform: "scaleY(1)" }]], { loop: true, origin: "50% 100%" }],
    [".syr", [[9.8, { transform: "translateX(0px)" }], [10.25, { transform: "translateX(-14px)", ease: "linear" }], [11.4, { transform: "translateX(-14px)" }], [11.8, { transform: "translateX(0px)" }]]],
    [".plunger", [[10.35, { transform: "translateX(0px)", ease: "linear" }], [11.3, { transform: "translateX(-18px)" }]]],
    [".vit", [[10.35, { transform: "scaleX(1)", ease: "linear" }], [11.3, { transform: "scaleX(.08)" }]], { origin: "0% 50%" }],
    [".spark", (i) => [[11.3 + i * 0.12, { opacity: 0, transform: "translateY(0px) scale(.4)" }], [11.6 + i * 0.12, { opacity: 1, transform: "translateY(-14px) scale(1)" }], [12.7 + i * 0.12, { opacity: 0, transform: "translateY(-46px) scale(.8)" }]]],
    [".rh-ear", [[11.5, { transform: "rotate(0deg)" }], [11.65, { transform: "rotate(-26deg)" }], [11.8, { transform: "rotate(0deg)" }], [11.95, { transform: "rotate(-16deg)" }], [12.1, { transform: "rotate(0deg)" }]], { origin: "50% 100%" }],
    [".rh-tail", [[11.7, { transform: "rotate(0deg)" }], [12.0, { transform: "rotate(24deg)" }], [12.3, { transform: "rotate(-12deg)" }], [12.6, { transform: "rotate(0deg)" }]], { origin: "0% 0%" }],
    [".bird", [[11.5, { transform: "translate(-220px,-130px) rotate(-20deg)", opacity: 0, ease: "cubic-bezier(.2,.6,.3,1)" }], [11.7, { opacity: 1 }], [12.6, { transform: "translate(0px,0px) rotate(0deg)", opacity: 1 }]]],
    [".sa-heart", [[12.2, { opacity: 0, transform: "scale(.3)", ease: "cubic-bezier(.2,.9,.3,1.5)" }], [12.6, { opacity: 1, transform: "scale(1)" }]]],
    [".sa-note2", [[12.4, { opacity: 0 }], [13.2, { opacity: 1 }]]],
    [".p4", [[12.6, { transform: "translate(-640px,40px) rotate(-6deg)", ease: "linear" }], [15.0, { transform: "translate(640px,-30px) rotate(-12deg)" }]]],
  ],
};

// ─── Chapter five: one second where the little plane and the real one match ──
const jet = `<path d="M-64-10-76-36h14l18 26Z" fill="#dfe5e8" stroke="#7a909c"/><path d="M-70-30h10" stroke="#a75e5e" stroke-width="3"/><path d="M-68-24h10" stroke="#6d8fa8" stroke-width="3"/>
  <path d="M-72-2Q-70-10-56-10H52Q70-10 76 0 70 8 52 8H-60Q-72 6-72-2Z" fill="#f5f7f6" stroke="#7a909c" stroke-width="1.4"/>
  <path d="M-46-3H44" stroke="#7a909c" stroke-dasharray="2 4"/><path d="M-58 3H58" stroke="#a75e5e" stroke-width="1.4"/>
  <path d="M-6 4-32 20h12L18 4Z" fill="#d7dfe3" stroke="#7a909c"/><rect x="-14" y="10" width="22" height="8" rx="4" fill="#c5ced3" stroke="#7a909c"/>`;

export const ch5 = {
  duration: 13000,
  still: 6.0,
  html: (g) =>
    layer(`<g class="aa-cam">
    <rect width="1000" height="390" fill="#ece6dc"/>
    <clipPath id="winClip"><rect x="90" y="18" width="820" height="222" rx="26"/></clipPath>
    <g clip-path="url(#winClip)"><rect x="90" y="18" width="820" height="222" fill="url(#aaSky)"/>
      <path d="M90 190q200-14 410-4t410-6v60H90z" fill="#bcc7bf"/><path d="M90 206h820v34H90z" fill="#aeb4ad"/><path d="M90 222h820" stroke="#f1eee3" stroke-width="2" stroke-dasharray="26 18"/>
      <path d="M770 188v-66h12v-14h26v14h12v66zM700 188v-28h220v28z" fill="#c9d0cf" stroke="#9eacab"/>
      <g class="jet"><g transform="translate(505 222) scale(.91)">${jet}</g></g>
    </g>
    <rect x="90" y="18" width="820" height="222" rx="26" fill="none" stroke="#8d9a9c" stroke-width="7"/><path d="M365 18v222M635 18v222" stroke="#8d9a9c" stroke-width="8"/>
    <rect x="50" y="238" width="900" height="14" fill="#d8cfbf"/><rect y="252" width="1000" height="138" fill="#d9c4a0"/><path d="M0 290q300 6 600-2t400 4M0 340q250-6 500 2t500-4" stroke="#c6ad86" fill="none"/>
    <ellipse class="align" cx="503" cy="226" rx="96" ry="40" fill="none" stroke="#fffdf4" stroke-width="2"/>
    <g transform="translate(503 236) scale(1.55)"><g class="p5">${plane("", true)}</g></g>
    <g transform="rotate(-7 250 318)"><path d="M250 262q-36-60 2-120" stroke="#7c8f9a" stroke-width="6" fill="none"/><rect x="186" y="270" width="140" height="88" rx="7" fill="#fffaf0" stroke="#a4aca8" filter="url(#softShadow)"/><rect x="238" y="264" width="30" height="12" rx="3" fill="#8c9692"/><path d="M200 292h22" stroke="#9f5d61" stroke-width="4"/><path d="M200 299h22" stroke="#65899f" stroke-width="4"/>${text(228, 300, "American Airlines", "building-name", 10)}${text(200, 330, "Thực tập sinh", "serif aviation", 24)}${text(200, 348, g.sisterName, "small-label", 9)}</g>
    ${scarf(640, 270, -6, 0.85)}
    <g transform="translate(820 318)"><path d="M-22-30h44v40q0 12-12 12h-20q-12 0-12-12z" fill="#f6f1e6" stroke="#9a8c72"/><path d="M22-20q16 0 14 14t-14 10" fill="none" stroke="#9a8c72" stroke-width="3"/><path class="steam" d="M-8-38q-6-10 0-20t0-20M6-38q-6-10 0-20t0-20" stroke="#bfb3a1" stroke-width="2" fill="none"/></g>
    ${text(140, 380, "một kiểu cất cánh mới.", "hand aviation aa-note", 24)}
  </g>`),
  tracks: [
    [".p5", [
      [0, { transform: "translate(-300px,-110px) rotate(-12deg)", ease: "cubic-bezier(.3,.6,.4,1)" }],
      [1.7, { transform: "translate(-6px,-5px) rotate(6deg)", ease: "ease-out" }],
      [2.0, { transform: "translate(0px,0px) rotate(0deg)" }],
      [7.6, { transform: "translate(0px,0px) rotate(0deg)", ease: "ease-out" }],
      [7.8, { transform: "translate(1px,-3px) rotate(-5deg)" }],
      [8.1, { transform: "translate(0px,0px) rotate(2deg)" }],
      [8.4, { transform: "translate(0px,0px) rotate(0deg)" }],
    ]],
    [".jet", [
      [1.0, { transform: "translate(-600px,0px) rotate(0deg)", ease: "cubic-bezier(.2,.55,.25,1)" }],
      [5.5, { transform: "translate(0px,0px) rotate(0deg)" }],
      [6.5, { transform: "translate(0px,0px) rotate(0deg)", ease: "cubic-bezier(.55,0,.9,.5)" }],
      [8.6, { transform: "translate(380px,-20px) rotate(-5deg)", ease: "linear" }],
      [9.8, { transform: "translate(700px,-140px) rotate(-12deg)" }],
    ]],
    [".align", [[5.45, { opacity: 0, transform: "scale(1.25)", ease: "ease-out" }], [5.75, { opacity: 0.9, transform: "scale(1)" }], [6.3, { opacity: 0.9, transform: "scale(1)" }], [6.7, { opacity: 0, transform: "scale(1)" }]]],
    [".aa-cam", [[3.6, { transform: "scale(1)", ease: "cubic-bezier(.4,0,.2,1)" }], [5.5, { transform: "scale(1.06)" }], [6.5, { transform: "scale(1.06)", ease: "ease-in-out" }], [8.5, { transform: "scale(1)" }]], { box: "view-box", origin: "503px 230px" }],
    [".steam", [[0, { opacity: 0.2, transform: "translateY(4px)" }], [1.4, { opacity: 0.8, transform: "translateY(-2px)" }], [2.8, { opacity: 0.2, transform: "translateY(4px)" }]], { loop: true }],
    [".aa-note", [[9.2, { opacity: 0 }], [10.2, { opacity: 1 }]]],
  ],
};

// ─── Chapter six: graduation, at the largest scale in the story ──────────────
const cap = `<path d="M-34 0 0-14 34 0 0 14Z" fill="#4f2f66" stroke="#3b2350" stroke-width="1.5"/><path d="M-18 4v10q18 10 36 0V4" fill="#5d3b73" stroke="#3b2350"/><path d="M0 0l22 8v18" stroke="#d1ad5b" stroke-width="2" fill="none"/><path d="M19 26l3-6 3 6z" fill="#d1ad5b"/>`;
const crowd = (() => {
  const rnd = seeded(11);
  let s = "";
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 38; i++) {
      const x = -700 + i * 64 + rnd() * 40 + row * 18;
      if (Math.abs(x - 500) < 70 && row > 1) continue;
      const y = 300 + row * 22, k = 0.55 + row * 0.1;
      s += `<g transform="translate(${x.toFixed(0)} ${y}) scale(${k.toFixed(2)})"><path d="M-14 30q0-28 6-36h16q6 8 6 36z" fill="${rnd() > 0.5 ? "#5d3b73" : "#6b4783"}"/><circle cy="-14" r="9" fill="${["#e2b896", "#b9825e", "#8a5c3c", "#f0cfb0"][Math.floor(rnd() * 4)]}"/><path d="M-13-22 0-28 13-22 0-17Z" fill="#3b2350"/></g>`;
    }
  }
  return s;
})();
const skyline = `<path d="M-700 290V220h180v-30h120v40h160v-60h40v-50h30v50h40v60h200v-40h90v-30h20v30h80v20h140v-70h30v-20h20v20h30v70h160v-30h150v40h170v-20h200v70z" fill="#d9d2e0" stroke="#b9aecb"/>`;
const manyCaps = (() => {
  const rnd = seeded(5);
  let s = "";
  for (let i = 0; i < 74; i++) {
    const x = 20 + rnd() * 960, k = 0.28 + rnd() * 0.42;
    s += `<g transform="translate(${x.toFixed(0)} 340) scale(${k.toFixed(2)})"><g class="cap-many">${cap}</g></g>`;
  }
  return s;
})();
const capKeys = (() => {
  const rnd = seeded(9);
  return Array.from({ length: 74 }, () => {
    const t = 6.6 + rnd() * 6.2, h = 180 + rnd() * 330, dx = (rnd() - 0.5) * 160, r = (rnd() - 0.5) * 900;
    return [
      [t, { opacity: 0, transform: "translate(0px,0px) rotate(0deg)", ease: "cubic-bezier(.2,.7,.4,1)" }],
      [t + 0.15, { opacity: 1 }],
      [t + 1.5, { opacity: 1, transform: `translate(${(dx / 2).toFixed(0)}px,-${(h * 1.5).toFixed(0)}px) rotate(${(r / 2).toFixed(0)}deg)`, ease: "cubic-bezier(.4,0,.7,1)" }],
      [t + 5.4, { opacity: 0.9, transform: `translate(${dx.toFixed(0)}px,120px) rotate(${r.toFixed(0)}deg)` }],
    ];
  });
})();

export const ch6 = {
  duration: 15000,
  still: 12.2,
  html: () =>
    layer(`<rect width="1000" height="390" fill="url(#gradSky)"/>
    <g class="world">
      <g fill="#fffdf8" opacity=".8"><ellipse cx="200" cy="-170" rx="70" ry="14"/><ellipse cx="760" cy="-250" rx="90" ry="16"/><ellipse cx="420" cy="-60" rx="60" ry="10"/><ellipse cx="880" cy="40" rx="70" ry="12"/></g>
      ${skyline}<rect x="-1400" y="288" width="3800" height="900" fill="#c9d3ae"/>
      ${crowd}
      <g transform="translate(500 395) scale(1.55)"><g>
        <path d="M-17-93q-5 36 1 50h32q6-14 1-50z" fill="#2c2522"/>
        <path class="arm-l" d="M-16-70-30-40" stroke="#5d3b73" stroke-width="9" stroke-linecap="round"/><path class="arm-r" d="M16-70 30-40" stroke="#5d3b73" stroke-width="9" stroke-linecap="round"/>
        <path d="M-26 0q2-50 8-77h36q6 27 8 77z" fill="#5d3b73"/><path d="M-10-77 0-60 10-77" fill="#7b5a92"/>
        <path d="M-15-78q15 9 30 0l-1 8q-14 8-28 0z" fill="#2f57a8"/><path d="M4-74l6 22-7 2-4-22z" fill="#26498f"/>
        <circle cy="-91" r="15" fill="#e8c2a1"/><path d="M-7-92q2-3 4 0M3-92q2-3 4 0" stroke="#3a302b" stroke-width="1.4" fill="none"/><path d="M-5-85q5 5 10 0" stroke="#9b5e57" stroke-width="1.5" fill="none"/><path d="M-17-92q0-23 17-21 19-1 17 23-7-13-17-13t-17 11z" fill="#2c2522"/>
      </g></g>
    </g>
    <g class="caps-sky">${manyCaps}</g>
    <g transform="translate(0 130) scale(.6)"><g class="p6">${plane("", true)}</g></g>
    <g transform="translate(500 228)"><g class="her-cap">${cap}</g></g>
    ${text(396, 64, "em làm được rồi.", "hand purple grad-note", 34)}`),
  tracks: [
    [".world", [
      [0, { transform: "translate(0px,0px) scale(1)" }],
      [2.5, { transform: "translate(0px,0px) scale(1)", ease: "cubic-bezier(.5,0,.3,1)" }],
      [4.8, { transform: "translate(0px,720px) scale(1)" }],
      // The empty-sky hold: longer than feels necessary, on purpose.
      [7.2, { transform: "translate(0px,720px) scale(1)", ease: "cubic-bezier(.4,0,.25,1)" }],
      [11.4, { transform: "translate(0px,0px) scale(.4)" }],
    ], { box: "view-box", origin: "500px 390px" }],
    [".her-cap", [
      [2.2, { transform: "translate(0px,0px) rotate(0deg) scale(1)", ease: "cubic-bezier(.2,.75,.4,1)" }],
      [3.1, { transform: "translate(0px,-122px) rotate(-200deg) scale(1)" }],
      [4.8, { transform: "translate(0px,-112px) rotate(-320deg) scale(1)", ease: "ease-in-out" }],
      [7.2, { transform: "translate(0px,-120px) rotate(-372deg) scale(1)", ease: "cubic-bezier(.45,0,.4,1)" }],
      [11.4, { transform: "translate(0px,78px) rotate(-560deg) scale(.42)" }],
    ]],
    [".arm-l", [[2.0, { transform: "rotate(0deg)", ease: "cubic-bezier(.3,.8,.4,1)" }], [2.4, { transform: "rotate(150deg)" }]], { origin: "100% 0%" }],
    [".arm-r", [[2.0, { transform: "rotate(0deg)", ease: "cubic-bezier(.3,.8,.4,1)" }], [2.4, { transform: "rotate(-150deg)" }]], { origin: "0% 0%" }],
    [".cap-many", (i) => capKeys[i]],
    [".p6", [[9.0, { transform: "translate(-80px,0px) rotate(-4deg)", ease: "linear" }], [11.0, { transform: "translate(700px,-30px) rotate(-10deg)" }], [13.0, { transform: "translate(1800px,-90px) rotate(-6deg)" }]]],
    [".grad-note", [[11.6, { opacity: 0 }], [12.6, { opacity: 1 }]]],
  ],
};

// ─── Chapter seven: back to the scale of a desk ──────────────────────────────
export const ch7 = {
  duration: 16500,
  still: 16.4,
  html: (g) =>
    layer(`
    ${scarf(800, 40, 14, 0.85)}
    <g transform="translate(60 330) rotate(-30)"><path d="M0 0h70" stroke="#d1ad5b" stroke-width="3"/><path d="M70-6l16 6-16 6z" fill="#d1ad5b"/><path d="M-4-5h8v10h-8z" fill="#5d3b73"/></g>
    <g class="offer"><rect x="172" y="44" width="200" height="236" fill="#fffcf3" stroke="#b5b9af" filter="url(#softShadow)"/><path d="M190 72h20" stroke="#a45f60" stroke-width="5"/><path d="M190 80h20" stroke="#6b91a7" stroke-width="5"/>${text(218, 79, "American Airlines", "building-name", 12)}${text(190, 136, "Offer quay lại", "serif aviation", 27)}<path d="M190 152h160M190 165h140M190 178h152" stroke="#c6ccbf"/>${text(190, 212, "Chào mừng em quay lại.", "hand aviation", 22)}</g>
    <g transform="translate(150 226)"><rect width="244" height="104" fill="#e7dfcd" stroke="#94816e"/><path d="M0 0l122 60L244 0M0 104l86-50M244 104l-86-50" fill="none" stroke="#94816e"/>${text(84, 92, `gửi ${g.sisterName}`, "hand faint", 15)}</g>
    <g transform="translate(430 318) rotate(8) scale(.62)"><rect x="-70" y="-44" width="140" height="88" rx="7" fill="#fffaf0" stroke="#a4aca8"/><path d="M-56-22h22" stroke="#9f5d61" stroke-width="4"/><path d="M-56-15h22" stroke="#65899f" stroke-width="4"/>${text(-56, 22, "Thực tập sinh", "serif aviation", 24)}</g>
    <g transform="translate(860 330) scale(.42)"><path d="${RHINO}" fill="#fffaf0" stroke="#8c7f6e" stroke-width="2.4" transform="translate(-120 -100)"/><path d="M-120 0h240" stroke="#b7a993" stroke-width="2.4" stroke-dasharray="9 6"/></g>
    <g transform="translate(560 100) scale(1.35)">${sheet({ sis: true, stain: true })}</g>
    <g transform="translate(654 214) scale(1.5)"><g class="p7">${plane("", true)}</g></g>
    ${text(560, 382, "có những điều quay về trọn vẹn.", "hand ch7-note", 22)}`),
  tracks: [
    [".offer", [[0.5, { transform: "translateY(150px)", ease: "cubic-bezier(.25,.7,.3,1)" }], [1.9, { transform: "translateY(0px)" }]]],
    [".p7", [
      [5.8, { transform: "translate(-560px,-150px) rotate(-14deg) scale(1)", opacity: 1, ease: "cubic-bezier(.3,.55,.4,1)" }],
      [7.6, { transform: "translate(-12px,-8px) rotate(6deg) scale(1)", opacity: 1, ease: "ease-out" }],
      [7.95, { transform: "translate(0px,0px) rotate(0deg) scale(1)", opacity: 1 }],
      [8.25, { transform: "translate(0px,0px) rotate(0deg) scale(1)", opacity: 1 }],
      [8.5, { transform: "translate(0px,0px) rotate(0deg) scale(.85)", opacity: 0 }],
    ]],
    [".sheet-body", [
      [8.25, { transform: "scaleX(.04)", opacity: 0 }],
      [8.4, { transform: "scaleX(.07)", opacity: 1, ease: "cubic-bezier(.3,0,.2,1)" }],
      [8.95, { transform: "scaleX(1)", opacity: 1 }],
    ]],
    // Same creases as ninth grade; the slightly wrong one opens last.
    ...flapTracks([9.2, 9.8], [9.95, 10.55], [11.0, 12.3], true, "#f3ebf1"),
    [".sis-note", [[12.8, { clipPath: "inset(-12px 100% -12px -4px)", ease: "cubic-bezier(.4,.1,.5,1)" }], [14.4, { clipPath: "inset(-12px -6px -12px -4px)" }]]],
    [".ch7-note", [[14.8, { opacity: 0 }], [15.8, { opacity: 1 }]]],
  ],
};
