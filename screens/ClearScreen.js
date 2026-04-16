/**
 * ClearScreen.js — セッションクリア画面
 */
import { getUnit } from '../units/registry.js';
import { getUnitSetting } from '../core/store.js';
import { engine } from '../core/gameEngine.js';

export class ClearScreen {
  constructor(container) {
    this.container = container;
  }

  mount() {
    const raw = sessionStorage.getItem('lastSession');
    if (!raw) { location.hash = '#home'; return; }

    const session = JSON.parse(raw);
    const unit = getUnit(session.unitId);
    const settings = getUnitSetting(session.unitId) || {};

    // クリア画像
    const clearImgUrl = settings.clearImageDataUrl || settings.clearImageUrl || null;
    const clearImgHTML = clearImgUrl
      ? `<img src="${this._esc(clearImgUrl)}" alt="クリア">`
      : `<span>${unit?.emoji || '🎉'}</span>`;

    // 時間フォーマット
    const dur = session.durationSeconds || 0;
    const mins = Math.floor(dur / 60);
    const secs = dur % 60;
    const timeStr = mins > 0 ? `${mins}分${secs}秒` : `${secs}秒`;

    const accuracy = session.totalProblems > 0
      ? Math.round((session.correctOnFirst / session.totalProblems) * 100)
      : 0;

    this.container.innerHTML = `
      <div class="clear-screen">
        <div class="clear-image">${clearImgHTML}</div>
        <div class="clear-title">🎉 クリア！</div>

        <div class="clear-stats">
          <div class="clear-stat">
            <div class="clear-stat-value">${timeStr}</div>
            <div class="clear-stat-label">じかん</div>
          </div>
          <div class="clear-stat">
            <div class="clear-stat-value">${session.correctOnFirst} / ${session.totalProblems}</div>
            <div class="clear-stat-label">1かいで正解</div>
          </div>
          <div class="clear-stat">
            <div class="clear-stat-value">${accuracy}%</div>
            <div class="clear-stat-label">せいかいりつ</div>
          </div>
        </div>

        <div class="clear-actions">
          <button class="btn btn-accent btn-block btn-lg" id="play-again-btn">
            もういちど
          </button>
          <button class="btn btn-ghost btn-block" id="back-btn">
            たんげんにもどる
          </button>
        </div>
      </div>
    `;

    this.container.querySelector('#play-again-btn').addEventListener('click', () => {
      engine.startSession(session.playerId, session.unitId);
      location.hash = '#game';
    });

    this.container.querySelector('#back-btn').addEventListener('click', () => {
      location.hash = '#units';
    });
  }

  unmount() {}

  _esc(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}
