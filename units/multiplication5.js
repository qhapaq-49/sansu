/**
 * かけ算 5の段
 * 5×1 〜 5×9 の9問。enumerate() で重複なし保証。
 */
export default {
  id: 'multiplication5',
  label: 'かけ算 5の段',
  grade: 2,
  category: 'multiplication',
  emoji: '✖️',
  defaultN: 9,
  defaultM: 2,
  defaultThumbnailEmoji: '5️⃣',

  generate() {
    const b = Math.floor(Math.random() * 9) + 1;
    return { expression: `5 × ${b}`, answer: 5 * b };
  },

  enumerate() {
    return Array.from({ length: 9 }, (_, i) => ({
      expression: `5 × ${i + 1}`,
      answer: 5 * (i + 1),
    }));
  },
};
