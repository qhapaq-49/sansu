/**
 * かけ算 全九九
 * 2×1 〜 9×9 の72通り（1の段は除く）。
 * enumerate() で重複なし保証。
 */
export default {
  id: 'multiplication_all',
  label: 'かけ算 ぜんぶ',
  grade: 2,
  category: 'multiplication',
  emoji: '✖️',
  defaultN: 10,
  defaultM: 2,
  defaultThumbnailEmoji: '✖️',

  generate() {
    const a = Math.floor(Math.random() * 8) + 2; // 2〜9
    const b = Math.floor(Math.random() * 9) + 1; // 1〜9
    return { expression: `${a} × ${b}`, answer: a * b };
  },

  enumerate() {
    const all = [];
    for (let a = 2; a <= 9; a++) {
      for (let b = 1; b <= 9; b++) {
        all.push({ expression: `${a} × ${b}`, answer: a * b });
      }
    }
    return all;
  },
};
