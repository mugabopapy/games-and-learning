/* ============================================================
   BrainQuest Academy — Content Library
   1000+ leveled worksheets & exams. Each item is reproducible
   from a seed, so opening it always yields the same paper, yet
   different items differ. Organised by grade & subject.
   ============================================================ */

const BQ_LIBRARY = (function () {
  const SUBJECTS = ['Math', 'English', 'Science', 'Mixed'];
  const THEMES = {
    Math: ['Number Skills', 'Problem Solving', 'Arithmetic Drill', 'Reasoning', 'Speed Practice', 'Challenge'],
    English: ['Vocabulary', 'Grammar', 'Spelling', 'Comprehension', 'Language Skills', 'Word Power'],
    Science: ['Core Concepts', 'Investigation', 'Facts & Recall', 'Applied Science', 'Revision', 'Challenge'],
    Mixed: ['Revision Mix', 'Term Review', 'General Knowledge', 'Assessment', 'Practice Paper', 'Mock Test']
  };

  const CATALOG = (function build() {
    const items = [];
    let id = 1;
    // 12 grades × 4 subjects × 21 = 1008 items → trim to 1000.
    for (let grade = 1; grade <= 12; grade++) {
      for (const subject of SUBJECTS) {
        for (let n = 0; n < 21; n++) {
          const isExam = n % 3 === 0;
          const type = isExam ? 'Exam' : 'Worksheet';
          const count = isExam ? (grade <= 4 ? 12 : grade <= 8 ? 15 : 20) : (grade <= 4 ? 10 : 12);
          const theme = THEMES[subject][n % THEMES[subject].length];
          const level = n < 7 ? 'Foundation' : n < 14 ? 'Core' : 'Extension';
          items.push({
            id, type, subject, grade, count, theme, level,
            title: `Grade ${grade} ${subject} — ${theme} ${type} ${Math.floor(n / 3) + 1}`,
            mins: isExam ? (grade <= 6 ? 20 : 35) : 0,
            seed: id * 2654435761 % 2147483647
          });
          id++;
        }
      }
    }
    return items.slice(0, 1000);
  })();

  function all() { return CATALOG; }
  function count() { return CATALOG.length; }
  function get(itemId) { return CATALOG.find(i => i.id === itemId) || null; }
  function filter({ grade, subject, type, level } = {}) {
    return CATALOG.filter(i =>
      (grade == null || i.grade === grade) &&
      (!subject || subject === 'All' || i.subject === subject) &&
      (!type || type === 'All' || i.type === type) &&
      (!level || level === 'All' || i.level === level));
  }
  /* Reproducible question set for an item. */
  function questionsFor(item) {
    return BQ_ENGINE.generate(item.grade, item.subject, item.count, { seed: item.seed });
  }

  /* Topics/units available for a grade & subject (for unlimited generation). */
  function topicsFor(grade, subject) {
    if (subject === 'ICT') return ['Hardware', 'Software', 'Internet & Safety', 'Coding Basics', 'Data & Storage'];
    if (subject === 'Mixed') return ['Full Revision Mix'];
    const t = BQ_DATA.topics[grade] || {};
    return t[subject] || ['General'];
  }

  /* Build a brand-new, unique paper on demand (effectively unlimited). */
  function makeCustom({ grade, subject, topic, type, count, mins }) {
    const seed = Math.floor(Math.random() * 2147483647);
    return {
      id: 'gen-' + seed, type: type || 'Worksheet', subject, grade,
      count: count || (type === 'Exam' ? 20 : 12), theme: topic || 'Custom', level: 'Custom',
      title: `Grade ${grade} ${subject}${topic ? ' — ' + topic : ''} ${type || 'Worksheet'}`,
      mins: mins || 0, seed
    };
  }

  return { all, count, get, filter, questionsFor, topicsFor, makeCustom, SUBJECTS };
})();
