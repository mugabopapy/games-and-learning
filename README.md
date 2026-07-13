# 🧠 BrainQuest Academy

A **free, offline-capable, AI-powered K-12 learning app** for **Grades 1 to 12**. Learn Math, English and Science through adaptive quizzes, fun games, printable worksheets, and Cambridge / IB style practice exams — earning **coins, stars, XP and badges** along the way.

No sign-up, no server, no cost. It runs entirely in the browser and works as an installable Progressive Web App (PWA) on phones, tablets and computers.

## ✨ Features

### Learning
- **Adaptive, non-repeating engine** — questions are procedurally generated and scaled to the learner's grade band (1–2, 3–4, 5–6, 7–8, 9–10, 11–12) across Math, English and Science. A per-learner history prevents the same questions coming up again, so every session is fresh. Question sets can also be **seeded** for reproducibility (used by the library).
- **Learning games** — **Quiz Ladder** (climb rising-stakes rungs), Math Blitz (timed), Word Scramble, Memory Match, and True/False Dash.
- **Reading comprehension** — leveled passages with follow-up questions.
- **Printable worksheets** — generate a worksheet + answer key for any grade/subject and print or save as PDF.
- **Practice exams** — Cambridge (Primary Checkpoint, Lower Secondary, IGCSE Math/Science) and IB (MYP, DP Math/Science/English) style timed papers, auto-marked with grade boundaries (A*–U and IB 1–7) and full review.
- **1000+ paper library** — a leveled catalogue of worksheets and exams organised by grade & subject. Each paper is reproducible, can be practised interactively or printed. Premium (subscription) content.

### Accounts, roles & payments
- **Registration & login** for **learners** and **teachers**, plus a built-in **admin/owner** account. Each account has its own on-device storage (progress, coins, badges). A **guest** mode is also available.
- **Subscriptions** — **1 Month (10,000 RWF)** and **3 Months (27,000 RWF)** plans. Learners pay by **MTN Mobile Money** to the owner's number (**0783930289**) using a generated reference; the app can open the MoMo USSD dialer directly. Payments are then confirmed by the admin, which unlocks the premium library and assignments.
- **Teacher portal** — teachers create worksheets, assignments and exams (auto-generated and/or with their own custom questions), see their linked learners (via a teacher code), and **assign** work to them, tracking completion.
- **Learner portal** — learners access lessons, games and rewards for free, and unlock the library + teacher assignments with an active subscription.
- **Admin dashboard** — confirm/reject payments, grant or revoke subscriptions, manage users, view stats, browse the library, and **edit settings** (MoMo number, prices, home announcement, admin password).

### Motivation & polish
- **Rewards** — coins, stars, XP levels, daily streaks, achievement badges, and an avatar shop.
- **Fun facts** — grade-appropriate science and trivia on the home screen.
- **Images & icons** — emoji illustrations accompany many activities and questions; an AI-generated app icon ships in `icons/`.
- **Works offline** — service worker caches everything after first load; all data saved on-device via `localStorage`.

> **Note on data & payments:** This is a fully client-side app with no server. Accounts, progress and subscription records live in the browser's `localStorage` on each device, and Mobile Money payments are confirmed manually by the admin (there is no automated payment gateway). Default admin login: **admin / admin123** (change it under Admin → Settings).

## 🚀 Run it

It's a static site — no build step or dependencies.

```bash
# from the project root, start any static server, e.g.:
python3 -m http.server 8000
# then open http://localhost:8000
```

Or simply open `index.html` in a modern browser. To install as an app, use your browser's **"Install / Add to Home Screen"** option.

## 🗂️ Project structure

```
index.html              App shell, onboarding, HUD, nav
styles.css              All styling + print styles
manifest.webmanifest    PWA manifest
sw.js                   Service worker (offline cache)
js/
  data.js               Curriculum data: word/science/reading banks, fun facts, topics
  engine.js             Adaptive question generators + seeded/non-repeating sets
  store.js              Per-user state & rewards (coins, XP, badges, shop) in localStorage
  auth.js               Accounts: register/login, roles (learner/teacher/admin), sessions
  subs.js               Settings + subscriptions (plans, MoMo payment, admin approval)
  library.js            1000+ leveled worksheet/exam catalogue (seeded, reproducible)
  content.js            Teacher content + assignments store
  games.js              The five learning games
  worksheets.js         Printable worksheet generator
  exams.js              Cambridge & IB style timed exams
  ui.js                 UI core: router, quiz runner, rewards feedback, learner pages
  portals.js            Learner (subscription/library/assignments), Teacher & Admin portals
  app.js                Bootstrap: auth screen, role-based launch, nav, service worker
icons/                  PWA icons
```

## 🔒 Privacy

All data stays on the device. There is no account system, no tracking, and no network calls after the initial load.
