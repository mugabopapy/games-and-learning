/* ============================================================
   BrainQuest Academy — Player State & Rewards Store
   Persists to localStorage. Handles coins, XP, stars, streaks,
   badges, avatar shop, and per-subject progress.
   ============================================================ */

const BQ_STORE = (function () {
  const BASE = 'brainquest_save_v1';
  let activeKey = BASE + '_guest';
  const clone = obj => (typeof structuredClone === 'function')
    ? structuredClone(obj)
    : JSON.parse(JSON.stringify(obj));

  const DEFAULT = {
    name: 'Explorer',
    grade: 3,
    avatar: '🦊',
    coins: 0,
    xp: 0,
    stars: 0,
    streak: 0,
    lastPlayed: null,
    ownedAvatars: ['🦊', '🐼', '🐧'],
    badges: [],
    stats: { answered: 0, correct: 0, gamesPlayed: 0, examsTaken: 0, worksheets: 0 },
    subjectXp: { Math: 0, English: 0, Science: 0 },
    recentPrompts: [],
    certificates: [],
    sound: true
  };

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(activeKey);
      if (!raw) return clone(DEFAULT);
      const parsed = JSON.parse(raw);
      return Object.assign(clone(DEFAULT), parsed);
    } catch (e) {
      return clone(DEFAULT);
    }
  }

  function save() {
    try { localStorage.setItem(activeKey, JSON.stringify(state)); } catch (e) {}
    if (typeof BQ_UI !== 'undefined' && BQ_UI.refreshHud) BQ_UI.refreshHud();
  }

  /* Switch the active profile (per-account storage). */
  function setUser(id) {
    activeKey = BASE + '_' + (id || 'guest');
    state = load();
    return state;
  }

  function get() { return state; }

  /* ---------- Non-repeat question tracking ---------- */
  function recentPromptsSet() { return new Set(state.recentPrompts || []); }
  function pushRecentPrompts(prompts) {
    const r = state.recentPrompts || [];
    prompts.forEach(p => r.push(p));
    while (r.length > 40) r.shift();
    state.recentPrompts = r;
    save();
  }

  /* ---------- Leveling ---------- */
  const LEVEL_STEP = 100; // xp per level
  function level() { return Math.floor(state.xp / LEVEL_STEP) + 1; }
  function levelProgress() { return (state.xp % LEVEL_STEP) / LEVEL_STEP; }

  /* ---------- Rewards ---------- */
  function reward({ coins = 0, xp = 0, stars = 0, subject = null }) {
    const before = level();
    state.coins += coins;
    state.xp += xp;
    state.stars += stars;
    if (subject && state.subjectXp[subject] != null) state.subjectXp[subject] += xp;
    save();
    const after = level();
    if (after > before) return { leveledUp: true, level: after };
    return { leveledUp: false, level: after };
  }

  function spend(coins) {
    if (state.coins >= coins) { state.coins -= coins; save(); return true; }
    return false;
  }

  /* ---------- Answer tracking ---------- */
  function recordAnswer(correct) {
    state.stats.answered++;
    if (correct) state.stats.correct++;
    save();
  }

  /* ---------- Streaks (daily) ---------- */
  function touchDailyStreak() {
    const today = new Date().toDateString();
    if (state.lastPlayed === today) return state.streak;
    const yesterday = new Date(Date.now() - 864e5).toDateString();
    state.streak = (state.lastPlayed === yesterday) ? state.streak + 1 : 1;
    state.lastPlayed = today;
    save();
    return state.streak;
  }

  /* ---------- Badges ---------- */
  const BADGES = [
    { id: 'first_steps', name: 'First Steps', emoji: '👣', desc: 'Answer your first question', test: s => s.stats.answered >= 1 },
    { id: 'sharp_ten', name: 'Sharp Mind', emoji: '🎯', desc: 'Answer 10 correctly', test: s => s.stats.correct >= 10 },
    { id: 'century', name: 'Centurion', emoji: '💯', desc: 'Answer 100 questions', test: s => s.stats.answered >= 100 },
    { id: 'gamer', name: 'Game On', emoji: '🎮', desc: 'Play 5 games', test: s => s.stats.gamesPlayed >= 5 },
    { id: 'rich', name: 'Coin Collector', emoji: '💰', desc: 'Earn 500 coins total', test: s => s.coins >= 500 },
    { id: 'scholar', name: 'Scholar', emoji: '🎓', desc: 'Reach level 5', test: s => (Math.floor(s.xp / 100) + 1) >= 5 },
    { id: 'exam_ace', name: 'Exam Ace', emoji: '🏆', desc: 'Complete an exam', test: s => s.stats.examsTaken >= 1 },
    { id: 'streak3', name: 'On Fire', emoji: '🔥', desc: 'Keep a 3-day streak', test: s => s.streak >= 3 },
    { id: 'worksheet_whiz', name: 'Worksheet Whiz', emoji: '📄', desc: 'Generate a worksheet', test: s => s.stats.worksheets >= 1 }
  ];

  function checkBadges() {
    const newly = [];
    for (const b of BADGES) {
      if (!state.badges.includes(b.id) && b.test(state)) {
        state.badges.push(b.id);
        newly.push(b);
      }
    }
    if (newly.length) save();
    return newly;
  }

  function allBadges() { return BADGES; }
  function hasBadge(id) { return state.badges.includes(id); }

  /* ---------- Avatar shop ---------- */
  const SHOP = [
    { emoji: '🦊', cost: 0 }, { emoji: '🐼', cost: 0 }, { emoji: '🐧', cost: 0 },
    { emoji: '🦁', cost: 50 }, { emoji: '🐯', cost: 50 }, { emoji: '🦉', cost: 80 },
    { emoji: '🐲', cost: 120 }, { emoji: '🦄', cost: 150 }, { emoji: '🤖', cost: 150 },
    { emoji: '👽', cost: 200 }, { emoji: '🦖', cost: 250 }, { emoji: '🐉', cost: 300 },
    { emoji: '🧙', cost: 300 }, { emoji: '🦸', cost: 400 }, { emoji: '👑', cost: 500 }
  ];
  function shop() { return SHOP; }
  function buyAvatar(emoji) {
    const item = SHOP.find(s => s.emoji === emoji);
    if (!item) return false;
    if (state.ownedAvatars.includes(emoji)) return true;
    if (spend(item.cost)) { state.ownedAvatars.push(emoji); save(); return true; }
    return false;
  }
  function setAvatar(emoji) {
    if (state.ownedAvatars.includes(emoji)) { state.avatar = emoji; save(); return true; }
    return false;
  }

  /* ---------- Profile ---------- */
  function setProfile({ name, grade }) {
    if (name != null) state.name = name;
    if (grade != null) state.grade = grade;
    save();
  }
  function toggleSound() { state.sound = !state.sound; save(); return state.sound; }

  function resetAll() {
    state = clone(DEFAULT);
    save();
  }

  return {
    get, save, setUser, level, levelProgress, reward, spend, recordAnswer,
    touchDailyStreak, checkBadges, allBadges, hasBadge,
    shop, buyAvatar, setAvatar, setProfile, toggleSound, resetAll,
    recentPromptsSet, pushRecentPrompts,
    LEVEL_STEP
  };
})();
