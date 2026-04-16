/**
 * gameEngine.js — ゲームループ状態機械
 *
 * 状態:
 *   IDLE → SHOWING_PROBLEM → CORRECT_FEEDBACK | WRONG_FEEDBACK | SEND_TO_BACK_FEEDBACK
 *   → SESSION_COMPLETE
 *
 * UIはイベントリスナーで状態変化に反応する（DOM操作は行わない）。
 */

import { buildQueue } from './problemGenerator.js';
import { getUnit } from '../units/registry.js';
import { getUnitSetting, saveActiveSession, clearActiveSession } from './store.js';

export const STATES = {
  IDLE: 'IDLE',
  SHOWING_PROBLEM: 'SHOWING_PROBLEM',
  CORRECT_FEEDBACK: 'CORRECT_FEEDBACK',
  WRONG_FEEDBACK: 'WRONG_FEEDBACK',
  SEND_TO_BACK_FEEDBACK: 'SEND_TO_BACK_FEEDBACK',
  SESSION_COMPLETE: 'SESSION_COMPLETE',
};

class GameEngine extends EventTarget {
  constructor() {
    super();
    this.state = STATES.IDLE;
    this.session = null;
    this.currentInput = '';
    this._feedbackTimer = null;
  }

  // ===== Public API =====

  startSession(playerId, unitId) {
    const unit = getUnit(unitId);
    if (!unit) throw new Error(`Unknown unit: ${unitId}`);

    const settings = getUnitSetting(unitId) || {};
    const n = settings.n ?? unit.defaultN;
    const m = settings.m ?? unit.defaultM;

    const queue = buildQueue(unit, n);

    this.session = {
      sessionId: 's_' + Date.now(),
      playerId,
      unitId,
      n,
      m,
      startedAt: new Date().toISOString(),
      queue,
      completed: [],
      currentIndex: 0,
    };

    this.currentInput = '';
    this._persist();
    this._transition(STATES.SHOWING_PROBLEM);
  }

  /** 数字を入力バッファに追加 */
  appendDigit(digit) {
    if (this.state !== STATES.SHOWING_PROBLEM) return;
    // マイナス符号は先頭のみ
    if (digit === '-') {
      if (this.currentInput === '') {
        this.currentInput = '-';
        this._emitInput();
      }
      return;
    }
    // 先頭の0は除去
    if (this.currentInput === '0') {
      this.currentInput = String(digit);
    } else if (this.currentInput === '-0') {
      this.currentInput = '-' + digit;
    } else {
      this.currentInput += digit;
    }
    this._emitInput();
  }

  /** 末尾の文字を削除 */
  deleteDigit() {
    if (this.state !== STATES.SHOWING_PROBLEM) return;
    this.currentInput = this.currentInput.slice(0, -1);
    this._emitInput();
  }

  /** 入力バッファをクリア */
  clearInput() {
    if (this.state !== STATES.SHOWING_PROBLEM) return;
    this.currentInput = '';
    this._emitInput();
  }

  /** 答えを送信 */
  submitAnswer() {
    if (this.state !== STATES.SHOWING_PROBLEM) return;
    if (this.currentInput === '' || this.currentInput === '-') return;

    const answered = parseInt(this.currentInput, 10);
    const problem = this._currentProblem();
    problem.totalAttempts++;
    problem.attemptsThisRound++;

    this.currentInput = '';
    this._emitInput();

    if (answered === problem.answer) {
      // 正解
      this._onCorrect(problem);
    } else {
      // 不正解
      this._onWrong(problem);
    }
  }

  getCurrentProblem() {
    return this._currentProblem();
  }

  getSession() {
    return this.session;
  }

  getState() {
    return this.state;
  }

  getInput() {
    return this.currentInput;
  }

  // ===== Internal =====

  _currentProblem() {
    if (!this.session) return null;
    return this.session.queue[this.session.currentIndex] || null;
  }

  _onCorrect(problem) {
    // 完了リストへ移動
    this.session.completed.push({ ...problem, solvedCorrectly: true });
    this.session.queue.splice(this.session.currentIndex, 1);
    // インデックス調整
    if (this.session.currentIndex >= this.session.queue.length) {
      this.session.currentIndex = 0;
    }

    this._persist();
    this._transition(STATES.CORRECT_FEEDBACK);

    clearTimeout(this._feedbackTimer);
    this._feedbackTimer = setTimeout(() => {
      if (this.session.queue.length === 0) {
        this._finishSession();
      } else {
        this._transition(STATES.SHOWING_PROBLEM);
      }
    }, 900);
  }

  _onWrong(problem) {
    const m = this.session.m;

    if (problem.attemptsThisRound <= m) {
      // まだ再試行可能（m=2なら2回まで再試行できる）
      this._persist();
      this._transition(STATES.WRONG_FEEDBACK, {
        remainingRetries: m - problem.attemptsThisRound,
        correctAnswer: problem.answer,
        expression: problem.expression,
      });

      clearTimeout(this._feedbackTimer);
      this._feedbackTimer = setTimeout(() => {
        this._transition(STATES.SHOWING_PROBLEM);
      }, 1200);
    } else {
      // M回失敗 → キュー末尾へ
      const failedAnswer = problem.answer;
      const failedExpression = problem.expression;
      problem.attemptsThisRound = 0; // リセット（次回は再度M回猶予）
      const removed = this.session.queue.splice(this.session.currentIndex, 1)[0];
      this.session.queue.push(removed);
      if (this.session.currentIndex >= this.session.queue.length) {
        this.session.currentIndex = 0;
      }

      this._persist();
      this._transition(STATES.SEND_TO_BACK_FEEDBACK, {
        correctAnswer: failedAnswer,
        expression: failedExpression,
      });

      clearTimeout(this._feedbackTimer);
      this._feedbackTimer = setTimeout(() => {
        this._transition(STATES.SHOWING_PROBLEM);
      }, 1800);
    }
  }

  _finishSession() {
    const now = new Date();
    const startedAt = new Date(this.session.startedAt);
    const durationSeconds = Math.round((now - startedAt) / 1000);
    const correctOnFirst = this.session.completed.filter(p => p.totalAttempts === 1).length;
    const totalAttempts = this.session.completed.reduce((s, p) => s + p.totalAttempts, 0);

    const finishedSession = {
      id: this.session.sessionId,
      playerId: this.session.playerId,
      unitId: this.session.unitId,
      startedAt: this.session.startedAt,
      finishedAt: now.toISOString(),
      durationSeconds,
      status: 'complete',
      problems: this.session.completed.map(p => ({
        expression: p.expression,
        correctAnswer: p.answer,
        attempts: p.totalAttempts,
        retriesUsed: p.attemptsThisRound,
        solvedCorrectly: p.solvedCorrectly,
      })),
      totalProblems: this.session.n,
      correctOnFirst,
      totalAttempts,
    };

    clearActiveSession();
    this._transition(STATES.SESSION_COMPLETE, finishedSession);
  }

  _transition(newState, payload = null) {
    this.state = newState;
    this.dispatchEvent(new CustomEvent('stateChange', {
      detail: { state: newState, payload, engine: this },
    }));
  }

  _emitInput() {
    this.dispatchEvent(new CustomEvent('inputChange', {
      detail: { input: this.currentInput },
    }));
  }

  _persist() {
    saveActiveSession(this.session);
  }
}

// シングルトン
export const engine = new GameEngine();
