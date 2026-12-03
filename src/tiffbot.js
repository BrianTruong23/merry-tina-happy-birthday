// TIFF-BOT: the chatbot she built at American Airlines, as an easter egg.
// Type a question; it finds the best-matching answer. Accents and capitals
// don't matter, so "ai la nguoi phu nu xinh xan" works as well as the real thing.
// Add your own questions to ANSWERS — `keys` are the words to look for.

const fold = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const ANSWERS = [
  { keys: ["phu nu", "xinh", "du lich"], a: "Là bà Trương Mỹ Hoa. ✈️💕" },
  { keys: ["co gai", "xinh", "nhat"], a: "Đương nhiên là chị Trương Mỹ Hoa rồi! 💁‍♀️" },
  { keys: ["ban la ai", "tiff", "bot la"], a: "Mình là TIFF-BOT 🤖 — chatbot do chị Hoa làm hồi thực tập ở American Airlines. Hỏi gì về documents mình cũng tìm ra!" },
  { keys: ["ai lam", "ai tao", "ai viet", "tac gia"], a: "Chị Trương Mỹ Hoa (Tina, Na) tạo ra mình ở AA đó. Một trong nhiều kỳ tích của chị! ✨" },
  { keys: ["sinh nhat", "tuoi", "bao nhieu tuoi"], a: "Chị Hoa vừa tròn 22 tuổi! 🎂 Chúc mừng sinh nhật chị!" },
  { keys: ["anh trai", "thang", "anh hai"], a: "Anh Thắng — người anh, người bạn đồng hành suốt 22 năm. Hơi lầy, nhưng thương em lắm. 💙" },
  { keys: ["gia dinh", "ca nha", "me", "bo"], a: "Cả nhà luôn ở bên Na, dù thành công hay thất bại. 🏠❤️" },
  { keys: ["matcha"], a: "Matcha latte là nhiên liệu chính thức của chị Hoa. 🍵 Chạy nhanh gấp đôi!" },
  { keys: ["molly", "tra hoa nhai", "jasmine"], a: "Molly Tea hoa nhài, ly hồng nắp đen. 🧋 Chị Hoa đi ngang là phải ghé!" },
  { keys: ["pad thai", "an gi", "do an", "mon"], a: "Pad thai! 🍜 Món ăn khiến chị Hoa quên luôn giờ ra sân bay." },
  { keys: ["dior", "tui", "qua"], a: "Túi Dior hồng có nơ. 👜 Tài liệu ghi rõ: chị Hoa xứng đáng có nó." },
  { keys: ["te giac", "rhino", "vitamin", "nam phi", "chau phi"], a: () => `Theo hồ sơ, đã có ${Number(localStorage.getItem("rhinoVitamins") || 0) + 1} mũi vitamin cho tê giác ở Nam Phi. 🦏💉 Chị Hoa tiêm mũi đầu tiên!` },
  { keys: ["di dau", "noi nao", "nhung noi", "da di"], a: "Hawaii, Texas, Boston, Madrid, Barcelona, Nam Phi, Seoul, New York, DC, Seattle, Chicago, Florida, California… và luôn quay về Việt Nam. 🌏" },
  { keys: ["tcu", "truong", "dai hoc", "tot nghiep"], a: "TCU, Neeley School of Business, khoá 2026. Go Frogs! 🐸💜" },
  { keys: ["le hong phong", "lhp", "cap 3", "lop 9"], a: "Lê Hồng Phong — nơi mọi thứ bắt đầu. Cả nhà tự hào lắm! 🏫" },
  { keys: ["american airlines", "aa", "offer", "di lam", "cong viec"], a: "Thực tập ở AA, làm ra TIFF-BOT, rồi được offer quay lại. Cả nhà như trúng số! 🎉" },
  { keys: ["hanh ly", "baggage"], a: "Tài liệu quy định hành lý: mục 4.2, trang 12. ✈️ (Riêng chị Hoa được mang thêm một túi Dior.)" },
  { keys: ["madrid", "tay ban nha", "spain"], a: "Madrid: café ngoài phố, nhà thờ Almudena, và một chú đàn hạc dễ thương. 🇪🇸" },
  { keys: ["cam on", "thank"], a: "Không có chi! TIFF-BOT luôn sẵn sàng. 🤖💙" },
  { keys: ["xin chao", "chao", "hello", "hi"], a: "Chào bạn! Mình là TIFF-BOT. Hỏi mình về chị Hoa nè. 👋" },
  { keys: ["yeu", "thuong"], a: "Cả nhà thương Na nhiều lắm. Đó là tài liệu quan trọng nhất. 💌" },
];

export const SUGGESTIONS = [
  "Ai là người phụ nữ xinh xắn thích đi du lịch?",
  "Ai tạo ra TIFF-BOT?",
  "Chị Hoa đã đi những đâu?",
  "Bao nhiêu tê giác đã được tiêm vitamin?",
];

export function answer(question) {
  const q = ` ${fold(question)} `;
  if (!q.trim()) return "Bạn hỏi gì đi nè 😊";
  let best = null, score = 0;
  for (const item of ANSWERS) {
    let s = 0;
    for (const k of item.keys) if (k.length <= 3 ? q.includes(` ${k} `) : q.includes(k)) s += k.length;
    if (s > score) {
      score = s;
      best = item;
    }
  }
  if (!best) return "Câu này TIFF-BOT chưa có trong documents 😅 Thử hỏi: “Ai là người phụ nữ xinh xắn thích đi du lịch?”";
  return typeof best.a === "function" ? best.a() : best.a;
}
