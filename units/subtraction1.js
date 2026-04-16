/**
 * ひき算（1けた）
 * a - b で a >= b（答えが0以上）になるよう調整。
 */
export default {
  id: 'subtraction1',
  label: 'ひき算 (1けた)',
  grade: 1,
  category: 'subtraction',
  emoji: '➖',
  defaultN: 10,
  defaultM: 2,
  defaultThumbnailEmoji: '➖',

  generate() {
    const a = Math.floor(Math.random() * 9) + 1;
    const b = Math.floor(Math.random() * a) + 1;
    return { expression: `${a} ー ${b}`, answer: a - b };
  },

  enumerate() {
    const all = [];
    for (let a = 1; a <= 9; a++) {
      for (let b = 1; b <= a; b++) {
        all.push({ expression: `${a} ー ${b}`, answer: a - b });
      }
    }
    return all;
  },
};
