/* ============================================================
   BrainQuest Academy — Teacher Content & Assignments
   Teachers create worksheets / assignments / exams (auto-generated
   and/or with custom questions) and assign them to their learners.
   Learners see and complete assignments; scores are recorded.
   ============================================================ */

const BQ_CONTENT = (function () {
  const KEY = 'bq_content_v1';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || { items: {}, assignments: [] }; }
    catch (e) { return { items: {}, assignments: [] }; }
  }
  function save(db) { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
  let db = load();

  function uid(prefix) { return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* Create a content item. questions may be provided or auto-generated. */
  function createItem({ teacherId, type, title, grade, subject, count, questions, mins }) {
    const id = uid('c');
    const qs = questions && questions.length ? questions
      : BQ_ENGINE.generate(grade, subject, count || 10);
    db.items[id] = {
      id, teacherId, type: type || 'Worksheet', title: title || `${subject} ${type}`,
      grade, subject, mins: mins || (type === 'Exam' ? 30 : 0),
      questions: qs, createdAt: Date.now()
    };
    save(db);
    return db.items[id];
  }

  /* Create a content item from an uploaded file (PDF / image / document). */
  function createFileItem({ teacherId, type, title, grade, subject, fileName, fileData, fileType }) {
    const id = uid('c');
    db.items[id] = {
      id, teacherId, type: type || 'Worksheet', title: title || fileName,
      grade, subject, kind: 'file', fileName, fileData, fileType,
      questions: [], createdAt: Date.now()
    };
    save(db);
    return db.items[id];
  }

  function updateItem(id, patch) { if (db.items[id]) { Object.assign(db.items[id], patch); save(db); return true; } return false; }
  function deleteItem(id) {
    delete db.items[id];
    db.assignments = db.assignments.filter(a => a.contentId !== id);
    save(db);
  }
  function getItem(id) { return db.items[id] || null; }
  function itemsOfTeacher(teacherId) { return Object.values(db.items).filter(i => i.teacherId === teacherId); }
  function allItems() { return Object.values(db.items); }

  /* Assign a content item to a learner. */
  function assign(contentId, learnerId, teacherId) {
    if (db.assignments.some(a => a.contentId === contentId && a.learnerId === learnerId)) return false;
    db.assignments.push({
      id: uid('a'), contentId, learnerId, teacherId,
      assignedAt: Date.now(), done: false, score: null, total: null, doneAt: null
    });
    save(db);
    return true;
  }
  function unassign(assignmentId) { db.assignments = db.assignments.filter(a => a.id !== assignmentId); save(db); }

  function assignmentsForLearner(learnerId) {
    return db.assignments.filter(a => a.learnerId === learnerId)
      .map(a => ({ ...a, item: db.items[a.contentId] }))
      .filter(a => a.item);
  }
  function assignmentsForTeacher(teacherId) {
    return db.assignments.filter(a => a.teacherId === teacherId)
      .map(a => ({ ...a, item: db.items[a.contentId] }))
      .filter(a => a.item);
  }
  function completeAssignment(assignmentId, score, total) {
    const a = db.assignments.find(x => x.id === assignmentId);
    if (a) { a.done = true; a.score = score; a.total = total; a.doneAt = Date.now(); save(db); }
  }

  function refresh() { db = load(); }

  return {
    createItem, createFileItem, updateItem, deleteItem, getItem, itemsOfTeacher, allItems,
    assign, unassign, assignmentsForLearner, assignmentsForTeacher, completeAssignment, refresh
  };
})();
