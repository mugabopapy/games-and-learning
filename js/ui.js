/* ============================================================
   BrainQuest Academy — UI core
   Helpers, HUD, router, page rendering, generic quiz runner.
   ============================================================ */

const BQ_UI = (function () {
  const app = () => document.getElementById('app');
  let currentRoute = 'home';

  /* ---------- tiny DOM helper ---------- */
  function h(tag, attrs = {}, children = []) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else if (v !== null && v !== undefined) e.setAttribute(k, v);
    }
    (Array.isArray(children) ? children : [children]).forEach(c => {
      if (c == null) return;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return e;
  }

  /* ---------- sound (WebAudio blips) ---------- */
  let audioCtx = null;
  function beep(freq, dur = 0.12, type = 'sine', vol = 0.15) {
    const s = BQ_STORE.get();
    if (!s.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.value = vol; o.connect(g); g.connect(audioCtx.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.stop(audioCtx.currentTime + dur);
    } catch (e) {}
  }
  const sfx = {
    correct() { beep(660, 0.1, 'sine'); setTimeout(() => beep(880, 0.14, 'sine'), 90); },
    wrong() { beep(200, 0.22, 'sawtooth', 0.12); },
    coin() { beep(1046, 0.08, 'square', 0.1); setTimeout(() => beep(1318, 0.1, 'square', 0.1), 70); },
    level() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.15, 'triangle'), i * 110)); },
    click() { beep(440, 0.05, 'sine', 0.08); }
  };

  /* ---------- toast + confetti ---------- */
  function toast(msg, kind = '') {
    const layer = document.getElementById('toastLayer');
    const t = h('div', { class: `toast ${kind}`, html: msg });
    layer.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateY(-20px)'; }, 1900);
    setTimeout(() => t.remove(), 2300);
  }
  function confetti(n = 60) {
    const layer = document.getElementById('confettiLayer');
    const colors = ['#6C4CE0', '#FF5DA2', '#FFC943', '#22C55E', '#38BDF8'];
    for (let i = 0; i < n; i++) {
      const c = h('div', { class: 'confetti' });
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = (1.5 + Math.random() * 1.5) + 's';
      c.style.animationDelay = (Math.random() * 0.4) + 's';
      c.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      layer.appendChild(c);
      setTimeout(() => c.remove(), 3200);
    }
  }

  /* ---------- HUD ---------- */
  function refreshHud() {
    const s = BQ_STORE.get();
    document.getElementById('hudAvatar').textContent = s.avatar;
    document.getElementById('hudName').textContent = s.name;
    document.getElementById('hudLevelLabel').textContent = 'Lvl ' + BQ_STORE.level();
    document.getElementById('xpFill').style.width = (BQ_STORE.levelProgress() * 100) + '%';
    document.getElementById('hudCoins').textContent = s.coins;
    document.getElementById('hudStars').textContent = s.stars;
    document.getElementById('hudStreak').textContent = s.streak;
  }

  /* ---------- reward helper with feedback ---------- */
  function grantReward({ coins = 0, xp = 0, stars = 0, subject = null, silent = false }) {
    const res = BQ_STORE.reward({ coins, xp, stars, subject });
    if (!silent) {
      const parts = [];
      if (coins) parts.push(`🪙 +${coins}`);
      if (xp) parts.push(`✨ +${xp} XP`);
      if (stars) parts.push(`⭐ +${stars}`);
      if (parts.length) { toast(parts.join('  '), 'reward'); sfx.coin(); }
    }
    if (res.leveledUp) {
      toast(`🎉 Level Up! You reached Level ${res.level}!`, 'levelup');
      sfx.level(); confetti(90);
    }
    const newBadges = BQ_STORE.checkBadges();
    newBadges.forEach((b, i) => setTimeout(() => {
      toast(`${b.emoji} Badge unlocked: ${b.name}!`, 'badge'); confetti(50);
    }, 600 + i * 1400));
    return res;
  }

  /* ============================================================
     ROUTER
     ============================================================ */
  function go(route, ...args) {
    currentRoute = route;
    document.querySelectorAll('.nav-btn').forEach(b =>
      b.classList.toggle('active', b.dataset.route === route));
    window.scrollTo(0, 0);
    const pages = { home: pageHome, learn: pageLearn, games: pageGames, exams: pageExams, rewards: pageRewards };
    (pages[route] || pageHome)(...args);
  }

  function mount(node) { const a = app(); a.innerHTML = ''; a.appendChild(node); }
  function backButton(route, label = '← Back') {
    return h('button', { class: 'back-link', text: label, onclick: () => { sfx.click(); go(route); } });
  }

  /* ============================================================
     HOME
     ============================================================ */
  function pageHome() {
    const s = BQ_STORE.get();
    const band = BQ_DATA.bandOf(s.grade);
    const fact = BQ_ENGINE._util.pick(BQ_DATA.funFacts[band]);
    const acc = s.stats.answered ? Math.round(s.stats.correct / s.stats.answered * 100) : 0;
    const user = (typeof BQ_AUTH !== 'undefined') ? BQ_AUTH.currentUser() : null;
    const subActive = user && typeof BQ_SUBS !== 'undefined' ? BQ_SUBS.isActive(user.id) : false;
    const announcement = (typeof BQ_SETTINGS !== 'undefined') ? BQ_SETTINGS.get().announcement : '';

    const wrap = h('div', {}, [
      h('div', { class: 'banner' }, [
        h('h2', { text: `Hi ${s.name}! ${s.avatar}` }),
        h('p', { text: `Grade ${s.grade} • ${BQ_DATA.bandLabel[band]} • Level ${BQ_STORE.level()} • ${s.stats.answered} questions answered • ${acc}% accuracy` })
      ])
    ]);

    if (announcement) wrap.appendChild(h('div', { class: 'factcard', style: 'background:linear-gradient(135deg,#E4DDFB,#FFD6EC)' }, [
      h('div', { class: 'fact-icon', text: '📢' }),
      h('div', { class: 'fact-body' }, [h('b', { text: 'NEWS' }), h('span', { text: announcement })])
    ]));

    wrap.appendChild(h('div', { class: 'factcard' }, [
      h('div', { class: 'fact-icon', text: '💡' }),
      h('div', { class: 'fact-body' }, [h('b', { text: 'FUN FACT' }), h('span', { text: fact })])
    ]));

    if (user && user.id !== 'guest' && !subActive) {
      wrap.appendChild(h('div', { class: 'banner', style: 'background:linear-gradient(135deg,#FF9F1C,#FF5DA2)', onclick: () => BQ_PORTAL.subscription() }, [
        h('h2', { text: '💎 Unlock everything' }),
        h('p', { text: 'Subscribe to open the 1000+ worksheet & exam library and all assignments.' })
      ]));
    }

    wrap.appendChild(h('h3', { class: 'section-title', text: 'What do you want to do?' }));
    const premiumBadge = subActive ? '' : '🔒';
    wrap.appendChild(h('div', { class: 'tile-grid' }, [
      tile('📚', 'Learn', 'Adaptive lessons & quizzes', () => go('learn')),
      tile('🎮', 'Games', 'Fun learning games', () => go('games')),
      tile('📝', 'Exams', 'Cambridge & IB style tests', () => go('exams')),
      tile('📄', 'Worksheets', 'Print & practice', () => BQ_WORKSHEETS.render()),
      tile('🗂️', 'Library', '1000+ leveled papers', () => BQ_PORTAL.library(), premiumBadge),
      tile('📋', 'Assignments', 'From your teacher', () => BQ_PORTAL.assignments()),
      tile('🤖', 'AI Tutor', 'Ask BrainBot anything', () => BQ_AI.open()),
      tile('📜', 'Certificates', 'Your achievements', () => BQ_CERT.list()),
      tile('🏆', 'Rewards', 'Badges & avatar shop', () => go('rewards')),
      tile('💎', 'Subscription', subActive ? 'Active ✓' : 'Unlock premium', () => BQ_PORTAL.subscription()),
      tile('🎲', 'Quick Quiz', '10 mixed questions', () => startQuiz({ subject: 'Mixed', count: 10, title: 'Quick Mixed Quiz' }))
    ]));
    mount(wrap);
  }

  function tile(emoji, name, desc, onclick, badge) {
    return h('button', { class: 'tile', onclick: () => { sfx.click(); onclick(); } }, [
      badge ? h('span', { class: 'tile-badge', text: badge }) : null,
      h('span', { class: 'tile-emoji', text: emoji }),
      h('span', { class: 'tile-name', text: name }),
      h('span', { class: 'tile-desc', text: desc })
    ]);
  }

  /* ============================================================
     LEARN
     ============================================================ */
  function pageLearn() {
    const s = BQ_STORE.get();
    const topics = BQ_DATA.topics[s.grade] || {};
    const subjects = [
      { key: 'Math', emoji: '🔢', color: 'Math' },
      { key: 'English', emoji: '📖', color: 'English' },
      { key: 'Science', emoji: '🔬', color: 'Science' },
      { key: 'ICT', emoji: '💻', color: 'ICT' }
    ];
    const wrap = h('div', {}, [
      h('h3', { class: 'section-title', text: '📚 Learn' }),
      h('p', { class: 'section-sub', text: `Questions adapt to Grade ${s.grade}. Pick a subject to start a 10-question lesson.` })
    ]);
    subjects.forEach(sub => {
      const list = (topics[sub.key] || []).join(' • ');
      wrap.appendChild(h('button', { class: 'tile wide', onclick: () => { sfx.click(); startQuiz({ subject: sub.key, count: 10, title: sub.key + ' Lesson' }); } }, [
        h('span', { class: 'tile-emoji', text: sub.emoji }),
        h('span', { class: 'tile-name', text: sub.key }),
        h('span', { class: 'tile-desc', text: list || 'Adaptive practice questions' })
      ]));
    });
    // Reading comprehension
    wrap.appendChild(h('h3', { class: 'section-title', text: '📕 More ways to learn' }));
    wrap.appendChild(h('button', { class: 'tile wide', onclick: () => { sfx.click(); startReading(); } }, [
      h('span', { class: 'tile-emoji', text: '📖' }),
      h('span', { class: 'tile-name', text: 'Reading Comprehension' }),
      h('span', { class: 'tile-desc', text: 'Read a passage and answer questions' })
    ]));
    wrap.appendChild(h('button', { class: 'tile wide', onclick: () => { sfx.click(); startQuiz({ subject: 'Visual', count: 10, title: 'Picture Quiz' }); } }, [
      h('span', { class: 'tile-emoji', text: '🖼️' }),
      h('span', { class: 'tile-name', text: 'Picture Quiz' }),
      h('span', { class: 'tile-desc', text: 'Clocks, fractions, shapes & graphs — with pictures' })
    ]));
    wrap.appendChild(h('button', { class: 'tile wide', onclick: () => { sfx.click(); BQ_AI.open(); } }, [
      h('span', { class: 'tile-emoji', text: '🤖' }),
      h('span', { class: 'tile-name', text: 'Ask BrainBot (AI Tutor)' }),
      h('span', { class: 'tile-desc', text: 'Explanations & instant custom quizzes' })
    ]));
    mount(wrap);
  }

  /* ============================================================
     GENERIC QUIZ RUNNER
     ============================================================ */
  function startQuiz({ subject, count, title, questions }) {
    const s = BQ_STORE.get();
    BQ_STORE.touchDailyStreak();
    const qs = questions || BQ_ENGINE.generate(s.grade, subject, count, { avoidRepeat: true });
    runQuiz({ qs, title, subject, backRoute: subject === 'Mixed' ? 'home' : 'learn' });
  }

  function runQuiz({ qs, title, subject, backRoute = 'learn', onDone }) {
    let idx = 0, correct = 0, streak = 0;

    function renderQ() {
      const q = qs[idx];
      const wrap = h('div', { class: 'quiz-wrap' }, [
        backButton(backRoute, '← Exit'),
        h('div', { class: 'quiz-top' }, [
          h('span', { class: 'quiz-count', text: `Q${idx + 1}/${qs.length}` }),
          h('div', { class: 'quiz-progress' }, [ (() => { const b = h('div'); b.style.width = (idx / qs.length * 100) + '%'; return b; })() ]),
          h('span', { class: 'quiz-count', text: `✅ ${correct}` })
        ]),
        (() => {
          const card = h('div', { class: 'quiz-card' });
          if (q.svg) card.appendChild(h('div', { class: 'quiz-svg', html: q.svg }));
          else if (q.img) card.appendChild(h('div', { class: 'quiz-img', text: q.img }));
          card.appendChild(h('div', { class: 'quiz-subject', text: q.subject }));
          card.appendChild(h('div', { class: 'quiz-prompt', text: q.prompt }));
          const choices = h('div', { class: 'choices' });
          q.choices.forEach(choice => {
            choices.appendChild(h('button', { class: 'choice', text: choice, onclick: (e) => answer(e, choice, card) }));
          });
          card.appendChild(choices);
          return card;
        })()
      ]);
      mount(wrap);
    }

    function answer(e, choice, card) {
      const q = qs[idx];
      const btns = card.querySelectorAll('.choice');
      btns.forEach(b => {
        b.disabled = true;
        if (b.textContent === q.answer) b.classList.add('correct');
        else if (b === e.target) b.classList.add('wrong');
      });
      const isCorrect = choice === q.answer;
      BQ_STORE.recordAnswer(isCorrect);
      if (isCorrect) {
        correct++; streak++;
        sfx.correct();
        const bonus = streak >= 3 ? 2 : 0;
        grantReward({ coins: 5 + bonus, xp: 10, subject: q.subject, silent: true });
        toast(streak >= 3 ? `🔥 ${streak} in a row! +${5 + bonus} 🪙` : `Correct! +5 🪙`, 'reward');
      } else {
        streak = 0;
        sfx.wrong();
      }
      const ex = h('div', { class: 'explain' + (isCorrect ? '' : ' bad'), html: `<b>${isCorrect ? '✅ Correct!' : '❌ Not quite.'}</b> ${q.explain}` });
      card.appendChild(ex);
      card.appendChild(h('div', { class: 'quiz-actions' }, [
        h('button', { class: 'btn btn-primary', text: idx + 1 < qs.length ? 'Next →' : 'See Results 🎉', onclick: () => { sfx.click(); idx++; idx < qs.length ? renderQ() : finish(); } })
      ]));
    }

    function finish() {
      if (onDone) return onDone({ correct, total: qs.length });
      showResult({ correct, total: qs.length, subject, backRoute });
    }
    renderQ();
  }

  function showResult({ correct, total, subject, backRoute }) {
    const pct = Math.round(correct / total * 100);
    const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : pct >= 30 ? 1 : 0;
    const coins = correct * 5 + (stars === 3 ? 25 : 0);
    const emoji = pct >= 90 ? '🌟' : pct >= 60 ? '🎉' : pct >= 30 ? '👍' : '💪';
    const msg = pct >= 90 ? 'Outstanding!' : pct >= 60 ? 'Great job!' : pct >= 30 ? 'Good effort!' : 'Keep practicing!';

    grantReward({ stars, coins: stars === 3 ? 25 : 0, xp: 5 * correct, silent: true });
    if (stars >= 2) confetti(80);

    const wrap = h('div', {}, [
      h('div', { class: 'result-card' }, [
        h('div', { class: 'result-emoji', text: emoji }),
        h('h2', { text: msg }),
        h('div', { class: 'result-score', text: `${correct} / ${total}` }),
        h('div', { class: 'result-stars', text: '★'.repeat(stars) + '☆'.repeat(3 - stars) }),
        h('div', { class: 'result-rewards' }, [
          h('div', { text: `🪙 +${coins}` }),
          h('div', { text: `✨ +${5 * correct} XP` }),
          h('div', { text: `⭐ +${stars}` })
        ]),
        h('div', { class: 'row' }, [
          h('button', { class: 'btn btn-ghost', text: 'Home', onclick: () => { sfx.click(); go('home'); } }),
          h('button', { class: 'btn btn-primary', text: 'Play Again', onclick: () => { sfx.click(); startQuiz({ subject, count: total, title: subject }); } })
        ])
      ])
    ]);
    mount(wrap);
  }

  /* ---------- Reading comprehension ---------- */
  function startReading() {
    const s = BQ_STORE.get();
    const band = BQ_DATA.bandOf(s.grade);
    const passage = BQ_ENGINE._util.pick(BQ_DATA.reading[band]);
    const qs = passage.questions.map(item => ({
      subject: 'English',
      prompt: item.q,
      choices: BQ_ENGINE._util.shuffle([item.correct, ...item.wrong]),
      answer: item.correct,
      explain: `The passage supports "${item.correct}".`
    }));
    const wrap = h('div', {}, [
      backButton('learn', '← Exit'),
      h('div', { class: 'quiz-card', style: 'text-align:left' }, [
        h('div', { class: 'quiz-img', text: passage.emoji, style: 'text-align:center' }),
        h('h2', { text: passage.title, style: 'text-align:center' }),
        h('p', { text: passage.text, style: 'line-height:1.6;font-size:1.02rem' }),
        h('button', { class: 'btn btn-primary btn-lg', text: 'Answer Questions →', onclick: () => { sfx.click(); runQuiz({ qs, title: 'Reading', subject: 'English', backRoute: 'learn' }); } })
      ])
    ]);
    mount(wrap);
  }

  /* ============================================================
     GAMES / EXAMS pages delegate to modules
     ============================================================ */
  function pageGames() { BQ_GAMES.menu(); }
  function pageExams() { BQ_EXAMS.menu(); }

  /* ============================================================
     REWARDS
     ============================================================ */
  function pageRewards() {
    const s = BQ_STORE.get();
    const acc = s.stats.answered ? Math.round(s.stats.correct / s.stats.answered * 100) : 0;
    const wrap = h('div', {}, [
      h('h3', { class: 'section-title', text: '🏆 Rewards' }),
      h('div', { class: 'pill-row' }, [
        pill('Badges', true, e => switchTab(e, 'badges')),
        pill('Avatar Shop', false, e => switchTab(e, 'shop')),
        pill('Stats', false, e => switchTab(e, 'stats'))
      ]),
      h('div', { id: 'rewardTab' })
    ]);
    mount(wrap);
    renderBadges();

    function switchTab(e, tab) {
      sfx.click();
      wrap.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      e.target.classList.add('active');
      if (tab === 'badges') renderBadges();
      else if (tab === 'shop') renderShop();
      else renderStats();
    }
    function renderBadges() {
      const c = wrap.querySelector('#rewardTab'); c.innerHTML = '';
      const grid = h('div', { class: 'badge-grid' });
      BQ_STORE.allBadges().forEach(b => {
        const earned = BQ_STORE.hasBadge(b.id);
        grid.appendChild(h('div', { class: 'badge' + (earned ? ' earned' : '') }, [
          h('div', { class: 'b-emoji', text: b.emoji }),
          h('div', { class: 'b-name', text: b.name }),
          h('div', { class: 'b-desc', text: earned ? 'Unlocked!' : b.desc })
        ]));
      });
      c.appendChild(grid);
    }
    function renderShop() {
      const c = wrap.querySelector('#rewardTab'); c.innerHTML = '';
      c.appendChild(h('p', { class: 'section-sub', text: `You have 🪙 ${BQ_STORE.get().coins} coins. Tap to buy or equip a buddy.` }));
      const grid = h('div', { class: 'shop-grid' });
      BQ_STORE.shop().forEach(item => {
        const st = BQ_STORE.get();
        const owned = st.ownedAvatars.includes(item.emoji);
        const active = st.avatar === item.emoji;
        const box = h('div', { class: 'shop-item' + (active ? ' active' : '') }, [
          h('div', { class: 's-emoji', text: item.emoji }),
          h('div', { class: 's-cost', text: owned ? (active ? 'Equipped' : 'Owned') : `🪙 ${item.cost}` }),
          h('button', {
            class: 'btn ' + (active ? 'btn-ghost' : owned ? 'btn-green' : 'btn-yellow'),
            text: active ? '✓ Active' : owned ? 'Equip' : 'Buy',
            onclick: () => buy(item, owned, active)
          })
        ]);
        grid.appendChild(box);
      });
      c.appendChild(grid);
      function buy(item, owned, active) {
        sfx.click();
        if (active) return;
        if (owned) { BQ_STORE.setAvatar(item.emoji); toast(`${item.emoji} equipped!`, 'reward'); renderShop(); return; }
        if (BQ_STORE.buyAvatar(item.emoji)) {
          BQ_STORE.setAvatar(item.emoji);
          sfx.coin(); confetti(50);
          toast(`${item.emoji} unlocked & equipped!`, 'reward');
          renderShop();
        } else {
          toast(`Not enough coins! Need 🪙 ${item.cost}`, '');
          sfx.wrong();
        }
      }
    }
    function renderStats() {
      const c = wrap.querySelector('#rewardTab'); c.innerHTML = '';
      const st = BQ_STORE.get();
      c.appendChild(h('div', { class: 'stat-row' }, [
        statBox(st.stats.answered, 'Questions'),
        statBox(acc + '%', 'Accuracy'),
        statBox(BQ_STORE.level(), 'Level'),
        statBox(st.badges.length, 'Badges'),
        statBox(st.stats.gamesPlayed, 'Games'),
        statBox(st.stats.examsTaken, 'Exams'),
        statBox(st.stats.worksheets, 'Worksheets'),
        statBox(st.streak, 'Day Streak')
      ]));
      c.appendChild(h('h3', { class: 'section-title', text: 'XP by subject' }));
      ['Math', 'English', 'Science'].forEach(sub => {
        const xp = st.subjectXp[sub] || 0;
        const max = Math.max(100, ...Object.values(st.subjectXp));
        c.appendChild(h('div', { style: 'margin-bottom:12px' }, [
          h('div', { style: 'display:flex;justify-content:space-between;font-weight:700;font-size:.85rem', html: `<span>${sub}</span><span>${xp} XP</span>` }),
          (() => { const bar = h('div', { class: 'xp-bar', style: 'max-width:none;height:12px' }); const fill = h('div', { class: 'xp-fill' }); fill.style.width = (xp / max * 100) + '%'; bar.appendChild(fill); return bar; })()
        ]));
      });
    }
    function statBox(v, l) { return h('div', { class: 'stat-box' }, [h('b', { text: String(v) }), h('span', { text: l })]); }
  }
  function pill(label, active, onclick) { return h('button', { class: 'pill' + (active ? ' active' : ''), text: label, onclick }); }

  /* ============================================================
     PROFILE modal
     ============================================================ */
  function openProfile() {
    const s = BQ_STORE.get();
    const back = h('div', { class: 'modal-back', onclick: (e) => { if (e.target === back) back.remove(); } });
    const gradeSel = h('select');
    for (let g = 1; g <= 12; g++) gradeSel.appendChild(h('option', { value: g, text: 'Grade ' + g, ...(g === s.grade ? { selected: 'true' } : {}) }));
    const nameIn = h('input', { type: 'text', maxlength: '16', value: s.name });
    const user = (typeof BQ_AUTH !== 'undefined') ? BQ_AUTH.currentUser() : null;
    let tcodeIn = null;
    if (user && user.role === 'learner' && user.id !== 'guest') {
      tcodeIn = h('input', { type: 'text', maxlength: '30', value: user.teacherId || '', placeholder: 'Teacher code' });
    }
    const modal = h('div', { class: 'modal' }, [
      h('h2', { text: `${s.avatar} Profile` }),
      user ? h('p', { class: 'section-sub', text: `Signed in as ${user.login} (${user.role})` }) : null,
      h('label', { class: 'field-label', text: 'Name' }), nameIn,
      h('label', { class: 'field-label', text: 'Grade' }), gradeSel,
      tcodeIn ? h('label', { class: 'field-label', text: 'Teacher code (to receive assignments)' }) : null,
      tcodeIn || null,
      h('div', { class: 'row' }, [
        h('button', { class: 'btn btn-ghost', text: BQ_STORE.get().sound ? '🔊 Sound On' : '🔇 Sound Off', onclick: (e) => { const on = BQ_STORE.toggleSound(); e.target.textContent = on ? '🔊 Sound On' : '🔇 Sound Off'; } }),
        h('button', { class: 'btn btn-primary', text: 'Save', onclick: () => {
          BQ_STORE.setProfile({ name: nameIn.value.trim() || 'Explorer', grade: +gradeSel.value });
          if (user && user.id !== 'guest') BQ_AUTH.updateUser(user.id, { name: nameIn.value.trim(), grade: +gradeSel.value });
          if (tcodeIn) {
            const code = tcodeIn.value.trim();
            if (code) { const tId = BQ_AUTH.idFromLogin(code); const t = BQ_AUTH.getUser(tId); if (t && t.role === 'teacher') { BQ_AUTH.linkLearnerToTeacher(user.id, tId); } else { toast('No teacher found with that code.'); } }
          }
          toast('Saved! ✅', 'reward'); back.remove(); go(currentRoute);
        } })
      ]),
      h('button', { class: 'btn btn-ghost', text: '🚪 Log out', style: 'width:100%;margin-top:14px', onclick: () => { back.remove(); BQ_APP.logout(); } }),
      h('button', { class: 'btn', text: 'Reset this profile', style: 'width:100%;margin-top:10px;background:#EF4444', onclick: () => { if (confirm('Reset progress, coins and badges for this profile?')) { BQ_STORE.resetAll(); back.remove(); go('home'); } } })
    ]);
    back.appendChild(modal);
    document.body.appendChild(back);
  }

  return { h, go, mount, backButton, refreshHud, toast, confetti, sfx, grantReward, runQuiz, startQuiz, showResult, openProfile, tile };
})();
