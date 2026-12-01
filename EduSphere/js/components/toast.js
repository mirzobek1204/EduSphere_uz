import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/dom.js';

let toastContainer = null;

function ensureContainer() {
  if (!toastContainer || !document.body.contains(toastContainer)) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    toastContainer.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastContainer);
  }
  return toastContainer;
}

export function showToast(message, type = 'success', duration = 3400) {
  if (typeof document === 'undefined') return;
  const container = ensureContainer();
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  const iconName = type === 'error' ? 'alert-circle' : type === 'info' ? 'info' : 'check-circle';
  el.innerHTML = `
    <span class="toast-icon">${icon(iconName, 18)}</span>
    <span style="flex:1;line-height:1.4;">${escapeHtml(message)}</span>
  `;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    el.style.transition = 'opacity 160ms, transform 160ms';
    setTimeout(() => el.remove(), 180);
  }, duration);
}
