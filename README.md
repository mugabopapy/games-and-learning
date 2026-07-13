# 🧠 BrainQuest Academy

A **free, offline-capable, AI-powered K-12 learning app** for **Grades 1 to 12**. Learn Math, English and Science through adaptive quizzes, fun games, printable worksheets, and Cambridge / IB style practice exams — earning **coins, stars, XP and badges** along the way.

No sign-up, no server, no cost. It runs entirely in the browser and works as an installable Progressive Web App (PWA) on phones, tablets and computers.

## ✨ Features

- **Adaptive learning engine** — questions are procedurally generated and scaled to the learner's grade band (1–2, 3–4, 5–6, 7–8, 9–10, 11–12) across Math, English and Science.
- **Learning games** — Math Blitz (timed), Word Scramble, Memory Match, and True/False Dash.
- **Reading comprehension** — leveled passages with follow-up questions.
- **Printable worksheets** — generate a worksheet + answer key for any grade/subject and print or save as PDF.
- **Practice exams** — Cambridge (Primary Checkpoint, Lower Secondary, IGCSE Math/Science) and IB (MYP, DP Math/Science/English) style timed papers, auto-marked with grade boundaries (A*–U and IB 1–7) and full review.
- **Rewards & motivation** — coins, stars, XP levels, daily streaks, achievement badges, and an avatar shop.
- **Fun facts** — grade-appropriate science and trivia on the home screen.
- **Images & icons** — emoji illustrations accompany many activities and questions.
- **Works offline** — service worker caches everything after first load; progress saved on-device via `localStorage`.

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
  engine.js             Adaptive question generators (Math/English/Science)
  store.js              Player state & rewards (coins, XP, badges, shop) in localStorage
  games.js              The four learning games
  worksheets.js         Printable worksheet generator
  exams.js              Cambridge & IB style timed exams
  ui.js                 UI core: router, quiz runner, rewards feedback, pages
  app.js                Bootstrap: onboarding, nav, service-worker registration
icons/                  PWA icons
```

## 🔒 Privacy

All data stays on the device. There is no account system, no tracking, and no network calls after the initial load.
