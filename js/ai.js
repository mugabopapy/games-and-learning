/* ============================================================
   BrainQuest Academy — BrainBot (built-in AI Tutor)
   Offline assistant: answers from a knowledge base, explains
   curriculum topics, and generates custom quizzes / worksheets /
   picture questions on demand. No network required.
   NOTE: This is a rule-based tutor over a built-in knowledge base,
   not a large language model. Fully generative answers/images would
   require an online AI API + backend.
   ============================================================ */

const BQ_AI = (function () {
  const h = (...a) => BQ_UI.h(...a);
  const mount = n => BQ_UI.mount(n);

  const history = [];

  function norm(s) { return (s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' '); }

  /* Find the best knowledge-base answer by keyword overlap. */
  function lookup(text) {
    const t = norm(text);
    let best = null, bestScore = 0;
    (BQ_DATA.knowledge || []).forEach(entry => {
      let score = 0;
      entry.k.forEach(kw => { if (t.includes(norm(kw))) score += kw.length; });
      if (score > bestScore) { bestScore = score; best = entry; }
    });
    return bestScore > 0 ? best.a : null;
  }

  /* Explain a curriculum topic from the grade's topic list. */
  function topicExplain(text) {
    const s = BQ_STORE.get();
    const topics = BQ_DATA.topics[s.grade] || {};
    const t = norm(text);
    for (const subj of Object.keys(topics)) {
      for (const topic of topics[subj]) {
        if (t.includes(norm(topic).split(' ')[0]) && norm(topic).split(' ')[0].length > 3) {
          return `In ${subj} for Grade ${s.grade}, "${topic}" is a key topic. Want me to make you a quick quiz on it? Tap "Make a quiz" below.`;
        }
      }
    }
    return null;
  }

  function answer(text) {
    const t = norm(text);
    const s = BQ_STORE.get();

    // Intent: generate a quiz / worksheet / picture
    if (/\b(quiz|test|questions?)\b/.test(t) && /\b(make|give|generate|create|want|need|do)\b/.test(t)) {
      const subject = detectSubject(t);
      return { text: `Sure! Here's a ${subject} quiz for Grade ${s.grade}. Good luck! 🍀`, action: { type: 'quiz', subject } };
    }
    if (/\bworksheet\b/.test(t)) {
      const subject = detectSubject(t);
      return { text: `Here's a printable ${subject} worksheet for Grade ${s.grade}.`, action: { type: 'worksheet', subject } };
    }
    if (/\b(picture|image|visual|clock|graph|shape)\b/.test(t)) {
      return { text: 'Here are some picture questions I drew for you! 🎨', action: { type: 'picture' } };
    }

    const kb = lookup(text);
    if (kb) return { text: kb };
    const te = topicExplain(text);
    if (te) return { text: te };

    if (/\b(hi|hello|hey|help)\b/.test(t)) {
      return { text: `Hi ${s.name}! I'm BrainBot 🤖. Ask me about a topic (like "what is photosynthesis?"), or say "make me a math quiz". I can also draw picture questions!` };
    }

    // Fallback: offer a practice question on the detected subject
    const subject = detectSubject(t);
    return { text: `Great question! I don't have a full explanation stored for that, but let's learn by doing — here's a ${subject} practice question.`, action: { type: 'quiz', subject } };
  }

  function detectSubject(t) {
    if (/\b(math|maths|number|add|subtract|multipl|divi|fraction|algebra|geometry|calcul)\b/.test(t)) return 'Math';
    if (/\b(english|word|grammar|spell|noun|verb|read|synonym|sentence)\b/.test(t)) return 'English';
    if (/\b(science|plant|animal|body|space|physics|chemi|biolog|atom|cell|energy)\b/.test(t)) return 'Science';
    if (/\b(ict|computer|coding|program|internet|software|hardware|algorithm)\b/.test(t)) return 'ICT';
    return 'Mixed';
  }

  /* ---------- UI ---------- */
  function open() {
    if (!history.length) history.push({ who: 'bot', text: `Hi ${BQ_STORE.get().name}! I'm BrainBot 🤖 — your study helper. Ask me anything, or tap a suggestion below.` });
    render();
  }

  function render() {
    const feed = h('div', { class: 'chat-feed' });
    history.forEach(m => feed.appendChild(bubble(m)));

    const input = h('input', { type: 'text', placeholder: 'Ask BrainBot anything…', class: 'chat-input' });
    const send = () => {
      const txt = input.value.trim();
      if (!txt) return;
      history.push({ who: 'me', text: txt });
      input.value = '';
      const res = answer(txt);
      history.push({ who: 'bot', text: res.text, action: res.action });
      render();
    };
    input.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });

    const suggestions = ['What is photosynthesis?', 'Make me a math quiz', 'Explain fractions', 'Picture questions', 'Study tips'];
    const chips = h('div', { class: 'chip-row' }, suggestions.map(sug =>
      h('button', { class: 'chip', text: sug, onclick: () => { input.value = sug; send(); } })));

    mount(h('div', {}, [
      BQ_UI.backButton('learn', '← Back'),
      h('div', { class: 'chat-header' }, [h('span', { class: 'chat-ava', text: '🤖' }), h('div', {}, [h('b', { text: 'BrainBot' }), h('div', { class: 'section-sub', style: 'margin:0', text: 'Built-in AI study tutor' })])]),
      feed,
      chips,
      h('div', { class: 'chat-bar' }, [input, h('button', { class: 'btn btn-primary', text: 'Send', onclick: send })])
    ]));
    setTimeout(() => { feed.scrollTop = feed.scrollHeight; }, 30);
  }

  function bubble(m) {
    const el = h('div', { class: 'chat-msg ' + (m.who === 'me' ? 'me' : 'bot') }, [h('div', { class: 'chat-txt', text: m.text })]);
    if (m.action) {
      const s = BQ_STORE.get();
      if (m.action.type === 'quiz') el.appendChild(h('button', { class: 'btn btn-primary chat-act', text: '▶ Start quiz', onclick: () => BQ_UI.startQuiz({ subject: m.action.subject, count: 8, title: 'BrainBot ' + m.action.subject + ' Quiz' }) }));
      if (m.action.type === 'worksheet') el.appendChild(h('button', { class: 'btn btn-green chat-act', text: '🖨️ Open worksheet', onclick: () => BQ_WORKSHEETS.printPaper({ title: 'BrainBot ' + m.action.subject + ' Worksheet', grade: s.grade, subject: m.action.subject, questions: BQ_ENGINE.generate(s.grade, m.action.subject, 10) }) }));
      if (m.action.type === 'picture') el.appendChild(h('button', { class: 'btn btn-primary chat-act', text: '🖼️ Start picture quiz', onclick: () => BQ_UI.startQuiz({ subject: 'Visual', count: 8, title: 'BrainBot Picture Quiz' }) }));
    }
    return el;
  }

  return { open, answer };
})();
