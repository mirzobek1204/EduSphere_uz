# EduSphere — Project Context

## Product Concept
EduSphere ("Where Knowledge Connects.") is an integrated academic ecosystem built for university students. It solves fragmented campus studying by pairing students with complementary academic skills (SkillSwap), reinforcing concepts with an interactive AI Tutor, and measuring study momentum through task-based Personal Learning goals.

## Brand Decisions
- **Product Name**: EduSphere (invariant)
- **Theme**: Light-mode SaaS dashboard with left sidebar navigation and minimal editorial landing page
- **Primary Language**: English

## AKHU University Configuration
- **Primary Institution**: Al-Khwarizmi University (`AKHU`), Uzbekistan
- All 12 default demo student profiles belong to `AKHU` across majors in Artificial Intelligence, Computer Science, Data Science, Software Engineering, and Applied Mathematics.
- University architecture (`js/data/subjects.js`) is stored as an extensible array so additional universities can be added later without refactoring core matching or UI logic.
- Demo subjects represent realistic Computer Science, Mathematics, AI, Physics, and Academic Writing topics without claiming official institutional course catalogs.

## Design System Summary
- Main canvas: `#F7F9FC` · Card surface: `#FFFFFF` · Primary brand teal: `#0F766E` · Soft teal: `#E8F5F2`
- Semantic accents: SkillSwap `#9333EA` (`#F3E8FF`), AI Tutor `#0284C7` (`#E0F2FE`), Personal Learning `#16A34A` (`#E8F5E9`), Study Activity `#EA5800` (`#FFF7ED`).
- Typography: `Plus Jakarta Sans` (headings), `DM Sans` (body), `JetBrains Mono` (tabular metrics and code).

## Architecture
- **State & Persistence**: Centralized reactive state in `js/state.js` synced to `localStorage` via `js/services/storageService.js`.
- **Services**: Decoupled pure business logic in `js/services/` (`matchingService.js`, `learningService.js`, `aiTutorService.js`, `quizService.js`, `studentService.js`, `requestService.js`, `sessionService.js`, `communityService.js`, `notificationService.js`).
- **Views & Components**: Modular page renderers in `js/pages/` and reusable UI components in `js/components/`.

## Completed Features
- Minimal public landing page, demo login, registration, and 2-step academic onboarding
- Dashboard matching reference visual hierarchy (greeting, 4 semantic stat cards, weekly donut + bar chart, AI Tutor shortcut, recommended partners, upcoming sessions, goals & recent activity)
- SkillSwap 6-factor weighted matching engine with plain-English explanations, configurable weights, filters, request lifecycle, and session scheduler
- Simulated AI Tutor with thread history, subject/difficulty selectors, code examples, exercises, and inline interactive quizzes
- Personal Learning goals, task checklists, auto-calculated completion percentages, and achievements
- AKHU Academic Community (posts, likes, comments, subject filter)
- Interactive Quizzes with explanations and score history
- Searchable Learning Library with bookmarks
- Notifications center, Profile editor, and Settings with Reset Demo Data

## Remaining Features / Next Development Steps
1. Connect a backend API (REST/GraphQL + PostgreSQL/Firestore) for multi-user real-time SkillSwap requests and persistent authentication.
2. Swap `aiTutorService.js` simulated engine with a server-side Gemini API proxy endpoint while keeping the existing message contract.
3. Add real-time WebSocket chat & shared whiteboard inside scheduled study sessions.
4. Expand `UNIVERSITIES` configuration to support cross-university peer discovery across Uzbekistan.

## Known Limitations
- All state is local to the current browser's `localStorage`.
- Authentication is simulated for demonstration purposes.
