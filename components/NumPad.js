/**
 * NumPad.js — タップ式数字入力コンポーネント
 * engine に直接コマンドを送る。
 */
import { engine, STATES } from '../core/gameEngine.js';

export class NumPad {
  constructor(container) {
    this.container = container;
    this._render();
    this._attachListeners();
  }

  _render() {
    this.container.innerHTML = `
      <div class="numpad">
        <div class="numpad-grid">
          <button class="numpad-btn" data-digit="7">7</button>
          <button class="numpad-btn" data-digit="8">8</button>
          <button class="numpad-btn" data-digit="9">9</button>
          <button class="numpad-btn" data-digit="4">4</button>
          <button class="numpad-btn" data-digit="5">5</button>
          <button class="numpad-btn" data-digit="6">6</button>
          <button class="numpad-btn" data-digit="1">1</button>
          <button class="numpad-btn" data-digit="2">2</button>
          <button class="numpad-btn" data-digit="3">3</button>
          <button class="numpad-btn numpad-btn-delete" data-action="delete">⌫</button>
          <button class="numpad-btn" data-digit="0">0</button>
          <button class="numpad-btn" data-digit="-">－</button>
          <button class="numpad-btn numpad-btn-submit" data-action="submit" disabled>
            けいさん ✓
          </button>
        </div>
      </div>
    `;
    this.submitBtn = this.container.querySelector('[data-action="submit"]');
  }

  _attachListeners() {
    this.container.addEventListener('click', e => {
      const btn = e.target.closest('[data-digit], [data-action]');
      if (!btn) return;

      const digit = btn.dataset.digit;
      const action = btn.dataset.action;

      if (digit !== undefined) {
        engine.appendDigit(digit);
      } else if (action === 'delete') {
        engine.deleteDigit();
      } else if (action === 'submit') {
        engine.submitAnswer();
      }
    });

    // 入力変化でボタン状態を更新
    engine.addEventListener('inputChange', e => {
      const input = e.detail.input;
      this.submitBtn.disabled = (input === '' || input === '-');
    });

    // キーボードサポート
    this._keyHandler = e => {
      if (engine.getState() !== STATES.SHOWING_PROBLEM) return;
      if (e.key >= '0' && e.key <= '9') engine.appendDigit(e.key);
      else if (e.key === 'Backspace') engine.deleteDigit();
      else if (e.key === 'Enter') engine.submitAnswer();
      else if (e.key === '-') engine.appendDigit('-');
    };
    document.addEventListener('keydown', this._keyHandler);
  }

  destroy() {
    document.removeEventListener('keydown', this._keyHandler);
  }
}
