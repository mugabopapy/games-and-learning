/* ============================================================
   BrainQuest Academy — Accounts & Authentication
   Roles: admin, teacher, learner. Local-only (localStorage).
   NOTE: This is a client-side demo store. Passwords are lightly
   hashed for local use only — not real cryptographic security.
   ============================================================ */

const BQ_AUTH = (function () {
  const KEY = 'bq_accounts_v1';

  function hash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) { h = ((h << 5) + h) + str.charCodeAt(i); h |= 0; }
    return 'h' + (h >>> 0).toString(36);
  }
  function idFromLogin(login) {
    return login.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'user';
  }

  function loadDb() {
    let db;
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db || !db.users) {
      db = { users: {}, session: null };
      // Seed the owner/admin account.
      db.users['admin'] = {
        id: 'admin', role: 'admin', name: 'Owner (Admin)',
        login: 'admin', pass: hash('admin123'), createdAt: Date.now()
      };
      saveDb(db);
    }
    return db;
  }
  function saveDb(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }

  let db = loadDb();

  function currentUser() {
    if (!db.session) return null;
    return db.users[db.session] || null;
  }

  function register({ role, name, login, password, grade, teacherCode }) {
    login = (login || '').trim();
    name = (name || '').trim();
    if (!login || !password || !name) return { ok: false, error: 'Please fill in all required fields.' };
    if (password.length < 4) return { ok: false, error: 'Password must be at least 4 characters.' };
    const id = idFromLogin(login);
    if (db.users[id]) return { ok: false, error: 'That username/phone is already registered. Try logging in.' };

    const user = { id, role, name, login, pass: hash(password), createdAt: Date.now() };
    if (role === 'learner') {
      user.grade = grade || 3;
      if (teacherCode) {
        const tId = idFromLogin(teacherCode);
        if (db.users[tId] && db.users[tId].role === 'teacher') user.teacherId = tId;
      }
    }
    if (role === 'teacher') { user.school = ''; user.shareCode = id; }
    db.users[id] = user;
    db.session = id;
    saveDb(db);
    return { ok: true, user };
  }

  function login(loginStr, password) {
    const id = idFromLogin(loginStr || '');
    const user = db.users[id];
    if (!user) return { ok: false, error: 'Account not found. Please register first.' };
    if (user.pass !== hash(password || '')) return { ok: false, error: 'Incorrect password.' };
    db.session = id; saveDb(db);
    return { ok: true, user };
  }

  function logout() { db.session = null; saveDb(db); }

  function updateUser(id, patch) {
    if (!db.users[id]) return false;
    Object.assign(db.users[id], patch);
    saveDb(db);
    return true;
  }
  function setPassword(id, password) {
    if (!db.users[id]) return false;
    db.users[id].pass = hash(password); saveDb(db); return true;
  }
  function deleteUser(id) {
    if (id === 'admin') return false;
    delete db.users[id]; saveDb(db); return true;
  }

  function allUsers() { return Object.values(db.users); }
  function usersByRole(role) { return allUsers().filter(u => u.role === role); }
  function getUser(id) { return db.users[id] || null; }
  function learnersOfTeacher(teacherId) { return allUsers().filter(u => u.role === 'learner' && u.teacherId === teacherId); }
  function linkLearnerToTeacher(learnerId, teacherId) {
    if (db.users[learnerId] && db.users[teacherId]) { db.users[learnerId].teacherId = teacherId; saveDb(db); return true; }
    return false;
  }

  return {
    currentUser, register, login, logout, updateUser, setPassword, deleteUser,
    allUsers, usersByRole, getUser, learnersOfTeacher, linkLearnerToTeacher, idFromLogin
  };
})();
