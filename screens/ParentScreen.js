/**
 * ParentScreen.js — 保護者ダッシュボード
 * - プレイヤー別セッション履歴
 * - CSVダウンロード
 * - 単元ごとのN・M・サムネ設定
 */
import { getPlayers, getSessionsByPlayer, getUnitSetting, saveUnitSetting } from '../core/store.js';
import { UNITS } from '../units/registry.js';
import { downloadCSV } from '../core/sessionRecorder.js';

export class ParentScreen {
  constructor(container) {
    this.container = container;
    this._selectedPlayerId = null;
  }

  mount() {
    const players = getPlayers();
    this._selectedPlayerId = players[0]?.id || null;
    this._render(players);
  }

  unmount() {}

  _render(players) {
    const tabsHTML = players.map(p => `
      <button class="player-tab ${p.id === this._selectedPlayerId ? 'active' : ''}" data-pid="${p.id}">
        ${p.avatar} ${this._esc(p.name)}
      </button>
    `).join('');

    const unitSettingsHTML = UNITS.map(unit => {
      const s = getUnitSetting(unit.id) || {};
      const n = s.n ?? unit.defaultN;
      const m = s.m ?? unit.defaultM;
      const thumbUrl = s.thumbnailUrl || '';
      const clearUrl = s.clearImageUrl || '';
      const hasThumb = !!(s.thumbnailDataUrl || s.thumbnailUrl);
      const hasClear = !!(s.clearImageDataUrl || s.clearImageUrl);
      return `
        <div class="unit-setting-item" data-uid="${unit.id}">
          <div class="unit-setting-header">
            <span class="unit-setting-label">${unit.emoji || ''} ${this._esc(unit.label)}</span>
          </div>
          <div class="unit-setting-fields">
            <div class="field-group">
              <label>問題数 (N)</label>
              <input class="field-input unit-n" type="number" min="1" max="50" value="${n}">
            </div>
            <div class="field-group">
              <label>やり直し回数 (M)</label>
              <input class="field-input unit-m" type="number" min="0" max="10" value="${m}">
            </div>
            <div class="field-group" style="flex-basis:100%">
              <label>サムネ画像URL ${hasThumb ? '<span style="color:var(--color-success)">●設定済</span>' : ''}</label>
              <input class="field-input unit-thumb-url" type="url" value="${this._esc(thumbUrl)}" placeholder="https://...">
            </div>
            <div class="field-group" style="flex-basis:100%">
              <label>サムネ画像ファイル</label>
              <input class="field-input unit-thumb-file" type="file" accept="image/*">
            </div>
            ${hasThumb ? `<div style="flex-basis:100%"><button class="btn btn-danger" style="width:auto;padding:6px 12px;font-size:0.85rem;" data-action="reset-thumb">サムネをリセット</button></div>` : ''}
            <div class="field-group" style="flex-basis:100%">
              <label>クリア画像URL ${hasClear ? '<span style="color:var(--color-success)">●設定済</span>' : ''}</label>
              <input class="field-input unit-clear-url" type="url" value="${this._esc(clearUrl)}" placeholder="https://...">
            </div>
            <div class="field-group" style="flex-basis:100%">
              <label>クリア画像ファイル</label>
              <input class="field-input unit-clear-file" type="file" accept="image/*">
            </div>
            ${hasClear ? `<div style="flex-basis:100%"><button class="btn btn-danger" style="width:auto;padding:6px 12px;font-size:0.85rem;" data-action="reset-clear">クリア画像をリセット</button></div>` : ''}
            <div style="flex-basis:100%">
              <button class="btn btn-primary" style="width:auto;padding:8px 16px;" data-action="save-unit">保存</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    this.container.innerHTML = `
      <div class="parent-screen">
        <div class="topbar">
          <button class="topbar-back" id="back-btn">←</button>
          <span class="topbar-title">保護者メニュー</span>
        </div>

        <div class="parent-content">
          <!-- プレイヤータブ -->
          <div>
            <div class="parent-section-title">プレイヤー</div>
            <div class="player-tabs" id="player-tabs">
              ${tabsHTML}
              ${players.length === 0 ? '<span class="text-muted">プレイヤーがいません</span>' : ''}
            </div>
          </div>

          <!-- 履歴テーブル -->
          <div class="card" style="overflow-x:auto;">
            <div id="history-area"></div>
          </div>

          <!-- CSVダウンロード -->
          <button class="btn btn-ghost btn-block" id="csv-btn">
            📥 CSVでダウンロード
          </button>

          <!-- 単元設定 -->
          <div>
            <div class="parent-section-title">単元の設定</div>
            <div class="card">
              ${unitSettingsHTML}
            </div>
          </div>
        </div>
      </div>
    `;

    this._renderHistory();
    this._attachListeners();
  }

  _renderHistory() {
    const area = this.container.querySelector('#history-area');
    if (!area) return;

    if (!this._selectedPlayerId) {
      area.innerHTML = '<p class="text-muted" style="padding:16px">プレイヤーを選択してください</p>';
      return;
    }

    const sessions = getSessionsByPlayer(this._selectedPlayerId);
    if (sessions.length === 0) {
      area.innerHTML = '<p class="text-muted" style="padding:16px">まだきろくがありません</p>';
      return;
    }

    const rowsHTML = [...sessions].reverse().map(s => {
      const date = new Date(s.finishedAt || s.startedAt).toLocaleDateString('ja-JP');
      const dur = s.durationSeconds ? `${Math.floor(s.durationSeconds/60)}分${s.durationSeconds%60}秒` : '—';
      const score = `${s.correctOnFirst}/${s.totalProblems}`;
      const unitObj = UNITS.find(u => u.id === s.unitId);
      const unitLabel = unitObj ? unitObj.label : s.unitId;
      return `
        <tr>
          <td>${date}</td>
          <td>${this._esc(unitLabel)}</td>
          <td>${dur}</td>
          <td>${score}</td>
        </tr>
      `;
    }).join('');

    area.innerHTML = `
      <table class="session-table">
        <thead>
          <tr><th>日付</th><th>単元</th><th>じかん</th><th>一発正解</th></tr>
        </thead>
        <tbody>${rowsHTML}</tbody>
      </table>
    `;
  }

  _attachListeners() {
    this.container.querySelector('#back-btn').addEventListener('click', () => {
      location.hash = '#home';
    });

    // プレイヤータブ切り替え
    this.container.querySelector('#player-tabs')?.addEventListener('click', e => {
      const tab = e.target.closest('[data-pid]');
      if (!tab) return;
      this._selectedPlayerId = tab.dataset.pid;
      this.container.querySelectorAll('.player-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      this._renderHistory();
    });

    // CSV
    this.container.querySelector('#csv-btn').addEventListener('click', () => {
      downloadCSV(this._selectedPlayerId);
    });

    // 単元設定保存
    this.container.querySelectorAll('[data-action="save-unit"]').forEach(btn => {
      btn.addEventListener('click', async e => {
        const item = e.target.closest('[data-uid]');
        const uid = item.dataset.uid;
        const n = parseInt(item.querySelector('.unit-n').value, 10);
        const m = parseInt(item.querySelector('.unit-m').value, 10);
        const thumbUrl = item.querySelector('.unit-thumb-url').value.trim();
        const clearUrl = item.querySelector('.unit-clear-url').value.trim();

        const patch = { n: isNaN(n) ? undefined : n, m: isNaN(m) ? undefined : m };
        // URLが空になっていたら明示的に null で上書き
        patch.thumbnailUrl = thumbUrl || null;
        patch.clearImageUrl = clearUrl || null;

        // ファイルアップロード（base64）
        const thumbFile = item.querySelector('.unit-thumb-file').files[0];
        if (thumbFile) patch.thumbnailDataUrl = await this._readFileAsDataUrl(thumbFile);

        const clearFile = item.querySelector('.unit-clear-file').files[0];
        if (clearFile) patch.clearImageDataUrl = await this._readFileAsDataUrl(clearFile);

        saveUnitSetting(uid, patch);
        btn.textContent = '保存しました ✓';
        setTimeout(() => {
          btn.textContent = '保存';
          // 設定済みバッジを再描画
          this._rerender();
        }, 1500);
      });
    });

    // サムネリセット
    this.container.querySelectorAll('[data-action="reset-thumb"]').forEach(btn => {
      btn.addEventListener('click', e => {
        const item = e.target.closest('[data-uid]');
        const uid = item.dataset.uid;
        saveUnitSetting(uid, { thumbnailUrl: null, thumbnailDataUrl: null });
        this._rerender();
      });
    });

    // クリア画像リセット
    this.container.querySelectorAll('[data-action="reset-clear"]').forEach(btn => {
      btn.addEventListener('click', e => {
        const item = e.target.closest('[data-uid]');
        const uid = item.dataset.uid;
        saveUnitSetting(uid, { clearImageUrl: null, clearImageDataUrl: null });
        this._rerender();
      });
    });
  }

  /** 設定変更後に画面を再描画する */
  _rerender() {
    const players = getPlayers();
    this._render(players);
  }

  _readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  _esc(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}
