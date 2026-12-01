import { icon } from '../utils/icons.js';

let activeBackdrop = null;

export function closeModal() {
  if (activeBackdrop) {
    activeBackdrop.remove();
    activeBackdrop = null;
  }
}

export function openModal({ title, subtitle = '', bodyHtml, footerHtml = '', wide = false, onMount }) {
  closeModal();

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');

  backdrop.innerHTML = `
    <div class="modal-panel ${wide ? 'modal-panel--wide' : ''}">
      <div class="modal-header">
        <div>
          <h2 class="card-title">${title}</h2>
          ${subtitle ? `<p class="card-subtitle">${subtitle}</p>` : ''}
        </div>
        <button type="button" class="btn btn-ghost btn-icon" data-modal-close aria-label="Close modal">
          ${icon('x', 18)}
        </button>
      </div>
      <div class="modal-body">${bodyHtml}</div>
      ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
    </div>
  `;

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop || e.target.closest('[data-modal-close]')) {
      closeModal();
    }
  });

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', onKeyDown);
    }
  };
  document.addEventListener('keydown', onKeyDown);

  document.body.appendChild(backdrop);
  activeBackdrop = backdrop;

  if (typeof onMount === 'function') {
    onMount(backdrop, closeModal);
  }
}
