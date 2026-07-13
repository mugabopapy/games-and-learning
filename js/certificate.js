/* ============================================================
   BrainQuest Academy — Certificates
   Award and render printable certificates with a polished layout.
   Earned certificates are stored per-user.
   ============================================================ */

const BQ_CERT = (function () {
  const h = (...a) => BQ_UI.h(...a);
  const mount = n => BQ_UI.mount(n);

  function award({ title, detail, score }) {
    const s = BQ_STORE.get();
    if (!s.certificates) s.certificates = [];
    const cert = {
      id: 'cert_' + Date.now().toString(36),
      name: s.name, title, detail: detail || '', score: score || '',
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
      serial: 'BQA-' + Math.random().toString(36).slice(2, 8).toUpperCase()
    };
    s.certificates.push(cert);
    BQ_STORE.save();
    return cert;
  }

  function list() {
    const s = BQ_STORE.get();
    const certs = (s.certificates || []).slice().reverse();
    const wrap = h('div', {}, [
      BQ_UI.backButton('home', '← Back'),
      h('h3', { class: 'section-title', text: '📜 My Certificates' })
    ]);
    if (!certs.length) {
      wrap.appendChild(h('div', { class: 'empty', text: 'No certificates yet. Score 80%+ on an exam or finish an assignment to earn one!' }));
    } else {
      certs.forEach(c => wrap.appendChild(h('button', { class: 'lib-item', onclick: () => view(c) }, [
        h('span', { class: 'lib-emoji', text: '📜' }),
        h('div', { class: 'lib-meta' }, [h('div', { class: 'lib-title', text: c.title }), h('div', { class: 'lib-sub', text: `${c.date} • ${c.serial}` })]),
        h('span', { class: 'lib-go', text: '›' })
      ])));
    }
    mount(wrap);
  }

  function certificateEl(c) {
    return h('div', { class: 'certificate' }, [
      h('div', { class: 'cert-inner' }, [
        h('div', { class: 'cert-seal', text: '🏅' }),
        h('div', { class: 'cert-brand', text: '🧠 BrainQuest Academy' }),
        h('div', { class: 'cert-heading', text: 'Certificate of Achievement' }),
        h('div', { class: 'cert-present', text: 'This certificate is proudly presented to' }),
        h('div', { class: 'cert-name', text: c.name }),
        h('div', { class: 'cert-for', html: `for <b>${escapeHtml(c.title)}</b>${c.detail ? '<br>' + escapeHtml(c.detail) : ''}${c.score ? '<br>Score: <b>' + escapeHtml(String(c.score)) + '</b>' : ''}` }),
        h('div', { class: 'cert-footer' }, [
          h('div', { class: 'cert-sign' }, [h('div', { class: 'cert-line', text: c.date }), h('div', { class: 'cert-label', text: 'Date' })]),
          h('div', { class: 'cert-sign' }, [h('div', { class: 'cert-line cursive', text: 'BrainQuest' }), h('div', { class: 'cert-label', text: 'Signed' })])
        ]),
        h('div', { class: 'cert-serial', text: 'Serial: ' + c.serial })
      ])
    ]);
  }

  function view(c) {
    mount(h('div', {}, [
      BQ_UI.backButton('home', '← Back'),
      h('div', { class: 'row no-print', style: 'margin-bottom:12px' }, [
        h('button', { class: 'btn btn-green', text: '🖨️ Print / Save PDF', onclick: () => window.print() }),
        h('button', { class: 'btn btn-ghost', text: 'All certificates', onclick: () => list() })
      ]),
      certificateEl(c)
    ]));
  }

  /* Award then immediately show it (used after exams/assignments). */
  function awardAndShow(opts) { const c = award(opts); BQ_UI.confetti(120); view(c); return c; }

  function escapeHtml(str) { return String(str).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }

  return { award, awardAndShow, list, view };
})();
