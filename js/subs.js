/* ============================================================
   BrainQuest Academy — Settings + Subscriptions
   Plans: Monthly (10,000 RWF) and 3-Month (27,000 RWF).
   Payment via MTN Mobile Money to the owner's number.
   Payments are marked "pending" then approved by the admin.
   ============================================================ */

/* ---------- Global editable settings (admin-controlled) ---------- */
const BQ_SETTINGS = (function () {
  const KEY = 'bq_settings_v1';
  const DEFAULT = {
    momo: '0783930289',
    momoName: 'BrainQuest Academy',
    priceMonthly: 10000,
    priceQuarterly: 27000,
    currency: 'RWF',
    announcement: 'Welcome to BrainQuest Academy! Subscribe to unlock the full 1000+ worksheet & exam library.'
  };
  let s;
  try { s = Object.assign({}, DEFAULT, JSON.parse(localStorage.getItem(KEY)) || {}); }
  catch (e) { s = Object.assign({}, DEFAULT); }
  function get() { return s; }
  function save(patch) { s = Object.assign(s, patch); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  return { get, save };
})();

const BQ_SUBS = (function () {
  const KEY = 'bq_subs_v1';

  const PLANS = {
    monthly: { id: 'monthly', label: '1 Month', days: 30, priceKey: 'priceMonthly' },
    quarterly: { id: 'quarterly', label: '3 Months', days: 90, priceKey: 'priceQuarterly' }
  };

  function loadAll() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function saveAll(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }

  function priceOf(planId) {
    const st = BQ_SETTINGS.get();
    return st[PLANS[planId].priceKey];
  }

  function statusOf(userId) {
    const all = loadAll();
    const sub = all[userId];
    if (!sub) return { state: 'none' };
    if (sub.status === 'active' && sub.end && Date.now() > sub.end) {
      sub.status = 'expired'; saveAll(all);
    }
    return {
      state: sub.status, plan: sub.plan, ref: sub.ref, amount: sub.amount,
      start: sub.start, end: sub.end, requestedAt: sub.requestedAt
    };
  }

  function isActive(userId) {
    const s = statusOf(userId);
    return s.state === 'active' && s.end && Date.now() < s.end;
  }

  /* Learner requests a plan → creates a pending payment with a reference. */
  function requestPlan(userId, planId) {
    const all = loadAll();
    const amount = priceOf(planId);
    const ref = 'BQ-' + Math.random().toString(36).slice(2, 7).toUpperCase();
    all[userId] = {
      userId, plan: planId, amount, ref,
      status: 'pending', requestedAt: Date.now(), start: null, end: null
    };
    saveAll(all);
    return all[userId];
  }

  /* MTN Rwanda MoMo "send money" USSD string for convenience. */
  function ussd(planId) {
    const st = BQ_SETTINGS.get();
    const amount = priceOf(planId);
    return `*182*1*1*${st.momo}*${amount}#`;
  }
  function ussdTel(planId) {
    return 'tel:' + encodeURIComponent(ussd(planId)).replace(/%23/g, '%23');
  }

  /* Admin actions. */
  function pending() {
    const all = loadAll();
    return Object.values(all).filter(s => s.status === 'pending');
  }
  function approve(userId) {
    const all = loadAll();
    const sub = all[userId];
    if (!sub) return false;
    const days = PLANS[sub.plan].days;
    sub.status = 'active';
    sub.start = Date.now();
    sub.end = Date.now() + days * 864e5;
    saveAll(all);
    return true;
  }
  function reject(userId) {
    const all = loadAll();
    if (all[userId]) { all[userId].status = 'rejected'; saveAll(all); return true; }
    return false;
  }
  function grant(userId, planId) { // admin manual grant
    const all = loadAll();
    all[userId] = { userId, plan: planId, amount: priceOf(planId), ref: 'ADMIN', status: 'active', requestedAt: Date.now(), start: Date.now(), end: Date.now() + PLANS[planId].days * 864e5 };
    saveAll(all);
  }
  function revoke(userId) {
    const all = loadAll();
    if (all[userId]) { all[userId].status = 'expired'; all[userId].end = Date.now() - 1; saveAll(all); }
  }
  function allSubs() { return loadAll(); }

  return { PLANS, priceOf, statusOf, isActive, requestPlan, ussd, ussdTel, pending, approve, reject, grant, revoke, allSubs };
})();
