/**
 * かけ算 8の段
 * 8×1 〜 8×9 の9問。enumerate() で重複なし保証。
 */
export default {
  id: 'multiplication8',
  label: 'かけ算 8の段',
  grade: 2,
  category: 'multiplication',
  emoji: '✖️',
  defaultN: 9,
  defaultM: 2,
  defaultThumbnailEmoji: '8️⃣',

  generate() {
    const b = Math.floor(Math.random() * 9) + 1;
    return { expression: `8 × ${b}`, answer: 8 * b };
  },

  enumerate() {
    return Array.from({ length: 9 }, (_, i) => ({
      expression: `8 × ${i + 1}`,
      answer: 8 * (i + 1),
    }));
  },
};
