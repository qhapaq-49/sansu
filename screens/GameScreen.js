/**
 * GameScreen.js — 問題セッション画面
 */
import { engine, STATES } from '../core/gameEngine.js';
import { NumPad } from '../components/NumPad.js';
import { getUnit } from '../units/registry.js';
import { addSession } from '../core/store.js';

export class GameScreen {
  constructor(container) {
    this.container = container;
    this._numPad = null;
    this._stateHandler = null;
    this._inputHandler = null;
  }

  mount() {
    if (engine.getState() === STATES.IDLE) {
      location.hash = '#units';
      return;
    }

    this._render();
    this._attachListeners();
    this._syncState(engine.getState());
  }

  unmount() {
    engine.removeEventListener('stateChange', this._stateHandler);
    engine.removeEventListener('inputChange', this._inputHandler);
    this._numPad?.destroy();
    this._numPad = null;
  }

  _render() {
    const session = engine.getSession();
    const unit = getUnit(session.unitId);

    this.container.innerHTML = `
      <div class="game-screen">
        <div style="background:var(--color-primary);">
          <div class="topbar" style="background:transparent; box-shadow:none;">
            <button class="topbar-back" id="quit-btn" title="やめる">✕</button>
            <span class="topbar-title">${this._esc(unit?.label || '')}</span>
          </div>
          <div class="game-progress">
            <span id="progress-text"></span>
            <span id="retry-info"></span>
          </div>
          <div class="game-progress-bar">
            <div class="game-progress-bar-fill" id="progress-bar"></div>
          </div>
        </div>

        <div class="game-problem-area">
          <div class="game-problem-expression" id="expression-display"></div>
          <div class="game-input-display empty" id="input-display">？</div>
          <div class="game-retry-info" id="retry-text"></div>
        </div>

        <div id="numpad-container"></div>

        <div class="feedback-overlay" id="feedback-overlay" style="display:none;">
          <div class="feedback-badge" id="feedback-badge"></div>
        </div>
      </div>
    `;

    this._numPad = new NumPad(this.container.querySelector('#numpad-container'));

    this.container.querySelector('#quit-btn').addEventListener('click', () => {
      if (confirm('やめますか？')) {
        location.hash = '#units';
      }
    });
  }

  _attachListeners() {
    this._stateHandler = e => this._syncState(e.detail.state, e.detail.payload);
    this._inputHandler = e => this._syncInput(e.detail.input);

    engine.addEventListener('stateChange', this._stateHandler);
    engine.addEventListener('inputChange', this._inputHandler);
  }

  _syncState(state, payload = null) {
    const session = engine.getSession();
    if (!session) return;

    const totalN = session.n;
    const completedCount = session.completed?.length ?? 0;
    const remaining = session.queue?.length ?? 0;
    const progress = totalN > 0 ? (completedCount / totalN) * 100 : 0;

    const progressText = this.container.querySelector('#progress-text');
    const progressBar = this.container.querySelector('#progress-bar');
    const expressionDisplay = this.container.querySelector('#expression-display');
    const retryText = this.container.querySelector('#retry-text');
    const feedbackOverlay = this.container.querySelector('#feedback-overlay');
    const feedbackBadge = this.container.querySelector('#feedback-badge');

    if (progressText) progressText.textContent = `${completedCount} / ${totalN} もん クリア`;
    if (progressBar) progressBar.style.width = `${progress}%`;

    const problem = engine.getCurrentProblem();

    if (state === STATES.SHOWING_PROBLEM) {
      feedbackOverlay.style.display = 'none';
      if (problem) {
        expressionDisplay.textContent = `${problem.expression} ＝`;
        retryText.textContent = problem.attemptsThisRound > 0
          ? `のこり ${session.m - problem.attemptsThisRound} かい`
          : '';
      }

    } else if (state === STATES.CORRECT_FEEDBACK) {
      feedbackBadge.textContent = '⭕';
      feedbackBadge.className = 'feedback-badge feedback-correct';
      feedbackOverlay.style.display = 'flex';

    } else if (state === STATES.WRONG_FEEDBACK) {
      feedbackBadge.textContent = '✖';
      feedbackBadge.className = 'feedback-badge feedback-wrong';
      feedbackOverlay.style.display = 'flex';
      if (payload) {
        retryText.textContent = `もう いちど！（のこり ${payload.remainingRetries} かい）`;
      }

    } else if (state === STATES.SEND_TO_BACK_FEEDBACK) {
      feedbackBadge.textContent = '😢';
      feedbackBadge.className = 'feedback-badge';
      feedbackOverlay.style.display = 'flex';
      if (payload) {
        expressionDisplay.textContent = `${payload.expression} ＝ ${payload.correctAnswer}`;
        retryText.textContent = 'あとでもういちどやるよ！';
      }

    } else if (state === STATES.SESSION_COMPLETE) {
      // セッション保存してクリア画面へ
      if (payload) {
        addSession(payload);
        sessionStorage.setItem('lastSession', JSON.stringify(payload));
      }
      location.hash = '#clear';
    }
  }

  _syncInput(input) {
    const display = this.container.querySelector('#input-display');
    if (!display) return;
    if (input === '') {
      display.textContent = '？';
      display.classList.add('empty');
    } else {
      display.textContent = input;
      display.classList.remove('empty');
    }
  }

  _esc(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
}
