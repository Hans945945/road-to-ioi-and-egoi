/* Saved settings, cached API data, and syncing with Codeforces and AtCoder Problems.
 *
 * Problem keys: "cf:279B", "ac:abc138_d", "kt:hello", "cs:1068".
 * A user record: { cf, ac, info, solved: {key: sec}, tried: {key: sec}, recent: [sub], lastId, syncedAt,
 *                  arena: {key: [1 if solved during a contest or virtual contest, else 0, contest]} }   (Codeforces only)
 */
window.M = window.M || {};

(function () {
  /* ---------- settings (localStorage) ---------- */
  const LS = 'mohs.settings';
  const HANDLE = /^[A-Za-z0-9_.\-]{2,32}$/;
  const defaults = () => ({ me: { cf: '', ac: '' }, friends: [], marks: {}, since: {}, topics: {}, theme: '', prefs: {} });
  // 'solving' is shown as "Thinking". since: {key: sec} says when each of those was marked.
  const MARKS = ['solving', 'solved', 'skipped'];
  const TOPIC_MARKS = ['reading', 'practicing', 'done'];

  // Everything that enters settings goes through here, including imported files.
  function clean(raw) {
    const d = defaults();
    if (!raw || typeof raw !== 'object') return d;
    const person = p => ({
      cf: p && HANDLE.test(p.cf || '') ? p.cf : '',
      ac: p && HANDLE.test(p.ac || '') ? p.ac : ''
    });
    // A friend's name is whatever you call them. Control and text-direction characters are dropped.
    const label = s => typeof s === 'string' ? [...s.replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, 30).join('').trim() : '';
    const pick = (o, allowed) => Object.fromEntries(
      Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => /^[\w:\-.]{1,60}$/.test(k) && allowed.includes(v)));
    d.me = person(raw.me);
    const seen = new Set();
    d.friends = (Array.isArray(raw.friends) ? raw.friends : []).map(p => ({ ...person(p), name: label(p && p.name) }))
      .filter(f => (f.cf || f.ac) && !seen.has(uid(f)) && seen.add(uid(f)));
    d.marks = pick(raw.marks, MARKS);
    d.since = Object.fromEntries(Object.entries(raw.since && typeof raw.since === 'object' ? raw.since : {}).filter(([k, t]) => d.marks[k] === 'solving' && Number.isFinite(t) && t > 0));
    d.topics = pick(raw.topics, TOPIC_MARKS);
    d.theme = ['light', 'dark'].includes(raw.theme) ? raw.theme : '';
    d.prefs = raw.prefs && typeof raw.prefs === 'object' ? raw.prefs : {};
    return d;
  }
  let settings;
  try { settings = clean(JSON.parse(localStorage.getItem(LS))); } catch { settings = defaults(); }
  const save = () => { try { localStorage.setItem(LS, JSON.stringify(settings)); } catch { /* private mode: keep going in memory */ } };
  // Another tab saved something: take it over, so that this tab does not write its older copy back.
  addEventListener('storage', e => {
    if (e.key !== LS || !e.newValue) return;
    try { settings = clean(JSON.parse(e.newValue)); } catch { return; }
    emit();
  });

  /* ---------- cache (IndexedDB, falling back to memory) ---------- */
  const mem = new Map();
  const dbp = new Promise(res => {
    try {
      const r = indexedDB.open('mohs', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result);
      r.onerror = r.onblocked = () => res(null);
    } catch { res(null); }
  });
  async function get(k) {
    const db = await dbp;
    if (!db) return mem.get(k);
    return new Promise(res => {
      const q = db.transaction('kv').objectStore('kv').get(k);
      q.onsuccess = () => res(q.result);
      q.onerror = () => res(undefined);
    });
  }
  async function put(k, v) {
    const db = await dbp;
    if (!db) { mem.set(k, v); return; }
    return new Promise(res => {
      const t = db.transaction('kv', 'readwrite');
      t.objectStore('kv').put(v, k);
      t.oncomplete = t.onerror = t.onabort = () => res();
    });
  }

  /* ---------- polite request queues ---------- */
  // Codeforces allows one call every 2 seconds; AtCoder Problems asks for at least 1 second.
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  function queue(gap) {
    let tail = Promise.resolve(), last = 0;
    return job => {
      const run = tail.then(async () => {
        await sleep(Math.max(0, last + gap - Date.now()));
        try { return await job(); } finally { last = Date.now(); }
      });
      tail = run.catch(() => {});
      return run;
    };
  }
  const cfQueue = queue(2100), acQueue = queue(1100);

  class ApiError extends Error {}
  async function cf(method, params) {
    const url = `https://codeforces.com/api/${method}?` + new URLSearchParams({ ...params, lang: 'en' });   // without lang, names can come back in Russian
    for (let tries = 0; ; tries++) {
      const out = await cfQueue(async () => {
        let r;
        try { r = await fetch(url); } catch { throw new ApiError('Codeforces is not responding'); }
        try { return await r.json(); } catch { throw new ApiError('Codeforces is not responding'); }
      });
      if (out.status === 'OK') return out.result;
      if (/limit exceeded/i.test(out.comment || '') && tries < 3) { await sleep(2500); continue; }
      throw new ApiError(/not found/i.test(out.comment || '') ? 'No such Codeforces handle' : (out.comment || 'Codeforces refused the request'));
    }
  }
  const acJson = path => acQueue(async () => {
    try {
      const r = await fetch('https://kenkoooo.com/atcoder/' + path);
      if (!r.ok) throw 0;
      return await r.json();
    } catch { throw new ApiError('AtCoder Problems is not responding'); }
  });

  /* ---------- the problem set ---------- */
  const data = { ready: false, error: '', problems: [], contests: [], byKey: new Map(), contest: new Map(), ac: {}, at: { ready: false, error: '', problems: [], contests: [], byKey: new Map(), contest: new Map() }, users: {}, state: {} };
  const PROBLEMS_TTL = 6 * 3600e3, AC_TTL = 12 * 3600e3;

  function index(raw) {
    data.contests = raw.contests;
    data.contest = new Map(raw.contests.map(c => [c.id, c]));
    data.problems = raw.problems.filter(p => data.contest.has(p.c));
    data.problems.forEach(p => { p.key = 'cf:' + p.c + p.i; });
    data.byKey = new Map(data.problems.map(p => [p.key, p]));
    // Parallel and mirrored rounds share problems, but the API lists a shared problem once.
    data.byName = new Map();
    for (const p of data.problems) { const n = p.n.toLowerCase(); if (!data.byName.has(n)) data.byName.set(n, []); data.byName.get(n).push(p); }
    M.grade.compute(data);
    data.ready = true;
  }

  async function loadProblems() {
    const cached = await get('problems');
    if (cached) { index(cached); emit(); }
    if (cached && cached.lang === 'en' && Date.now() - cached.at < PROBLEMS_TTL) return;
    try {
      const [set, contests] = [await cf('problemset.problems'), await cf('contest.list')];
      const solved = new Map(set.problemStatistics.map(s => [s.contestId + s.index, s.solvedCount]));
      const raw = {
        at: Date.now(), lang: 'en',
        problems: set.problems.map(p => ({ c: p.contestId, i: p.index, n: p.name.trim(), r: p.rating || 0, g: p.tags, s: solved.get(p.contestId + p.index) || 0 })),
        contests: contests.map(c => ({ id: c.id, n: c.name, t: c.startTimeSeconds || 0, d: c.durationSeconds, live: c.phase === 'CODING' }))
      };
      index(raw);
      data.error = '';
      await put('problems', raw);
    } catch (e) {
      data.error = e.message;
    }
    emit();
  }

  /* AtCoder, from AtCoder Problems by kenkoooo. Kept in a compact form:
   * problems [id, contest, index, name, difficulty, experimental, solvers], contests [id, title, start, rated range],
   * extra [contest, index, problem id] for problems that also appear in a second contest. */
  function compactAc(problems, models, contests, pairs) {
    const keep = c => !/^adt_/.test(c);   // daily training sets only repeat ABC problems
    const listed = new Map();
    for (const x of pairs) if (keep(x.contest_id)) { if (!listed.has(x.problem_id)) listed.set(x.problem_id, []); listed.get(x.problem_id).push([x.contest_id, x.problem_index]); }
    // A shared problem belongs to the contest its id names: arc076_b is ARC 076's even though ABC 065 has it too.
    const home = new Map(problems.map(p => {
      const all = listed.get(p.id) || [], pre = p.id.replace(/_[^_]+$/, '');
      return [p.id, all.find(x => x[0].replace(/-/g, '_') === pre) || (keep(p.contest_id) ? null : all[0]) || [p.contest_id, p.problem_index]];
    }));
    return {
      at: Date.now(),
      problems: problems.map(p => { const m = models[p.id] || {}; return [p.id, ...home.get(p.id), p.name.trim(), m.difficulty == null ? null : m.difficulty, m.is_experimental ? 1 : 0, p.solver_count || 0]; }),
      contests: contests.filter(c => keep(c.id)).map(c => [c.id, c.title, c.start_epoch_second, c.rate_change]),
      extra: pairs.filter(x => keep(x.contest_id) && home.has(x.problem_id) && home.get(x.problem_id)[0] !== x.contest_id).map(x => [x.contest_id, x.problem_index, x.problem_id])
    };
  }
  function indexAc(raw, source) {
    const at = { ready: true, error: '', source, stamp: raw.at };
    at.contests = raw.contests.map(([id, n, t, rate]) => ({ id, n, t, rate }));
    at.contest = new Map(at.contests.map(c => [c.id, c]));
    at.problems = raw.problems.map(([id, c, i, n, d, x, s]) => ({ key: 'ac:' + id, id, c, i, n, d, x: !!x, s, g: [], grade: M.grade.atcoder(d, x) || M.grade.stars(n) }));
    M.grade.newAtcoder(at.problems, at.contest);
    at.byKey = new Map(at.problems.map(p => [p.key, p]));
    at.extra = raw.extra;
    data.ac = Object.fromEntries(at.problems.map(p => [p.id, p]));
    data.at = at;
  }

  // The saved copy plus the contests added since, which a daily job reads from AtCoder itself.
  function savedAc() {
    const base = M.AC_ALL, add = M.AC_NEW;
    if (!add) return base;
    const have = new Set(base.contests.map(c => c[0])), contests = add.contests.filter(c => !have.has(c[0]));
    const fresh = new Set(contests.map(c => c[0])), ids = new Set(base.problems.map(p => p[0]));
    const own = p => p[0].replace(/_[^_]+$/, '') === p[1].replace(/-/g, '_') ? 0 : 1, problems = [], extra = [];
    // A problem used in two contests belongs to the one its id names.
    for (const p of add.problems.filter(p => fresh.has(p[1])).sort((a, b) => own(a) - own(b))) {
      const [id, c, i, n] = p;
      if (ids.has(id)) extra.push([c, i, id]);
      else { ids.add(id); problems.push([id, c, i, n, null, 0, null]); }
    }
    return { at: add.at, contests: [...base.contests, ...contests], problems: [...base.problems, ...problems], extra: [...base.extra, ...extra] };
  }
  const loadScript = src => new Promise(done => {
    const el = document.createElement('script');
    el.src = src; el.onload = () => done(true); el.onerror = () => done(false);
    document.head.append(el);
  });
  async function loadSaved(source) {
    const [base] = await Promise.all([M.AC_ALL || loadScript('js/atcoder-snapshot.js'), M.AC_NEW || loadScript('js/atcoder-new.js')]);
    if (base) indexAc(savedAc(), source); else data.at.error = 'The saved AtCoder list could not be read';
    emit();
  }

  async function loadAtcoder(force) {
    const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    if (!local) return loadSaved('daily');
    if (await get('atcoder')) await put('atcoder', null);   // the format used before the AtCoder page
    const cached = await get('atcoder2');
    if (cached) { indexAc(cached, 'live'); emit(); }
    if (cached && !force && Date.now() - cached.at < AC_TTL) return;
    const names = ['merged-problems.json', 'problem-models.json', 'contests.json', 'contest-problem.json'];
    try {
      // serve.ps1 passes these files through, which avoids the cross-site refusals browsers often get.
      const files = [];
      for (const n of names) { const r = await fetch('atcoder-data/' + n); if (!r.ok) throw 0; files.push(await r.json()); }
      const raw = compactAc(...files);
      indexAc(raw, 'live');
      await put('atcoder2', raw);
      return emit();
    } catch { /* fall back to a saved list */ }
    if (cached) { data.at.old = true; return emit(); }
    return loadSaved('bundled');   // not cached, so the next visit tries the live data again
  }

  /* ---------- people ---------- */
  // A person is filed under their Codeforces handle, or under @handle when they only gave an AtCoder one.
  // A function declaration on purpose: clean() needs it while the saved settings load, before this line runs.
  function uid(h) { return typeof h === 'string' ? h.toLowerCase() : h.cf ? h.cf.toLowerCase() : '@' + h.ac.toLowerCase(); }
  const blank = () => ({ solved: {}, tried: {}, recent: [], lastId: 0, acFrom: 0, syncedAt: 0, info: null });

  function keyOf(sub) {
    const p = sub.problem, cid = p.contestId || sub.contestId;
    if (!cid) return '';
    const direct = 'cf:' + cid + p.index;
    if (data.byKey.has(direct)) return direct;
    const c = data.contest.get(cid);
    // Same name in a round within ten days: the same problem under another contest number.
    const twin = c && (data.byName.get((p.name || '').trim().toLowerCase()) || []).find(x => Math.abs(data.contest.get(x.c).t - c.t) < 10 * 86400);
    return twin ? twin.key : direct;
  }

  const PENDING = new Set(['TESTING', 'SUBMITTED', undefined]);
  const IN_CONTEST = new Set(['CONTESTANT', 'OUT_OF_COMPETITION', 'VIRTUAL']);
  function mergeCf(u, subs) {
    if (!u.arena) u.arena = {};
    const recent = new Map(u.recent.map(r => [r.id, r]));
    for (const s of subs) {
      const k = keyOf(s);
      if (!k) continue;
      const t = s.creationTimeSeconds, ok = s.verdict === 'OK';
      if (ok) u.solved[k] = Math.min(u.solved[k] || Infinity, t);
      else if (!PENDING.has(s.verdict)) u.tried[k] = Math.max(u.tried[k] || 0, t);
      if (!PENDING.has(s.verdict) && s.author && IN_CONTEST.has(s.author.participantType) && !(u.arena[k] && u.arena[k][0])) u.arena[k] = [ok ? 1 : 0, s.contestId];
      recent.set(s.id, {
        id: s.id, k, n: (s.problem.name || '').trim(), t, v: PENDING.has(s.verdict) ? 'TESTING' : s.verdict,
        test: (s.passedTestCount || 0) + 1, live: !!s.author && s.author.participantType === 'CONTESTANT', c: s.contestId
      });
      u.lastId = Math.max(u.lastId, s.id);
    }
    u.recent = [...recent.values()].sort((a, b) => b.t - a.t).slice(0, 400);
  }
  function mergeAc(u, subs) {
    const recent = new Map(u.recent.map(r => [r.id, r]));
    for (const s of subs) {
      const k = 'ac:' + s.problem_id, t = s.epoch_second;
      if (/^(WJ|WR|\d+\/\d+)/.test(s.result)) continue;
      if (s.result === 'AC') u.solved[k] = Math.min(u.solved[k] || Infinity, t);
      else u.tried[k] = Math.max(u.tried[k] || 0, t);
      recent.set('ac' + s.id, { id: 'ac' + s.id, k, n: '', t, v: s.result === 'AC' ? 'OK' : s.result, c: s.contest_id });
      u.acFrom = Math.max(u.acFrom, t);
    }
    u.recent = [...recent.values()].sort((a, b) => b.t - a.t).slice(0, 400);
  }

  const busy = new Map();
  function syncUser(person) {
    const id = uid(person);
    if (busy.has(id)) return busy.get(id);
    const job = (async () => {
      data.state[id] = { busy: true };
      emit();
      const u = data.users[id] || blank();
      try {
        if (person.cf) {
        const [info] = await cf('user.info', { handles: person.cf });
        u.info = { handle: info.handle, rating: info.rating || 0, max: info.maxRating || 0, rank: info.rank || 'unrated', photo: info.titlePhoto || '', seen: info.lastOnlineTimeSeconds || 0 };
        // A short page is enough unless it fails to reach what we already have.
        // Records saved before contest solves were kept need one full read.
        const seenBefore = u.arena ? u.lastId : 0;
        let subs = await cf('user.status', seenBefore ? { handle: person.cf, from: 1, count: 100 } : { handle: person.cf });
        if (seenBefore && subs.length === 100 && subs[99].id > seenBefore) subs = await cf('user.status', { handle: person.cf });
        mergeCf(u, subs);
        } else u.info = { handle: person.ac, rating: 0, max: 0, rank: '', photo: '', seen: 0 };
        let warn = '';
        if (person.ac) {
          if (u.acHandle !== person.ac) { dropAtcoder(u); u.acHandle = person.ac; }
          try {
            for (let page = 0; page < 60; page++) {
              // Look back ten minutes on the first page, for submissions that were still being judged last time.
              const list = await acJson('atcoder-api/v3/user/submissions?' + new URLSearchParams({ user: person.ac, from_second: page ? u.acFrom : Math.max(0, u.acFrom - 600) }));
              const from = u.acFrom;
              mergeAc(u, list);
              if (list.length < 500 || u.acFrom === from) break;
            }
            if (!u.acFrom) warn = 'No AtCoder submissions found for ' + person.ac;
          } catch (e) { if (!person.cf) throw e; warn = e.message; }
        } else if (u.acHandle) { dropAtcoder(u); u.acHandle = ''; }
        u.syncedAt = Date.now();
        data.users[id] = u;
        data.state[id] = warn ? { error: warn, judge: 'ac' } : {};
        await put('user:' + id, u);
        if (person.ac) rateAc(u, id);   // not waited for: a slow badge must not hold up the sync
      } catch (e) {
        if (!(e instanceof ApiError)) console.error(e);
        data.state[id] = { error: e instanceof ApiError ? e.message : 'Could not read the reply' };
      }
      busy.delete(id);
      emit();
    })();
    busy.set(id, job);
    return job;
  }
  /* AtCoder has no rating API, and its profile pages cannot be read from another site. The number comes from a badge
   * made for embedding (github.com/renbaoshuo/atcoder-rating), which reads the public profile page. shields.io turns
   * the badge into JSON that a browser may read. Asked twice a day at most; after a failure, again in an hour. */
  const badgeQueue = queue(700);
  async function rateAc(u, id) {
    const handle = u.acHandle, old = u.acInfo, wait = old ? (old.ok ? 12 : 1) * 3600e3 : 0;
    if (!handle || (old && Date.now() - old.at < wait)) return;
    u.acInfo = { ...(old || { rating: 0, ok: false }), busy: true, at: Date.now() };   // also keeps a second sync from asking again
    let rating = null;
    try {
      const badge = 'https://atrating.baoshuo.dev/rating?' + new URLSearchParams({ username: handle });
      const url = 'https://img.shields.io/badge/dynamic/xml.json?' + new URLSearchParams({ url: badge, query: "//*[local-name()='title']", label: 'AtCoder' });
      const out = await badgeQueue(async () => {
        const stop = new AbortController(), t = setTimeout(() => stop.abort(), 15e3);
        try { const r = await fetch(url, { signal: stop.signal, referrerPolicy: 'no-referrer' }); return r.ok ? await r.json() : {}; } finally { clearTimeout(t); }
      });
      const text = String(out.value || '').replace(/^[^:]*:/, ''), m = /\s(\d{1,4})\s*$/.exec(text);
      rating = m ? +m[1] : /unrated/i.test(text) ? 0 : null;
    } catch { /* shown as unavailable */ }
    if (u.acHandle !== handle || data.users[id] !== u) return;   // changed or removed meanwhile
    // Keep the last known rating if this try failed.
    u.acInfo = rating == null ? { rating: old ? old.rating : 0, ok: false, had: !!old && (old.ok || old.had), at: Date.now() } : { rating, ok: true, at: Date.now() };
    await put('user:' + id, u);
    emit();
  }
  function dropAtcoder(u) {
    u.acInfo = null;
    for (const m of [u.solved, u.tried]) for (const k of Object.keys(m)) if (k.startsWith('ac:')) delete m[k];
    u.recent = u.recent.filter(r => !r.k.startsWith('ac:'));
    u.acFrom = 0;
  }

  const people = () => [settings.me, ...settings.friends].filter(p => p.cf || p.ac);
  async function loadUsers() {
    for (const p of people()) {
      const u = await get('user:' + uid(p));
      if (u) data.users[uid(p)] = u;
    }
    emit();
  }
  function syncStale(maxAge) {
    for (const p of people()) {
      if (p.cf && !data.ready) continue;   // solves are matched against the problem list
      const u = data.users[uid(p)];
      if (!u || Date.now() - u.syncedAt > maxAge) syncUser(p);
    }
  }

  /* ---------- change events, coalesced to one per frame ---------- */
  const subs = new Set();
  let queued = false;
  function emit() {
    if (queued) return;
    queued = true;
    setTimeout(() => { queued = false; subs.forEach(f => f()); }, 30);
  }

  /* ---------- questions the pages ask ---------- */
  const user = h => (h ? data.users[uid(h)] : null) || null;
  const me = () => settings.me.cf || settings.me.ac ? user(settings.me) : null;
  // Your status for a problem: what the judges report, then your own marks.
  function status(key) {
    const u = me();
    if (u && u.solved[key]) return 'solved';
    const mark = settings.marks[key];
    if (mark) return mark;
    return u && u.tried[key] ? 'tried' : '';
  }
  function mark(key, value) {
    const { marks, since } = settings;
    if (value === 'solving') { if (marks[key] !== 'solving' || !since[key]) since[key] = Math.floor(Date.now() / 1000); } else delete since[key];
    if (value) marks[key] = value; else delete marks[key];
    save();
  }
  // Thinking is only ever set and cleared by hand: a solve reported by a judge does not clear it.
  const isThinking = key => settings.marks[key] === 'solving';
  const thinking = () => Object.keys(settings.marks).filter(isThinking)   // the latest first
.sort((a, b) => (settings.since[b] || 0) - (settings.since[a] || 0));
  // The name you gave a friend, or else the handle as its judge spells it.
  const nameOf = p => { const u = user(p); return p.name || (u && u.info ? u.info.handle : p.cf || p.ac); };
  const friendsWho = key => settings.friends.filter(p => { const u = user(p); return u && u.solved[key]; }).map(nameOf);

  // The unsolved problem someone touched most recently, within a week.
  function workingOn(u, days = 7) {
    const since = Date.now() / 1000 - days * 86400, out = [], seen = new Set();
    for (const r of u ? u.recent : []) {
      if (r.t < since) break;
      if (seen.has(r.k)) continue;
      seen.add(r.k);
      if (u.solved[r.k]) continue;
      out.push({ ...r, tries: u.recent.filter(x => x.k === r.k).length });
    }
    return out;
  }

  M.store = {
    settings: () => settings, save, clean, HANDLE, data, user, me, status, mark, isThinking, thinking, nameOf, friendsWho, workingOn, people, uid,
    replace(raw) { settings = clean(raw); save(); },
    // Everything this site keeps in the browser. Reload straight after, so that a running sync cannot write again.
    async wipe() {
      settings = defaults();
      try { localStorage.removeItem(LS); } catch { /* nothing was saved */ }
      const db = await dbp;
      if (db) await new Promise(res => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').clear(); t.oncomplete = t.onerror = t.onabort = () => res(); });
    },
    on: f => subs.add(f), emit, syncUser, syncStale, cf,
    async start() {
      await loadUsers();
      await Promise.all([loadProblems().then(() => syncStale(120e3)), loadAtcoder()]);
    },
    retryAc: () => loadAtcoder(true),
    retry: () => { loadAtcoder(true); return loadProblems().then(() => syncStale(120e3)); },
    async forget(h) { delete data.users[uid(h)]; delete data.state[uid(h)]; const db = await dbp; if (db) db.transaction('kv', 'readwrite').objectStore('kv').delete('user:' + uid(h)); }
  };
})();
