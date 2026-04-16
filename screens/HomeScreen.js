/**
 * HomeScreen.js — プレイヤー選択画面
 */
import { getPlayers, addPlayer } from '../core/store.js';
import { Modal } from '../components/Modal.js';

const AVATARS = ['🐱', '🐶', '🐻', '🐼', '🐸', '🐯', '🦁', '🐮', '🐷', '🐔',
                 '🦊', '🐺', '🐨', '🦝', '🐭', '🐹', '🐰', '🦄', '🐲', '⭐'];

export class HomeScreen {
  constructor(container) {
    this.container = container;
    this._selectedAvatar = AVATARS[0];
  }

  mount() {
    this._render();
    this._attachListeners();
  }

  unmount() {}

  _render() {
    const players = getPlayers();
    const playerCardsHTML = players.map(p => `
      <button class="player-card" data-player-id="${p.id}">
        <div class="player-card-avatar">${p.avatar}</div>
        <div class="player-card-name">${this._esc(p.name)}</div>
      </button>
    `).join('');

    this.container.innerHTML = `
      <div class="screen">
        <div class="home-header">
          <div class="home-title">さんすう れんしゅう</div>
          <div class="home-subtitle">だれがやる？</div>
        </div>
        <div class="home-content">
          <div class="player-grid" id="player-grid">
            ${playerCardsHTML}
            <button class="player-card player-card-add" id="add-player-btn">
              <div class="player-card-avatar">➕</div>
              <div class="player-card-name">ついか</div>
            </button>
          </div>
        </div>
        <div class="home-footer">
          <button class="btn btn-ghost" id="parent-btn">保護者メニュー</button>
        </div>
      </div>
    `;
  }

  _attachListeners() {
    this.container.querySelector('#add-player-btn').addEventListener('click', () => {
      this._openAddPlayerModal();
    });

    this.container.querySelector('#parent-btn').addEventListener('click', () => {
      location.hash = '#parent';
    });

    this.container.querySelector('#player-grid').addEventListener('click', e => {
      const card = e.target.closest('[data-player-id]');
      if (!card) return;
      const playerId = card.dataset.playerId;
      sessionStorage.setItem('currentPlayerId', playerId);
      location.hash = '#units';
    });
  }

  _openAddPlayerModal() {
    this._selectedAvatar = AVATARS[0];

    const avatarGridHTML = AVATARS.map((av, i) => `
      <button class="avatar-option ${i === 0 ? 'selected' : ''}" data-avatar="${av}">${av}</button>
    `).join('');

    const modal = new Modal({
      title: 'プレイヤーをついか',
      contentHTML: `
        <div class="field-group" style="margin-bottom:12px">
          <label>なまえ</label>
          <input class="field-input" id="new-player-name" type="text" maxlength="10" placeholder="なまえを入れてね" autocomplete="off">
        </div>
        <div class="parent-section-title" style="margin-bottom:6px">キャラクター</div>
        <div class="avatar-grid">${avatarGridHTML}</div>
      `,
      confirmLabel: 'ついか',
      cancelLabel: 'キャンセル',
      onConfirm: (m) => {
        const name = m.querySelector('#new-player-name')?.value.trim();
        if (!name) {
          m.querySelector('#new-player-name').focus();
          return;
        }
        addPlayer(name, this._selectedAvatar);
        m.close();
        this._render();
        this._attachListeners();
      },
    });

    modal.open();

    // アバター選択ロジック
    const backdrop = document.querySelector('.modal-backdrop');
    backdrop.addEventListener('click', e => {
      const btn = e.target.closest('[data-avatar]');
      if (!btn) return;
      backdrop.querySelectorAll('.avatar-option').forEach(el => el.classList.remove('selected'));
      btn.classList.add('selected');
      this._selectedAvatar = btn.dataset.avatar;
    });

    backdrop.querySelector('#new-player-name')?.focus();
  }

  _esc(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}
