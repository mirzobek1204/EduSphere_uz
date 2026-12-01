import { getState, actions } from './state.js';

const AUTH_ROUTES = ['login', 'register', 'onboarding'];
const APP_ROUTES = [
  'dashboard',
  'skillswap',
  'tutor',
  'learning',
  'community',
  'quizzes',
  'library',
  'notifications',
  'profile',
  'settings',
];

export function resolveInitialRoute() {
  if (typeof window === 'undefined') return 'landing';

  const params = new URLSearchParams(window.location.search);
  const hashRoute = window.location.hash.replace(/^#\/?/, '').trim();
  const state = getState();

  // Support ?autostart=1 for automated testability
  if (params.get('autostart') === '1') {
    if (!state.auth.isAuthenticated) {
      actions.loginAsDemoAlex();
    }
    return hashRoute && APP_ROUTES.includes(hashRoute) ? hashRoute : 'dashboard';
  }

  if (state.auth.isAuthenticated) {
    if (state.auth.needsOnboarding) return 'onboarding';
    if (APP_ROUTES.includes(hashRoute)) return hashRoute;
    return 'dashboard';
  }

  if (AUTH_ROUTES.includes(hashRoute)) return hashRoute;
  return 'landing';
}

export function navigateTo(route) {
  const state = getState();
  if (APP_ROUTES.includes(route) && !state.auth.isAuthenticated) {
    actions.setRoute('login');
    return;
  }
  if (state.auth.isAuthenticated && state.auth.needsOnboarding && route !== 'onboarding') {
    actions.setRoute('onboarding');
    return;
  }
  actions.setRoute(route);
}
