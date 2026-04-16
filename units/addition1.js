/**
 * たし算（1けた）
 * 1〜9 + 1〜9 の形式。答えは最大18。
 */
export default {
  id: 'addition1',
  label: 'たし算 (1けた)',
  grade: 1,
  category: 'addition',
  emoji: '➕',
  defaultN: 10,
  defaultM: 2,
  defaultThumbnailEmoji: '➕',

  generate() {
    const a = Math.floor(Math.random() * 9) + 1;
    const b = Math.floor(Math.random() * 9) + 1;
    return { expression: `${a} ＋ ${b}`, answer: a + b };
  },

  enumerate() {
    const all = [];
    for (let a = 1; a <= 9; a++) {
      for (let b = 1; b <= 9; b++) {
        all.push({ expression: `${a} ＋ ${b}`, answer: a + b });
      }
    }
    return all;
  },
};
