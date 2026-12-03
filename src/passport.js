// A keepsake passport: every place from her story highlights, as ink stamps.
// It is a gift, not an ID — the cover and the details say so on purpose.

const ICONS = {
  heart: `<path d="M0 8C-10-2-18-8-10-15c4-3 8-2 10 2 2-4 6-5 10-2 8 7 0 13-10 23z"/>`,
  star: `<path d="M0-16 4.5-5 16-5 7 2 10 14 0 7-10 14-7 2-16-5-4.5-5z"/>`,
  plane: `<path d="M-16 2 16-10 6 14 0 4-10 10-8 4zM0 4 16-10" fill="none" stroke-width="2.2"/>`,
  rhino: `<path d="M16 2c1-6-4-9-10-9H-4l-4-4v5c-4 0-8 2-9 6l-4-3 1 7 2 3h6l1 6h4l1-5h10l1 5h4l1-6c3-1 4-3 4-5z"/>`,
  palm: `<path d="M0 16V-4M0-4c-6-8-14-6-16-2 6-3 11-1 16 2zm0 0c6-8 14-6 16-2-6-3-11-1-16 2zm0 0c-2-8-8-11-12-11 6 2 9 6 12 11zm0 0c2-8 8-11 12-11-6 2-9 6-12 11z" fill="none" stroke-width="2.2"/>`,
  cap: `<path d="M-17-2 0-10 17-2 0 6zM-9 2v7c6 5 12 5 18 0V2M14 0v9" fill="none" stroke-width="2.2"/>`,
  sun: `<circle r="7"/><path d="M0-15v5M0 10v5M-15 0h5M10 0h5M-11-11l4 4M7 7l4 4M-11 11l4-4M7-7l4-4" stroke-width="2.2"/>`,
  dome: `<path d="M-14 14h28M-12 14V4h24v10M-9 4a9 9 0 0 1 18 0M0-6v-8" fill="none" stroke-width="2.2"/>`,
  needle: `<path d="M0-18v8M-10-8h20l-4 5H-6zM-2-3l-3 19M2-3l3 19" fill="none" stroke-width="2.2"/>`,
  tower: `<path d="M-6 16V-8l6-8 6 8v24M-12 16V2h6M12 16V0H6" fill="none" stroke-width="2.2"/>`,
  arch: `<path d="M-12 14V-2a12 12 0 0 1 24 0v16M-6 14V0a6 6 0 0 1 12 0v14M-12 4h24" fill="none" stroke-width="2.2"/>`,
  crown: `<path d="M-14 8-12-8-5 0 0-12 5 0 12-8 14 8z"/>`,
  taegeuk: `<circle r="13" fill="none" stroke-width="2.2"/><path d="M-13 0a6.5 6.5 0 0 1 13 0 6.5 6.5 0 0 0 13 0"/>`,
  umbrella: `<path d="M-15 0a15 15 0 0 1 30 0zM0 0v12a4 4 0 0 1-8 0" fill="none" stroke-width="2.2"/><path d="M-8-12l-2-4M8-12l2-4M0-17v-3" stroke-width="2"/>`,
  guitar: `<path d="M-4 4a8 8 0 1 0 8 8l10-18-4-2z" fill="none" stroke-width="2.2"/>`,
  bean: `<path d="M-15 6c0-12 8-16 15-12 7 4 15 0 15 8 0 7-8 6-15 6S-15 12-15 6z" fill="none" stroke-width="2.2"/>`,
  hills: `<path d="M-16 12 -6-2 2 6 8-2 16 12zM8-10a4 4 0 1 0 0 .1" fill="none" stroke-width="2.2"/>`,
  lotus: `<path d="M0 10C-6 2-6-8 0-14 6-8 6 2 0 10zM0 10C-10 8-15 0-15-6-6-5-2 2 0 10zM0 10C10 8 15 0 15-6 6-5 2 2 0 10z"/>`,
};

// shape, ink, title, code, line, icon, photo (from her story highlights)
const STAMPS = [
  ["circle", "#b23a48", "LÊ HỒNG PHONG", "LHP", "TRÚNG TUYỂN · LỚP 9", "heart", "places/hs-friends.jpg"],
  ["rect", "#5d3b84", "TEXAS", "TX", "TCU · FORT WORTH", "star", "tcu-unity-stage.jpg"],
  ["oval", "#c0392b", "MADRID", "MAD", "TÂY BAN NHA · NHẬP CẢNH", "crown", "madrid-almudena.jpg"],
  ["circle", "#1f5f8b", "BARCELONA", "BCN", "TÂY BAN NHA · NHẬP CẢNH", "arch", "places/barcelona.jpg"],
  ["hex", "#2e6b3f", "NAM PHI", "ZA", "ĐỘI TIÊM VITAMIN TÊ GIÁC", "rhino", "places/south-africa.jpg"],
  ["circle", "#244a9a", "SEOUL", "KR", "HÀN QUỐC · NHẬP CẢNH", "taegeuk", "places/korea.jpg"],
  ["rect", "#a0522d", "AUSTIN", "AUS", "TEXAS · ĐÃ ĐẾN", "guitar", "places/austin.jpg"],
  ["rect", "#2b2b2b", "NEW YORK", "NYC", "ĐÃ ĐẾN · THÀNH PHỐ LỚN", "tower", "places/nyc.jpg"],
  ["circle", "#6b3fa0", "BOSTON", "BOS", "MƯA HAY NẮNG", "umbrella", "boston-ponchos.jpg"],
  ["oval", "#1e7a5a", "HAWAIʻI", "ALOHA", "ALOHA · NHẬP CẢNH", "palm", "places/hawaii.jpg"],
  ["rect", "#d0632b", "CALIFORNIA", "CAL", "BỜ TÂY · NHẬP CẢNH", "hills", "places/california.jpg"],
  ["circle", "#d98a1f", "FLORIDA", "FL", "XỨ SỞ NẮNG VÀNG", "sun", "places/florida.jpg"],
  ["hex", "#3d6e9e", "CHICAGO", "CHI", "THÀNH PHỐ GIÓ · NHẬP CẢNH", "bean", "places/chicago.jpg"],
  ["oval", "#8a1f2d", "WASHINGTON", "DC", "THỦ ĐÔ · ĐÃ ĐẾN", "dome", "places/dc.jpg"],
  ["circle", "#2f6f6f", "SEATTLE", "SEA", "TÂY BẮC · NHẬP CẢNH", "needle", "places/seattle.jpg"],
  ["rect", "#4a2a73", "GRAD ’26", "TCU", "NEELEY · KHOÁ 2026", "cap", "places/grad-26.jpg"],
  ["circle", "#6b8aa6", "DALLAS–FORT WORTH", "DFW", "OFFER QUAY LẠI · CHÀO MỪNG", "plane", "neeley-graduation.jpg"],
];

let uid = 0;
const ink = (body, color, rot, cls = "") =>
  `<svg class="stamp ${cls}" viewBox="-80 -80 160 160" style="--rot:${rot}deg;color:${color}" aria-hidden="true"><g filter="url(#inked)" fill="currentColor" stroke="currentColor">${body}</g></svg>`;

export function stampSVG([shape, color, title, code, line, icon], i, cls = "") {
  const id = `stp-${++uid}`;
  const rot = ((i * 37) % 23) - 11;
  const iconG = `<g transform="translate(0 -6) scale(1.25)" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon]}</g>`;
  if (shape === "circle") {
    return ink(
      `<circle r="72" fill="none" stroke-width="4"/><circle r="62" fill="none" stroke-width="1.5"/>
       <path id="${id}" d="M-52 0a52 52 0 1 1 104 0" fill="none" stroke="none"/>
       <text font-size="${Math.min(13, 190 / (title.length + 3)).toFixed(1)}" font-weight="700" letter-spacing="${title.length > 12 ? 0.6 : 2}" stroke="none"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${title}</textPath></text>
       ${iconG}<text y="32" font-size="18" font-weight="800" text-anchor="middle" stroke="none" letter-spacing="2">${code}</text>
       <text y="48" font-size="7.5" text-anchor="middle" stroke="none" letter-spacing="1">${line}</text>`,
      color, rot, cls,
    );
  }
  const frame = {
    rect: `<rect x="-74" y="-54" width="148" height="108" rx="8" fill="none" stroke-width="4"/><rect x="-66" y="-46" width="132" height="92" rx="4" fill="none" stroke-width="1.5"/>`,
    oval: `<ellipse rx="76" ry="56" fill="none" stroke-width="4"/><ellipse rx="67" ry="47" fill="none" stroke-width="1.5"/>`,
    hex: `<path d="M-40-66h80l36 66-36 66h-80l-36-66z" fill="none" stroke-width="4"/><path d="M-35-57h70l31 57-31 57h-70l-31-57z" fill="none" stroke-width="1.5"/>`,
  }[shape];
  return ink(
    `${frame}<text y="-26" font-size="13" font-weight="800" text-anchor="middle" stroke="none" letter-spacing="1.5">${title}</text>
     <g transform="translate(-30 6)">${iconG}</g><text x="16" y="10" font-size="22" font-weight="800" text-anchor="middle" stroke="none">${code}</text>
     <text y="36" font-size="7.5" text-anchor="middle" stroke="none" letter-spacing="1">${line}</text>`,
    color, rot, cls,
  );
}

const plain = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toUpperCase().replace(/[^A-Z]/g, "");

export function passportHTML(gift) {
  const name = gift.sisterName;
  const mrz1 = `P&lt;VNM&lt;&lt;${plain(name)}`.padEnd(44 + 6 * 3, "&lt;").slice(0, 44 * 4);
  const pages = [];
  pages.push(`<section class="pp-page pp-id" aria-label="Trang thông tin">
    <div class="pp-id-head"><span>HỘ CHIẾU KỶ NIỆM</span><span>No. ♡ 0001</span></div>
    <div class="pp-id-body">
      <img src="${gift.photos.keepsake}" alt="${name}"/>
      <dl>
        <dt>Tên</dt><dd>${name}</dd>
        <dt>Loại</dt><dd>Em gái · độc nhất vô nhị</dd>
        <dt>Quê nhà</dt><dd>Việt Nam (+84)</dd>
        <dt>Hiệu lực</dt><dd>Mọi chuyến phiêu lưu sắp tới</dd>
        <dt>Cấp bởi</dt><dd>${gift.senderName}</dd>
      </dl>
    </div>
    <p class="pp-sign">${name}</p>
    <p class="pp-mrz">${mrz1.slice(0, 44 * 4)}<br>KY&lt;NIEM&lt;KHONG&lt;DUNG&lt;DE&lt;BAY&lt;&lt;THUONG&lt;&lt;&lt;&lt;&lt;&lt;&lt;</p>
  </section>`);
  for (let i = 0; i < STAMPS.length; i += 3) {
    const set = STAMPS.slice(i, i + 3);
    pages.push(`<section class="pp-page pp-visas" aria-label="Con dấu: ${set.map((s) => s[2]).join(", ")}">
      ${set.map((s, k) => `<div class="pp-slot slot-${k}">${stampSVG(s, i + k)}<img class="pp-snap" src="/photos/${s[6]}" alt="${s[2]}" loading="lazy"/></div>`).join("")}
      <span class="pp-folio">${pages.length + 1}</span>
    </section>`);
  }
  pages.push(`<section class="pp-page pp-home" aria-label="Trang cuối: chào mừng về Việt Nam">
    <p class="pp-note">Con dấu cuối cùng là con dấu quan trọng nhất.</p>
    <div class="pp-slot pp-final">${stampSVG(["circle", "#c62828", "VIỆT NAM · HOME", "+84", "CHÀO MỪNG VỀ NHÀ", "lotus"], 3, "final")}</div>
    <p class="pp-note small">Được nhập cảnh, mãi mãi. Cơm Mẹ nấu đang chờ.</p>
    <span class="pp-folio">${pages.length + 1}</span>
  </section>`);
  return `
  <div class="passport" id="passport">
    <button class="pp-cover" id="pp-cover" aria-label="Mở hộ chiếu của ${name}">
      <span class="pp-cover-top">KỶ NIỆM</span>
      <svg class="pp-emblem" viewBox="-40 -40 80 80" aria-hidden="true"><circle r="34" fill="none" stroke="currentColor" stroke-width="2"/><circle r="27" fill="none" stroke="currentColor" stroke-width="1"/><path d="M-20 2 20-12 8 18 0 6-12 12-10 4zM0 6 20-12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>
      <span class="pp-cover-title">HỘ CHIẾU</span>
      <span class="pp-cover-sub">của những điều thật lớn · ${name}</span>
      <span class="pp-cover-hint">chạm để mở</span>
    </button>
    <div class="pp-book" id="pp-book" hidden>
      <div class="pp-pages" id="pp-pages" tabindex="0" aria-label="Các trang hộ chiếu. Vuốt hoặc dùng mũi tên.">${pages.join("")}</div>
      <div class="pp-nav"><button id="pp-prev" aria-label="Trang trước">‹</button><span id="pp-count"></span><button id="pp-next" aria-label="Trang sau">›</button></div>
    </div>
  </div>`;
}

export function initPassport(root, { reduced }) {
  const cover = root.querySelector("#pp-cover");
  const book = root.querySelector("#pp-book");
  const strip = root.querySelector("#pp-pages");
  const pages = [...strip.querySelectorAll(".pp-page")];
  const count = root.querySelector("#pp-count");
  const final = root.querySelector(".pp-final");
  const current = () => Math.round(strip.scrollLeft / pages[0].offsetWidth);
  const show = (i) => {
    const n = Math.max(0, Math.min(pages.length - 1, i));
    strip.scrollTo({ left: n * pages[0].offsetWidth, behavior: reduced() ? "auto" : "smooth" });
  };
  const update = () => {
    const per = Math.max(1, Math.round(strip.clientWidth / pages[0].offsetWidth));
    const i = current();
    count.textContent = `${i + 1}${per > 1 ? `–${Math.min(i + per, pages.length)}` : ""} / ${pages.length}`;
    root.querySelector("#pp-prev").disabled = i <= 0;
    root.querySelector("#pp-next").disabled = i + per >= pages.length;
    if (i + per >= pages.length) final.classList.add("landed");
  };
  cover.addEventListener("click", () => {
    cover.classList.add("opened");
    book.hidden = false;
    strip.scrollLeft = 0;
    update();
    strip.focus({ preventScroll: true });
  });
  root.querySelector("#pp-prev").addEventListener("click", () => show(current() - 1));
  root.querySelector("#pp-next").addEventListener("click", () => show(current() + 1));
  strip.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  strip.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); e.stopPropagation(); show(current() + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); show(current() - 1); }
  });
  return {
    reset() {
      cover.classList.remove("opened");
      book.hidden = true;
      final.classList.remove("landed");
    },
  };
}
