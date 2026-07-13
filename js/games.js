/* ============================================================
   BrainQuest Academy — Learning Games
   Math Blitz, Word Scramble, Memory Match, True/False Dash.
   ============================================================ */

const BQ_GAMES = (function () {
  const h = (...a) => BQ_UI.h(...a);
  const mount = n => BQ_UI.mount(n);
  const sfx = () => BQ_UI.sfx;

  function menu() {
    const wrap = h('div', {}, [
      h('h3', { class: 'section-title', text: '🎮 Games' }),
      h('p', { class: 'section-sub', text: 'Learn while you play. Every game earns coins, XP and stars!' }),
      h('div', { class: 'tile-grid' }, [
        BQ_UI.tile('🪜', 'Quiz Ladder', 'Climb the ladder — how high can you go?', () => quizLadder(), '⭐ Top pick'),
        BQ_UI.tile('⚡', 'Math Blitz', 'Beat the clock solving sums', () => mathBlitz()),
        BQ_UI.tile('🔤', 'Word Scramble', 'Unscramble the letters', () => wordScramble()),
        BQ_UI.tile('🃏', 'Memory Match', 'Match the emoji pairs', () => memoryMatch()),
        BQ_UI.tile('✅', 'True or False Dash', 'Quick facts, fast answers', () => trueFalse()),
        BQ_UI.tile('⌨️', 'Typing Tutor', 'Build speed & accuracy (WPM)', () => typingTutor())
      ])
    ]);
    mount(wrap);
  }

  function markGamePlayed() { BQ_STORE.get().stats.gamesPlayed++; BQ_STORE.save(); }

  /* ---------- Math Blitz: timed ---------- */
  function mathBlitz() {
    const s = BQ_STORE.get();
    let score = 0, timeLeft = 30, best = 0, timer;
    BQ_STORE.touchDailyStreak();

    const stage = h('div', { class: 'game-stage' });
    const wrap = h('div', {}, [BQ_UI.backButton('games', '← Exit'), stage]);
    mount(wrap);

    function nextQ() {
      const q = BQ_ENGINE.mathQuestion(s.grade);
      stage.innerHTML = '';
      stage.appendChild(h('div', { class: 'game-hud' }, [
        h('div', { class: 'gh', text: `⏱️ ${timeLeft}s` }),
        h('div', { class: 'gh', text: `🎯 ${score}` })
      ]));
      const tb = h('div', { class: 'timer-bar' }); const tf = h('div', { class: 'timer-fill' });
      tf.style.width = (timeLeft / 30 * 100) + '%'; tb.appendChild(tf); stage.appendChild(tb);
      stage.appendChild(h('div', { class: 'big-q', text: q.prompt.replace(/^What is /, '') }));
      const choices = h('div', { class: 'choices' });
      q.choices.forEach(c => choices.appendChild(h('button', { class: 'choice', text: c, onclick: (e) => {
        if (c === q.answer) { score++; sfx().correct(); BQ_STORE.recordAnswer(true); nextQ(); }
        else { sfx().wrong(); BQ_STORE.recordAnswer(false); e.target.classList.add('wrong'); e.target.disabled = true; }
      } })));
      stage.appendChild(choices);
      tf.style.transition = 'width 1s linear';
      requestAnimationFrame(() => { tf.style.width = ((timeLeft - 1) / 30 * 100) + '%'; });
    }

    timer = setInterval(() => {
      timeLeft--;
      const t = stage.querySelector('.gh'); if (t) t.textContent = `⏱️ ${timeLeft}s`;
      if (timeLeft <= 0) { clearInterval(timer); end(); }
    }, 1000);
    nextQ();

    function end() {
      markGamePlayed();
      const stars = score >= 15 ? 3 : score >= 8 ? 2 : score >= 3 ? 1 : 0;
      const coins = score * 4;
      BQ_UI.grantReward({ coins, xp: score * 6, stars, subject: 'Math', silent: true });
      if (stars >= 2) BQ_UI.confetti(80);
      gameOver('⚡ Math Blitz', score, coins, stars, mathBlitz);
    }
  }

  /* ---------- Word Scramble ---------- */
  function wordScramble() {
    const s = BQ_STORE.get();
    const band = BQ_DATA.bandOf(s.grade);
    let round = 0, score = 0; const total = 8;
    BQ_STORE.touchDailyStreak();
    const stage = h('div', { class: 'game-stage' });
    mount(h('div', {}, [BQ_UI.backButton('games', '← Exit'), stage]));

    function nextQ() {
      if (round >= total) return end();
      const word = BQ_ENGINE._util.pick(BQ_DATA.words[band]);
      let scr = word; let g = 0;
      while (scr === word && g++ < 20) scr = BQ_ENGINE._util.shuffle(word.split('')).join('');
      const opts = new Set([word]);
      while (opts.size < 4) opts.add(BQ_ENGINE._util.pick(BQ_DATA.words[band]));
      stage.innerHTML = '';
      stage.appendChild(h('div', { class: 'game-hud' }, [
        h('div', { class: 'gh', text: `Word ${round + 1}/${total}` }),
        h('div', { class: 'gh', text: `🎯 ${score}` })
      ]));
      stage.appendChild(h('div', { class: 'big-q', text: scr.toUpperCase(), style: 'letter-spacing:6px' }));
      const choices = h('div', { class: 'choices' });
      BQ_ENGINE._util.shuffle([...opts]).forEach(o => choices.appendChild(h('button', { class: 'choice', text: o, onclick: (e) => {
        const btns = choices.querySelectorAll('.choice'); btns.forEach(b => b.disabled = true);
        if (o === word) { score++; sfx().correct(); e.target.classList.add('correct'); BQ_STORE.recordAnswer(true); }
        else { sfx().wrong(); e.target.classList.add('wrong'); btns.forEach(b => { if (b.textContent === word) b.classList.add('correct'); }); BQ_STORE.recordAnswer(false); }
        round++; setTimeout(nextQ, 850);
      } })));
      stage.appendChild(choices);
    }
    nextQ();

    function end() {
      markGamePlayed();
      const stars = score >= 7 ? 3 : score >= 5 ? 2 : score >= 2 ? 1 : 0;
      const coins = score * 6;
      BQ_UI.grantReward({ coins, xp: score * 8, stars, subject: 'English', silent: true });
      if (stars >= 2) BQ_UI.confetti(80);
      gameOver('🔤 Word Scramble', score, coins, stars, wordScramble, total);
    }
  }

  /* ---------- Memory Match ---------- */
  function memoryMatch() {
    const emojis = ['🐶','🐱','🦊','🐼','🦁','🐸','🐵','🦄'];
    const deck = BQ_ENGINE._util.shuffle([...emojis, ...emojis]);
    let flipped = [], matched = 0, moves = 0, lock = false;
    BQ_STORE.touchDailyStreak();
    const grid = h('div', { class: 'mem-grid' });
    const info = h('div', { class: 'game-hud' }, [h('div', { class: 'gh', text: 'Moves: 0' }), h('div', { class: 'gh', text: `Pairs: 0/${emojis.length}` })]);
    const stage = h('div', { class: 'game-stage' }, [info, grid]);
    mount(h('div', {}, [BQ_UI.backButton('games', '← Exit'), h('p', { class: 'section-sub', text: 'Flip cards to find matching pairs!' }), stage]));

    deck.forEach((em, i) => {
      const card = h('button', { class: 'mem-card', 'data-em': em, text: em, onclick: () => flip(card) });
      grid.appendChild(card);
    });

    function flip(card) {
      if (lock || card.classList.contains('flipped') || card.classList.contains('matched')) return;
      card.classList.add('flipped'); sfx().click(); flipped.push(card);
      if (flipped.length === 2) {
        lock = true; moves++; info.children[0].textContent = 'Moves: ' + moves;
        const [a, b] = flipped;
        if (a.dataset.em === b.dataset.em) {
          setTimeout(() => { a.classList.add('matched'); b.classList.add('matched'); matched++; sfx().correct();
            info.children[1].textContent = `Pairs: ${matched}/${emojis.length}`;
            flipped = []; lock = false; if (matched === emojis.length) end(); }, 350);
        } else {
          setTimeout(() => { a.classList.remove('flipped'); b.classList.remove('flipped'); flipped = []; lock = false; }, 750);
        }
      }
    }
    function end() {
      markGamePlayed();
      const stars = moves <= 12 ? 3 : moves <= 18 ? 2 : 1;
      const coins = 40 - Math.min(30, (moves - emojis.length) * 2);
      BQ_UI.grantReward({ coins: Math.max(10, coins), xp: 40, stars, silent: true });
      BQ_UI.confetti(90);
      setTimeout(() => gameOver('🃏 Memory Match', `${moves} moves`, Math.max(10, coins), stars, memoryMatch), 600);
    }
  }

  /* ---------- True or False Dash ---------- */
  function trueFalse() {
    const s = BQ_STORE.get();
    const facts = buildTFFacts(s.grade);
    let idx = 0, score = 0;
    BQ_STORE.touchDailyStreak();
    const stage = h('div', { class: 'game-stage' });
    mount(h('div', {}, [BQ_UI.backButton('games', '← Exit'), stage]));

    function nextQ() {
      if (idx >= facts.length) return end();
      const f = facts[idx];
      stage.innerHTML = '';
      stage.appendChild(h('div', { class: 'game-hud' }, [
        h('div', { class: 'gh', text: `${idx + 1}/${facts.length}` }),
        h('div', { class: 'gh', text: `🎯 ${score}` })
      ]));
      stage.appendChild(h('div', { class: 'big-q', text: f.text, style: 'font-size:1.3rem;line-height:1.4' }));
      const row = h('div', { class: 'row', style: 'gap:12px' }, [
        h('button', { class: 'btn btn-green', style: 'flex:1', text: '✅ True', onclick: () => choose(true) }),
        h('button', { class: 'btn', style: 'flex:1;background:#EF4444', text: '❌ False', onclick: () => choose(false) })
      ]);
      stage.appendChild(row);
      function choose(ans) {
        row.querySelectorAll('button').forEach(b => b.disabled = true);
        const ok = ans === f.answer;
        if (ok) { score++; sfx().correct(); BQ_STORE.recordAnswer(true); }
        else { sfx().wrong(); BQ_STORE.recordAnswer(false); }
        stage.appendChild(h('div', { class: 'explain' + (ok ? '' : ' bad'), html: `<b>${ok ? '✅ Right!' : '❌ Wrong.'}</b> ${f.explain}` }));
        stage.appendChild(h('button', { class: 'btn btn-primary', style: 'margin-top:12px', text: idx + 1 < facts.length ? 'Next →' : 'Finish', onclick: () => { idx++; nextQ(); } }));
      }
    }
    nextQ();

    function end() {
      markGamePlayed();
      const stars = score >= facts.length - 1 ? 3 : score >= facts.length * 0.6 ? 2 : score >= 2 ? 1 : 0;
      const coins = score * 5;
      BQ_UI.grantReward({ coins, xp: score * 6, stars, subject: 'Science', silent: true });
      if (stars >= 2) BQ_UI.confetti(80);
      gameOver('✅ True or False Dash', score, coins, stars, trueFalse, facts.length);
    }
  }

  function buildTFFacts(grade) {
    const band = BQ_DATA.bandOf(grade);
    const out = [];
    // Use science bank: true statement = correct answer, false = wrong answer
    const sci = BQ_ENGINE._util.shuffle(BQ_DATA.science[band]).slice(0, 8);
    sci.forEach(item => {
      const asTrue = Math.random() > 0.5;
      if (asTrue) {
        out.push({ text: `${item.q.replace(/\?$/, '')} — ${item.correct}?`, answer: true, explain: `Yes! ${item.correct} is correct.` });
      } else {
        const wrong = BQ_ENGINE._util.pick(item.wrong);
        out.push({ text: `${item.q.replace(/\?$/, '')} — ${wrong}?`, answer: false, explain: `No — the correct answer is ${item.correct}.` });
      }
    });
    return out;
  }

  /* ---------- Quiz Ladder: climb rungs, one life, rising stakes ---------- */
  function quizLadder() {
    const s = BQ_STORE.get();
    const RUNGS = 10;
    let rung = 0, banked = 0;
    BQ_STORE.touchDailyStreak();
    const qs = BQ_ENGINE.generate(s.grade, 'Mixed', RUNGS, { avoidRepeat: true });
    const stage = h('div', { class: 'game-stage' });
    mount(h('div', {}, [BQ_UI.backButton('games', '← Exit'), stage]));

    const prize = r => (r + 1) * 10; // coins per rung

    function renderRung() {
      if (rung >= RUNGS) return win();
      const q = qs[rung];
      stage.innerHTML = '';
      const ladder = h('div', { style: 'display:flex;flex-direction:column-reverse;gap:3px;margin-bottom:14px' });
      for (let r = 0; r < RUNGS; r++) {
        ladder.appendChild(h('div', {
          style: `padding:5px;border-radius:8px;font-weight:800;font-size:.8rem;${r === rung ? 'background:#FFC943;color:#4a3200' : r < rung ? 'background:#DCFCE7;color:#15803d' : 'background:#F2EEFF;color:#7A7391'}`,
          text: `Rung ${r + 1} — 🪙 ${prize(r)}${r < rung ? '  ✓' : r === rung ? '  ⬅ you are here' : ''}`
        }));
      }
      stage.appendChild(h('div', { class: 'game-hud' }, [
        h('div', { class: 'gh', text: `🪜 Rung ${rung + 1}/${RUNGS}` }),
        h('div', { class: 'gh', text: `🏦 Banked 🪙 ${banked}` })
      ]));
      stage.appendChild(ladder);
      if (q.img) stage.appendChild(h('div', { class: 'quiz-img', text: q.img }));
      stage.appendChild(h('div', { class: 'quiz-subject', text: q.subject }));
      stage.appendChild(h('div', { class: 'quiz-prompt', text: q.prompt }));
      const choices = h('div', { class: 'choices' });
      q.choices.forEach(c => choices.appendChild(h('button', { class: 'choice', text: c, onclick: (e) => pick(e, c, choices, q) })));
      stage.appendChild(choices);
    }

    function pick(e, c, choices, q) {
      choices.querySelectorAll('.choice').forEach(b => {
        b.disabled = true;
        if (b.textContent === q.answer) b.classList.add('correct');
        else if (b === e.target) b.classList.add('wrong');
      });
      const ok = c === q.answer;
      BQ_STORE.recordAnswer(ok);
      if (ok) {
        banked += prize(rung); rung++; sfx().correct();
        stage.appendChild(h('button', { class: 'btn btn-primary', style: 'margin-top:14px', text: rung >= RUNGS ? 'Claim Prize 🏆' : 'Next Rung ⬆', onclick: () => { sfx().click(); renderRung(); } }));
      } else {
        sfx().wrong();
        stage.appendChild(h('div', { class: 'explain bad', html: `<b>❌ Wrong!</b> ${q.explain} You fell — but keep half your banked coins.` }));
        stage.appendChild(h('button', { class: 'btn btn-primary', style: 'margin-top:12px', text: 'See Result', onclick: () => end(false) }));
      }
    }

    function win() { end(true); }
    function end(won) {
      markGamePlayed();
      const coins = won ? banked + 50 : Math.floor(banked / 2);
      const stars = won ? 3 : rung >= 6 ? 2 : rung >= 3 ? 1 : 0;
      BQ_UI.grantReward({ coins, xp: rung * 10, stars, silent: true });
      if (stars >= 2) BQ_UI.confetti(90);
      gameOver('🪜 Quiz Ladder', won ? `Reached the top!` : `Rung ${rung}/${RUNGS}`, coins, stars, quizLadder);
    }
    renderRung();
  }

  /* ---------- Typing Tutor: measure WPM & accuracy ---------- */
  function typingTutor() {
    const s = BQ_STORE.get();
    const band = BQ_DATA.bandOf(s.grade);
    const rounds = BQ_ENGINE._util.shuffle(BQ_DATA.typing[band]).slice(0, 5);
    let idx = 0, startTime = null, totalWords = 0, totalAcc = 0;
    BQ_STORE.touchDailyStreak();
    const stage = h('div', { class: 'game-stage' });
    mount(h('div', {}, [BQ_UI.backButton('games', '← Exit'), stage]));

    function renderRound() {
      if (idx >= rounds.length) return end();
      const target = rounds[idx];
      startTime = null;
      stage.innerHTML = '';
      stage.appendChild(h('div', { class: 'game-hud' }, [h('div', { class: 'gh', text: `Line ${idx + 1}/${rounds.length}` }), h('div', { class: 'gh', text: '⌨️ Type it exactly' })]));
      const targetDisp = h('div', { class: 'type-target', text: target });
      const input = h('textarea', { class: 'type-input', rows: '3', placeholder: 'Start typing here...' });
      const live = h('div', { class: 'section-sub', text: 'Accuracy updates as you type.' });
      stage.appendChild(targetDisp); stage.appendChild(input); stage.appendChild(live);
      const doneBtn = h('button', { class: 'btn btn-primary btn-lg', text: 'Submit line →', onclick: submit });
      stage.appendChild(doneBtn);
      input.addEventListener('input', () => {
        if (!startTime) startTime = Date.now();
        const typed = input.value;
        let correct = 0;
        for (let i = 0; i < typed.length; i++) if (typed[i] === target[i]) correct++;
        const acc = typed.length ? Math.round(correct / typed.length * 100) : 100;
        live.textContent = `Accuracy: ${acc}%`;
      });
      setTimeout(() => input.focus && input.focus(), 50);
      function submit() {
        const typed = input.value;
        const secs = startTime ? Math.max(1, (Date.now() - startTime) / 1000) : 1;
        const words = target.trim().split(/\s+/).length;
        let correct = 0;
        for (let i = 0; i < target.length; i++) if (typed[i] === target[i]) correct++;
        const acc = Math.round(correct / target.length * 100);
        const wpm = Math.round((words / secs) * 60);
        totalWords += wpm; totalAcc += acc;
        sfx()[acc >= 80 ? 'correct' : 'wrong']();
        BQ_STORE.recordAnswer(acc >= 80);
        stage.appendChild(h('div', { class: 'explain' + (acc >= 80 ? '' : ' bad'), html: `<b>${acc}% accurate • ~${wpm} WPM</b>` }));
        doneBtn.disabled = true;
        stage.appendChild(h('button', { class: 'btn btn-primary', style: 'margin-top:10px', text: idx + 1 < rounds.length ? 'Next line →' : 'Finish', onclick: () => { idx++; renderRound(); } }));
      }
    }
    renderRound();

    function end() {
      markGamePlayed();
      const avgWpm = Math.round(totalWords / rounds.length);
      const avgAcc = Math.round(totalAcc / rounds.length);
      const stars = avgAcc >= 95 ? 3 : avgAcc >= 80 ? 2 : avgAcc >= 60 ? 1 : 0;
      const coins = Math.round(avgWpm) + stars * 10;
      BQ_UI.grantReward({ coins, xp: 40, stars, silent: true });
      if (stars >= 2) BQ_UI.confetti(80);
      gameOver('⌨️ Typing Tutor', `${avgWpm} WPM • ${avgAcc}% accuracy`, coins, stars, typingTutor);
    }
  }

  /* ---------- shared game-over screen ---------- */
  function gameOver(title, score, coins, stars, replay, total) {
    const emoji = stars >= 3 ? '🏆' : stars >= 2 ? '🎉' : stars >= 1 ? '👍' : '💪';
    mount(h('div', {}, [
      h('div', { class: 'result-card' }, [
        h('div', { class: 'result-emoji', text: emoji }),
        h('h2', { text: title }),
        h('div', { class: 'result-score', text: total ? `${score} / ${total}` : `Score: ${score}` }),
        h('div', { class: 'result-stars', text: '★'.repeat(stars) + '☆'.repeat(3 - stars) }),
        h('div', { class: 'result-rewards' }, [ h('div', { text: `🪙 +${coins}` }), h('div', { text: `⭐ +${stars}` }) ]),
        h('div', { class: 'row' }, [
          h('button', { class: 'btn btn-ghost', text: 'All Games', onclick: () => { sfx().click(); menu(); } }),
          h('button', { class: 'btn btn-primary', text: 'Play Again', onclick: () => { sfx().click(); replay(); } })
        ])
      ])
    ]));
  }

  return { menu };
})();
