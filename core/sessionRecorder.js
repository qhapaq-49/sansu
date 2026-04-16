/**
 * sessionRecorder.js — セッション記録・CSV出力
 */
import { getSessions, getPlayer } from './store.js';
import { getUnit } from '../units/registry.js';

/**
 * 指定プレイヤーのセッション履歴をCSV文字列として返す
 * @param {string|null} playerId - null の場合は全プレイヤー
 */
export function exportCSV(playerId = null) {
  let sessions = getSessions();
  if (playerId) {
    sessions = sessions.filter(s => s.playerId === playerId);
  }

  const header = ['日付', 'プレイヤー', '単元', 'かかった時間(秒)', '問題数', '一発正解数', '総回答回数'];
  const rows = sessions.map(s => {
    const player = getPlayer(s.playerId);
    const unit = getUnit(s.unitId);
    const date = new Date(s.finishedAt || s.startedAt).toLocaleString('ja-JP');
    return [
      date,
      player?.name ?? s.playerId,
      unit?.label ?? s.unitId,
      s.durationSeconds ?? '',
      s.totalProblems ?? '',
      s.correctOnFirst ?? '',
      s.totalAttempts ?? '',
    ];
  });

  const csvLines = [header, ...rows].map(row =>
    row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
  );

  // BOM付きでExcel日本語互換
  return '\uFEFF' + csvLines.join('\r\n');
}

/**
 * CSVファイルをダウンロードさせる
 */
export function downloadCSV(playerId = null) {
  const csv = exportCSV(playerId);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sansu_${playerId || 'all'}_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
