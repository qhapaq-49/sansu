/**
 * UnitSelectScreen.js — 単元選択画面
 */
import { UNITS } from '../units/registry.js';
import { getUnitSetting, getPlayer } from '../core/store.js';
import { engine } from '../core/gameEngine.js';

export class UnitSelectScreen {
  constructor(container) {
    this.container = container;
  }

  mount() {
    const playerId = sessionStorage.getItem('currentPlayerId');
    if (!playerId) { location.hash = '#home'; return; }

    const player = getPlayer(playerId);
    const playerName = player ? player.name : 'プレイヤー';

    const cardsHTML = UNITS.map(unit => {
      const settings = getUnitSetting(unit.id) || {};
      const thumbUrl = settings.thumbnailDataUrl || settings.thumbnailUrl || null;
      const thumbHTML = thumbUrl
        ? `<img src="${this._esc(thumbUrl)}" alt="${this._esc(unit.label)}" loading="lazy">`
        : `<span>${unit.emoji || '📚'}</span>`;

      const gradeLabel = `小学${unit.grade}年生`;

      return `
        <button class="unit-card" data-unit-id="${unit.id}">
          <div class="unit-card-thumb">${thumbHTML}</div>
          <div class="unit-card-body">
            <div class="unit-card-label">${this._esc(unit.label)}</div>
            <div class="unit-card-grade">${gradeLabel}</div>
          </div>
        </button>
      `;
    }).join('');

    this.container.innerHTML = `
      <div class="screen">
        <div class="topbar">
          <button class="topbar-back" id="back-btn">←</button>
          <span class="topbar-title">${this._esc(playerName)} — たんげんをえらぼう</span>
        </div>
        <div class="unit-grid">${cardsHTML}</div>
      </div>
    `;

    this.container.querySelector('#back-btn').addEventListener('click', () => {
      location.hash = '#home';
    });

    this.container.querySelector('.unit-grid').addEventListener('click', e => {
      const card = e.target.closest('[data-unit-id]');
      if (!card) return;
      const unitId = card.dataset.unitId;
      const playerId = sessionStorage.getItem('currentPlayerId');
      engine.startSession(playerId, unitId);
      location.hash = '#game';
    });
  }

  unmount() {}

  _esc(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}
