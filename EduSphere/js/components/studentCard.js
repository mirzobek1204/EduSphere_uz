import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/dom.js';
import { getRequestStatusForStudent } from '../services/requestService.js';

export function renderStudentCard({ student, match, currentUser, requests }) {
  const existingReq = getRequestStatusForStudent(requests, currentUser.id, student.id);

  let actionBtnHtml = `
    <button type="button" class="btn btn-primary btn-sm" data-open-request="${escapeHtml(student.id)}">
      ${icon('send', 15)} Send Request
    </button>
  `;

  if (existingReq?.status === 'accepted') {
    actionBtnHtml = `
      <button type="button" class="btn btn-soft-teal btn-sm" data-open-schedule="${escapeHtml(student.id)}">
        ${icon('calendar', 15)} Schedule
      </button>
    `;
  } else if (existingReq?.status === 'pending') {
    actionBtnHtml = `
      <button type="button" class="btn btn-secondary btn-sm" disabled>
        ${icon('clock', 15)} Pending
      </button>
    `;
  }

  return `
    <article class="student-card" data-student-id="${escapeHtml(student.id)}">
      <div class="student-card-header">
        <div class="student-card-identity">
          <img src="${escapeHtml(student.avatar)}" alt="${escapeHtml(student.name)}" class="avatar avatar-lg" />
          <div style="min-width:0;">
            <h3 class="student-card-name truncate">${escapeHtml(student.name)}</h3>
            <div class="meta-line">
              <span>${escapeHtml(student.university)}</span>
              <span class="meta-sep" aria-hidden="true">·</span>
              <span>${escapeHtml(student.major)}</span>
            </div>
            <div class="meta-line">
              <span>${escapeHtml(student.year)}</span>
              <span class="meta-sep" aria-hidden="true">·</span>
              <span>${escapeHtml(student.proficiency)}</span>
            </div>
          </div>
        </div>

        <div class="match-score-box" aria-label="${match.percentage}% compatibility match">
          <div class="match-score-num">${match.percentage}%</div>
          <div class="match-score-label">Match</div>
        </div>
      </div>

      <div class="skill-section-row">
        <span class="skill-section-label">Can Teach</span>
        <span class="skill-section-list">${escapeHtml(student.canTeach.join(' · '))}</span>
      </div>

      <div class="skill-section-row">
        <span class="skill-section-label">Wants to Learn</span>
        <span class="skill-section-list">${escapeHtml(student.wantsToLearn.join(' · '))}</span>
      </div>

      <div class="match-why-box">
        <strong style="color:var(--skillswap-primary);font-weight:600;">Why you match:</strong>
        ${escapeHtml(match.explanation)}
      </div>

      <div class="meta-line">
        <span>${icon('clock', 14)}</span>
        <span>${escapeHtml(match.sharedSlots[0] || student.availability[0] || 'Flexible schedule')}</span>
      </div>

      <div class="student-card-actions">
        <button type="button" class="btn btn-secondary btn-sm" data-view-profile="${escapeHtml(student.id)}">
          View Profile
        </button>
        ${actionBtnHtml}
      </div>
    </article>
  `;
}
