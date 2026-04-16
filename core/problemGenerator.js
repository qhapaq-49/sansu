/**
 * problemGenerator.js — 問題キュー生成
 * N問の重複なし問題セットを生成する
 */

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 指定単元のN問キューを生成する
 * @param {object} unit - 単元定義オブジェクト
 * @param {number} n - 出題数
 * @returns {Array} キュー（{ expression, answer, attemptsThisRound, totalAttempts }[]）
 */
export function buildQueue(unit, n) {
  const seen = new Set();
  const queue = [];
  const maxAttempts = n * 30;
  let attempts = 0;

  while (queue.length < n && attempts < maxAttempts) {
    const p = unit.generate();
    if (!seen.has(p.expression)) {
      seen.add(p.expression);
      queue.push({
        expression: p.expression,
        answer: p.answer,
        attemptsThisRound: 0,
        totalAttempts: 0,
      });
    }
    attempts++;
  }

  // 問題空間が小さい単元向けフォールバック
  if (queue.length < n && typeof unit.enumerate === 'function') {
    const all = unit.enumerate().filter(p => !seen.has(p.expression));
    shuffle(all);
    for (const p of all) {
      if (queue.length >= n) break;
      seen.add(p.expression);
      queue.push({
        expression: p.expression,
        answer: p.answer,
        attemptsThisRound: 0,
        totalAttempts: 0,
      });
    }
  }

  return queue;
}
