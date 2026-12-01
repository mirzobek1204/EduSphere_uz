import { DEMO_STUDENTS } from './data/students.js';
import {
  DEFAULT_GOALS,
  DEFAULT_WEEKLY_ACTIVITY,
  DEFAULT_REQUESTS,
  DEFAULT_SESSIONS,
  DEFAULT_POSTS,
  DEFAULT_NOTIFICATIONS,
} from './data/courses.js';
import { DEFAULT_MATCH_WEIGHTS } from './services/matchingService.js';
import { loadFromStorage, saveToStorage, clearAllStorage } from './services/storageService.js';
import { createNotification } from './services/notificationService.js';
import { createLearningRequest } from './services/requestService.js';
import { createStudySession } from './services/sessionService.js';
import { syncGoalStatus } from './services/learningService.js';
import { generateTutorResponse } from './services/aiTutorService.js';

const DEFAULT_TUTOR_THREADS = [
  {
    id: 'thread-1',
    title: 'Python Loops & Functions',
    subject: 'Programming',
    difficulty: 'Intermediate',
    updatedAt: 'Today',
    messages: [
      {
        id: 'm1',
        role: 'ai',
        text: 'Welcome to EduSphere AI Tutor! Select a subject and ask a question about Python, Calculus, Linear Algebra, Data Structures, or AI concepts.',
      },
    ],
  },
];

const DEFAULT_ACTIVITY_FEED = [
  { id: 'act-1', text: 'Completed task "Practice for & while loops" in Master Python Fundamentals', time: '2 hours ago', accent: 'green' },
  { id: 'act-2', text: 'Scheduled Calculus Study Session with Sarah Wilson (AKHU)', time: '5 hours ago', accent: 'purple' },
  { id: 'act-3', text: 'Reviewed AI & Neural Networks notes in Learning Library', time: 'Yesterday', accent: 'blue' },
];

function buildInitialState() {
  const defaultAlex = DEMO_STUDENTS.find((s) => s.id === 'alex') || DEMO_STUDENTS[0];
  return {
    auth: loadFromStorage('auth', {
      isAuthenticated: false,
      needsOnboarding: false,
      isDemoUser: false,
    }),
    currentUser: loadFromStorage('currentUser', defaultAlex),
    students: loadFromStorage('students', DEMO_STUDENTS),
    goals: loadFromStorage('goals', DEFAULT_GOALS),
    weeklyActivity: loadFromStorage('weeklyActivity', DEFAULT_WEEKLY_ACTIVITY),
    requests: loadFromStorage('requests', DEFAULT_REQUESTS),
    sessions: loadFromStorage('sessions', DEFAULT_SESSIONS),
    posts: loadFromStorage('posts', DEFAULT_POSTS),
    notifications: loadFromStorage('notifications', DEFAULT_NOTIFICATIONS),
    savedResourceIds: loadFromStorage('savedResourceIds', ['res-1', 'res-2']),
    quizHistory: loadFromStorage('quizHistory', [
      {
        id: 'qh-1',
        subject: 'Mathematics',
        difficulty: 'Beginner',
        scorePercent: 100,
        correctCount: 1,
        total: 1,
        date: 'Apr 26, 2025',
      },
    ]),
    tutorThreads: loadFromStorage('tutorThreads', DEFAULT_TUTOR_THREADS),
    activeTutorThreadId: loadFromStorage('activeTutorThreadId', 'thread-1'),
    matchWeights: loadFromStorage('matchWeights', DEFAULT_MATCH_WEIGHTS),
    activityFeed: loadFromStorage('activityFeed', DEFAULT_ACTIVITY_FEED),
    ui: {
      route: 'landing',
      mobileSidebarOpen: false,
      skillswapTab: 'discover',
      skillswapFilters: {
        search: '',
        subject: 'All',
        university: 'All',
        proficiency: 'All',
        sortBy: 'compatibility',
      },
      communityFilters: {
        search: '',
        subject: 'All',
      },
      libraryFilters: {
        search: '',
        subject: 'All',
        difficulty: 'All',
        savedOnly: false,
      },
    },
  };
}

let state = buildInitialState();
const listeners = new Set();

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function persistState() {
  saveToStorage('auth', state.auth);
  saveToStorage('currentUser', state.currentUser);
  saveToStorage('students', state.students);
  saveToStorage('goals', state.goals);
  saveToStorage('weeklyActivity', state.weeklyActivity);
  saveToStorage('requests', state.requests);
  saveToStorage('sessions', state.sessions);
  saveToStorage('posts', state.posts);
  saveToStorage('notifications', state.notifications);
  saveToStorage('savedResourceIds', state.savedResourceIds);
  saveToStorage('quizHistory', state.quizHistory);
  saveToStorage('tutorThreads', state.tutorThreads);
  saveToStorage('activeTutorThreadId', state.activeTutorThreadId);
  saveToStorage('matchWeights', state.matchWeights);
  saveToStorage('activityFeed', state.activityFeed);
}

function notify() {
  persistState();
  listeners.forEach((fn) => fn(state));
}

function pushActivity(text, accent = 'teal') {
  state.activityFeed = [
    { id: `act-${Date.now()}`, text, time: 'Just now', accent },
    ...state.activityFeed.slice(0, 11),
  ];
}

export const actions = {
  setRoute(route) {
    state.ui.route = route;
    state.ui.mobileSidebarOpen = false;
    if (typeof window !== 'undefined') {
      window.location.hash = `#${route}`;
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    notify();
  },

  toggleMobileSidebar(force) {
    state.ui.mobileSidebarOpen = typeof force === 'boolean' ? force : !state.ui.mobileSidebarOpen;
    notify();
  },

  loginAsDemoAlex() {
    const alex = DEMO_STUDENTS.find((s) => s.id === 'alex') || DEMO_STUDENTS[0];
    state.currentUser = structuredClone(alex);
    state.auth = { isAuthenticated: true, needsOnboarding: false, isDemoUser: true };
    state.ui.route = 'dashboard';
    if (typeof window !== 'undefined') window.location.hash = '#dashboard';
    notify();
  },

  loginWithEmail(email) {
    // Returning local demo user check
    state.auth = { isAuthenticated: true, needsOnboarding: false, isDemoUser: false };
    if (email && state.currentUser.email !== email) {
      state.currentUser = { ...state.currentUser, email };
    }
    state.ui.route = 'dashboard';
    if (typeof window !== 'undefined') window.location.hash = '#dashboard';
    notify();
  },

  registerNewStudent({ name, email, university }) {
    const newProfile = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      university: university || 'AKHU',
      universityFull: 'Al-Khwarizmi University',
      major: 'Artificial Intelligence',
      year: '1st Year',
      avatar: 'assets/avatars/alex.jpg',
      bio: 'AKHU student excited to connect with peers on EduSphere.',
      canTeach: ['Python'],
      wantsToLearn: ['Calculus I & II'],
      proficiency: 'Beginner',
      languages: ['English', 'Uzbek'],
      availability: ['Mon Evening (17:00–19:00)'],
      learningPreference: 'Pair Programming',
    };
    state.currentUser = newProfile;
    state.auth = { isAuthenticated: true, needsOnboarding: true, isDemoUser: false };
    state.ui.route = 'onboarding';
    if (typeof window !== 'undefined') window.location.hash = '#onboarding';
    notify();
  },

  completeOnboarding(profileData) {
    state.currentUser = {
      ...state.currentUser,
      ...profileData,
      university: profileData.university || 'AKHU',
      universityFull: profileData.university === 'AKHU' ? 'Al-Khwarizmi University' : profileData.university,
    };
    state.auth = { ...state.auth, isAuthenticated: true, needsOnboarding: false };
    state.ui.route = 'dashboard';
    pushActivity(`Completed AKHU student onboarding for ${state.currentUser.name}`, 'teal');
    if (typeof window !== 'undefined') window.location.hash = '#dashboard';
    notify();
  },

  logout() {
    state.auth = { isAuthenticated: false, needsOnboarding: false, isDemoUser: false };
    state.ui.route = 'landing';
    if (typeof window !== 'undefined') window.location.hash = '#landing';
    notify();
  },

  resetDemoData() {
    clearAllStorage();
    state = buildInitialState();
    state.auth = { isAuthenticated: true, needsOnboarding: false, isDemoUser: true };
    state.ui.route = 'dashboard';
    if (typeof window !== 'undefined') window.location.hash = '#dashboard';
    notify();
  },

  updateProfile(updates) {
    state.currentUser = { ...state.currentUser, ...updates };
    pushActivity('Updated student profile details and academic preferences', 'teal');
    notify();
  },

  updateMatchWeights(weights) {
    state.matchWeights = { ...state.matchWeights, ...weights };
    notify();
  },

  setSkillSwapTab(tab) {
    state.ui.skillswapTab = tab;
    notify();
  },

  setSkillSwapFilters(partial) {
    state.ui.skillswapFilters = { ...state.ui.skillswapFilters, ...partial };
    notify();
  },

  resetSkillSwapFilters() {
    state.ui.skillswapFilters = {
      search: '',
      subject: 'All',
      university: 'All',
      proficiency: 'All',
      sortBy: 'compatibility',
    };
    notify();
  },

  sendLearningRequest({ toStudent, teachSubject, learnSubject, message }) {
    const req = createLearningRequest({
      fromId: state.currentUser.id,
      toId: toStudent.id,
      teachSubject,
      learnSubject,
      message,
    });
    state.requests = [req, ...state.requests];
    state.notifications = [
      createNotification({
        type: 'request',
        title: `Request sent to ${toStudent.name}`,
        message: `Offered ${teachSubject} to learn ${learnSubject} (${toStudent.university}).`,
        targetRoute: 'skillswap',
      }),
      ...state.notifications,
    ];
    pushActivity(`Sent SkillSwap request to ${toStudent.name}`, 'purple');
    notify();
  },

  respondToRequest(requestId, status) {
    const target = state.requests.find((r) => r.id === requestId);
    if (!target) return;
    target.status = status;

    const partner = state.students.find((s) => s.id === (target.direction === 'incoming' ? target.fromId : target.toId));
    const partnerName = partner ? partner.name : 'AKHU Student';

    if (status === 'accepted') {
      state.notifications = [
        createNotification({
          type: 'accepted',
          title: `Connected with ${partnerName}`,
          message: `Your SkillSwap exchange (${target.teachSubject} ↔ ${target.learnSubject}) is now active.`,
          targetRoute: 'skillswap',
        }),
        ...state.notifications,
      ];
      pushActivity(`Accepted SkillSwap request from ${partnerName}`, 'purple');
    } else if (status === 'rejected') {
      state.notifications = [
        createNotification({
          type: 'rejected',
          title: `Request declined`,
          message: `You declined the SkillSwap request with ${partnerName}.`,
          targetRoute: 'skillswap',
        }),
        ...state.notifications,
      ];
    }
    notify();
  },

  scheduleSession(sessionInput) {
    const sess = createStudySession(sessionInput);
    state.sessions = [sess, ...state.sessions];
    state.notifications = [
      createNotification({
        type: 'session',
        title: `Session Scheduled: ${sess.title}`,
        message: `${sess.dateLabel} with ${sess.partnerName} (${sess.mode}).`,
        targetRoute: 'dashboard',
      }),
      ...state.notifications,
    ];
    pushActivity(`Scheduled study session "${sess.title}" with ${sess.partnerName}`, 'purple');
    notify();
  },

  completeSession(sessionId) {
    const sess = state.sessions.find((s) => s.id === sessionId);
    if (!sess) return;
    sess.status = 'completed';
    // Increment today's study hours slightly
    const lastDay = state.weeklyActivity[state.weeklyActivity.length - 1];
    if (lastDay) {
      lastDay.hours = Number((lastDay.hours + 0.5).toFixed(1));
    }
    pushActivity(`Completed study session "${sess.title}" (+0.5h logged)`, 'orange');
    notify();
  },

  // Personal Learning Goals & Tasks
  addGoal({ title, subject, deadline, initialTasks = [] }) {
    const tasks = initialTasks
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t, i) => ({ id: `task-${Date.now()}-${i}`, title: t, done: false }));
    const newGoal = {
      id: `goal-${Date.now()}`,
      title: title.trim(),
      subject,
      deadline,
      status: 'active',
      tasks,
    };
    state.goals = [newGoal, ...state.goals];
    pushActivity(`Created learning goal "${newGoal.title}"`, 'green');
    notify();
  },

  editGoal(goalId, { title, subject, deadline }) {
    state.goals = state.goals.map((g) =>
      g.id === goalId ? { ...g, title: title.trim(), subject, deadline } : g
    );
    notify();
  },

  deleteGoal(goalId) {
    state.goals = state.goals.filter((g) => g.id !== goalId);
    notify();
  },

  addTaskToGoal(goalId, taskTitle) {
    const clean = taskTitle.trim();
    if (!clean) return;
    state.goals = state.goals.map((g) => {
      if (g.id !== goalId) return g;
      const updated = {
        ...g,
        tasks: [...g.tasks, { id: `task-${Date.now()}`, title: clean, done: false }],
      };
      return syncGoalStatus(updated);
    });
    notify();
  },

  toggleTask(goalId, taskId) {
    let toggledTitle = '';
    let isDoneNow = false;
    state.goals = state.goals.map((g) => {
      if (g.id !== goalId) return g;
      const tasks = g.tasks.map((t) => {
        if (t.id !== taskId) return t;
        toggledTitle = t.title;
        isDoneNow = !t.done;
        return { ...t, done: !t.done };
      });
      return syncGoalStatus({ ...g, tasks });
    });
    if (isDoneNow && toggledTitle) {
      pushActivity(`Completed task "${toggledTitle}"`, 'green');
    }
    notify();
  },

  deleteTask(goalId, taskId) {
    state.goals = state.goals.map((g) => {
      if (g.id !== goalId) return g;
      return syncGoalStatus({ ...g, tasks: g.tasks.filter((t) => t.id !== taskId) });
    });
    notify();
  },

  // AI Tutor
  selectTutorThread(threadId) {
    state.activeTutorThreadId = threadId;
    notify();
  },

  createTutorThread(subject = 'Programming', difficulty = 'Intermediate') {
    const thread = {
      id: `thread-${Date.now()}`,
      title: `New ${subject} Session`,
      subject,
      difficulty,
      updatedAt: 'Just now',
      messages: [
        {
          id: `m-${Date.now()}`,
          role: 'ai',
          text: `Started a fresh ${difficulty} ${subject} session. What concept or problem would you like to explore?`,
        },
      ],
    };
    state.tutorThreads = [thread, ...state.tutorThreads];
    state.activeTutorThreadId = thread.id;
    notify();
  },

  updateActiveThreadConfig(partial) {
    state.tutorThreads = state.tutorThreads.map((t) =>
      t.id === state.activeTutorThreadId ? { ...t, ...partial } : t
    );
    notify();
  },

  clearActiveTutorThread() {
    state.tutorThreads = state.tutorThreads.map((t) =>
      t.id === state.activeTutorThreadId
        ? {
            ...t,
            messages: [
              {
                id: `m-${Date.now()}`,
                role: 'ai',
                text: `Conversation cleared. Ready for your next ${t.subject} question!`,
              },
            ],
          }
        : t
    );
    notify();
  },

  sendTutorPrompt(promptText) {
    const clean = promptText.trim();
    if (!clean) return;
    const thread = state.tutorThreads.find((t) => t.id === state.activeTutorThreadId) || state.tutorThreads[0];
    if (!thread) return;

    const userMsg = { id: `m-u-${Date.now()}`, role: 'user', text: clean };
    const aiReply = generateTutorResponse({
      prompt: clean,
      subject: thread.subject,
      difficulty: thread.difficulty,
    });
    const aiMsg = {
      id: `m-a-${Date.now() + 1}`,
      role: 'ai',
      text: aiReply.text,
      code: aiReply.code || null,
      quiz: aiReply.quiz || null,
    };

    const nextTitle =
      thread.messages.length <= 1 ? clean.slice(0, 34) + (clean.length > 34 ? '...' : '') : thread.title;

    state.tutorThreads = state.tutorThreads.map((t) =>
      t.id === thread.id
        ? {
            ...t,
            title: nextTitle,
            updatedAt: 'Just now',
            messages: [...t.messages, userMsg, aiMsg],
          }
        : t
    );
    pushActivity(`Asked AI Tutor about "${clean.slice(0, 32)}"`, 'blue');
    notify();
  },

  // Community
  setCommunityFilters(partial) {
    state.ui.communityFilters = { ...state.ui.communityFilters, ...partial };
    notify();
  },

  createPost({ title, subject, body }) {
    const newPost = {
      id: `post-${Date.now()}`,
      authorId: state.currentUser.id,
      subject,
      title: title.trim(),
      body: body.trim(),
      createdAt: 'Just now',
      likes: [],
      comments: [],
    };
    state.posts = [newPost, ...state.posts];
    pushActivity(`Posted in Community: "${newPost.title.slice(0, 36)}"`, 'teal');
    notify();
  },

  toggleLikePost(postId) {
    const uid = state.currentUser.id;
    state.posts = state.posts.map((p) => {
      if (p.id !== postId) return p;
      const liked = p.likes.includes(uid);
      return {
        ...p,
        likes: liked ? p.likes.filter((id) => id !== uid) : [...p.likes, uid],
      };
    });
    notify();
  },

  addCommentToPost(postId, commentBody) {
    const clean = commentBody.trim();
    if (!clean) return;
    state.posts = state.posts.map((p) => {
      if (p.id !== postId) return p;
      return {
        ...p,
        comments: [
          ...p.comments,
          {
            id: `c-${Date.now()}`,
            authorId: state.currentUser.id,
            body: clean,
            createdAt: 'Just now',
          },
        ],
      };
    });
    notify();
  },

  // Quizzes
  recordQuizAttempt(attempt) {
    state.quizHistory = [attempt, ...state.quizHistory];
    pushActivity(`Scored ${attempt.scorePercent}% on ${attempt.subject} quiz`, 'green');
    notify();
  },

  // Library
  setLibraryFilters(partial) {
    state.ui.libraryFilters = { ...state.ui.libraryFilters, ...partial };
    notify();
  },

  toggleSaveResource(resourceId) {
    const exists = state.savedResourceIds.includes(resourceId);
    state.savedResourceIds = exists
      ? state.savedResourceIds.filter((id) => id !== resourceId)
      : [...state.savedResourceIds, resourceId];
    notify();
  },

  // Notifications
  markNotificationRead(notifId) {
    state.notifications = state.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n));
    notify();
  },

  markAllNotificationsRead() {
    state.notifications = state.notifications.map((n) => ({ ...n, read: true }));
    notify();
  },
};
