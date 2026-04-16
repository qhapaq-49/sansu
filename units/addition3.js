/**
 * たし算（2けた＋2けた）
 * 10〜99 + 10〜99
 */
export default {
  id: 'addition3',
  label: 'たし算 (2けた＋2けた)',
  grade: 2,
  category: 'addition',
  emoji: '➕',
  defaultN: 10,
  defaultM: 2,
  defaultThumbnailEmoji: '🔢',

  generate() {
    const a = Math.floor(Math.random() * 90) + 10; // 10〜99
    const b = Math.floor(Math.random() * 90) + 10; // 10〜99
    return { expression: `${a} ＋ ${b}`, answer: a + b };
  },
};
