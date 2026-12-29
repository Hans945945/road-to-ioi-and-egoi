/* Picks problems to try next from what someone has already solved.
 *
 *   Level:   what you usually manage, from solves on both sites and your rating. A solve made during a contest
 *            (virtual ones included, where Codeforces reports them) counts four times as much as one in practice,
 *            and a solve counts half as much for every half year since.
 *   Groups:  1. problems left over from contests you took part in
 *            2. a small step above your level, in topics you already solve
 *            3. topics you solve less often than their share of problems (Codeforces), or guide topics (AtCoder)
 */
window.M = window.M || {};

(function () {
  const DAY = 86400, YEAR = 365 * DAY, EACH = 4;
  const S = () => M.store;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const near = (level, target, width = 140) => Math.exp(-(((level - target) / width) ** 2));
  const now = () => Date.now() / 1000;
  // Tags that say little about what a problem trains.
  const VAGUE = new Set(['implementation', 'brute force', '*special']);
  const FAMILY = /^(abc|arc|agc)\d+$/;
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

  // AtCoder Problems does not give a contest's length to this site, so the usual one is used.
  const acLength = c => (/^abc/.test(c) ? 100 : /^arc/.test(c) ? 120 : /^agc/.test(c) ? 180 : 120) * 60;

  const find = k => S().data.byKey.get(k) || S().data.at.byKey.get(k);

  /* Problems met during a contest: Map(key -> { ok, c }). */
  function contestRecord(u) {
    const out = new Map(), at = S().data.at;
    for (const [k, [ok, c]] of Object.entries(u.arena || {})) out.set(k, { ok: !!ok, c });
    for (const [map, ok] of [[u.tried, false], [u.solved, true]]) for (const k in map) {
      if (!k.startsWith('ac:')) continue;
      const p = at.byKey.get(k), c = p && at.contest.get(p.c);
      if (c && c.t > 0 && map[k] >= c.t && map[k] <= c.t + acLength(c.id)) out.set(k, { ok, c: c.id });
    }
    return out;
  }

  function profile(u, page) {
    const met = contestRecord(u), solves = [];
    for (const k in u.solved) {
      const p = find(k);
      if (!p || !p.grade) continue;
      const m = met.get(k), live = !!m && m.ok;
      solves.push({ k, p, live, w: 0.5 ** (Math.max(0, now() - u.solved[k]) / (YEAR / 2)) * (live ? 4 : 1) });
    }
    // The level that a quarter of the weighted solves lie above.
    solves.sort((a, b) => a.p.grade.level - b.p.grade.level);
    const total = solves.reduce((n, s) => n + s.w, 0);
    let form = 0, sum = 0;
    for (const s of solves) { sum += s.w; if (sum >= total * 0.75) { form = s.p.grade.level; break; } }
    const cf = u.info && u.info.rating, ac = u.acInfo && u.acInfo.rating ? M.grade.atcoder(u.acInfo.rating).level : 0;
    const rating = page === 'atcoder' ? ac || cf : cf || ac;
    const level = rating ? (solves.length >= 5 ? (rating + clamp(form, rating - 250, rating + 250)) / 2 : rating) : solves.length >= 5 ? form : 900;
    return { met, solves, level: clamp(Math.round(level), 800, 3400), live: solves.filter(s => s.live).length, rating };
  }

  /* src: { page, set, rows }. skip: keys already shown. Returns { level, live, total, groups: [{ title, items: [{ k, why }] }] }. */
  function recommend(src, u, skip) {
    const me = profile(u, src.page), { level, met, solves } = me, isCf = src.page === 'problems', set = src.set();
    const used = new Set(skip), status = k => S().status(k), open = p => p.grade && !used.has(p.key) && !['solved', 'skipped'].includes(status(p.key));
    const time = p => { const c = set.contest.get(p.c); return c ? c.t : 0; };
    const fresh = p => 0.5 ** (Math.max(0, now() - time(p)) / (6 * YEAR));   // newer problems are closer to today's contests
    const groups = [];
    const take = (title, items) => { if (items.length) groups.push({ title, items: items.map(({ p, why }) => ({ k: p.key, why })) }); };
    const best = (pool, score) => { let top = null, max = 0; for (const p of pool) { if (used.has(p.key)) continue; const s = score(p); if (s > max) { max = s; top = p; } } if (top) used.add(top.key); return top; };

    /* 1. left over from your contests */
    const joined = new Set([...met.values()].map(m => String(m.c))), left = [];
    for (const row of src.rows()) {
      if (!joined.has(String(row.c.id))) continue;
      const flat = [...row.slots].flatMap(([L, l]) => l.map(x => ({ L, p: x.p })));
      const got = [...new Set(flat.filter(x => (met.get(x.p.key) || {}).ok).map(x => x.L))];
      let top = null;
      for (const { p } of flat) {
        if (!open(p) || p.grade.level > level + 450) continue;
        const missed = met.has(p.key) || !!u.tried[p.key];
        const s = near(p.grade.level, level + 50, 260) * (missed ? 1.5 : 1) * 0.5 ** (Math.max(0, now() - row.c.t) / YEAR);
        if (!top || s > top.s) top = { p, s, missed };
      }
      if (!top) continue;
      const name = src.shortName(row.c.n, row.c);
      left.push({ ...top, why: top.missed ? `You tried this one from ${name} and have not solved it yet` : got.length ? `You solved ${list(got)} in ${name}` : `From ${name}, which you took part in` });
    }
    const seen = new Set();
    take('Left over from your contests', left.sort((a, b) => b.s - a.s).filter(x => !seen.has(x.p.key) && seen.add(x.p.key)).slice(0, EACH).map(x => { used.add(x.p.key); return x; }));

    /* 2. and 3. */
    const pool = set.problems.filter(p => open(p) && !p.grade.est && Math.abs(p.grade.level - level) < 500 && (isCf ? set.div.get(p.c) !== 'other' && !p.g.includes('*special') : FAMILY.test(p.c)));
    const step = p => near(p.grade.level, level + 100) * fresh(p);
    const usual = solves.length ? 'Just above your usual level' : 'A gentle start';
    const plain = n => { const out = []; while (out.length < n) { const p = best(pool, step); if (!p) break; out.push({ p, why: usual }); } return out; };
    const up = [];
    if (isCf) {
      const tags = new Map();
      for (const s of solves) for (const g of s.p.g) {
        if (VAGUE.has(g)) continue;
        const t = tags.get(g) || { g, w: 0, live: 0, n: 0 };
        t.w += s.w; t.n++; if (s.live) t.live++;
        tags.set(g, t);
      }
      for (const t of [...tags.values()].sort((a, b) => b.w - a.w).slice(0, 8)) {
        if (up.length >= EACH) break;
        const p = best(pool.filter(p => p.g.includes(t.g)), step);
        if (p) up.push({ p, why: t.live ? `${t.g}: you solved ${t.live} in contests` : `${t.g}: ${t.n} solved so far` });
      }
    } else {
      // AtCoder has no tags, but a letter in ABC, ARC or AGC means much the same every week.
      const slot = p => `${p.c.slice(0, 3).toUpperCase()} ${p.i}`, wins = new Map(), per = new Map();
      for (const s of solves) if (s.live && s.k.startsWith('ac:') && FAMILY.test(s.p.c)) wins.set(slot(s.p), (wins.get(slot(s.p)) || 0) + 1);
      while (up.length < EACH) {
        const p = best(pool.filter(p => (per.get(slot(p)) || 0) < 2), step);
        if (!p) break;
        const L = slot(p), n = wins.get(L);
        per.set(L, (per.get(L) || 0) + 1);
        up.push({ p, why: !wins.size ? usual : n ? `You solved ${n} ${L} ${n === 1 ? 'problem' : 'problems'} in contests` : `You have not solved an ${L} in a contest yet` });
      }
    }
    take(solves.length ? 'One step up' : 'Good first problems', up.length ? up : plain(EACH));

    const weak = [], base = solves.filter(s => s.k.startsWith('cf:') && s.p.grade.level >= level - 400);
    if (isCf && base.length >= 20) {
      // Compare with problems of the same difficulty: what share of them, and of your solves, has this tag?
      const around = set.problems.filter(p => p.grade && !p.grade.est && Math.abs(p.grade.level - level) <= 300 && set.div.get(p.c) !== 'other');
      const count = l => { const m = {}; for (const p of l) for (const g of p.g) if (!VAGUE.has(g)) m[g] = (m[g] || 0) + 1; return m; };
      const all = count(around), mine = count(base.map(s => s.p));
      const low = Object.keys(all).map(g => { const share = all[g] / around.length; return { g, n: mine[g] || 0, share, ratio: ((mine[g] || 0) + 1) / (base.length * share + 1) }; })
        .filter(t => t.share >= 0.03 && t.ratio < 0.8).sort((a, b) => a.ratio - b.ratio);
      for (const t of low) {
        if (weak.length >= EACH) break;
        const p = best(pool.filter(p => p.g.includes(t.g)), p => near(p.grade.level, level - 25) * fresh(p));
        if (p) weak.push({ p, why: `${t.g}: ${t.n} of your ${base.length} solves around this level` });
      }
    }
    if (weak.length) take('Topics you solve less often', weak);
    else {
      const guide = [];
      for (const t of M.TOPICS) {
        if (t.unit === 'additional' || S().settings().topics[t.id] === 'done') continue;
        for (const x of t.problems) { const p = set.byKey.get(x.key); if (p && open(p) && Math.abs(p.grade.level - level) < 400) guide.push({ p, t, s: near(p.grade.level, level + 25, 200) }); }
      }
      const topics = new Set(), out = [];
      for (const x of guide.sort((a, b) => b.s - a.s)) {
        if (out.length >= EACH) break;
        if (topics.has(x.t.id) || used.has(x.p.key)) continue;
        topics.add(x.t.id); used.add(x.p.key);
        out.push({ p: x.p, why: `From the guide: ${x.t.title}` });
      }
      take('From the guide, near your level', out);
    }
    return { level, live: me.live, total: solves.length, groups };
  }

  M.recommend = recommend;
})();
