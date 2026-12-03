// The treats she picks up along the way, drawn on canvas. Each is centred on
// (x, y) and about `s` pixels tall.

export const ITEMS = {
  matcha: { name: "matcha latte", emoji: "🍵", tip: "Matcha latte! Chạy nhanh hơn" },
  molly: { name: "Molly Tea", emoji: "🧋", tip: "Molly Tea hoa nhài! Có khiên bảo vệ" },
  padthai: { name: "pad thai", emoji: "🍜", tip: "Pad thai! Đầy năng lượng" },
  dior: { name: "túi Dior", emoji: "👜", tip: "Túi Dior hồng! Xinh quá" },
};

const rr = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

export function drawItem(ctx, type, x, y, s, glow = true) {
  ctx.save();
  ctx.translate(x, y);
  if (glow) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.95);
    g.addColorStop(0, "rgba(255,240,200,.55)");
    g.addColorStop(1, "rgba(255,240,200,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.95, 0, 7);
    ctx.fill();
  }
  const u = s / 100;
  ctx.scale(u, u);
  ctx.lineJoin = "round";
  if (type === "matcha") {
    // Clear cup: milk below, matcha floating on top, a straw.
    ctx.fillStyle = "#f4f1e8";
    ctx.beginPath();
    ctx.moveTo(-24, -30); ctx.lineTo(24, -30); ctx.lineTo(19, 40); ctx.lineTo(-19, 40); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#9cbf5f";
    ctx.beginPath();
    ctx.moveTo(-24, -30); ctx.lineTo(24, -30); ctx.lineTo(22, -2); ctx.quadraticCurveTo(0, 6, -22, -2); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#8a9a7c";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-24, -30); ctx.lineTo(24, -30); ctx.lineTo(19, 40); ctx.lineTo(-19, 40); ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = "#e8eee2";
    rr(ctx, -27, -38, 54, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#5f8a3c";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(6, -36); ctx.lineTo(14, -54);
    ctx.stroke();
  } else if (type === "molly") {
    // Pink cup, black lid, black four-petal jasmine flower.
    ctx.fillStyle = "#f2a9b9";
    ctx.beginPath();
    ctx.moveTo(-25, -28); ctx.lineTo(25, -28); ctx.lineTo(20, 42); ctx.lineTo(-20, 42); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#b9707f";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#1f1b1c";
    rr(ctx, -28, -40, 56, 14, 6);
    ctx.fill();
    rr(ctx, -10, -46, 20, 8, 3);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(0, 10);
      ctx.rotate((i * Math.PI) / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(7, -9, 0, -17);
      ctx.quadraticCurveTo(-7, -9, 0, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#f2a9b9";
    ctx.beginPath();
    ctx.arc(0, 10, 2.5, 0, 7);
    ctx.fill();
  } else if (type === "padthai") {
    // Takeout box with noodles and chopsticks.
    ctx.fillStyle = "#f7f3ea";
    ctx.beginPath();
    ctx.moveTo(-32, -8); ctx.lineTo(32, -8); ctx.lineTo(24, 36); ctx.lineTo(-24, 36); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#a99a84";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#c0392b";
    ctx.fillRect(-27, 12, 54, 7);
    ctx.strokeStyle = "#e0a142";
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(-24 + i * 9, -8);
      ctx.quadraticCurveTo(-18 + i * 9, -26, -10 + i * 9, -10);
      ctx.stroke();
    }
    ctx.fillStyle = "#e66c4f";
    ctx.beginPath(); ctx.arc(-8, -14, 5, 0, 7); ctx.fill();
    ctx.fillStyle = "#79a64a";
    ctx.beginPath(); ctx.arc(10, -16, 4, 0, 7); ctx.fill();
    ctx.strokeStyle = "#8a5a32";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(4, -4); ctx.lineTo(34, -52);
    ctx.moveTo(10, -2); ctx.lineTo(42, -46);
    ctx.stroke();
  } else if (type === "dior") {
    // A soft pink pouch with a big bow and a silver zip.
    ctx.fillStyle = "#f6d3da";
    rr(ctx, -40, -26, 80, 56, 12);
    ctx.fill();
    ctx.strokeStyle = "#d9a6b1";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#c8cdd2";
    ctx.fillRect(-38, -30, 76, 5);
    ctx.fillStyle = "#9aa1a8";
    rr(ctx, -40, -34, 14, 9, 3);
    ctx.fill();
    ctx.fillStyle = "#efc0ca";
    ctx.strokeStyle = "#d9a6b1";
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.quadraticCurveTo(sd * 22, -18, sd * 34, -4);
      ctx.quadraticCurveTo(sd * 30, 12, sd * 34, 20);
      ctx.quadraticCurveTo(sd * 20, 16, 0, 4);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#e7eaee";
    rr(ctx, -7, -6, 14, 16, 3);
    ctx.fill();
    ctx.strokeStyle = "#a9b0b8";
    ctx.stroke();
  } else if (type === "lantern") {
    ctx.fillStyle = "#d9493c";
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 32, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "#f2a65a";
    ctx.lineWidth = 1.5;
    for (const k of [-0.4, 0, 0.4]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 26 * Math.abs(k) + 0.5, 32, 0, 0, 7);
      ctx.stroke();
    }
    ctx.fillStyle = "#e5b450";
    ctx.fillRect(-14, -36, 28, 7);
    ctx.fillRect(-14, 29, 28, 7);
  }
  ctx.restore();
}
