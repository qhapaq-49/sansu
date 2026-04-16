/**
 * かけ算 4の段
 * 4×1 〜 4×9 の9問。enumerate() で重複なし保証。
 */
export default {
  id: 'multiplication4',
  label: 'かけ算 4の段',
  grade: 2,
  category: 'multiplication',
  emoji: '✖️',
  defaultN: 9,
  defaultM: 2,
  defaultThumbnailEmoji: '4️⃣',

  generate() {
    const b = Math.floor(Math.random() * 9) + 1;
    return { expression: `4 × ${b}`, answer: 4 * b };
  },

  enumerate() {
    return Array.from({ length: 9 }, (_, i) => ({
      expression: `4 × ${i + 1}`,
      answer: 4 * (i + 1),
    }));
  },
};
