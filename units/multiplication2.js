/**
 * かけ算 2の段
 * 2×1 〜 2×9 の9問。enumerate() で重複なし保証。
 */
export default {
  id: 'multiplication2',
  label: 'かけ算 2の段',
  grade: 2,
  category: 'multiplication',
  emoji: '✖️',
  defaultN: 9,
  defaultM: 2,
  defaultThumbnailEmoji: '2️⃣',

  generate() {
    const b = Math.floor(Math.random() * 9) + 1;
    return { expression: `2 × ${b}`, answer: 2 * b };
  },

  enumerate() {
    return Array.from({ length: 9 }, (_, i) => ({
      expression: `2 × ${i + 1}`,
      answer: 2 * (i + 1),
    }));
  },
};
