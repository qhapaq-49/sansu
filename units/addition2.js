/**
 * たし算（2けた＋1けた）
 * 10〜99 + 1〜9
 */
export default {
  id: 'addition2',
  label: 'たし算 (2けた＋1けた)',
  grade: 1,
  category: 'addition',
  emoji: '➕',
  defaultN: 10,
  defaultM: 2,
  defaultThumbnailEmoji: '➕',

  generate() {
    const a = Math.floor(Math.random() * 90) + 10; // 10〜99
    const b = Math.floor(Math.random() * 9) + 1;   // 1〜9
    return { expression: `${a} ＋ ${b}`, answer: a + b };
  },
};
