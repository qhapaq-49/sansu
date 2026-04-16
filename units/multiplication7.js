/**
 * かけ算 7の段
 * 7×1 〜 7×9 の9問。enumerate() で重複なし保証。
 */
export default {
  id: 'multiplication7',
  label: 'かけ算 7の段',
  grade: 2,
  category: 'multiplication',
  emoji: '✖️',
  defaultN: 9,
  defaultM: 2,
  defaultThumbnailEmoji: '7️⃣',

  generate() {
    const b = Math.floor(Math.random() * 9) + 1;
    return { expression: `7 × ${b}`, answer: 7 * b };
  },

  enumerate() {
    return Array.from({ length: 9 }, (_, i) => ({
      expression: `7 × ${i + 1}`,
      answer: 7 * (i + 1),
    }));
  },
};
