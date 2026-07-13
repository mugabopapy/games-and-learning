/* ============================================================
   BrainQuest Academy — Role Portals
   Learner (subscription / library / assignments),
   Teacher (create & assign content), Admin (manage everything).
   ============================================================ */

const BQ_PORTAL = (function () {
  const h = (...a) => BQ_UI.h(...a);
  const mount = n => BQ_UI.mount(n);
  const toast = (...a) => BQ_UI.toast(...a);
  const sfx = () => BQ_UI.sfx;

  const money = n => Number(n).toLocaleString('en-US') + ' ' + BQ_SETTINGS.get().currency;

  /* small form helpers */
  function select(options, value) {
    const s = h('select');
    options.forEach(o => {
      const val = typeof o === 'object' ? o.value : o;
      const lab = typeof o === 'object' ? o.label : o;
      s.appendChild(h('option', { value: val, text: lab, ...(String(val) === String(value) ? { selected: 'true' } : {}) }));
    });
    return s;
  }
  function field(label, control) { return h('div', {}, [h('label', { class: 'field-label', text: label }), control]); }

  /* ============================================================
     LEARNER: SUBSCRIPTION
     ============================================================ */
  function subGate(renderIfActive) {
    const u = BQ_AUTH.currentUser();
    if (u && (u.role === 'admin' || BQ_SUBS.isActive(u.id))) return renderIfActive();
    mount(h('div', {}, [
      BQ_UI.backButton('home', '← Back'),
      h('div', { class: 'lock-card' }, [
        h('div', { style: 'font-size:3rem', text: '🔒' }),
        h('h2', { text: 'Premium content' }),
        h('p', { class: 'section-sub', text: 'This is part of the 1000+ worksheet & exam library. Subscribe to unlock full access.' }),
        h('button', { class: 'btn btn-primary btn-lg', text: '💎 View Subscription Plans', onclick: () => subscription() })
      ])
    ]));
  }

  function subscription() {
    const u = BQ_AUTH.currentUser();
    const st = BQ_SUBS.statusOf(u.id);
    const set = BQ_SETTINGS.get();
    const wrap = h('div', {}, [
      BQ_UI.backButton('home', '← Back'),
      h('h3', { class: 'section-title', text: '💎 Subscription' })
    ]);

    if (st.state === 'active') {
      const days = Math.ceil((st.end - Date.now()) / 864e5);
      wrap.appendChild(h('div', { class: 'banner', style: 'background:linear-gradient(135deg,#22C55E,#10B981)' }, [
        h('h2', { text: '✅ Active subscription' }),
        h('p', { text: `${BQ_SUBS.PLANS[st.plan].label} plan • ${days} day(s) left • expires ${new Date(st.end).toLocaleDateString()}` })
      ]));
      wrap.appendChild(h('p', { class: 'section-sub', text: 'You have full access to the 1000+ library, exams and assignments. Thank you for subscribing!' }));
      mount(wrap);
      return;
    }

    if (st.state === 'pending') {
      wrap.appendChild(paymentInstructions(st.plan, st.ref, st.amount, true));
      mount(wrap);
      return;
    }

    wrap.appendChild(h('p', { class: 'section-sub', text: 'Unlock the full 1000+ worksheet & exam library, teacher assignments and all exams. Pay with MTN Mobile Money.' }));
    const plans = [
      { id: 'monthly', name: '1 Month', price: set.priceMonthly, note: 'Full access for 30 days', badge: '' },
      { id: 'quarterly', name: '3 Months', price: set.priceQuarterly, note: 'Best value — save ' + money(set.priceMonthly * 3 - set.priceQuarterly), badge: '⭐ Popular' }
    ];
    const grid = h('div', { class: 'tile-grid' });
    plans.forEach(p => {
      grid.appendChild(h('button', { class: 'tile', onclick: () => choose(p.id) }, [
        p.badge ? h('span', { class: 'tile-badge', text: p.badge }) : null,
        h('span', { class: 'tile-emoji', text: '💎' }),
        h('span', { class: 'tile-name', text: p.name }),
        h('span', { class: 'tile-desc', html: `<b style="font-size:1.1rem;color:var(--purple)">${money(p.price)}</b><br>${p.note}` })
      ]));
    });
    wrap.appendChild(grid);
    mount(wrap);

    function choose(planId) {
      sfx().click();
      const sub = BQ_SUBS.requestPlan(u.id, planId);
      mount(h('div', {}, [BQ_UI.backButton('home', '← Back'), h('h3', { class: 'section-title', text: '💎 Complete your payment' }), paymentInstructions(planId, sub.ref, sub.amount, false)]));
    }
  }

  function paymentInstructions(planId, ref, amount, alreadyPending) {
    const set = BQ_SETTINGS.get();
    const card = h('div', { class: 'pay-card' }, [
      alreadyPending ? h('div', { class: 'pay-status', text: '⏳ Payment pending confirmation by admin' }) : null,
      h('h3', { text: `${BQ_SUBS.PLANS[planId].label} plan — ${money(amount)}` }),
      h('ol', { class: 'pay-steps' }, [
        h('li', { html: `Send <b>${money(amount)}</b> via <b>MTN Mobile Money</b> to <b>${set.momo}</b> (${set.momoName}).` }),
        h('li', { html: `Dial <b>${BQ_SUBS.ussd(planId)}</b> or tap the button below.` }),
        h('li', { html: `Use reference <b>${ref}</b> so we can match your payment.` }),
        h('li', { html: `After paying, your account is marked <b>pending</b> — the admin confirms it and unlocks full access.` })
      ]),
      h('a', { class: 'btn btn-yellow btn-lg', href: BQ_SUBS.ussdTel(planId), text: `📱 Pay ${money(amount)} with MoMo` }),
      h('div', { class: 'pay-ref', html: `Your reference: <b>${ref}</b>` }),
      alreadyPending ? null : h('button', { class: 'btn btn-primary btn-lg', text: '✅ I have paid', onclick: () => { toast('Marked as paid. Admin will confirm shortly.', 'reward'); subscription(); } })
    ]);
    return card;
  }

  /* ============================================================
     LEARNER: LIBRARY (1000+ items)
     ============================================================ */
  function library() { subGate(libraryInner); }

  function libraryInner() {
    const u = BQ_AUTH.currentUser();
    let fGrade = u.grade || 3, fSubject = 'All', fType = 'All', shown = 24;

    function draw() {
      const items = BQ_LIBRARY.filter({ grade: fGrade, subject: fSubject, type: fType });
      const gradeSel = select(Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: 'Grade ' + (i + 1) })), fGrade);
      const subjSel = select(['All', 'Math', 'English', 'Science', 'Mixed'], fSubject);
      const typeSel = select(['All', 'Worksheet', 'Exam'], fType);
      gradeSel.onchange = e => { fGrade = +e.target.value; shown = 24; draw(); };
      subjSel.onchange = e => { fSubject = e.target.value; shown = 24; draw(); };
      typeSel.onchange = e => { fType = e.target.value; shown = 24; draw(); };

      const list = h('div', { class: 'lib-list' });
      items.slice(0, shown).forEach(item => {
        list.appendChild(h('button', { class: 'lib-item', onclick: () => openItem(item) }, [
          h('span', { class: 'lib-emoji', text: item.type === 'Exam' ? '📝' : '📄' }),
          h('div', { class: 'lib-meta' }, [
            h('div', { class: 'lib-title', text: item.title }),
            h('div', { class: 'lib-sub', text: `${item.level} • ${item.count} questions${item.mins ? ' • ' + item.mins + ' min' : ''}` })
          ]),
          h('span', { class: 'lib-go', text: '›' })
        ]));
      });

      const wrap = h('div', {}, [
        BQ_UI.backButton('home', '← Back'),
        h('h3', { class: 'section-title', text: `📚 Library (${BQ_LIBRARY.count()}+ papers)` }),
        generatePanel(fGrade),
        h('div', { class: 'ws-row' }, [field('Grade', gradeSel), field('Subject', subjSel), field('Type', typeSel)]),
        h('p', { class: 'section-sub', text: `${items.length} matching papers.` }),
        list
      ]);
      if (shown < items.length) wrap.appendChild(h('button', { class: 'btn btn-ghost btn-lg', text: 'Load more', onclick: () => { shown += 24; draw(); } }));
      mount(wrap);
    }
    draw();

    function generatePanel(defGrade) {
      const g = select(Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: 'Grade ' + (i + 1) })), defGrade);
      const subj = select(['Math', 'English', 'Science', 'ICT', 'Mixed'], 'Math');
      const topic = select(BQ_LIBRARY.topicsFor(defGrade, 'Math'), '');
      const type = select(['Worksheet', 'Exam'], 'Exam');
      const cnt = select([10, 15, 20, 25, 30], 20);
      const mins = select([10, 15, 20, 30, 45, 60, 90], 30);
      const refreshTopics = () => { topic.innerHTML = ''; BQ_LIBRARY.topicsFor(+g.value, subj.value).forEach(t => topic.appendChild(h('option', { value: t, text: t }))); };
      g.onchange = refreshTopics; subj.onchange = refreshTopics;
      return h('details', { class: 'ws-controls', open: 'true' }, [
        h('summary', { style: 'cursor:pointer;font-weight:800', text: '✨ Generate a brand-new paper (unlimited, by topic/unit)' }),
        h('div', { class: 'ws-row', style: 'margin-top:10px' }, [field('Grade', g), field('Subject', subj)]),
        h('div', { class: 'ws-row' }, [field('Topic / Unit', topic), field('Type', type)]),
        h('div', { class: 'ws-row' }, [field('Questions', cnt), field('Exam minutes', mins)]),
        h('button', { class: 'btn btn-primary btn-lg', text: '✨ Generate new paper', onclick: () => {
          const item = BQ_LIBRARY.makeCustom({ grade: +g.value, subject: subj.value, topic: topic.value, type: type.value, count: +cnt.value, mins: +mins.value });
          openItem(item);
        } })
      ]);
    }

    function openItem(item) {
      sfx().click();
      const qs = BQ_LIBRARY.questionsFor(item);
      mount(h('div', {}, [
        BQ_UI.backButton('home', '← Back'),
        h('div', { class: 'quiz-card', style: 'text-align:center' }, [
          h('div', { class: 'quiz-img', text: item.type === 'Exam' ? '📝' : '📄' }),
          h('h2', { text: item.title }),
          h('p', { class: 'section-sub', text: `Grade ${item.grade} • ${item.subject} • ${item.level} • ${item.count} questions` }),
          h('div', { class: 'row' }, [
            item.type === 'Exam'
              ? h('button', { class: 'btn btn-primary', text: `⏱️ Timed exam (${item.mins || 20} min)`, onclick: () => BQ_EXAMS.runPaper({ paper: { board: 'Library', name: item.title, subject: item.subject }, qs, mins: item.mins || 20, backRoute: 'home' }) })
              : h('button', { class: 'btn btn-primary', text: '▶ Practice now', onclick: () => BQ_UI.runQuiz({ qs, title: item.title, subject: item.subject, backRoute: 'home' }) }),
            h('button', { class: 'btn btn-green', text: '🖨️ Printable', onclick: () => BQ_WORKSHEETS.printPaper({ title: item.title, grade: item.grade, subject: item.subject, questions: qs }) })
          ])
        ])
      ]));
    }
  }

  /* ============================================================
     LEARNER: ASSIGNMENTS (from their teacher)
     ============================================================ */
  function assignments() {
    const u = BQ_AUTH.currentUser();
    BQ_CONTENT.refresh();
    const list = BQ_CONTENT.assignmentsForLearner(u.id).sort((a, b) => b.assignedAt - a.assignedAt);
    const wrap = h('div', {}, [
      BQ_UI.backButton('home', '← Back'),
      h('h3', { class: 'section-title', text: '📋 My Assignments' })
    ]);
    if (!u.teacherId) wrap.appendChild(h('p', { class: 'section-sub', text: 'Tip: ask your teacher for their teacher code and add it in your profile to receive assignments.' }));
    if (!list.length) {
      wrap.appendChild(h('div', { class: 'empty', text: 'No assignments yet. Check back later!' }));
    } else {
      list.forEach(a => {
        wrap.appendChild(h('button', { class: 'lib-item', onclick: () => doAssignment(a) }, [
          h('span', { class: 'lib-emoji', text: a.done ? '✅' : (a.item.type === 'Exam' ? '📝' : '📄') }),
          h('div', { class: 'lib-meta' }, [
            h('div', { class: 'lib-title', text: (a.item.kind === 'file' ? '📎 ' : '') + a.item.title }),
            h('div', { class: 'lib-sub', text: a.done ? `Completed${a.item.kind === 'file' ? '' : ' • ' + a.score + '/' + a.total}` : (a.item.kind === 'file' ? `${a.item.subject} • uploaded paper • tap to open` : `${a.item.subject} • ${a.item.questions.length} questions • tap to start`) })
          ]),
          h('span', { class: 'lib-go', text: a.done ? '↺' : '›' })
        ]));
      });
    }
    mount(wrap);

    function doAssignment(a) {
      sfx().click();
      if (a.item.kind === 'file') {
        mount(h('div', {}, [
          BQ_UI.backButton('home', '← Back'),
          h('div', { class: 'quiz-card', style: 'text-align:center' }, [
            h('div', { class: 'quiz-img', text: '📎' }),
            h('h2', { text: a.item.title }),
            h('p', { class: 'section-sub', text: `From your teacher • ${a.item.subject} • Grade ${a.item.grade}` }),
            h('a', { class: 'btn btn-primary btn-lg', href: a.item.fileData, download: a.item.fileName, target: '_blank', text: '⬇️ Open / download paper' }),
            h('button', { class: 'btn btn-green btn-lg', text: '✅ Mark as done', onclick: () => { BQ_CONTENT.completeAssignment(a.id, 1, 1); BQ_UI.grantReward({ coins: 10, xp: 10 }); toast('Marked done ✅', 'reward'); assignments(); } })
          ])
        ]));
        return;
      }
      BQ_UI.runQuiz({
        qs: a.item.questions, title: a.item.title, subject: a.item.subject, backRoute: 'home',
        onDone: ({ correct, total }) => {
          BQ_CONTENT.completeAssignment(a.id, correct, total);
          BQ_UI.grantReward({ coins: correct * 5, xp: correct * 8, stars: correct / total >= 0.6 ? 2 : 1 });
          BQ_UI.confetti(60);
          if (correct / total >= 0.8) { BQ_CERT.award({ title: `Assignment: ${a.item.title}`, detail: 'Completed successfully', score: `${correct}/${total}` }); BQ_UI.toast('📜 Certificate earned! See My Certificates.', 'badge'); }
          BQ_UI.showResult({ correct, total, subject: a.item.subject, backRoute: 'home' });
        }
      });
    }
  }

  /* ============================================================
     PORTAL SHELL (teacher & admin)
     ============================================================ */
  function shell(title, tabs, activeId, body) {
    const u = BQ_AUTH.currentUser();
    const header = h('div', { class: 'portal-header' }, [
      h('div', {}, [h('div', { class: 'portal-title', text: title }), h('div', { class: 'portal-user', text: `${u.name} • ${u.role}` })]),
      h('button', { class: 'btn btn-ghost', text: 'Log out', onclick: () => BQ_APP.logout() })
    ]);
    const tabRow = h('div', { class: 'pill-row', style: 'overflow-x:auto;flex-wrap:nowrap' });
    tabs.forEach(t => tabRow.appendChild(h('button', { class: 'pill' + (t.id === activeId ? ' active' : ''), text: t.label, onclick: () => { sfx().click(); t.go(); } })));
    mount(h('div', {}, [header, tabRow, body]));
  }

  /* ============================================================
     TEACHER PORTAL
     ============================================================ */
  const teacher = {
    tabs(active) {
      return [
        { id: 'overview', label: '📊 Overview', go: () => teacher.overview() },
        { id: 'create', label: '➕ Create', go: () => teacher.create() },
        { id: 'content', label: '📁 My Content', go: () => teacher.content() },
        { id: 'learners', label: '👧 Learners', go: () => teacher.learners() },
        { id: 'assign', label: '📌 Assign', go: () => teacher.assign() }
      ].map(t => ({ ...t }));
    },
    overview() {
      const u = BQ_AUTH.currentUser();
      BQ_CONTENT.refresh();
      const items = BQ_CONTENT.itemsOfTeacher(u.id);
      const learners = BQ_AUTH.learnersOfTeacher(u.id);
      const asg = BQ_CONTENT.assignmentsForTeacher(u.id);
      const done = asg.filter(a => a.done).length;
      const body = h('div', {}, [
        h('div', { class: 'banner' }, [
          h('h2', { text: `Welcome, ${u.name}!` }),
          h('p', { html: `Share your teacher code <b>${u.id}</b> with learners so they can link to you and receive assignments.` })
        ]),
        h('div', { class: 'stat-row' }, [
          statBox(items.length, 'Content items'),
          statBox(learners.length, 'My learners'),
          statBox(asg.length, 'Assignments'),
          statBox(done, 'Completed')
        ]),
        h('div', { class: 'tile-grid' }, [
          BQ_UI.tile('➕', 'Create content', 'Worksheet, assignment or exam', () => teacher.create()),
          BQ_UI.tile('📌', 'Assign work', 'Send to your learners', () => teacher.assign())
        ])
      ]);
      shell('👩‍🏫 Teacher Portal', teacher.tabs(), 'overview', body);
    },
    create() {
      const u = BQ_AUTH.currentUser();
      const typeSel = select(['Worksheet', 'Assignment', 'Exam'], 'Worksheet');
      const subjSel = select(['Math', 'English', 'Science', 'Mixed'], 'Math');
      const gradeSel = select(Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: 'Grade ' + (i + 1) })), u.grade || 5);
      const countSel = select([5, 10, 15, 20, 25], 10);
      const titleIn = h('input', { type: 'text', maxlength: '60', placeholder: 'e.g. Fractions practice' });

      const custom = []; // custom-built questions
      const customList = h('div', { class: 'section-sub' });
      function refreshCustom() { customList.textContent = custom.length ? `${custom.length} custom question(s) added — these will be included.` : 'No custom questions yet (a set will be auto-generated to fill the count).'; }
      refreshCustom();

      const minsSel = select([10, 15, 20, 30, 45, 60, 90, 120, 180], 30);
      const cq = h('input', { type: 'text', placeholder: 'Question text' });
      const ca = h('input', { type: 'text', placeholder: 'Correct answer' });
      const cw = h('input', { type: 'text', placeholder: 'Wrong answers (comma separated)' });
      const fileIn = h('input', { type: 'file', accept: '.pdf,.doc,.docx,.png,.jpg,.jpeg,.gif,.txt', style: 'padding:10px' });

      const body = h('div', {}, [
        h('h3', { class: 'section-title', text: '➕ Create content' }),
        h('div', { class: 'ws-controls' }, [
          h('div', { class: 'ws-row' }, [field('Type', typeSel), field('Subject', subjSel)]),
          h('div', { class: 'ws-row' }, [field('Grade', gradeSel), field('Questions', countSel)]),
          h('div', { class: 'ws-row' }, [field('Exam time (minutes)', minsSel)]),
          field('Title (optional)', titleIn),
          h('details', { style: 'margin-top:12px' }, [
            h('summary', { text: '✍️ Add your own questions (optional)', style: 'cursor:pointer;font-weight:700' }),
            h('div', { style: 'margin-top:10px' }, [
              field('Question', cq), field('Correct answer', ca), field('Wrong answers', cw),
              h('button', { class: 'btn btn-ghost', style: 'margin-top:8px', text: '+ Add question', onclick: () => {
                if (!cq.value.trim() || !ca.value.trim()) { toast('Enter a question and correct answer.'); return; }
                const wrong = cw.value.split(',').map(x => x.trim()).filter(Boolean);
                while (wrong.length < 3) wrong.push('—');
                custom.push({ subject: subjSel.value, prompt: cq.value.trim(), choices: BQ_ENGINE._util.shuffle([ca.value.trim(), ...wrong.slice(0, 3)]), answer: ca.value.trim(), explain: `Correct answer: ${ca.value.trim()}.` });
                cq.value = ca.value = cw.value = ''; refreshCustom(); toast('Question added ✅', 'reward');
              } })
            ])
          ]),
          customList,
          h('button', { class: 'btn btn-primary btn-lg', text: '💾 Generate & save content', onclick: save })
        ]),
        h('div', { class: 'ws-controls' }, [
          h('h4', { text: '📎 Or upload your own paper (PDF, Word, image)' }),
          h('p', { class: 'section-sub', text: 'Uploaded files are stored and can be assigned to your learners to view or download.' }),
          fileIn,
          h('button', { class: 'btn btn-green btn-lg', text: '⬆️ Upload & save paper', onclick: uploadSave })
        ])
      ]);
      shell('👩‍🏫 Teacher Portal', teacher.tabs(), 'create', body);

      function save() {
        const type = typeSel.value;
        const count = +countSel.value;
        let questions = custom.slice();
        if (questions.length < count) questions = questions.concat(BQ_ENGINE.generate(+gradeSel.value, subjSel.value, count - questions.length));
        const item = BQ_CONTENT.createItem({
          teacherId: u.id, type, subject: subjSel.value, grade: +gradeSel.value,
          count: questions.length, questions, title: titleIn.value.trim() || `${subjSel.value} ${type} (Grade ${gradeSel.value})`,
          mins: type === 'Exam' ? +minsSel.value : 0
        });
        sfx().coin();
        saved(item, `${questions.length} questions generated.`);
      }

      function uploadSave() {
        const file = fileIn.files && fileIn.files[0];
        if (!file) { toast('Choose a file first.'); return; }
        if (file.size > 4.5 * 1024 * 1024) { toast('File too large (max ~4MB for local storage).'); return; }
        const reader = new FileReader();
        reader.onload = () => {
          const item = BQ_CONTENT.createFileItem({
            teacherId: u.id, type: typeSel.value, subject: subjSel.value, grade: +gradeSel.value,
            title: titleIn.value.trim() || file.name, fileName: file.name, fileData: reader.result, fileType: file.type
          });
          sfx().coin();
          saved(item, `File "${file.name}" uploaded.`);
        };
        reader.onerror = () => toast('Could not read that file.');
        reader.readAsDataURL(file);
      }

      function saved(item, detail) {
        toast('Content saved ✅', 'reward');
        const body = h('div', {}, [
          h('div', { class: 'result-card' }, [
            h('div', { class: 'result-emoji', text: '✅' }),
            h('h2', { text: 'Content saved!' }),
            h('p', { class: 'section-sub', text: `"${item.title}" — ${detail} It now appears under My Content.` }),
            h('div', { class: 'row' }, [
              h('button', { class: 'btn btn-ghost', text: '➕ Create another', onclick: () => teacher.create() }),
              h('button', { class: 'btn btn-green', text: '📁 My Content', onclick: () => teacher.content() }),
              h('button', { class: 'btn btn-primary', text: '📌 Assign now', onclick: () => teacher.assign(item.id) })
            ])
          ])
        ]);
        shell('👩‍🏫 Teacher Portal', teacher.tabs(), 'create', body);
      }
    },
    content() {
      const u = BQ_AUTH.currentUser();
      BQ_CONTENT.refresh();
      const items = BQ_CONTENT.itemsOfTeacher(u.id).sort((a, b) => b.createdAt - a.createdAt);
      const body = h('div', {}, [h('h3', { class: 'section-title', text: '📁 My Content' })]);
      if (!items.length) body.appendChild(h('div', { class: 'empty', text: 'No content yet. Tap Create to make your first worksheet or exam.' }));
      items.forEach(item => {
        const isFile = item.kind === 'file';
        const viewBtn = isFile
          ? h('a', { class: 'btn btn-green', text: '📎', href: item.fileData, download: item.fileName, target: '_blank' })
          : h('button', { class: 'btn btn-green', text: '🖨️', onclick: () => BQ_WORKSHEETS.printPaper({ title: item.title, grade: item.grade, subject: item.subject, questions: item.questions }) });
        body.appendChild(h('div', { class: 'admin-row' }, [
          h('div', {}, [
            h('div', { class: 'lib-title', text: (isFile ? '📎 ' : '') + item.title }),
            h('div', { class: 'lib-sub', text: isFile ? `${item.type} • ${item.subject} • Grade ${item.grade} • uploaded file` : `${item.type} • ${item.subject} • Grade ${item.grade} • ${item.questions.length} Qs` })
          ]),
          h('div', { class: 'row', style: 'margin:0' }, [
            h('button', { class: 'btn btn-ghost', text: '📌 Assign', onclick: () => teacher.assign(item.id) }),
            viewBtn,
            h('button', { class: 'btn', style: 'background:#EF4444', text: '🗑', onclick: () => { if (confirm('Delete this content?')) { BQ_CONTENT.deleteItem(item.id); teacher.content(); } } })
          ])
        ]));
      });
      shell('👩‍🏫 Teacher Portal', teacher.tabs(), 'content', body);
    },
    learners() {
      const u = BQ_AUTH.currentUser();
      BQ_CONTENT.refresh();
      const learners = BQ_AUTH.learnersOfTeacher(u.id);
      const addIn = h('input', { type: 'text', placeholder: "Learner's username/phone" });
      const body = h('div', {}, [
        h('h3', { class: 'section-title', text: '👧 My Learners' }),
        h('div', { class: 'ws-controls' }, [
          h('p', { class: 'section-sub', html: `Learners can link to you with your teacher code <b>${u.id}</b>, or add one manually:` }),
          h('div', { class: 'row', style: 'margin:0' }, [
            addIn,
            h('button', { class: 'btn btn-primary', text: 'Link', onclick: () => {
              const id = BQ_AUTH.idFromLogin(addIn.value);
              const usr = BQ_AUTH.getUser(id);
              if (!usr || usr.role !== 'learner') { toast('No learner found with that username.'); return; }
              BQ_AUTH.linkLearnerToTeacher(id, u.id); toast('Learner linked ✅', 'reward'); teacher.learners();
            } })
          ])
        ])
      ]);
      if (!learners.length) body.appendChild(h('div', { class: 'empty', text: 'No learners linked yet.' }));
      learners.forEach(l => {
        const asg = BQ_CONTENT.assignmentsForTeacher(u.id).filter(a => a.learnerId === l.id);
        const done = asg.filter(a => a.done).length;
        body.appendChild(h('div', { class: 'admin-row' }, [
          h('div', {}, [
            h('div', { class: 'lib-title', text: `${l.name} (Grade ${l.grade})` }),
            h('div', { class: 'lib-sub', text: `${l.login} • ${done}/${asg.length} assignments done` })
          ]),
          h('button', { class: 'btn btn-ghost', text: '📌 Assign', onclick: () => teacher.assign(null, l.id) })
        ]));
      });
      shell('👩‍🏫 Teacher Portal', teacher.tabs(), 'learners', body);
    },
    assign(preContentId, preLearnerId) {
      const u = BQ_AUTH.currentUser();
      BQ_CONTENT.refresh();
      const items = BQ_CONTENT.itemsOfTeacher(u.id);
      const learners = BQ_AUTH.learnersOfTeacher(u.id);
      const body = h('div', {}, [h('h3', { class: 'section-title', text: '📌 Assign work' })]);
      if (!items.length) { body.appendChild(h('div', { class: 'empty', text: 'Create content first.' })); shell('👩‍🏫 Teacher Portal', teacher.tabs(), 'assign', body); return; }
      if (!learners.length) { body.appendChild(h('div', { class: 'empty', text: 'No learners linked yet. Share your teacher code first.' })); shell('👩‍🏫 Teacher Portal', teacher.tabs(), 'assign', body); return; }

      const contentSel = select(items.map(i => ({ value: i.id, label: `${i.title} (${i.type})` })), preContentId || items[0].id);
      const checks = learners.map(l => {
        const cb = h('input', { type: 'checkbox', ...(preLearnerId === l.id ? { checked: 'true' } : {}) });
        cb.dataset.id = l.id;
        return h('label', { class: 'check-row' }, [cb, h('span', { text: `${l.name} (Grade ${l.grade})` })]);
      });
      body.appendChild(h('div', { class: 'ws-controls' }, [
        field('Content', contentSel),
        h('label', { class: 'field-label', text: 'Assign to' }),
        h('div', {}, checks),
        h('button', { class: 'btn btn-primary btn-lg', text: '📤 Assign', onclick: () => {
          const ids = checks.map(c => c.querySelector('input')).filter(i => i.checked).map(i => i.dataset.id);
          if (!ids.length) { toast('Select at least one learner.'); return; }
          let n = 0; ids.forEach(id => { if (BQ_CONTENT.assign(contentSel.value, id, u.id)) n++; });
          toast(`Assigned to ${n} learner(s) ✅`, 'reward'); sfx().coin(); teacher.overview();
        } })
      ]));
      shell('👩‍🏫 Teacher Portal', teacher.tabs(), 'assign', body);
    }
  };

  /* ============================================================
     ADMIN PORTAL
     ============================================================ */
  const admin = {
    tabs() {
      return [
        { id: 'overview', label: '📊 Overview', go: () => admin.overview() },
        { id: 'payments', label: '💰 Payments', go: () => admin.payments() },
        { id: 'users', label: '👥 Users', go: () => admin.users() },
        { id: 'settings', label: '⚙️ Settings', go: () => admin.settings() },
        { id: 'library', label: '📚 Library', go: () => admin.library() }
      ];
    },
    overview() {
      const users = BQ_AUTH.allUsers();
      const subs = Object.values(BQ_SUBS.allSubs());
      const active = subs.filter(s => s.status === 'active' && s.end > Date.now());
      const pending = BQ_SUBS.pending();
      const revenue = active.reduce((t, s) => t + (s.amount || 0), 0);
      const body = h('div', {}, [
        h('div', { class: 'banner' }, [h('h2', { text: '🛠️ Admin Dashboard' }), h('p', { text: 'Manage payments, users, content and settings.' })]),
        pending.length ? h('div', { class: 'pay-status', style: 'cursor:pointer', onclick: () => admin.payments(), text: `⏳ ${pending.length} payment(s) awaiting confirmation — tap to review` }) : null,
        h('div', { class: 'stat-row' }, [
          statBox(users.filter(u => u.role === 'learner').length, 'Learners'),
          statBox(users.filter(u => u.role === 'teacher').length, 'Teachers'),
          statBox(active.length, 'Active subs'),
          statBox(pending.length, 'Pending'),
          statBox(money(revenue), 'Active revenue'),
          statBox(BQ_LIBRARY.count(), 'Library papers')
        ])
      ]);
      shell('🛠️ Admin', admin.tabs(), 'overview', body);
    },
    payments() {
      const pending = BQ_SUBS.pending();
      const all = Object.values(BQ_SUBS.allSubs());
      const body = h('div', {}, [h('h3', { class: 'section-title', text: '💰 Payments' })]);
      body.appendChild(h('h4', { text: 'Awaiting confirmation' }));
      if (!pending.length) body.appendChild(h('div', { class: 'empty', text: 'No pending payments.' }));
      pending.forEach(s => {
        const usr = BQ_AUTH.getUser(s.userId);
        body.appendChild(h('div', { class: 'admin-row' }, [
          h('div', {}, [
            h('div', { class: 'lib-title', text: `${usr ? usr.name : s.userId} — ${money(s.amount)}` }),
            h('div', { class: 'lib-sub', text: `${BQ_SUBS.PLANS[s.plan].label} • Ref ${s.ref} • ${new Date(s.requestedAt).toLocaleString()}` })
          ]),
          h('div', { class: 'row', style: 'margin:0' }, [
            h('button', { class: 'btn btn-green', text: '✅ Confirm', onclick: () => { BQ_SUBS.approve(s.userId); toast('Subscription activated ✅', 'reward'); admin.payments(); } }),
            h('button', { class: 'btn', style: 'background:#EF4444', text: '✖ Reject', onclick: () => { BQ_SUBS.reject(s.userId); admin.payments(); } })
          ])
        ]));
      });
      body.appendChild(h('h4', { text: 'All subscriptions', style: 'margin-top:20px' }));
      all.filter(s => s.status !== 'pending').forEach(s => {
        const usr = BQ_AUTH.getUser(s.userId);
        body.appendChild(h('div', { class: 'admin-row' }, [
          h('div', {}, [
            h('div', { class: 'lib-title', text: `${usr ? usr.name : s.userId}` }),
            h('div', { class: 'lib-sub', text: `${s.status} • ${BQ_SUBS.PLANS[s.plan] ? BQ_SUBS.PLANS[s.plan].label : s.plan}${s.end ? ' • ends ' + new Date(s.end).toLocaleDateString() : ''}` })
          ]),
          s.status === 'active'
            ? h('button', { class: 'btn btn-ghost', text: 'Revoke', onclick: () => { BQ_SUBS.revoke(s.userId); admin.payments(); } })
            : h('button', { class: 'btn btn-green', text: 'Activate', onclick: () => { BQ_SUBS.approve(s.userId); admin.payments(); } })
        ]));
      });
      shell('🛠️ Admin', admin.tabs(), 'payments', body);
    },
    users() {
      const users = BQ_AUTH.allUsers().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      const body = h('div', {}, [h('h3', { class: 'section-title', text: `👥 Users (${users.length})` })]);
      users.forEach(u => {
        const sub = BQ_SUBS.statusOf(u.id);
        body.appendChild(h('div', { class: 'admin-row' }, [
          h('div', {}, [
            h('div', { class: 'lib-title', text: `${u.name} • ${u.role}${u.role === 'learner' ? ' (G' + u.grade + ')' : ''}` }),
            h('div', { class: 'lib-sub', text: `${u.login}${u.role === 'learner' ? ' • sub: ' + sub.state : ''}` })
          ]),
          h('div', { class: 'row', style: 'margin:0' }, [
            u.role === 'learner' ? h('button', { class: 'btn btn-yellow', text: '🎁 Grant', onclick: () => { BQ_SUBS.grant(u.id, 'monthly'); toast('Granted 1 month ✅', 'reward'); admin.users(); } }) : null,
            u.id !== 'admin' ? h('button', { class: 'btn', style: 'background:#EF4444', text: '🗑', onclick: () => { if (confirm('Delete user ' + u.name + '?')) { BQ_AUTH.deleteUser(u.id); admin.users(); } } }) : null
          ])
        ]));
      });
      shell('🛠️ Admin', admin.tabs(), 'users', body);
    },
    settings() {
      const st = BQ_SETTINGS.get();
      const momo = h('input', { type: 'text', value: st.momo });
      const momoName = h('input', { type: 'text', value: st.momoName });
      const pm = h('input', { type: 'number', value: st.priceMonthly });
      const pq = h('input', { type: 'number', value: st.priceQuarterly });
      const ann = h('input', { type: 'text', value: st.announcement });
      const newPass = h('input', { type: 'password', placeholder: 'New admin password (leave blank to keep)' });
      const body = h('div', {}, [
        h('h3', { class: 'section-title', text: '⚙️ Settings' }),
        h('div', { class: 'ws-controls' }, [
          field('MoMo number (payments go here)', momo),
          field('MoMo account name', momoName),
          field('Monthly price (RWF)', pm),
          field('3-month price (RWF)', pq),
          field('Home announcement', ann),
          field('Admin password', newPass),
          h('button', { class: 'btn btn-primary btn-lg', text: '💾 Save settings', onclick: () => {
            BQ_SETTINGS.save({ momo: momo.value.trim(), momoName: momoName.value.trim(), priceMonthly: +pm.value || 0, priceQuarterly: +pq.value || 0, announcement: ann.value });
            if (newPass.value.trim()) BQ_AUTH.setPassword('admin', newPass.value.trim());
            toast('Settings saved ✅', 'reward');
          } })
        ])
      ]);
      shell('🛠️ Admin', admin.tabs(), 'settings', body);
    },
    library() {
      const all = BQ_LIBRARY.all();
      const byGrade = {};
      all.forEach(i => { byGrade[i.grade] = (byGrade[i.grade] || 0) + 1; });
      const body = h('div', {}, [
        h('h3', { class: 'section-title', text: `📚 Library — ${all.length} papers` }),
        h('p', { class: 'section-sub', text: 'The library is auto-generated and leveled by grade & subject. Each paper is reproducible. Learners with an active subscription can access all of it.' }),
        h('div', { class: 'stat-row' }, Object.keys(byGrade).sort((a, b) => a - b).map(g => statBox(byGrade[g], 'Grade ' + g)))
      ]);
      shell('🛠️ Admin', admin.tabs(), 'library', body);
    }
  };

  function statBox(v, l) { return h('div', { class: 'stat-box' }, [h('b', { text: String(v) }), h('span', { text: l })]); }

  return { subscription, library, assignments, teacherHome: () => teacher.overview(), adminHome: () => admin.overview() };
})();
