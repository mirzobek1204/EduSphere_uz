import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/dom.js';
import { actions } from '../state.js';
import { LIBRARY_RESOURCES } from '../data/resources.js';
import { openModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';

function openResourceModal(resource, isSaved) {
  openModal({
    title: escapeHtml(resource.title),
    subtitle: `${escapeHtml(resource.subject)} · ${escapeHtml(resource.difficulty)} · ${escapeHtml(resource.readTime)}`,
    wide: true,
    bodyHtml: `
      <p style="font-size:0.95rem;line-height:1.6;">${escapeHtml(resource.summary)}</p>
      <div>
        <h3 style="font-size:0.95rem;margin-bottom:8px;">Key Topics Covered</h3>
        <ul style="display:flex;flex-direction:column;gap:8px;">
          ${resource.outline
            .map(
              (item, idx) => `
              <li style="display:flex;gap:10px;font-size:0.9rem;">
                <span class="font-mono text-xs" style="color:var(--color-primary);font-weight:700;">0${idx + 1}.</span>
                <span>${escapeHtml(item)}</span>
              </li>
            `
            )
            .join('')}
        </ul>
      </div>
      <div class="match-why-box" style="background:var(--bg-soft-teal);border-color:#B7E4DA;">
        <strong>Recommended Study Practice:</strong><br/>
        ${escapeHtml(resource.practiceTip)}
      </div>
      <div class="meta-line">
        <span>Prepared by ${escapeHtml(resource.author)}</span>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span>Format: ${escapeHtml(resource.format)}</span>
      </div>
    `,
    footerHtml: `
      <button type="button" class="btn btn-secondary" data-modal-close>Close</button>
      <button type="button" class="btn btn-primary" id="modal-toggle-save-res">
        ${icon('bookmark', 15)} ${isSaved ? 'Remove from Saved' : 'Save Resource'}
      </button>
    `,
    onMount(modalEl, close) {
      modalEl.querySelector('#modal-toggle-save-res')?.addEventListener('click', () => {
        actions.toggleSaveResource(resource.id);
        close();
        showToast(isSaved ? 'Removed from saved resources.' : 'Saved to your Learning Library!', 'success');
      });
    },
  });
}

export function renderLibraryPage(state) {
  const f = state.ui.libraryFilters;
  const q = f.search.trim().toLowerCase();

  const filtered = LIBRARY_RESOURCES.filter((res) => {
    if (f.savedOnly && !state.savedResourceIds.includes(res.id)) return false;
    if (f.subject !== 'All' && res.category !== f.subject && res.subject !== f.subject) return false;
    if (f.difficulty !== 'All' && res.difficulty !== f.difficulty) return false;
    if (q) {
      const hay = `${res.title} ${res.subject} ${res.summary} ${res.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return `
    <section aria-label="Learning Library">
      <div class="page-header">
        <div>
          <h1 style="display:flex;align-items:center;gap:10px;">
            <span style="color:var(--color-primary);display:inline-flex;">${icon('book-open', 26)}</span>
            Learning Library
          </h1>
          <p class="page-header-subtitle">
            Curated study guides, formula sheets, and lab notes for AKHU Computer Science, AI, and Math courses.
          </p>
        </div>

        <div class="tabs-bar">
          <button type="button" class="tab-btn ${!f.savedOnly ? 'active' : ''}" data-lib-saved="false">
            All Resources <span class="tab-count">${LIBRARY_RESOURCES.length}</span>
          </button>
          <button type="button" class="tab-btn ${f.savedOnly ? 'active' : ''}" data-lib-saved="true">
            Saved <span class="tab-count">${state.savedResourceIds.length}</span>
          </button>
        </div>
      </div>

      <div class="skillswap-filter-panel">
        <div class="landing-grid-3" style="gap:12px;">
          <div class="search-field">
            <span class="search-field-icon">${icon('search', 16)}</span>
            <input type="search" id="lib-search" class="form-input" placeholder="Search guides, formulas, or topics..." value="${escapeHtml(f.search)}" />
          </div>

          <select id="lib-category" class="form-select" aria-label="Filter library by subject category">
            <option value="All">All Subject Areas</option>
            <option value="Computer Science" ${f.subject === 'Computer Science' ? 'selected' : ''}>Computer Science</option>
            <option value="Mathematics" ${f.subject === 'Mathematics' ? 'selected' : ''}>Mathematics</option>
            <option value="Artificial Intelligence" ${f.subject === 'Artificial Intelligence' ? 'selected' : ''}>Artificial Intelligence</option>
            <option value="General Academic" ${f.subject === 'General Academic' ? 'selected' : ''}>General Academic</option>
          </select>

          <select id="lib-difficulty" class="form-select" aria-label="Filter library by difficulty">
            <option value="All">All Levels</option>
            <option value="Beginner" ${f.difficulty === 'Beginner' ? 'selected' : ''}>Beginner</option>
            <option value="Intermediate" ${f.difficulty === 'Intermediate' ? 'selected' : ''}>Intermediate</option>
            <option value="Advanced" ${f.difficulty === 'Advanced' ? 'selected' : ''}>Advanced</option>
          </select>
        </div>
      </div>

      ${
        filtered.length === 0
          ? `
        <div class="empty-state">
          <div class="empty-state-icon">${icon('book-open', 22)}</div>
          <h3>No matching resources</h3>
          <p class="text-sm text-muted">Try adjusting your filters or browsing all library guides.</p>
          <button type="button" class="btn btn-primary btn-sm" id="btn-reset-lib">Show All Resources</button>
        </div>
      `
          : `
        <div class="library-grid">
          ${filtered
            .map((res) => {
              const isSaved = state.savedResourceIds.includes(res.id);
              return `
                <article class="resource-card">
                  <div class="meta-line">
                    <span style="font-weight:600;color:var(--color-primary);">${escapeHtml(res.category)}</span>
                    <span class="meta-sep" aria-hidden="true">·</span>
                    <span>${escapeHtml(res.difficulty)}</span>
                    <span class="meta-sep" aria-hidden="true">·</span>
                    <span>${escapeHtml(res.readTime)}</span>
                  </div>

                  <h3 style="font-size:1.02rem;">${escapeHtml(res.title)}</h3>
                  <p class="text-sm text-muted" style="flex:1;">${escapeHtml(res.summary)}</p>

                  <div style="display:flex;gap:8px;padding-top:6px;">
                    <button type="button" class="btn btn-primary btn-sm" style="flex:1;" data-view-res="${escapeHtml(res.id)}">
                      Read Guide
                    </button>
                    <button type="button" class="btn ${isSaved ? 'btn-soft-teal' : 'btn-secondary'} btn-sm" data-save-res="${escapeHtml(res.id)}">
                      ${icon('bookmark', 14)} ${isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `
      }
    </section>
  `;
}

export function bindLibraryEvents(root, state) {
  root.querySelectorAll('[data-lib-saved]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.setLibraryFilters({ savedOnly: btn.dataset.libSaved === 'true' });
    });
  });

  const searchInput = root.querySelector('#lib-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      actions.setLibraryFilters({ search: e.target.value });
      const next = document.querySelector('#lib-search');
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    });
  }

  root.querySelector('#lib-category')?.addEventListener('change', (e) => {
    actions.setLibraryFilters({ subject: e.target.value });
  });
  root.querySelector('#lib-difficulty')?.addEventListener('change', (e) => {
    actions.setLibraryFilters({ difficulty: e.target.value });
  });
  root.querySelector('#btn-reset-lib')?.addEventListener('click', () => {
    actions.setLibraryFilters({ search: '', subject: 'All', difficulty: 'All', savedOnly: false });
  });

  root.querySelectorAll('[data-view-res]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const res = LIBRARY_RESOURCES.find((r) => r.id === btn.dataset.viewRes);
      if (res) openResourceModal(res, state.savedResourceIds.includes(res.id));
    });
  });

  root.querySelectorAll('[data-save-res]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.saveRes;
      const wasSaved = state.savedResourceIds.includes(id);
      actions.toggleSaveResource(id);
      showToast(wasSaved ? 'Removed from saved resources.' : 'Saved to Learning Library!', 'success');
    });
  });
}
