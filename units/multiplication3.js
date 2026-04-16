/**
 * かけ算 3の段
 * 3×1 〜 3×9 の9問。enumerate() で重複なし保証。
 */
export default {
  id: 'multiplication3',
  label: 'かけ算 3の段',
  grade: 2,
  category: 'multiplication',
  emoji: '✖️',
  defaultN: 9,
  defaultM: 2,
  defaultThumbnailEmoji: '3️⃣',

  generate() {
    const b = Math.floor(Math.random() * 9) + 1;
    return { expression: `3 × ${b}`, answer: 3 * b };
  },

  enumerate() {
    return Array.from({ length: 9 }, (_, i) => ({
      expression: `3 × ${i + 1}`,
      answer: 3 * (i + 1),
    }));
  },
};
