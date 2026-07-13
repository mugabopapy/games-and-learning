/* ============================================================
   BrainQuest Academy — App bootstrap
   Onboarding, nav wiring, service-worker registration.
   ============================================================ */

(function () {
  const $ = id => document.getElementById(id);

  /* ---------- Populate onboarding ---------- */
  const gradeSelect = $('gradeSelect');
  for (let g = 1; g <= 12; g++) {
    const o = document.createElement('option');
    o.value = g; o.textContent = 'Grade ' + g;
    gradeSelect.appendChild(o);
  }

  let chosenAvatar = '🦊';
  const picker = $('avatarPicker');
  ['🦊', '🐼', '🐧', '🦁', '🐯', '🦉'].forEach((em, i) => {
    const b = document.createElement('button');
    b.className = 'avatar-opt' + (i === 0 ? ' selected' : '');
    b.textContent = em; b.type = 'button';
    b.addEventListener('click', () => {
      chosenAvatar = em;
      picker.querySelectorAll('.avatar-opt').forEach(x => x.classList.remove('selected'));
      b.classList.add('selected');
    });
    picker.appendChild(b);
  });

  /* ---------- Existing player? Skip welcome ---------- */
  const saved = BQ_STORE.get();
  const isReturning = saved.stats && saved.stats.answered > 0 || localStorage.getItem('brainquest_seen');

  function launchApp() {
    $('welcome').classList.add('hidden');
    $('hud').classList.remove('hidden');
    $('app').classList.remove('hidden');
    $('nav').classList.remove('hidden');
    BQ_STORE.touchDailyStreak();
    BQ_UI.refreshHud();
    BQ_STORE.checkBadges();
    BQ_UI.go('home');
  }

  if (isReturning) {
    $('nameInput').value = saved.name;
    gradeSelect.value = saved.grade;
    launchApp();
  } else {
    $('nameInput').value = '';
  }

  /* ---------- Start button ---------- */
  $('startBtn').addEventListener('click', () => {
    const name = $('nameInput').value.trim() || 'Explorer';
    const grade = +gradeSelect.value || 3;
    BQ_STORE.setProfile({ name, grade });
    const st = BQ_STORE.get();
    st.avatar = chosenAvatar;
    if (!st.ownedAvatars.includes(chosenAvatar)) st.ownedAvatars.push(chosenAvatar);
    BQ_STORE.save();
    localStorage.setItem('brainquest_seen', '1');
    BQ_UI.sfx.level();
    BQ_UI.confetti(70);
    launchApp();
  });

  /* ---------- Bottom nav ---------- */
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => { BQ_UI.sfx.click(); BQ_UI.go(btn.dataset.route); });
  });

  /* ---------- HUD avatar → profile ---------- */
  $('hudAvatar').addEventListener('click', () => BQ_UI.openProfile());

  /* ---------- Service worker (offline / PWA) ---------- */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
})();
