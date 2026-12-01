import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/dom.js';
import { actions } from '../state.js';
import { getFilteredQuizzes, evaluateQuizAttempt } from '../services/quizService.js';
import { showToast } from '../components/toast.js';

let activeQuizSession = null; // { subject, difficulty, questions, selectedAnswers, evaluation }

export function renderQuizzesPage(state) {
  return `
    <section aria-label="Academic Quizzes">
      <div class="page-header">
        <div>
          <h1 style="display:flex;align-items:center;gap:10px;">
            <span style="color:var(--color-primary);display:inline-flex;">${icon('check-square', 26)}</span>
            Quizzes &amp; Knowledge Checks
          </h1>
          <p class="page-header-subtitle">
            Test your understanding across Mathematics, Programming, Computer Science, and Artificial Intelligence.
          </p>
        </div>
        ${
          activeQuizSession
            ? `<button type="button" class="btn btn-secondary btn-sm" id="btn-exit-quiz">Back to Quiz Setup</button>`
            : ''
        }
      </div>

      ${
        !activeQuizSession
          ? `
        <div class="card" style="margin-bottom:22px;">
          <h2 class="card-title" style="margin-bottom:14px;">Start a Practice Quiz</h2>
          <form id="quiz-setup-form" class="quiz-setup-grid" style="align-items:end;">
            <div class="form-group">
              <label for="quiz-subject" class="form-label">Subject</label>
              <select id="quiz-subject" class="form-select">
                <option value="All">All Subjects</option>
                <option value="Programming">Programming (Python)</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Artificial Intelligence">Artificial Intelligence</option>
              </select>
            </div>

            <div class="form-group">
              <label for="quiz-difficulty" class="form-label">Difficulty</label>
              <select id="quiz-difficulty" class="form-select">
                <option value="All">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <button type="submit" class="btn btn-primary" style="height:42px;">
              Start Quiz ${icon('arrow-right', 16)}
            </button>
          </form>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Quiz History</h2>
              <p class="card-subtitle">Your recent scores saved in LocalStorage</p>
            </div>
          </div>
          ${
            state.quizHistory.length === 0
              ? `<p class="text-sm text-muted">No completed quizzes yet. Start one above!</p>`
              : `
            <div class="sessions-list">
              ${state.quizHistory
                .map(
                  (h) => `
                  <div class="session-row">
                    <div>
                      <strong>${escapeHtml(h.subject)}</strong>
                      <div class="meta-line">
                        <span>${escapeHtml(h.difficulty)}</span>
                        <span class="meta-sep" aria-hidden="true">·</span>
                        <span>${escapeHtml(h.date)}</span>
                      </div>
                    </div>
                    <div style="text-align:right;">
                      <div class="font-mono" style="font-weight:700;color:${h.scorePercent >= 70 ? 'var(--learning-primary)' : 'var(--activity-primary)'};">
                        ${h.scorePercent}% (${h.correctCount}/${h.total})
                      </div>
                    </div>
                  </div>
                `
                )
                .join('')}
            </div>
          `
          }
        </div>
      `
          : activeQuizSession.evaluation
            ? `
        <div class="card" style="margin-bottom:20px;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">
            <div>
              <h2 style="font-size:1.35rem;">Quiz Results: ${activeQuizSession.evaluation.scorePercent}%</h2>
              <p class="text-sm text-muted">
                You answered ${activeQuizSession.evaluation.correctCount} out of ${activeQuizSession.evaluation.total} questions correctly (${escapeHtml(activeQuizSession.subject)} · ${escapeHtml(activeQuizSession.difficulty)}).
              </p>
            </div>
            <button type="button" class="btn btn-primary" id="btn-retake-quiz">Take Another Quiz</button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;">
          ${activeQuizSession.evaluation.results
            .map(
              (r, idx) => `
              <article class="card" style="border-color:${r.isCorrect ? '#BBF7D0' : '#FECACA'};">
                <div style="display:flex;justify-content:space-between;gap:12px;margin-bottom:10px;">
                  <strong>Q${idx + 1}. ${escapeHtml(r.question)}</strong>
                  <span class="status-label ${r.isCorrect ? 'status-label--green' : 'status-label--red'}">
                    ${r.isCorrect ? `${icon('check-circle', 15)} Correct` : `${icon('alert-circle', 15)} Incorrect`}
                  </span>
                </div>
                <p class="text-sm">Your answer: <strong>${r.chosenIndex >= 0 ? escapeHtml(r.options[r.chosenIndex]) : 'No answer selected'}</strong></p>
                ${!r.isCorrect ? `<p class="text-sm" style="color:var(--learning-primary);margin-top:4px;">Correct answer: <strong>${escapeHtml(r.options[r.correctIndex])}</strong></p>` : ''}
                <p class="text-sm text-muted" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border-subtle);">
                  <strong>Explanation:</strong> ${escapeHtml(r.explanation)}
                </p>
              </article>
            `
            )
            .join('')}
        </div>
      `
            : `
        <form id="active-quiz-form" style="display:flex;flex-direction:column;gap:16px;">
          ${activeQuizSession.questions
            .map(
              (q, qIdx) => `
              <article class="card">
                <div class="meta-line" style="margin-bottom:8px;">
                  <span>Question ${qIdx + 1} of ${activeQuizSession.questions.length}</span>
                  <span class="meta-sep" aria-hidden="true">·</span>
                  <span>${escapeHtml(q.subject)}</span>
                  <span class="meta-sep" aria-hidden="true">·</span>
                  <span>${escapeHtml(q.difficulty)}</span>
                </div>
                <h3 style="margin-bottom:12px;">${escapeHtml(q.question)}</h3>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  ${q.options
                    .map(
                      (opt, optIdx) => `
                      <button
                        type="button"
                        class="quiz-option-btn ${activeQuizSession.selectedAnswers[q.id] === optIdx ? 'selected' : ''}"
                        data-quiz-q="${escapeHtml(q.id)}"
                        data-quiz-opt="${optIdx}"
                      >
                        <span class="font-mono text-xs" style="font-weight:700;">${String.fromCharCode(65 + optIdx)}.</span>
                        <span>${escapeHtml(opt)}</span>
                      </button>
                    `
                    )
                    .join('')}
                </div>
              </article>
            `
            )
            .join('')}
          <div style="display:flex;justify-content:flex-end;">
            <button type="submit" class="btn btn-primary btn-lg">Submit Answers</button>
          </div>
        </form>
      `
      }
    </section>
  `;
}

export function bindQuizzesEvents(root, state, rerender) {
  root.querySelector('#quiz-setup-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const subject = root.querySelector('#quiz-subject').value;
    const difficulty = root.querySelector('#quiz-difficulty').value;
    const questions = getFilteredQuizzes(subject, difficulty);
    if (questions.length === 0) {
      showToast('No questions found for that exact combination. Try "All Levels".', 'error');
      return;
    }
    activeQuizSession = {
      subject,
      difficulty,
      questions,
      selectedAnswers: {},
      evaluation: null,
    };
    rerender();
  });

  root.querySelector('#btn-exit-quiz')?.addEventListener('click', () => {
    activeQuizSession = null;
    rerender();
  });

  root.querySelector('#btn-retake-quiz')?.addEventListener('click', () => {
    activeQuizSession = null;
    rerender();
  });

  root.querySelectorAll('[data-quiz-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!activeQuizSession) return;
      activeQuizSession.selectedAnswers[btn.dataset.quizQ] = Number(btn.dataset.quizOpt);
      rerender();
    });
  });

  root.querySelector('#active-quiz-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!activeQuizSession) return;
    const answeredCount = Object.keys(activeQuizSession.selectedAnswers).length;
    if (answeredCount < activeQuizSession.questions.length) {
      showToast('Please select an answer for every question before submitting.', 'error');
      return;
    }
    const evaluation = evaluateQuizAttempt(activeQuizSession.questions, activeQuizSession.selectedAnswers);
    activeQuizSession.evaluation = evaluation;
    actions.recordQuizAttempt({
      id: `qh-${Date.now()}`,
      subject: activeQuizSession.subject === 'All' ? 'Mixed Subjects' : activeQuizSession.subject,
      difficulty: activeQuizSession.difficulty,
      scorePercent: evaluation.scorePercent,
      correctCount: evaluation.correctCount,
      total: evaluation.total,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    });
    rerender();
  });
}
