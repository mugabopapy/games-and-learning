/* ============================================================
   BrainQuest Academy — Adaptive AI Question Engine
   Procedurally generates questions scaled to grade level.
   Subjects: Math, English, Science.
   Each question: { subject, prompt, choices[], answer, explain, img? }
   ============================================================ */

const BQ_ENGINE = (function () {

  /* ---------- swappable RNG (supports seeding for reproducible library items) ---------- */
  let _rng = Math.random;
  function setSeed(seed) {
    const prev = _rng;
    let s = (seed >>> 0) || 1;
    _rng = function () {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return () => { _rng = prev; };
  }

  /* ---------- helpers ---------- */
  const rnd = (min, max) => Math.floor(_rng() * (max - min + 1)) + min;
  const pick = arr => arr[Math.floor(_rng() * arr.length)];
  const shuffle = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(_rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const uniqueChoices = (answer, distractorFn, count = 3) => {
    const set = new Set([String(answer)]);
    let guard = 0;
    while (set.size < count + 1 && guard < 200) {
      set.add(String(distractorFn()));
      guard++;
    }
    return shuffle([...set]);
  };

  /* ============================================================
     MATH GENERATORS — difficulty scales with grade (1–12)
     ============================================================ */
  function mathQuestion(grade) {
    const band = BQ_DATA.bandOf(grade);
    let generators;

    if (band === 'b12') {
      generators = [genAddSmall, genSubSmall, genCompare, genCountShape];
    } else if (band === 'b34') {
      generators = [genAddLarge, genSubLarge, genMultiTable, genSimpleDiv, genFractionId];
    } else if (band === 'b56') {
      generators = [genMultiDigit, genLongDiv, genFractionAdd, genPercent, genArea];
    } else if (band === 'b78') {
      generators = [genLinearEq, genPercentChange, genIntegers, genExponent, genPythag];
    } else if (band === 'b910') {
      generators = [genQuadratic, genSystem, genFunctionEval, genTrig, genLogExp];
    } else {
      generators = [genDerivative, genLimit, genLogExp, genSeries, genQuadratic];
    }
    return pick(generators)(grade);
  }

  const mathQ = (prompt, answer, distractor, explain, img) => ({
    subject: 'Math', prompt,
    choices: uniqueChoices(answer, distractor),
    answer: String(answer), explain, img
  });

  function genAddSmall() {
    const a = rnd(1, 10), b = rnd(1, 10), ans = a + b;
    return mathQ(`What is ${a} + ${b}?`, ans, () => ans + rnd(-3, 3) || ans + 1,
      `${a} + ${b} = ${ans}. Count up from ${a} by ${b}.`, '➕');
  }
  function genSubSmall() {
    const a = rnd(5, 20), b = rnd(1, a), ans = a - b;
    return mathQ(`What is ${a} − ${b}?`, ans, () => Math.max(0, ans + rnd(-3, 3)),
      `${a} − ${b} = ${ans}.`, '➖');
  }
  function genCompare() {
    const a = rnd(1, 99), b = rnd(1, 99);
    const ans = a > b ? '>' : a < b ? '<' : '=';
    return { subject: 'Math', prompt: `Which sign makes it true?  ${a} ▢ ${b}`,
      choices: shuffle(['>', '<', '=']), answer: ans,
      explain: `${a} ${ans} ${b}.`, img: '⚖️' };
  }
  function genCountShape() {
    const shapes = [['triangle', 3], ['square', 4], ['pentagon', 5], ['hexagon', 6]];
    const [name, sides] = pick(shapes);
    return mathQ(`How many sides does a ${name} have?`, sides, () => rnd(3, 8),
      `A ${name} has ${sides} sides.`, '🔷');
  }
  function genAddLarge() {
    const a = rnd(20, 500), b = rnd(20, 500), ans = a + b;
    return mathQ(`What is ${a} + ${b}?`, ans, () => ans + rnd(-20, 20) * (rnd(0,1)?1:1) || ans+10,
      `${a} + ${b} = ${ans}.`, '🧮');
  }
  function genSubLarge() {
    const a = rnd(100, 900), b = rnd(20, a), ans = a - b;
    return mathQ(`What is ${a} − ${b}?`, ans, () => ans + rnd(-15, 15) || ans + 5,
      `${a} − ${b} = ${ans}.`, '🧮');
  }
  function genMultiTable() {
    const a = rnd(2, 12), b = rnd(2, 12), ans = a * b;
    return mathQ(`What is ${a} × ${b}?`, ans, () => a * (b + pick([-2,-1,1,2])),
      `${a} × ${b} = ${ans}.`, '✖️');
  }
  function genSimpleDiv() {
    const b = rnd(2, 12), ans = rnd(2, 12), a = b * ans;
    return mathQ(`What is ${a} ÷ ${b}?`, ans, () => Math.max(1, ans + pick([-2,-1,1,2])),
      `${a} ÷ ${b} = ${ans}, because ${b} × ${ans} = ${a}.`, '➗');
  }
  function genFractionId() {
    const d = pick([2,3,4,5,6,8]), n = rnd(1, d - 1);
    const ans = `${n}/${d}`;
    return { subject: 'Math', prompt: `Which fraction shows ${n} part(s) out of ${d} equal parts?`,
      choices: uniqueChoices(ans, () => `${rnd(1,d)}/${pick([2,3,4,5,6,8])}`),
      answer: ans, explain: `${n} out of ${d} equal parts is written ${n}/${d}.`, img: '🍕' };
  }
  function genMultiDigit() {
    const a = rnd(12, 99), b = rnd(11, 40), ans = a * b;
    return mathQ(`What is ${a} × ${b}?`, ans, () => ans + rnd(1, 9) * pick([-11, -7, 7, 11]),
      `${a} × ${b} = ${ans}.`, '✖️');
  }
  function genLongDiv() {
    const b = rnd(3, 15), ans = rnd(10, 40), a = b * ans;
    return mathQ(`What is ${a} ÷ ${b}?`, ans, () => ans + pick([-3,-2,-1,1,2,3]),
      `${a} ÷ ${b} = ${ans}.`, '➗');
  }
  function genFractionAdd() {
    const d = pick([2,3,4,5,6,8,10]);
    const n1 = rnd(1, d - 1), n2 = rnd(1, d - 1);
    const sum = n1 + n2, ans = `${sum}/${d}`;
    return { subject: 'Math', prompt: `What is ${n1}/${d} + ${n2}/${d}? (leave unsimplified)`,
      choices: uniqueChoices(ans, () => `${sum + pick([-2,-1,1,2])}/${d}`),
      answer: ans, explain: `Add numerators over the same denominator: (${n1}+${n2})/${d} = ${ans}.`, img: '🍰' };
  }
  function genPercent() {
    const whole = pick([20,40,50,80,100,200,250]);
    const pct = pick([10,20,25,50,75]);
    const ans = whole * pct / 100;
    return mathQ(`What is ${pct}% of ${whole}?`, ans, () => ans + pick([-10,-5,5,10,ans]),
      `${pct}% of ${whole} = ${pct}/100 × ${whole} = ${ans}.`, '📊');
  }
  function genArea() {
    const l = rnd(3, 20), w = rnd(3, 20), ans = l * w;
    return mathQ(`A rectangle is ${l} by ${w}. What is its area?`, ans, () => ans + pick([-l,-w,l,w]),
      `Area = length × width = ${l} × ${w} = ${ans}.`, '⬛');
  }
  function genLinearEq() {
    const a = rnd(2, 9), x = rnd(1, 12), b = rnd(1, 20), c = a * x + b;
    return mathQ(`Solve for x:  ${a}x + ${b} = ${c}`, x, () => x + pick([-3,-2,-1,1,2,3]),
      `Subtract ${b}: ${a}x = ${c - b}. Divide by ${a}: x = ${x}.`, '🔢');
  }
  function genPercentChange() {
    const orig = pick([50,80,100,120,200]);
    const pct = pick([10,20,25]);
    const inc = pick([true, false]);
    const ans = inc ? orig + orig * pct / 100 : orig - orig * pct / 100;
    return mathQ(`${orig} ${inc ? 'increased' : 'decreased'} by ${pct}%. What is the result?`,
      ans, () => ans + pick([-10,-5,5,10]),
      `${pct}% of ${orig} is ${orig*pct/100}, so the result is ${ans}.`, '📈');
  }
  function genIntegers() {
    const a = rnd(-20, 20), b = rnd(-20, 20), ans = a * b;
    return mathQ(`What is (${a}) × (${b})?`, ans, () => ans + pick([-4,-2,2,4]) || ans+2,
      `A negative × negative is positive; signs give ${ans}.`, '±');
  }
  function genExponent() {
    const base = rnd(2, 9), exp = rnd(2, 4), ans = Math.pow(base, exp);
    return mathQ(`What is ${base}^${exp}?`, ans, () => ans + pick([-base, base, base*base]),
      `${base}^${exp} = ${Array(exp).fill(base).join(' × ')} = ${ans}.`, '🔺');
  }
  function genPythag() {
    const triples = [[3,4,5],[6,8,10],[5,12,13],[8,15,17],[9,12,15]];
    const [a,b,c] = pick(triples);
    return mathQ(`A right triangle has legs ${a} and ${b}. What is the hypotenuse?`, c,
      () => c + pick([-2,-1,1,2]), `√(${a}² + ${b}²) = √${a*a+b*b} = ${c}.`, '📐');
  }
  function genQuadratic() {
    const r1 = rnd(-6, 6), r2 = rnd(-6, 6);
    const b = -(r1 + r2), c = r1 * r2;
    const bs = b >= 0 ? `+ ${b}` : `- ${-b}`;
    const cs = c >= 0 ? `+ ${c}` : `- ${-c}`;
    const ans = `x = ${r1} or x = ${r2}`;
    return { subject: 'Math', prompt: `Solve:  x² ${bs}x ${cs} = 0`,
      choices: uniqueChoices(ans, () => `x = ${rnd(-6,6)} or x = ${rnd(-6,6)}`),
      answer: ans, explain: `Factor to (x−${r1})(x−${r2}) = 0, giving roots ${r1} and ${r2}.`, img: '📉' };
  }
  function genSystem() {
    const x = rnd(1, 8), y = rnd(1, 8);
    const s = x + y, d = x - y;
    const ans = `x=${x}, y=${y}`;
    return { subject: 'Math', prompt: `Solve the system:  x + y = ${s},  x − y = ${d}`,
      choices: uniqueChoices(ans, () => `x=${rnd(1,8)}, y=${rnd(1,8)}`),
      answer: ans, explain: `Adding equations: 2x = ${s+d}, so x = ${x}, then y = ${y}.`, img: '➕➖' };
  }
  function genFunctionEval() {
    const a = rnd(2, 6), b = rnd(-5, 5), x = rnd(-4, 6), ans = a * x + b;
    const bs = b >= 0 ? `+ ${b}` : `- ${-b}`;
    return mathQ(`If f(x) = ${a}x ${bs}, what is f(${x})?`, ans, () => ans + pick([-3,-2,2,3]),
      `f(${x}) = ${a}×${x} ${bs} = ${ans}.`, 'ƒ');
  }
  function genTrig() {
    const opts = [['sin 30°','0.5'],['cos 60°','0.5'],['sin 90°','1'],['cos 0°','1'],['tan 45°','1'],['sin 0°','0'],['cos 90°','0']];
    const [q, ans] = pick(opts);
    return { subject: 'Math', prompt: `What is ${q}?`,
      choices: shuffle(['0','0.5','1','√3/2']).includes(ans) ? shuffle(['0','0.5','1','√3/2']) : uniqueChoices(ans, () => pick(['0','0.5','1','√3/2','√2/2'])),
      answer: ans, explain: `${q} = ${ans} (standard unit-circle value).`, img: '📐' };
  }
  function genLogExp() {
    const base = pick([2,3,10]), exp = rnd(2, 4), val = Math.pow(base, exp);
    const ans = exp;
    return mathQ(`What is log base ${base} of ${val}?  (log${base} ${val})`, ans,
      () => ans + pick([-2,-1,1,2]), `Because ${base}^${exp} = ${val}, log${base}(${val}) = ${exp}.`, '📈');
  }
  function genDerivative() {
    const n = rnd(2, 6), coef = rnd(1, 5);
    const ans = `${coef * n}x^${n - 1}`;
    return { subject: 'Math', prompt: `Find the derivative of f(x) = ${coef}x^${n}.`,
      choices: uniqueChoices(ans, () => `${rnd(1,30)}x^${rnd(1,5)}`),
      answer: ans, explain: `Power rule: d/dx[${coef}x^${n}] = ${coef}·${n}x^${n-1} = ${ans}.`, img: '📈' };
  }
  function genLimit() {
    const a = rnd(2, 6);
    const ans = a * a;
    return mathQ(`Evaluate the limit: lim(x→${a}) of x².`, ans, () => ans + pick([-4,-2,2,4]),
      `Substitute x = ${a}: (${a})² = ${ans}.`, '∞');
  }
  function genSeries() {
    const n = rnd(4, 10);
    const ans = n * (n + 1) / 2;
    return mathQ(`What is the sum 1 + 2 + ... + ${n}?`, ans, () => ans + pick([-5,-3,3,5]),
      `Use n(n+1)/2 = ${n}×${n+1}/2 = ${ans}.`, '∑');
  }

  /* ============================================================
     ENGLISH GENERATORS
     ============================================================ */
  function englishQuestion(grade) {
    const band = BQ_DATA.bandOf(grade);
    const gens = [genSynonym, genUnscramble, genGrammar, genSpelling];
    return pick(gens)(band);
  }

  function genSynonym(band) {
    const set = pick(BQ_DATA.synonyms[band]);
    const [word, syn, ...wrong] = set;
    return { subject: 'English', prompt: `Which word means the same as "${word}"?`,
      choices: shuffle([syn, ...wrong]), answer: syn,
      explain: `"${syn}" is a synonym of "${word}".`, img: '📖' };
  }
  function genUnscramble(band) {
    const word = pick(BQ_DATA.words[band]);
    let scrambled = word;
    let guard = 0;
    while (scrambled === word && guard < 20) {
      scrambled = shuffle(word.split('')).join('');
      guard++;
    }
    const distractors = () => pick(BQ_DATA.words[band]);
    return { subject: 'English', prompt: `Unscramble these letters:  ${scrambled.toUpperCase()}`,
      choices: uniqueChoices(word, distractors), answer: word,
      explain: `The letters spell "${word}".`, img: '🔤' };
  }
  function genGrammar(band) {
    const item = pick(BQ_DATA.grammar[band]);
    return { subject: 'English', prompt: item.q,
      choices: shuffle([item.correct, ...item.wrong]), answer: item.correct,
      explain: `Correct: "${item.correct}".`, img: '✍️' };
  }
  function genSpelling(band) {
    const word = pick(BQ_DATA.words[band]);
    const misspell = w => {
      const arr = w.split('');
      const i = rnd(0, arr.length - 1);
      const vowels = 'aeiou';
      if (vowels.includes(arr[i])) arr[i] = pick(vowels.replace(arr[i], '').split(''));
      else arr[i] = arr[Math.max(0, i - 1)] || 'x';
      return arr.join('');
    };
    return { subject: 'English', prompt: `Which spelling is correct?`,
      choices: uniqueChoices(word, () => misspell(word)), answer: word,
      explain: `The correct spelling is "${word}".`, img: '📝' };
  }

  /* ============================================================
     SCIENCE GENERATORS
     ============================================================ */
  function scienceQuestion(grade) {
    const band = BQ_DATA.bandOf(grade);
    const item = pick(BQ_DATA.science[band]);
    return { subject: 'Science', prompt: item.q,
      choices: shuffle([item.correct, ...item.wrong]), answer: item.correct,
      explain: `Correct answer: ${item.correct}.`, img: item.img };
  }

  function oneQuestion(grade, subject) {
    if (subject === 'Math') return mathQuestion(grade);
    if (subject === 'English') return englishQuestion(grade);
    if (subject === 'Science') return scienceQuestion(grade);
    return pick([mathQuestion, englishQuestion, scienceQuestion])(grade);
  }

  /* ============================================================
     PUBLIC: build a set of N questions
     opts: { seed, avoidRepeat }
       - seed        → reproducible set (used by the 1000-item library)
       - avoidRepeat → skip prompts the learner has seen recently
     Ensures no duplicate prompts within a set, and (best-effort)
     avoids recently served prompts so questions differ each time.
     ============================================================ */
  function generate(grade, subject, count, opts = {}) {
    const { seed = null, avoidRepeat = false } = opts;
    const restore = seed != null ? setSeed(seed) : null;

    const recent = (avoidRepeat && typeof BQ_STORE !== 'undefined' && BQ_STORE.recentPromptsSet)
      ? BQ_STORE.recentPromptsSet() : new Set();
    const seen = new Set();
    const out = [];
    let guard = 0;
    const maxTries = count * 40;

    while (out.length < count && guard < maxTries) {
      guard++;
      const q = oneQuestion(grade, subject);
      const sig = q.prompt;
      if (seen.has(sig)) continue;
      if (recent.has(sig)) continue;
      seen.add(sig); out.push(q);
    }
    // Fallback if the topic bank is small: allow recent repeats, keep set unique.
    guard = 0;
    while (out.length < count && guard < maxTries) {
      guard++;
      const q = oneQuestion(grade, subject);
      if (seen.has(q.prompt)) continue;
      seen.add(q.prompt); out.push(q);
    }
    // Absolute fallback (tiny banks): allow anything.
    while (out.length < count) out.push(oneQuestion(grade, subject));

    if (restore) restore();
    if (avoidRepeat && typeof BQ_STORE !== 'undefined' && BQ_STORE.pushRecentPrompts) {
      BQ_STORE.pushRecentPrompts(out.map(q => q.prompt));
    }
    return out;
  }

  return { generate, setSeed, mathQuestion, englishQuestion, scienceQuestion, _util: { shuffle, rnd, pick } };
})();
