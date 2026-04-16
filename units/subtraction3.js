/**
 * ひき算（2けた－2けた）
 * a ∈ [20,99], b ∈ [10, a-1]（必ず正の答え）
 */
export default {
  id: 'subtraction3',
  label: 'ひき算 (2けた－2けた)',
  grade: 2,
  category: 'subtraction',
  emoji: '➖',
  defaultN: 10,
  defaultM: 2,
  defaultThumbnailEmoji: '🔢',

  generate() {
    const a = Math.floor(Math.random() * 80) + 20; // 20〜99
    const b = Math.floor(Math.random() * (a - 10)) + 10; // 10〜a-1
    return { expression: `${a} ー ${b}`, answer: a - b };
  },
};
