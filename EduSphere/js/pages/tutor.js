import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/dom.js';
import { actions } from '../state.js';
import {
  TUTOR_SUBJECTS,
  TUTOR_DIFFICULTIES,
  SUGGESTED_PROMPTS,
} from '../services/aiTutorService.js';
import { showToast } from '../components/toast.js';

export function renderTutorPage(state) {
  const activeThread =
    state.tutorThreads.find((t) => t.id === state.activeTutorThreadId) || state.tutorThreads[0];

  return `
    <section aria-label="AI Tutor">
      <div class="page-header">
        <div>
          <h1 style="display:flex;align-items:center;gap:10px;">
            <span style="color:var(--tutor-primary);display:inline-flex;">${icon('bot', 26)}</span>
            AI Tutor
          </h1>
          <p class="page-header-subtitle">
            Subject-aware interactive study assistant for Mathematics, Python, Computer Science, Physics, and English.
          </p>
        </div>
      </div>

      <div class="tutor-disclaimer" role="note">
        <span>
          <strong>Simulated AI Tutor Demo:</strong> Responses are generated contextually on-device without external paid APIs, structured for future LLM API connection.
        </span>
        <span class="font-mono text-xs">${escapeHtml(activeThread.subject)} · ${escapeHtml(activeThread.difficulty)}</span>
      </div>

      <div class="tutor-layout">
        <!-- Conversation History Sidebar -->
        <aside class="tutor-history-panel" aria-label="Conversation history">
          <button type="button" class="btn btn-blue btn-full" id="btn-new-tutor-chat">
            ${icon('plus', 16)} New Conversation
          </button>

          <div class="tutor-history-list">
            ${state.tutorThreads
              .map(
                (t) => `
                <button
                  type="button"
                  class="tutor-thread-btn ${t.id === activeThread.id ? 'active' : ''}"
                  data-select-thread="${escapeHtml(t.id)}"
                >
                  <span class="tutor-thread-title">${escapeHtml(t.title)}</span>
                  <span class="tutor-thread-meta">${escapeHtml(t.subject)} · ${escapeHtml(t.updatedAt)}</span>
                </button>
              `
              )
              .join('')}
          </div>
        </aside>

        <!-- Chat Panel -->
        <div class="tutor-chat-panel">
          <div class="tutor-chat-toolbar">
            <div class="tutor-selectors">
              <label for="tutor-subject-select" class="sr-only">Subject</label>
              <select id="tutor-subject-select" class="form-select">
                ${TUTOR_SUBJECTS.map((s) => `<option value="${escapeHtml(s)}" ${activeThread.subject === s ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}
              </select>

              <label for="tutor-diff-select" class="sr-only">Difficulty</label>
              <select id="tutor-diff-select" class="form-select">
                ${TUTOR_DIFFICULTIES.map((d) => `<option value="${escapeHtml(d)}" ${activeThread.difficulty === d ? 'selected' : ''}>${escapeHtml(d)}</option>`).join('')}
              </select>
            </div>

            <button type="button" class="btn btn-secondary btn-sm" id="btn-clear-tutor">
              ${icon('trash', 14)} Clear Chat
            </button>
          </div>

          <div class="tutor-messages" id="tutor-messages-box">
            ${activeThread.messages
              .map((msg) => {
                const isAi = msg.role === 'ai';
                const formattedText = escapeHtml(msg.text)
                  .replace(/`([^`]+)`/g, '<code style="background:rgba(15,118,110,0.08);padding:1px 5px;border-radius:4px;font-family:var(--font-mono);font-size:0.84em;">$1</code>')
                  .replace(/\n/g, '<br/>');
                return `
                  <div class="chat-msg ${isAi ? 'chat-msg--ai' : 'chat-msg--user'}">
                    <div class="chat-msg-avatar">${isAi ? icon('bot', 17) : 'You'}</div>
                    <div class="chat-bubble">
                      <div>${formattedText}</div>
                      ${msg.code ? `<pre class="chat-code"><code>${escapeHtml(msg.code)}</code></pre>` : ''}
                      ${
                        msg.quiz
                          ? `
                        <div class="chat-inline-quiz" data-inline-quiz>
                          <strong style="font-size:0.86rem;">${escapeHtml(msg.quiz.question)}</strong>
                          ${msg.quiz.options
                            .map(
                              (opt, idx) => `
                              <button
                                type="button"
                                class="chat-quiz-opt"
                                data-quiz-choice="${idx}"
                                data-quiz-answer="${msg.quiz.answerIndex}"
                                data-quiz-exp="${escapeHtml(msg.quiz.explanation)}"
                              >
                                ${escapeHtml(opt)}
                              </button>
                            `
                            )
                            .join('')}
                          <div class="text-xs text-muted hidden" data-quiz-feedback></div>
                        </div>
                      `
                          : ''
                      }
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>

          <div class="tutor-prompts-bar" aria-label="Suggested prompts">
            ${SUGGESTED_PROMPTS.map(
              (p) => `<button type="button" class="prompt-chip" data-suggested-prompt="${escapeHtml(p)}">${escapeHtml(p)}</button>`
            ).join('')}
          </div>

          <form id="tutor-send-form" class="tutor-input-bar">
            <label for="tutor-input" class="sr-only">Ask AI Tutor a question</label>
            <input
              type="text"
              id="tutor-input"
              class="form-input"
              placeholder="Ask about Python loops, derivatives, Linear Algebra, or request a quiz..."
              autocomplete="off"
              required
            />
            <button type="submit" class="btn btn-blue">
              ${icon('send', 16)} Ask
            </button>
          </form>
        </div>
      </div>
    </section>
  `;
}

export function bindTutorEvents(root) {
  const msgBox = root.querySelector('#tutor-messages-box');
  if (msgBox) {
    msgBox.scrollTop = msgBox.scrollHeight;
  }

  root.querySelector('#btn-new-tutor-chat')?.addEventListener('click', () => {
    const subject = root.querySelector('#tutor-subject-select')?.value || 'Programming';
    const difficulty = root.querySelector('#tutor-diff-select')?.value || 'Intermediate';
    actions.createTutorThread(subject, difficulty);
  });

  root.querySelectorAll('[data-select-thread]').forEach((btn) => {
    btn.addEventListener('click', () => actions.selectTutorThread(btn.dataset.selectThread));
  });

  root.querySelector('#tutor-subject-select')?.addEventListener('change', (e) => {
    actions.updateActiveThreadConfig({ subject: e.target.value });
  });
  root.querySelector('#tutor-diff-select')?.addEventListener('change', (e) => {
    actions.updateActiveThreadConfig({ difficulty: e.target.value });
  });

  root.querySelector('#btn-clear-tutor')?.addEventListener('click', () => {
    actions.clearActiveTutorThread();
    showToast('Conversation cleared.', 'info');
  });

  root.querySelectorAll('[data-suggested-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.sendTutorPrompt(btn.dataset.suggestedPrompt);
    });
  });

  root.querySelector('#tutor-send-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = root.querySelector('#tutor-input');
    const val = input.value.trim();
    if (!val) return;
    actions.sendTutorPrompt(val);
  });

  root.querySelectorAll('[data-inline-quiz]').forEach((quizBox) => {
    quizBox.querySelectorAll('[data-quiz-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.dataset.quizChoice);
        const correct = Number(btn.dataset.quizAnswer);
        const exp = btn.dataset.quizExp;
        quizBox.querySelectorAll('[data-quiz-choice]').forEach((b) => {
          b.disabled = true;
          const idx = Number(b.dataset.quizChoice);
          if (idx === correct) b.classList.add('correct');
          else if (idx === chosen) b.classList.add('wrong');
        });
        const fb = quizBox.querySelector('[data-quiz-feedback]');
        if (fb) {
          fb.textContent = `${chosen === correct ? 'Correct!' : 'Not quite.'} ${exp}`;
          fb.classList.remove('hidden');
        }
      });
    });
  });
}
