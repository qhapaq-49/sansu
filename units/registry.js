/**
 * registry.js — 全単元の一覧
 * 新しい単元を追加するには：
 *   1. units/ に新しいファイルを作成
 *   2. ここに import して UNITS 配列に追加するだけ
 */
import addition1 from './addition1.js';
import addition2 from './addition2.js';
import addition3 from './addition3.js';
import subtraction1 from './subtraction1.js';
import subtraction2 from './subtraction2.js';
import subtraction3 from './subtraction3.js';
import multiplication2 from './multiplication2.js';
import multiplication3 from './multiplication3.js';
import multiplication4 from './multiplication4.js';
import multiplication5 from './multiplication5.js';
import multiplication6 from './multiplication6.js';
import multiplication7 from './multiplication7.js';
import multiplication8 from './multiplication8.js';
import multiplication9 from './multiplication9.js';
import multiplication_all from './multiplication_all.js';

export const UNITS = [
  // たし算
  addition1,      // 1けた＋1けた
  addition2,      // 2けた＋1けた
  addition3,      // 2けた＋2けた
  // ひき算
  subtraction1,   // 1けた－1けた
  subtraction2,   // 2けた－1けた
  subtraction3,   // 2けた－2けた
  // かけ算（段別）
  multiplication2,
  multiplication3,
  multiplication4,
  multiplication5,
  multiplication6,
  multiplication7,
  multiplication8,
  multiplication9,
  // かけ算（全九九）
  multiplication_all,
];

export function getUnit(id) {
  return UNITS.find(u => u.id === id) || null;
}
