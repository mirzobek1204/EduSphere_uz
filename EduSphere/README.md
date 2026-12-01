# EduSphere — Where Knowledge Connects

EduSphere is a frontend EdTech platform designed for university students, initially tailored around **Al-Khwarizmi University (AKHU)** in Uzbekistan. It brings together peer-to-peer knowledge exchange (**SkillSwap**), contextual study guidance (**AI Tutor**), and task-driven goal tracking (**My Learning**) in one clean, light-mode workspace.

## Core Features

- **Public Landing Page & Student Onboarding**: Minimal landing experience with AKHU-focused demo login, registration, and onboarding.
- **Dashboard**: Personalized student greeting, semantic stat cards, weekly learning progress donut and bar chart, AI Tutor shortcut, top recommended AKHU study partners, and upcoming sessions.
- **SkillSwap Peer Matching**: Weighted 6-factor compatibility engine (Complementary Skills 30%, Subject Alignment 20%, Proficiency Fit 15%, Availability Overlap 15%, Language 10%, Learning Style 10%) with plain-English match explanations, search/filtering, request management, and session scheduling.
- **AI Tutor (Simulated Demo)**: Subject- and difficulty-aware contextual responses with code snippets, practice exercises, and inline interactive quizzes.
- **Personal Learning**: Create, edit, and track study goals and task checklists with live progress calculation and achievement milestones.
- **AKHU Academic Community**: Subject-filtered academic discussions, likes, comments, and author profile previews.
- **Quizzes & Learning Library**: Interactive multiple-choice quizzes with answer explanations and score history, plus a searchable resource library with bookmarks.
- **Notifications, Profile & Settings**: Live notification badges, full profile editing, and LocalStorage persistence with a one-click Reset Demo Data option.

## Technology Stack

- **HTML5**, **CSS3** (modular CSS variables and component stylesheets)
- **Vanilla JavaScript (ES Modules)**
- **Inline SVG Lucide-style icons** (zero external icon runtime dependencies)
- **LocalStorage** persistence with deterministic JSON-style datasets

## Folder Structure

```text
EduSphere/
├── index.html
├── README.md
├── PROJECT_CONTEXT.md
├── .gitignore
├── assets/
│   ├── avatars/
│   ├── icons/
│   └── images/
├── css/
│   ├── variables.css
│   ├── reset.css
│   ├── global.css
│   ├── components.css
│   ├── layout.css
│   ├── landing.css
│   ├── dashboard.css
│   ├── skillswap.css
│   ├── tutor.css
│   ├── learning.css
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── router.js
│   ├── state.js
│   ├── data/
│   ├── services/
│   ├── components/
│   ├── pages/
│   └── utils/
└── docs/
    └── DESIGN_SYSTEM.md
```

## How to Run

Because EduSphere uses ES modules (`type="module"`), serve the `EduSphere/` directory over any local HTTP server:

```bash
# Option 1: Using Node
npx serve EduSphere

# Option 2: Using Python
cd EduSphere && python3 -m http.server 8080
```

Then open the local URL in your browser (e.g., `http://localhost:3000` or `http://localhost:8080`).

## Demo Login Details

- **One-click Hackathon Demo**: Click **"Explore Platform (Demo Account)"** on the landing page or **"Enter Demo Account (Alex Johnson · AKHU)"** on the Login screen.
- **Demo Student**: Alex Johnson (`alex.johnson@akhu.uz`) — AKHU, Artificial Intelligence, teaches Python, learning Calculus I & II.
- **Top Recommended Match**: Sarah Wilson — AKHU, Computer Science, teaches Calculus I & II, learning Python.

## Current Limitations

- Frontend-only prototype using browser `localStorage`; there is no live backend database or real authentication server.
- AI Tutor runs an on-device simulated contextual response engine (`js/services/aiTutorService.js`) rather than calling a live LLM API.
- Representative subjects and student profiles are demo datasets created for hackathon presentation.
