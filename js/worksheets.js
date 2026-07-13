/* ============================================================
   BrainQuest Academy — Printable Worksheet Generator
   Generates worksheets with an answer key, scaled to grade.
   ============================================================ */

const BQ_WORKSHEETS = (function () {
  const h = (...a) => BQ_UI.h(...a);
  const mount = n => BQ_UI.mount(n);

  function render() {
    const s = BQ_STORE.get();
    const gradeSel = h('select');
    for (let g = 1; g <= 12; g++) gradeSel.appendChild(h('option', { value: g, text: 'Grade ' + g, ...(g === s.grade ? { selected: 'true' } : {}) }));
    const subjSel = h('select');
    ['Mixed', 'Math', 'English', 'Science'].forEach(x => subjSel.appendChild(h('option', { value: x, text: x })));
    const countSel = h('select');
    [10, 15, 20, 25].forEach(x => countSel.appendChild(h('option', { value: x, text: x + ' questions' })));

    const controls = h('div', { class: 'ws-controls' }, [
      h('div', { class: 'ws-row' }, [
        h('div', {}, [h('label', { class: 'field-label', text: 'Grade' }), gradeSel]),
        h('div', {}, [h('label', { class: 'field-label', text: 'Subject' }), subjSel])
      ]),
      h('div', { class: 'ws-row' }, [
        h('div', {}, [h('label', { class: 'field-label', text: 'Questions' }), countSel])
      ]),
      h('button', { class: 'btn btn-primary btn-lg', text: 'Generate Worksheet 📝', onclick: () => generate(+gradeSel.value, subjSel.value, +countSel.value) })
    ]);

    mount(h('div', {}, [
      BQ_UI.backButton('home', '← Back'),
      h('h3', { class: 'section-title', text: '📄 Worksheet Generator' }),
      h('p', { class: 'section-sub', text: 'Create a printable worksheet with an answer key. Use your browser to print or save as PDF.' }),
      controls,
      h('div', { id: 'wsOutput' })
    ]));
  }

  function generate(grade, subject, count) {
    const qs = BQ_ENGINE.generate(grade, subject, count);
    BQ_STORE.get().stats.worksheets++; BQ_STORE.save();
    BQ_UI.grantReward({ coins: 15, xp: 10, silent: false });
    renderPaper({ grade, subject, count, qs, mount: document.getElementById('wsOutput'), regenerate: () => generate(grade, subject, count) });
  }

  /* Render a printable worksheet from a given question set (used by the Library). */
  function printPaper({ title, grade, subject, questions }) {
    mount(h('div', {}, [
      BQ_UI.backButton('home', '← Back'),
      h('div', { id: 'wsOutput' })
    ]));
    renderPaper({ grade, subject, qs: questions, title, count: questions.length, mount: document.getElementById('wsOutput') });
  }

  function renderPaper({ grade, subject, count, qs, title, mount: out, regenerate }) {
    out.innerHTML = '';
    const date = new Date().toLocaleDateString();
    const paper = h('div', { class: 'worksheet-print' }, [
      h('h2', { text: title || `${subject} Worksheet — Grade ${grade}` }),
      h('div', { class: 'ws-meta' }, [
        h('span', { text: 'Name: _______________________' }),
        h('span', { text: `Date: ${date}` }),
        h('span', { text: `Score: ___ / ${count}` })
      ])
    ]);
    qs.forEach((q, i) => {
      const block = h('div', { class: 'ws-q' }, [
        h('span', { html: `<span class="ws-num">${i + 1}.</span> ${escapeHtml(q.prompt)}` })
      ]);
      const ch = h('div', { class: 'ws-choices' });
      q.choices.forEach((c, j) => ch.appendChild(h('div', { text: `${String.fromCharCode(65 + j)})  ${c}` })));
      block.appendChild(ch);
      paper.appendChild(block);
    });
    const key = h('div', { class: 'ws-answer-key' }, [h('h3', { text: '🔑 Answer Key' })]);
    const keyText = qs.map((q, i) => {
      const letter = String.fromCharCode(65 + q.choices.indexOf(q.answer));
      return `${i + 1}. ${letter} (${q.answer})`;
    }).join('   •   ');
    key.appendChild(h('div', { text: keyText, style: 'line-height:1.8' }));
    paper.appendChild(key);

    const controls = [h('button', { class: 'btn btn-green', text: '🖨️ Print / Save PDF', onclick: () => window.print() })];
    if (regenerate) controls.push(h('button', { class: 'btn btn-ghost', text: '🔄 New Set', onclick: () => regenerate() }));
    out.appendChild(h('div', { class: 'row no-print', style: 'margin:0 0 14px' }, controls));
    out.appendChild(paper);
    if (out.scrollIntoView) out.scrollIntoView({ behavior: 'smooth' });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  return { render, printPaper };
})();
