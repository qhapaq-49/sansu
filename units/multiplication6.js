/**
 * かけ算 6の段
 * 6×1 〜 6×9 の9問。enumerate() で重複なし保証。
 */
export default {
  id: 'multiplication6',
  label: 'かけ算 6の段',
  grade: 2,
  category: 'multiplication',
  emoji: '✖️',
  defaultN: 9,
  defaultM: 2,
  defaultThumbnailEmoji: '6️⃣',

  generate() {
    const b = Math.floor(Math.random() * 9) + 1;
    return { expression: `6 × ${b}`, answer: 6 * b };
  },

  enumerate() {
    return Array.from({ length: 9 }, (_, i) => ({
      expression: `6 × ${i + 1}`,
      answer: 6 * (i + 1),
    }));
  },
};
