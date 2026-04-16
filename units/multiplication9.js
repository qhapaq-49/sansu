/**
 * かけ算 9の段
 * 9×1 〜 9×9 の9問。enumerate() で重複なし保証。
 */
export default {
  id: 'multiplication9',
  label: 'かけ算 9の段',
  grade: 2,
  category: 'multiplication',
  emoji: '✖️',
  defaultN: 9,
  defaultM: 2,
  defaultThumbnailEmoji: '9️⃣',

  generate() {
    const b = Math.floor(Math.random() * 9) + 1;
    return { expression: `9 × ${b}`, answer: 9 * b };
  },

  enumerate() {
    return Array.from({ length: 9 }, (_, i) => ({
      expression: `9 × ${i + 1}`,
      answer: 9 * (i + 1),
    }));
  },
};
