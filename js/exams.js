/* ============================================================
   BrainQuest Academy — Practice Exams
   Cambridge-style and IB-style timed multiple-choice papers.
   ============================================================ */

const BQ_EXAMS = (function () {
  const h = (...a) => BQ_UI.h(...a);
  const mount = n => BQ_UI.mount(n);

  const PAPERS = [
    { id: 'camb_primary', board: 'Cambridge', name: 'Primary Checkpoint (Mixed)', grades: [4,5,6], subject: 'Mixed', q: 15, mins: 20, emoji: '🎓' },
    { id: 'camb_lower', board: 'Cambridge', name: 'Lower Secondary (Mixed)', grades: [7,8,9], subject: 'Mixed', q: 20, mins: 30, emoji: '🎓' },
    { id: 'camb_igcse_math', board: 'Cambridge', name: 'IGCSE Mathematics', grades: [9,10,11], subject: 'Math', q: 20, mins: 35, emoji: '📐' },
    { id: 'camb_igcse_sci', board: 'Cambridge', name: 'IGCSE Combined Science', grades: [9,10,11], subject: 'Science', q: 20, mins: 35, emoji: '🔬' },
    { id: 'ib_myp', board: 'IB', name: 'MYP Interdisciplinary (Mixed)', grades: [6,7,8,9,10], subject: 'Mixed', q: 20, mins: 30, emoji: '🌐' },
    { id: 'ib_dp_math', board: 'IB', name: 'DP Mathematics (Paper 1)', grades: [11,12], subject: 'Math', q: 20, mins: 40, emoji: '📊' },
    { id: 'ib_dp_sci', board: 'IB', name: 'DP Sciences (Paper 1)', grades: [11,12], subject: 'Science', q: 20, mins: 40, emoji: '🧪' },
    { id: 'ib_dp_eng', board: 'IB', name: 'DP English Language', grades: [11,12], subject: 'English', q: 20, mins: 35, emoji: '📖' }
  ];

  let filter = 'All';

  function menu() {
    const s = BQ_STORE.get();
    const boards = ['All', 'Cambridge', 'IB'];
    const wrap = h('div', {}, [
      h('h3', { class: 'section-title', text: '📝 Practice Exams' }),
      h('p', { class: 'section-sub', text: 'Cambridge & IB style timed papers. Auto-marked with instant feedback. Recommended papers match your grade.' }),
      h('div', { class: 'pill-row' }, boards.map(b => h('button', { class: 'pill' + (filter === b ? ' active' : ''), text: b, onclick: () => { filter = b; menu(); } })))
    ]);
    const grid = h('div', { class: 'tile-grid' });
    PAPERS.filter(p => filter === 'All' || p.board === filter).forEach(p => {
      const recommended = p.grades.includes(s.grade);
      grid.appendChild(h('button', { class: 'tile wide', onclick: () => { BQ_UI.sfx.click(); start(p); } }, [
        recommended ? h('span', { class: 'tile-badge', text: '✔ For you' }) : null,
        h('span', { class: 'tile-emoji', text: p.emoji }),
        h('span', { class: 'tile-name', text: `${p.board}: ${p.name}` }),
        h('span', { class: 'tile-desc', text: `${p.q} questions • ${p.mins} min • Grades ${p.grades[0]}–${p.grades[p.grades.length-1]}` })
      ]));
    });
    wrap.appendChild(grid);
    mount(wrap);
  }

  function start(paper) {
    const s = BQ_STORE.get();
    const grade = paper.grades.includes(s.grade) ? s.grade : paper.grades[Math.floor(paper.grades.length / 2)];
    const qs = BQ_ENGINE.generate(grade, paper.subject, paper.q);
    runPaper({ paper, qs, mins: paper.mins, backRoute: 'exams' });
  }

  /* Reusable timed exam runner (also used by the Library). */
  function runPaper({ paper, qs, mins, backRoute = 'exams' }) {
    const answers = new Array(qs.length).fill(null);
    let remaining = mins * 60;
    BQ_STORE.touchDailyStreak();

    const timerEl = h('div', { class: 'exam-timer', text: fmt(remaining) });
    const list = h('div');
    qs.forEach((q, i) => {
      const qEl = h('div', { class: 'exam-q' }, [ h('div', { class: 'eq-prompt', text: `Q${i + 1}. ${q.prompt}` }) ]);
      const ch = h('div', { class: 'exam-choices' });
      q.choices.forEach(c => {
        const btn = h('button', { class: 'exam-choice', text: c, onclick: () => {
          answers[i] = c;
          ch.querySelectorAll('.exam-choice').forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          BQ_UI.sfx.click();
        } });
        ch.appendChild(btn);
      });
      qEl.appendChild(ch);
      list.appendChild(qEl);
    });

    const wrap = h('div', {}, [
      BQ_UI.backButton(backRoute, '← Quit exam'),
      h('h3', { class: 'section-title', text: `${paper.board}: ${paper.name}` }),
      timerEl,
      list,
      h('button', { class: 'btn btn-primary btn-lg', text: 'Submit Exam ✅', onclick: () => submit() })
    ]);
    mount(wrap);

    const tick = setInterval(() => {
      remaining--;
      timerEl.textContent = fmt(remaining);
      if (remaining <= 60) timerEl.classList.add('warn');
      if (remaining <= 0) { clearInterval(tick); submit(true); }
    }, 1000);

    function submit(timeUp) {
      clearInterval(tick);
      let correct = 0;
      qs.forEach((q, i) => { if (answers[i] === q.answer) correct++; });
      const st = BQ_STORE.get(); st.stats.examsTaken++; BQ_STORE.save();
      const pct = Math.round(correct / qs.length * 100);
      const grade7 = pct >= 90 ? 7 : pct >= 80 ? 6 : pct >= 65 ? 5 : pct >= 50 ? 4 : pct >= 35 ? 3 : pct >= 20 ? 2 : 1;
      const letter = pct >= 90 ? 'A*' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 50 ? 'D' : pct >= 40 ? 'E' : 'U';
      const stars = pct >= 90 ? 3 : pct >= 65 ? 2 : pct >= 40 ? 1 : 0;
      const coins = correct * 6 + (stars === 3 ? 50 : 0);
      BQ_UI.grantReward({ coins, xp: correct * 8, stars, subject: paper.subject === 'Mixed' ? null : paper.subject, silent: true });
      if (stars >= 2) BQ_UI.confetti(100);
      showReport({ paper, correct, total: qs.length, pct, letter, grade7, stars, coins, qs, answers, timeUp });
    }
  }

  function showReport({ paper, correct, total, pct, letter, grade7, stars, coins, qs, answers, timeUp }) {
    const gradeLabel = paper.board === 'IB' ? `IB Grade: ${grade7}/7` : `Grade: ${letter}`;
    const review = h('div', { style: 'margin-top:20px;text-align:left' }, [h('h3', { class: 'section-title', text: 'Review' })]);
    qs.forEach((q, i) => {
      const ok = answers[i] === q.answer;
      review.appendChild(h('div', { class: 'exam-q' }, [
        h('div', { class: 'eq-prompt', html: `${ok ? '✅' : '❌'} Q${i + 1}. ${escapeHtml(q.prompt)}` }),
        h('div', { style: 'font-size:.88rem;color:#555', html: `Your answer: <b>${answers[i] != null ? escapeHtml(answers[i]) : '—'}</b><br>Correct: <b style="color:#15803d">${escapeHtml(q.answer)}</b><br><i>${escapeHtml(q.explain)}</i>` })
      ]));
    });

    mount(h('div', {}, [
      h('div', { class: 'result-card' }, [
        timeUp ? h('div', { class: 'section-sub', text: "⏰ Time's up — exam auto-submitted." }) : null,
        h('div', { class: 'result-emoji', text: stars >= 2 ? '🏆' : '📄' }),
        h('h2', { text: `${paper.board}: ${paper.name}` }),
        h('div', { class: 'result-score', text: `${correct} / ${total}` }),
        h('div', { style: 'font-size:1.3rem;font-weight:800;color:var(--purple)', text: `${pct}% • ${gradeLabel}` }),
        h('div', { class: 'result-stars', text: '★'.repeat(stars) + '☆'.repeat(3 - stars) }),
        h('div', { class: 'result-rewards' }, [ h('div', { text: `🪙 +${coins}` }), h('div', { text: `⭐ +${stars}` }) ]),
        pct >= 80 ? h('button', { class: 'btn btn-yellow btn-lg', text: '📜 Get your Certificate', onclick: () => { BQ_UI.sfx.click(); BQ_CERT.awardAndShow({ title: `${paper.board} ${paper.name}`, detail: `Passed with distinction`, score: `${pct}% (${correct}/${total})` }); } }) : null,
        h('div', { class: 'row' }, [
          h('button', { class: 'btn btn-ghost', text: 'All Exams', onclick: () => { BQ_UI.sfx.click(); menu(); } }),
          h('button', { class: 'btn btn-primary', text: 'Retake', onclick: () => { BQ_UI.sfx.click(); start(paper); } })
        ])
      ]),
      review
    ]));
  }

  function fmt(sec) {
    const m = Math.floor(sec / 60), s = sec % 60;
    return `⏱️ ${m}:${String(s).padStart(2, '0')}`;
  }
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  return { menu, runPaper };
})();
