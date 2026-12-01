import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/dom.js';
import { actions, getState } from '../state.js';
import { showToast } from '../components/toast.js';
import {
  UNIVERSITIES,
  MAJORS,
  ALL_SUBJECTS,
  PROFICIENCY_LEVELS,
  LANGUAGES,
  AVAILABILITY_SLOTS,
  LEARNING_PREFERENCES,
} from '../data/subjects.js';

export function renderLandingPage() {
  return `
    <div class="landing-page">
      <header class="landing-header">
        <div class="landing-container landing-header-inner">
          <a href="#landing" class="landing-brand" data-scroll-top>
            <img src="assets/icons/edusphere-logo.svg" alt="" width="34" height="34" />
            <span>EduSphere</span>
          </a>

          <nav class="landing-nav" aria-label="Landing navigation">
            <a href="#features" class="landing-nav-link">Features</a>
            <a href="#how-it-works" class="landing-nav-link">How It Works</a>
            <a href="#about" class="landing-nav-link">About</a>
            <button type="button" class="landing-nav-link" data-go-route="login">Log In</button>
          </nav>

          <div class="landing-header-actions">
            <button type="button" class="btn btn-primary btn-sm" data-go-route="register">
              Get Started ${icon('arrow-right', 15)}
            </button>
          </div>
        </div>
      </header>

      <main>
        <!-- Hero Section -->
        <section class="landing-hero">
          <div class="landing-container landing-hero-grid">
            <div>
              <p class="hero-kicker">Built for Al-Khwarizmi University (AKHU) Students</p>
              <h1 class="hero-headline">Where Knowledge Connects.</h1>
              <p class="hero-subtext">
                A smarter way to learn, share knowledge, and grow together. Match with complementary AKHU peers through SkillSwap, get instant study guidance from AI Tutor, and track your academic goals in one calm workspace.
              </p>
              <div class="hero-ctas">
                <button type="button" class="btn btn-primary btn-lg" data-demo-login>
                  Explore Platform (Demo Account) ${icon('arrow-right', 17)}
                </button>
                <button type="button" class="btn btn-secondary btn-lg" data-go-route="register">
                  Create Student Account
                </button>
              </div>
              <div class="hero-proof-line">
                <span>AKHU Peer Network</span>
                <span class="meta-sep" aria-hidden="true">·</span>
                <span>6-Factor SkillSwap Matching</span>
                <span class="meta-sep" aria-hidden="true">·</span>
                <span>Structured AI &amp; Goal Tracking</span>
              </div>
            </div>

            <div class="hero-visual-frame">
              <img
                src="assets/images/landing-hero.jpg"
                alt="EduSphere interconnected academic knowledge network"
                class="hero-visual-img"
              />
            </div>
          </div>
        </section>

        <!-- Problem & Introduction -->
        <section id="about" class="landing-section landing-section--white">
          <div class="landing-container">
            <div class="section-header">
              <p class="section-kicker">01. Why EduSphere Exists</p>
              <h2 class="section-title">Talented students study side-by-side without knowing who can help.</h2>
              <p class="section-desc">
                One student excels in Python programming while struggling with Calculus II. Across the same AKHU campus, another student masters Calculus II while needing hands-on Python practice. EduSphere turns isolated studying into structured peer collaboration.
              </p>
            </div>

            <div class="landing-grid-3">
              <div class="pillar-card">
                <div class="pillar-icon pillar-icon--orange">${icon('users', 22)}</div>
                <h3>Fragmented Study Groups</h3>
                <p class="text-sm text-muted">Finding reliable peers with matching schedules and complementary course strengths takes guesswork out of campus chats.</p>
              </div>
              <div class="pillar-card">
                <div class="pillar-icon pillar-icon--blue">${icon('bot', 22)}</div>
                <h3>Delayed Academic Feedback</h3>
                <p class="text-sm text-muted">Getting unstuck at midnight on loops, derivatives, or matrix eigenvalues requires patient, subject-aware explanations.</p>
              </div>
              <div class="pillar-card">
                <div class="pillar-icon pillar-icon--green">${icon('target', 22)}</div>
                <h3>Unmeasured Progress</h3>
                <p class="text-sm text-muted">Without breaking big subjects into concrete checklists, weekly study hours feel scattered rather than cumulative.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Three Core Pillars -->
        <section id="features" class="landing-section">
          <div class="landing-container">
            <div class="section-header">
              <p class="section-kicker">02. Three Integrated Pillars</p>
              <h2 class="section-title">One ecosystem designed around how university students actually learn.</h2>
            </div>

            <div class="landing-grid-3">
              <article class="pillar-card">
                <div class="pillar-icon pillar-icon--purple">${icon('repeat', 22)}</div>
                <h3>SkillSwap Peer Exchange</h3>
                <p class="text-sm text-muted">
                  Our weighted 6-factor algorithm scores complementary skills, subject alignment, proficiency, language, availability, and learning style—explaining clearly why each match works.
                </p>
              </article>

              <article class="pillar-card">
                <div class="pillar-icon pillar-icon--blue">${icon('bot', 22)}</div>
                <h3>AI Tutor Assistant</h3>
                <p class="text-sm text-muted">
                  Subject- and difficulty-aware study guidance for Mathematics, Programming, Computer Science, Physics, and Academic Writing with code examples and quick checks.
                </p>
              </article>

              <article class="pillar-card">
                <div class="pillar-icon pillar-icon--green">${icon('graduation-cap', 22)}</div>
                <h3>Personal Learning Tracker</h3>
                <p class="text-sm text-muted">
                  Turn semester goals into actionable task checklists. Completion percentages, weekly study hours, and learning achievements update automatically from real progress.
                </p>
              </article>
            </div>
          </div>
        </section>

        <!-- Student Knowledge Exchange Example -->
        <section id="how-it-works" class="landing-section landing-section--white">
          <div class="landing-container">
            <div class="section-header">
              <p class="section-kicker">03. How SkillSwap Works at AKHU</p>
              <h2 class="section-title">Reciprocal matching that pairs complementary strengths.</h2>
            </div>

            <div class="exchange-demo-card">
              <div class="exchange-student-box">
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
                  <img src="assets/avatars/alex.jpg" alt="Alex Johnson" class="avatar avatar-md" />
                  <div>
                    <div style="font-weight:700;">Alex Johnson</div>
                    <div class="text-xs text-muted">AKHU · Artificial Intelligence</div>
                  </div>
                </div>
                <p class="text-sm"><strong>Can Teach:</strong> Python, Programming Fundamentals</p>
                <p class="text-sm" style="margin-top:4px;"><strong>Wants to Learn:</strong> Calculus I &amp; II, Linear Algebra</p>
              </div>

              <div class="exchange-center-badge">
                <span class="exchange-match-num">94%</span>
                <span class="text-xs" style="font-weight:600;color:var(--color-primary);">SkillSwap Match</span>
                <span class="text-xs text-muted">Mon &amp; Wed Evenings</span>
              </div>

              <div class="exchange-student-box">
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
                  <img src="assets/avatars/sarah.jpg" alt="Sarah Wilson" class="avatar avatar-md" />
                  <div>
                    <div style="font-weight:700;">Sarah Wilson</div>
                    <div class="text-xs text-muted">AKHU · Computer Science</div>
                  </div>
                </div>
                <p class="text-sm"><strong>Can Teach:</strong> Calculus I &amp; II, Linear Algebra</p>
                <p class="text-sm" style="margin-top:4px;"><strong>Wants to Learn:</strong> Python, Machine Learning</p>
              </div>
            </div>

            <div class="landing-grid-4" style="margin-top:24px;">
              <div class="pillar-card">
                <strong style="color:var(--color-primary);">01. Set Your Profile</strong>
                <p class="text-sm text-muted">List subjects you can explain and courses you want to master at AKHU.</p>
              </div>
              <div class="pillar-card">
                <strong style="color:var(--color-primary);">02. Inspect Compatibility</strong>
                <p class="text-sm text-muted">Review transparent match scores and plain-English skill overlap explanations.</p>
              </div>
              <div class="pillar-card">
                <strong style="color:var(--color-primary);">03. Swap Sessions</strong>
                <p class="text-sm text-muted">Send requests, schedule library or online sessions, and collaborate live.</p>
              </div>
              <div class="pillar-card">
                <strong style="color:var(--color-primary);">04. Track Mastery</strong>
                <p class="text-sm text-muted">Reinforce sessions with AI Tutor practice, quizzes, and task checklists.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Final CTA -->
        <section class="landing-section">
          <div class="landing-container">
            <div class="landing-cta-box">
              <h2>Ready to connect with your AKHU study community?</h2>
              <p class="section-desc" style="max-width:52ch;">
                Jump straight into the interactive student workspace as Alex Johnson or create your own personalized AKHU student profile.
              </p>
              <div class="hero-ctas" style="margin-top:6px;">
                <button type="button" class="btn btn-primary btn-lg" data-demo-login>
                  Launch Demo Dashboard ${icon('arrow-right', 17)}
                </button>
                <button type="button" class="btn btn-secondary btn-lg" data-go-route="login">
                  Sign In
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer class="landing-footer">
        <div class="landing-container landing-footer-inner">
          <div class="landing-brand">
            <img src="assets/icons/edusphere-logo.svg" alt="" width="28" height="28" />
            <span>EduSphere</span>
          </div>
          <div class="meta-line">
            <span>Al-Khwarizmi University (AKHU) Student Ecosystem</span>
            <span class="meta-sep" aria-hidden="true">·</span>
            <span>Where Knowledge Connects</span>
          </div>
        </div>
      </footer>
    </div>
  `;
}

export function bindLandingEvents(root) {
  root.querySelectorAll('[data-go-route]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.setRoute(btn.dataset.goRoute);
    });
  });

  root.querySelectorAll('[data-demo-login]').forEach((btn) => {
    btn.addEventListener('click', () => {
      actions.loginAsDemoAlex();
      showToast('Signed in as Alex Johnson (AKHU Demo Account)', 'success');
    });
  });
}

export function renderLoginPage() {
  return `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-brand-top">
          <img src="assets/icons/edusphere-logo.svg" alt="EduSphere logo" width="38" height="38" />
          <div>
            <div style="font-family:var(--font-display);font-weight:700;font-size:1.2rem;">EduSphere</div>
            <div class="text-xs text-muted">Al-Khwarizmi University (AKHU)</div>
          </div>
        </div>

        <h1 style="font-size:1.45rem;margin-bottom:6px;">Welcome back</h1>
        <p class="text-sm text-muted" style="margin-bottom:20px;">
          Sign in to your local student demo workspace or launch the pre-configured hackathon profile.
        </p>

        <button type="button" class="btn btn-primary btn-full btn-lg" id="btn-demo-alex" style="margin-bottom:14px;">
          Enter Demo Account (Alex Johnson · AKHU) ${icon('arrow-right', 16)}
        </button>

        <div class="auth-divider">or sign in with student email</div>

        <form id="login-form" class="auth-form" novalidate>
          <div class="form-group">
            <label for="login-email" class="form-label">AKHU Student Email</label>
            <input type="email" id="login-email" class="form-input" placeholder="student@akhu.uz" value="alex.johnson@akhu.uz" required />
          </div>
          <div class="form-group">
            <label for="login-password" class="form-label">Password (Demo)</label>
            <input type="password" id="login-password" class="form-input" placeholder="Enter any demo password" value="edusphere2025" required />
          </div>
          <div id="login-error" class="form-error hidden"></div>
          <button type="submit" class="btn btn-secondary btn-full">Sign In</button>
        </form>

        <div style="margin-top:18px;display:flex;justify-content:space-between;font-size:0.85rem;">
          <button type="button" class="link-action" data-go-route="landing">Back to Home</button>
          <button type="button" class="link-action" data-go-route="register">New student? Register</button>
        </div>
      </div>
    </div>
  `;
}

export function bindLoginEvents(root) {
  root.querySelector('#btn-demo-alex')?.addEventListener('click', () => {
    actions.loginAsDemoAlex();
    showToast('Welcome back, Alex!', 'success');
  });

  root.querySelector('#login-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = root.querySelector('#login-email').value.trim();
    const password = root.querySelector('#login-password').value.trim();
    const errEl = root.querySelector('#login-error');

    if (!email || !email.includes('@')) {
      errEl.textContent = 'Please enter a valid student email address.';
      errEl.classList.remove('hidden');
      return;
    }
    if (password.length < 4) {
      errEl.textContent = 'Password must be at least 4 characters.';
      errEl.classList.remove('hidden');
      return;
    }
    actions.loginWithEmail(email);
    showToast('Signed in to EduSphere!', 'success');
  });

  root.querySelectorAll('[data-go-route]').forEach((btn) => {
    btn.addEventListener('click', () => actions.setRoute(btn.dataset.goRoute));
  });
}

export function renderRegisterPage() {
  return `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-brand-top">
          <img src="assets/icons/edusphere-logo.svg" alt="EduSphere logo" width="38" height="38" />
          <div>
            <div style="font-family:var(--font-display);font-weight:700;font-size:1.2rem;">EduSphere</div>
            <div class="text-xs text-muted">Student Registration (Frontend Demo)</div>
          </div>
        </div>

        <h1 style="font-size:1.45rem;margin-bottom:6px;">Create your student profile</h1>
        <p class="text-sm text-muted" style="margin-bottom:20px;">
          Data is saved locally in your browser. Primary campus: Al-Khwarizmi University (AKHU).
        </p>

        <form id="register-form" class="auth-form" novalidate>
          <div class="form-group">
            <label for="reg-name" class="form-label">Full Name</label>
            <input type="text" id="reg-name" class="form-input" placeholder="e.g. Azizbek Rakhimov" required />
          </div>
          <div class="form-group">
            <label for="reg-email" class="form-label">University Email</label>
            <input type="email" id="reg-email" class="form-input" placeholder="name@akhu.uz" required />
          </div>
          <div class="form-group">
            <label for="reg-university" class="form-label">University</label>
            <select id="reg-university" class="form-select">
              ${UNIVERSITIES.map((u) => `<option value="${u.abbr}" selected>${u.abbr} — ${u.name} (${u.country})</option>`).join('')}
            </select>
          </div>
          <div id="reg-error" class="form-error hidden"></div>
          <button type="submit" class="btn btn-primary btn-full btn-lg">Continue to Onboarding ${icon('arrow-right', 16)}</button>
        </form>

        <div style="margin-top:18px;display:flex;justify-content:space-between;font-size:0.85rem;">
          <button type="button" class="link-action" data-go-route="landing">Back to Home</button>
          <button type="button" class="link-action" data-go-route="login">Already registered? Log In</button>
        </div>
      </div>
    </div>
  `;
}

export function bindRegisterEvents(root) {
  root.querySelector('#register-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = root.querySelector('#reg-name').value.trim();
    const email = root.querySelector('#reg-email').value.trim();
    const university = root.querySelector('#reg-university').value;
    const errEl = root.querySelector('#reg-error');

    if (name.length < 2) {
      errEl.textContent = 'Please enter your full name.';
      errEl.classList.remove('hidden');
      return;
    }
    if (!email.includes('@')) {
      errEl.textContent = 'Please enter a valid university email.';
      errEl.classList.remove('hidden');
      return;
    }

    actions.registerNewStudent({ name, email, university });
  });

  root.querySelectorAll('[data-go-route]').forEach((btn) => {
    btn.addEventListener('click', () => actions.setRoute(btn.dataset.goRoute));
  });
}

export function renderOnboardingPage() {
  const user = getState().currentUser;
  return `
    <div class="auth-page">
      <div class="auth-card auth-card--wide">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
          <span class="status-label status-label--teal">${icon('graduation-cap', 16)} Step 2 of 2 · Academic Setup</span>
          <span class="text-xs text-muted">${escapeHtml(user.university)} (${escapeHtml(user.universityFull)})</span>
        </div>

        <h1 style="font-size:1.5rem;margin-bottom:6px;">Personalize your SkillSwap profile, ${escapeHtml(user.name.split(' ')[0])}</h1>
        <p class="text-sm text-muted" style="margin-bottom:20px;">
          Select what you can teach and what you want to learn so EduSphere matches you with compatible AKHU peers.
        </p>

        <form id="onboarding-form" class="auth-form">
          <div class="landing-grid-2">
            <div class="form-group">
              <label for="ob-major" class="form-label">Major</label>
              <select id="ob-major" class="form-select">
                ${MAJORS.map((m) => `<option value="${m}" ${user.major === m ? 'selected' : ''}>${m}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label for="ob-year" class="form-label">Academic Year</label>
              <select id="ob-year" class="form-select">
                ${['1st Year', '2nd Year', '3rd Year', '4th Year'].map((y) => `<option value="${y}" ${user.year === y ? 'selected' : ''}>${y}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="landing-grid-3">
            <div class="form-group">
              <label for="ob-proficiency" class="form-label">Overall Proficiency</label>
              <select id="ob-proficiency" class="form-select">
                ${PROFICIENCY_LEVELS.map((p) => `<option value="${p}" ${user.proficiency === p ? 'selected' : ''}>${p}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label for="ob-lang" class="form-label">Preferred Language</label>
              <select id="ob-lang" class="form-select">
                ${LANGUAGES.map((l) => `<option value="${l}" ${(user.languages || []).includes(l) ? 'selected' : ''}>${l}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label for="ob-pref" class="form-label">Learning Style</label>
              <select id="ob-pref" class="form-select">
                ${LEARNING_PREFERENCES.map((lp) => `<option value="${lp}" ${user.learningPreference === lp ? 'selected' : ''}>${lp}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="form-group">
            <span class="form-label">Skills You Can Teach (select 1 or more)</span>
            <div class="chip-selector" id="ob-teach-chips">
              ${ALL_SUBJECTS.slice(0, 12).map((sub) => `
                <button type="button" class="chip-option ${(user.canTeach || []).includes(sub) ? 'selected' : ''}" data-teach-chip="${escapeHtml(sub)}">${escapeHtml(sub)}</button>
              `).join('')}
            </div>
          </div>

          <div class="form-group">
            <span class="form-label">Subjects You Want to Learn (select 1 or more)</span>
            <div class="chip-selector" id="ob-learn-chips">
              ${ALL_SUBJECTS.slice(0, 12).map((sub) => `
                <button type="button" class="chip-option ${(user.wantsToLearn || []).includes(sub) ? 'selected-purple' : ''}" data-learn-chip="${escapeHtml(sub)}">${escapeHtml(sub)}</button>
              `).join('')}
            </div>
          </div>

          <div class="form-group">
            <span class="form-label">Weekly Availability</span>
            <div class="chip-selector" id="ob-avail-chips">
              ${AVAILABILITY_SLOTS.map((slot) => `
                <button type="button" class="chip-option ${(user.availability || []).includes(slot) ? 'selected' : ''}" data-avail-chip="${escapeHtml(slot)}">${escapeHtml(slot)}</button>
              `).join('')}
            </div>
          </div>

          <div id="ob-error" class="form-error hidden"></div>

          <div style="display:flex;justify-content:flex-end;gap:12px;margin-top:6px;">
            <button type="submit" class="btn btn-primary btn-lg">Finish Setup &amp; Open Dashboard ${icon('arrow-right', 16)}</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

export function bindOnboardingEvents(root) {
  root.querySelectorAll('[data-teach-chip]').forEach((btn) => {
    btn.addEventListener('click', () => btn.classList.toggle('selected'));
  });
  root.querySelectorAll('[data-learn-chip]').forEach((btn) => {
    btn.addEventListener('click', () => btn.classList.toggle('selected-purple'));
  });
  root.querySelectorAll('[data-avail-chip]').forEach((btn) => {
    btn.addEventListener('click', () => btn.classList.toggle('selected'));
  });

  root.querySelector('#onboarding-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const canTeach = [...root.querySelectorAll('[data-teach-chip].selected')].map((b) => b.dataset.teachChip);
    const wantsToLearn = [...root.querySelectorAll('[data-learn-chip].selected-purple')].map((b) => b.dataset.learnChip);
    const availability = [...root.querySelectorAll('[data-avail-chip].selected')].map((b) => b.dataset.availChip);
    const errEl = root.querySelector('#ob-error');

    if (canTeach.length === 0 || wantsToLearn.length === 0) {
      errEl.textContent = 'Please select at least one skill you can teach and one subject you want to learn.';
      errEl.classList.remove('hidden');
      return;
    }

    actions.completeOnboarding({
      major: root.querySelector('#ob-major').value,
      year: root.querySelector('#ob-year').value,
      proficiency: root.querySelector('#ob-proficiency').value,
      languages: [root.querySelector('#ob-lang').value],
      learningPreference: root.querySelector('#ob-pref').value,
      canTeach,
      wantsToLearn,
      availability: availability.length ? availability : [AVAILABILITY_SLOTS[0]],
    });
    showToast('Profile complete! Welcome to EduSphere.', 'success');
  });
}
