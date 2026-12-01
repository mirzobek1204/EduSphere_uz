import '../EduSphere/css/variables.css';
import '../EduSphere/css/reset.css';
import '../EduSphere/css/global.css';
import '../EduSphere/css/components.css';
import '../EduSphere/css/layout.css';
import '../EduSphere/css/landing.css';
import '../EduSphere/css/dashboard.css';
import '../EduSphere/css/skillswap.css';
import '../EduSphere/css/tutor.css';
import '../EduSphere/css/learning.css';
import '../EduSphere/css/responsive.css';

import { initEduSphere } from '../EduSphere/js/app.js';

declare global {
  interface Window {
    __EDUSPHERE_BOOTED__?: boolean;
  }
}

if (typeof window !== 'undefined' && !window.__EDUSPHERE_BOOTED__) {
  window.__EDUSPHERE_BOOTED__ = true;
  initEduSphere();
}
