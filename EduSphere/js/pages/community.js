import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/dom.js';
import { actions } from '../state.js';
import { filterPosts } from '../services/communityService.js';
import { getStudentById } from '../services/studentService.js';
import { ALL_SUBJECTS } from '../data/subjects.js';
import { openModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { openStudentProfileModal } from './skillswap.js';

function openCreatePostModal() {
  openModal({
    title: 'New AKHU Academic Discussion',
    subtitle: 'Ask a question, share study notes, or invite peers to collaborate.',
    bodyHtml: `
      <form id="create-post-form" class="auth-form">
        <div class="form-group">
          <label for="post-subject" class="form-label">Academic Subject</label>
          <select id="post-subject" class="form-select">
            ${ALL_SUBJECTS.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label for="post-title" class="form-label">Discussion Title</label>
          <input type="text" id="post-title" class="form-input" placeholder="e.g. Best way to visualize eigenvalues in 2D?" required />
        </div>
        <div class="form-group">
          <label for="post-body" class="form-label">Details or Question</label>
          <textarea id="post-body" class="form-textarea" placeholder="Share context, what you've tried, or study tips..." required></textarea>
        </div>
      </form>
    `,
    footerHtml: `
      <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
      <button type="submit" form="create-post-form" class="btn btn-primary">${icon('send', 15)} Publish Post</button>
    `,
    onMount(modalEl, close) {
      modalEl.querySelector('#create-post-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const subject = modalEl.querySelector('#post-subject').value;
        const title = modalEl.querySelector('#post-title').value.trim();
        const body = modalEl.querySelector('#post-body').value.trim();
        if (title.length < 4 || body.length < 6) {
          showToast('Please enter a descriptive title and body.', 'error');
          return;
        }
        actions.createPost({ subject, title, body });
        close();
        showToast('Discussion published to AKHU Community!', 'success');
      });
    },
  });
}

export function renderCommunityPage(state) {
  const f = state.ui.communityFilters;
  const filteredPosts = filterPosts(state.posts, f);
  const uid = state.currentUser.id;

  return `
    <section aria-label="AKHU Academic Community">
      <div class="page-header">
        <div>
          <h1 style="display:flex;align-items:center;gap:10px;">
            <span style="color:var(--color-primary);display:inline-flex;">${icon('users', 26)}</span>
            AKHU Academic Community
          </h1>
          <p class="page-header-subtitle">
            Knowledge-focused discussions, exam tips, and study Q&amp;A across Al-Khwarizmi University.
          </p>
        </div>

        <button type="button" class="btn btn-primary" id="btn-new-post">
          ${icon('plus', 16)} Ask Question / Share Note
        </button>
      </div>

      <div class="skillswap-filter-panel" style="margin-bottom:20px;">
        <div class="landing-grid-2" style="gap:12px;">
          <div class="search-field">
            <span class="search-field-icon">${icon('search', 16)}</span>
            <input type="search" id="comm-search" class="form-input" placeholder="Search discussions by keyword..." value="${escapeHtml(f.search)}" />
          </div>
          <select id="comm-subject" class="form-select" aria-label="Filter discussions by subject">
            <option value="All">All Subjects</option>
            ${ALL_SUBJECTS.map((s) => `<option value="${escapeHtml(s)}" ${f.subject === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="community-layout">
        <div style="display:flex;flex-direction:column;gap:16px;">
          ${
            filteredPosts.length === 0
              ? `
            <div class="empty-state">
              <div class="empty-state-icon">${icon('message-square', 22)}</div>
              <h3>No discussions match your filter</h3>
              <p class="text-sm text-muted">Start a new academic discussion or reset your subject filter.</p>
            </div>
          `
              : filteredPosts
                  .map((post) => {
                    const author =
                      post.authorId === uid
                        ? state.currentUser
                        : getStudentById(state.students, post.authorId) || state.students[0];
                    const hasLiked = post.likes.includes(uid);
                    return `
                      <article class="post-card" data-post-id="${escapeHtml(post.id)}">
                        <div class="post-author-row">
                          <button type="button" style="display:flex;align-items:center;gap:10px;text-align:left;" data-comm-author="${escapeHtml(author.id)}">
                            <img src="${escapeHtml(author.avatar)}" alt="${escapeHtml(author.name)}" class="avatar avatar-md" />
                            <div>
                              <div style="font-weight:700;font-size:0.94rem;">${escapeHtml(author.name)}</div>
                              <div class="meta-line">
                                <span>${escapeHtml(author.university)} · ${escapeHtml(author.major)}</span>
                                <span class="meta-sep" aria-hidden="true">·</span>
                                <span>${escapeHtml(post.createdAt)}</span>
                              </div>
                            </div>
                          </button>
                          <span class="text-xs" style="font-weight:600;color:var(--color-primary);">${escapeHtml(post.subject)}</span>
                        </div>

                        <div>
                          <h3 style="font-size:1.05rem;margin-bottom:6px;">${escapeHtml(post.title)}</h3>
                          <p class="text-sm" style="color:var(--text-main);line-height:1.6;">${escapeHtml(post.body)}</p>
                        </div>

                        <div class="post-actions-row">
                          <button type="button" class="btn btn-sm ${hasLiked ? 'btn-soft-teal' : 'btn-ghost'}" data-like-post="${escapeHtml(post.id)}">
                            ${icon('heart', 15)} <span class="tabular-nums">${post.likes.length}</span> Helpful
                          </button>
                          <span class="text-xs text-muted">${icon('message-square', 14)} ${post.comments.length} Replies</span>
                        </div>

                        <div class="comments-list">
                          ${post.comments
                            .map((c) => {
                              const cAuthor =
                                c.authorId === uid
                                  ? state.currentUser
                                  : getStudentById(state.students, c.authorId) || state.students[0];
                              return `
                                <div class="comment-item">
                                  <div style="display:flex;justify-content:space-between;margin-bottom:2px;">
                                    <strong>${escapeHtml(cAuthor.name)}</strong>
                                    <span class="text-xs text-muted">${escapeHtml(c.createdAt)}</span>
                                  </div>
                                  <p>${escapeHtml(c.body)}</p>
                                </div>
                              `;
                            })
                            .join('')}

                          <form class="add-task-inline" data-comment-form="${escapeHtml(post.id)}">
                            <input type="text" class="form-input" style="min-height:36px;" placeholder="Add a helpful reply..." aria-label="Reply to ${escapeHtml(post.title)}" required />
                            <button type="submit" class="btn btn-secondary btn-sm">Reply</button>
                          </form>
                        </div>
                      </article>
                    `;
                  })
                  .join('')
          }
        </div>

        <aside class="card" aria-label="AKHU Campus Topics">
          <h2 class="card-title" style="margin-bottom:10px;">Active AKHU Topics</h2>
          <p class="text-sm text-muted" style="margin-bottom:14px;">
            Filter discussions quickly by popular Computer Science and Mathematics subjects.
          </p>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${['All', 'Calculus I & II', 'Data Structures and Algorithms', 'Machine Learning', 'Python', 'Linear Algebra']
              .map(
                (topic) => `
                <button type="button" class="btn ${f.subject === topic ? 'btn-soft-teal' : 'btn-ghost'} btn-sm" style="justify-content:flex-start;" data-topic-quick="${escapeHtml(topic)}">
                  ${escapeHtml(topic)}
                </button>
              `
              )
              .join('')}
          </div>
        </aside>
      </div>
    </section>
  `;
}

export function bindCommunityEvents(root, state) {
  root.querySelector('#btn-new-post')?.addEventListener('click', openCreatePostModal);

  const searchInput = root.querySelector('#comm-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      actions.setCommunityFilters({ search: e.target.value });
      const next = document.querySelector('#comm-search');
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    });
  }

  root.querySelector('#comm-subject')?.addEventListener('change', (e) => {
    actions.setCommunityFilters({ subject: e.target.value });
  });

  root.querySelectorAll('[data-topic-quick]').forEach((btn) => {
    btn.addEventListener('click', () => actions.setCommunityFilters({ subject: btn.dataset.topicQuick }));
  });

  root.querySelectorAll('[data-like-post]').forEach((btn) => {
    btn.addEventListener('click', () => actions.toggleLikePost(btn.dataset.likePost));
  });

  root.querySelectorAll('[data-comment-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const val = input.value.trim();
      if (!val) return;
      actions.addCommentToPost(form.dataset.commentForm, val);
    });
  });

  root.querySelectorAll('[data-comm-author]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.commAuthor;
      if (id === state.currentUser.id) {
        actions.setRoute('profile');
        return;
      }
      const student = getStudentById(state.students, id);
      if (student) openStudentProfileModal(student, state);
    });
  });
}
