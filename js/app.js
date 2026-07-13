/* ============================================================
   BrainQuest Academy — App bootstrap
   Auth screen (login / register / guest), role-based launch,
   nav wiring, service-worker registration.
   ============================================================ */

const BQ_APP = (function () {
  const $ = id => document.getElementById(id);
  const h = (...a) => BQ_UI.h(...a);

  /* ---------- Auth screen ---------- */
  function renderAuth(mode) {
    mode = mode || 'login';
    const root = $('welcome');
    root.classList.remove('hidden');
    root.innerHTML = '';

    const roleSel = h('select', { id: 'auRole' });
    ['learner', 'teacher'].forEach(r => roleSel.appendChild(h('option', { value: r, text: r === 'learner' ? '🎒 Learner' : '👩‍🏫 Teacher' })));
    const gradeSel = h('select', { id: 'auGrade' });
    for (let g = 1; g <= 12; g++) gradeSel.appendChild(h('option', { value: g, text: 'Grade ' + g, ...(g === 3 ? { selected: 'true' } : {}) }));

    const nameIn = h('input', { type: 'text', maxlength: '30', placeholder: 'Full name', id: 'auName' });
    const loginIn = h('input', { type: 'text', maxlength: '30', placeholder: 'Username or phone', id: 'auLogin', autocomplete: 'off' });
    const passIn = h('input', { type: 'password', maxlength: '40', placeholder: 'Password', id: 'auPass' });
    const passWrap = h('div', { class: 'pw-wrap' }, [
      passIn,
      h('button', { class: 'pw-toggle', type: 'button', text: 'Show', onclick: (e) => {
        const showing = passIn.type === 'text';
        passIn.type = showing ? 'password' : 'text';
        e.target.textContent = showing ? 'Show' : 'Hide';
      } })
    ]);
    const teacherCodeIn = h('input', { type: 'text', maxlength: '30', placeholder: "Teacher code (optional)", id: 'auTcode' });
    const msg = h('div', { class: 'auth-msg' });

    const gradeField = h('div', { id: 'gradeField' }, [h('label', { class: 'field-label', text: 'Grade' }), gradeSel]);
    const tcodeField = h('div', { id: 'tcodeField' }, [h('label', { class: 'field-label', text: 'Teacher code (optional)' }), teacherCodeIn]);
    const roleFields = h('div', {}, [
      h('label', { class: 'field-label', text: 'I am a' }), roleSel,
      h('label', { class: 'field-label', text: 'Full name' }), nameIn,
      gradeField, tcodeField
    ]);
    roleSel.addEventListener('change', () => {
      const learner = roleSel.value === 'learner';
      gradeField.style.display = learner ? '' : 'none';
      tcodeField.style.display = learner ? '' : 'none';
    });

    const card = h('div', { class: 'welcome-card' }, [
      h('div', { class: 'welcome-logo', text: '🧠' }),
      h('h1', { html: 'BrainQuest <span>Academy</span>' }),
      h('p', { class: 'tagline', text: 'Learn, play and grow — Grades 1 to 12. Games, worksheets, exams and rewards.' }),
      h('div', { class: 'auth-tabs' }, [
        h('button', { class: 'auth-tab' + (mode === 'login' ? ' active' : ''), text: 'Log in', onclick: () => renderAuth('login') }),
        h('button', { class: 'auth-tab' + (mode === 'register' ? ' active' : ''), text: 'Register', onclick: () => renderAuth('register') })
      ]),
      mode === 'register' ? roleFields : null,
      h('label', { class: 'field-label', text: mode === 'register' ? 'Choose a username or phone' : 'Username or phone' }), loginIn,
      h('label', { class: 'field-label', text: 'Password' }), passWrap,
      msg,
      h('button', { class: 'btn btn-primary btn-lg', text: mode === 'register' ? 'Create account 🚀' : 'Log in 🚀', onclick: submit }),
      h('button', { class: 'btn btn-ghost btn-lg', text: '🎒 Continue as guest', onclick: guest }),
      h('p', { class: 'privacy-note', html: 'Data is stored on this device. <br>Admin login: <b>admin</b> / <b>admin123</b>' })
    ]);
    root.appendChild(card);

    function submit() {
      msg.textContent = '';
      if (mode === 'register') {
        const res = BQ_AUTH.register({
          role: roleSel.value, name: nameIn.value, login: loginIn.value, password: passIn.value,
          grade: +gradeSel.value, teacherCode: teacherCodeIn.value
        });
        if (!res.ok) { msg.textContent = res.error; return; }
        BQ_UI.confetti(60);
        launch(res.user);
      } else {
        const res = BQ_AUTH.login(loginIn.value, passIn.value);
        if (!res.ok) { msg.textContent = res.error; return; }
        launch(res.user);
      }
    }
  }

  function guest() {
    // Guest learner: local-only, no account, no subscription (limited).
    BQ_STORE.setUser('guest');
    const s = BQ_STORE.get();
    if (!s.name || s.name === 'Explorer') BQ_STORE.setProfile({ name: 'Guest', grade: s.grade || 3 });
    launchLearner({ id: 'guest', role: 'learner', name: BQ_STORE.get().name, grade: BQ_STORE.get().grade });
  }

  /* ---------- Launch by role ---------- */
  function launch(user) {
    if (user.role === 'admin') { showChrome(false); BQ_PORTAL.adminHome(); return; }
    if (user.role === 'teacher') { showChrome(false); BQ_PORTAL.teacherHome(); return; }
    launchLearner(user);
  }

  function launchLearner(user) {
    BQ_STORE.setUser(user.id);
    if (user.grade) BQ_STORE.setProfile({ grade: user.grade });
    if (user.name) BQ_STORE.setProfile({ name: user.name });
    showChrome(true);
    BQ_STORE.touchDailyStreak();
    BQ_UI.refreshHud();
    BQ_STORE.checkBadges();
    BQ_UI.go('home');
  }

  function showChrome(showLearnerChrome) {
    $('welcome').classList.add('hidden');
    $('app').classList.remove('hidden');
    $('hud').classList.toggle('hidden', !showLearnerChrome);
    $('nav').classList.toggle('hidden', !showLearnerChrome);
  }

  function logout() {
    BQ_AUTH.logout();
    $('hud').classList.add('hidden');
    $('nav').classList.add('hidden');
    $('app').classList.add('hidden');
    renderAuth('login');
  }

  /* ---------- Boot ---------- */
  function boot() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => { BQ_UI.sfx.click(); BQ_UI.go(btn.dataset.route); });
    });
    $('hudAvatar').addEventListener('click', () => BQ_UI.openProfile());

    const user = BQ_AUTH.currentUser();
    if (user) launch(user);
    else renderAuth('login');

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
    }
  }

  return { boot, logout, renderAuth, launch };
})();

BQ_APP.boot();
