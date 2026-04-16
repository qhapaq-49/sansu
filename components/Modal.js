/**
 * Modal.js — 汎用モーダルコンポーネント
 * 使用例:
 *   const modal = new Modal({ title: '…', content: el, onConfirm, onCancel });
 *   modal.open();
 */
export class Modal {
  constructor({ title, contentHTML, confirmLabel = 'OK', cancelLabel = 'キャンセル', onConfirm, onCancel } = {}) {
    this.title = title;
    this.contentHTML = contentHTML;
    this.confirmLabel = confirmLabel;
    this.cancelLabel = cancelLabel;
    this.onConfirm = onConfirm;
    this.onCancel = onCancel;
    this._backdrop = null;
  }

  open() {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal-title">${this.title}</div>
        <div class="modal-body">${this.contentHTML}</div>
        <div class="modal-actions">
          ${this.cancelLabel ? `<button class="btn btn-ghost" data-action="cancel">${this.cancelLabel}</button>` : ''}
          <button class="btn btn-primary" data-action="confirm">${this.confirmLabel}</button>
        </div>
      </div>
    `;

    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) this._cancel();
    });

    backdrop.querySelector('[data-action="confirm"]')?.addEventListener('click', () => this._confirm());
    backdrop.querySelector('[data-action="cancel"]')?.addEventListener('click', () => this._cancel());

    document.body.appendChild(backdrop);
    this._backdrop = backdrop;

    // フォーカス管理
    const firstInput = backdrop.querySelector('input, button');
    firstInput?.focus();
  }

  close() {
    this._backdrop?.remove();
    this._backdrop = null;
  }

  /** モーダル内の要素を取得するヘルパー */
  querySelector(sel) {
    return this._backdrop?.querySelector(sel);
  }

  _confirm() {
    this.onConfirm?.(this);
  }

  _cancel() {
    this.close();
    this.onCancel?.();
  }
}
