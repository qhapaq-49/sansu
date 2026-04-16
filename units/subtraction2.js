/**
 * ひき算（2けた－1けた）
 * 10〜99 − 1〜9（必ず正の答え）
 */
export default {
  id: 'subtraction2',
  label: 'ひき算 (2けた－1けた)',
  grade: 1,
  category: 'subtraction',
  emoji: '➖',
  defaultN: 10,
  defaultM: 2,
  defaultThumbnailEmoji: '➖',

  generate() {
    const a = Math.floor(Math.random() * 90) + 10; // 10〜99
    const b = Math.floor(Math.random() * 9) + 1;   // 1〜9（a > b は常に成立）
    return { expression: `${a} ー ${b}`, answer: a - b };
  },
};
