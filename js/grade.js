/* The hardness scale.
 *
 * Every problem gets a level in Codeforces rating points, then a hardness from 1.0 to 10
 * named after the ten minerals of the Mohs scale.
 *
 *   Rated problem:    level = rating + crowd shift
 *                     The shift compares its solve count with problems of similar rating and age.
 *                     Fewer solves than its peers makes it harder. Capped at 150 points.
 *   Unrated problem:  level = median rating of the same slot (e.g. Div. 2 D) in recent rounds,
 *                     moved by how its solve count compares with the rest of its own contest.
 *                     Marked "~". On 629 already-rated problems this was off by 127 points on average.
 */
window.M = window.M || {};

(function () {
  const TIERS = [
    { n: 1, name: 'Talc', lo: 800 }, { n: 2, name: 'Gypsum', lo: 1000 }, { n: 3, name: 'Calcite', lo: 1200 },
    { n: 4, name: 'Fluorite', lo: 1400 }, { n: 5, name: 'Apatite', lo: 1600 }, { n: 6, name: 'Feldspar', lo: 1900 },
    { n: 7, name: 'Quartz', lo: 2100 }, { n: 8, name: 'Topaz', lo: 2400 }, { n: 9, name: 'Corundum', lo: 2700 },
    { n: 10, name: 'Diamond', lo: 3100 }
  ];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const median = a => { if (!a.length) return null; a = [...a].sort((x, y) => x - y); return a[a.length >> 1]; };

  function tierOf(level) {
    let t = TIERS[0];
    for (const x of TIERS) if (level >= x.lo) t = x;
    return t;
  }
  function make(level, est) {
    const t = tierOf(level), next = TIERS[t.n];
    const frac = next ? clamp((level - t.lo) / (next.lo - t.lo), 0, 0.99) : 0;
    const h = t.n + Math.floor(frac * 10) / 10;
    return { level: Math.round(level), h, tier: t.n, name: t.name, est: !!est, text: t.n === 10 ? '10' : h.toFixed(1) };
  }

  function division(name) {
    if (/Div\. ?1 ?\+ ?Div\. ?2|Global Round|Good Bye \d|Hello \d|Technocup.*Final/i.test(name)) return 'div12';
    if (/Educational/i.test(name)) return 'edu';
    if (/Div\. ?1/i.test(name)) return 'div1';
    if (/Div\. ?2/i.test(name)) return 'div2';
    if (/Div\. ?3/i.test(name)) return 'div3';
    if (/Div\. ?4/i.test(name)) return 'div4';
    return 'other';
  }

  function compute(data) {
    const div = new Map(data.contests.map(c => [c.id, division(c.n)]));
    data.div = div;
    const rated = data.problems.filter(p => p.r);

    /* rated: compare with peers of rating within 100 and contest id within 150 */
    const byRating = {};
    for (const p of rated) (byRating[p.r] = byRating[p.r] || []).push(p);
    for (const l of Object.values(byRating)) l.sort((a, b) => a.c - b.c);
    const from = (l, c) => { let a = 0, b = l.length; while (a < b) { const m = (a + b) >> 1; if (l[m].c < c) a = m + 1; else b = m; } return a; };
    for (const p of rated) {
      const peers = [];
      for (const r of [p.r - 100, p.r, p.r + 100]) {
        const l = byRating[r];
        if (l) for (let i = from(l, p.c - 150); i < l.length && l[i].c <= p.c + 150; i++) peers.push(l[i].s);
      }
      const shift = peers.length < 8 ? 0 : clamp(120 * Math.log((median(peers) + 1) / (p.s + 1)), -150, 150);
      p.shift = Math.round(shift);
      p.grade = make(p.r + shift);
    }

    /* unrated: slot median, corrected by standing within the contest */
    const groups = new Map();
    for (const p of data.problems) if (!p.r) { if (!groups.has(p.c)) groups.set(p.c, []); groups.get(p.c).push(p); }
    const pools = {};
    for (const p of rated) { const d = div.get(p.c); (pools[d] = pools[d] || []).push(p); }
    for (const [cid, list] of groups) {
      const d = div.get(cid);
      if (d === 'other') { list.forEach(p => { p.grade = null; }); continue; }
      const pool = (pools[d] || []).filter(x => Math.abs(x.c - cid) < 300);
      const full = {}, letter = {};
      for (const x of pool) { (full[x.i] = full[x.i] || []).push(x); (letter[x.i[0]] = letter[x.i[0]] || []).push(x); }
      const top = letter[Object.keys(letter).sort().pop()];   // for a slot no recent round had, such as an extra H
      const est = [];
      for (const p of list) {
        const q = full[p.i] && full[p.i].length >= 4 ? full[p.i] : letter[p.i[0]] || top;
        if (!q || p.g.includes('*special')) { p.grade = null; continue; }
        est.push({ p, base: median(q.map(x => x.r)), gap: Math.log((median(q.map(x => x.s)) + 1) / (p.s + 1)) });
      }
      const typical = median(est.map(e => e.gap)) || 0;
      for (const e of est) e.p.grade = make(clamp(e.base + clamp(300 * (e.gap - typical), -500, 500), 800, 3500), true);
    }
  }

  // AtCoder Problems' difficulty, converted to Codeforces-like points. "~" marks difficulties it calls experimental.
  const shown = d => Math.round(d >= 400 ? d : 400 / Math.exp(1 - d / 400));
  const atcoder = (d, experimental) => d == null ? null : make(800 + 0.7 * shown(d), experimental);

  // A new AtCoder problem has no difficulty yet: use the middle difficulty of the same letter in the 40 contests before it.
  function newAtcoder(problems, contest) {
    const kind = c => (/^(abc|arc|agc|awc)\d+$/.exec(c) || [])[1], time = p => (contest.get(p.c) || {}).t || 0;
    const slots = new Map();
    let newest = 0;
    for (const p of problems) {
      const k = kind(p.c);
      if (!k) continue;
      newest = Math.max(newest, time(p));
      if (p.d == null) continue;
      if (!slots.has(k + p.i)) slots.set(k + p.i, []);
      slots.get(k + p.i).push(p);
    }
    for (const l of slots.values()) l.sort((a, b) => time(b) - time(a));
    const since = Math.min(newest, 1798416000) - 30 * 86400;   // older ones without a difficulty stay n/a
    for (const p of problems) {
      if (p.grade || p.d != null || !kind(p.c) || time(p) < since) continue;
      const l = (slots.get(kind(p.c) + p.i) || []).slice(0, 40);
      if (l.length >= 8) p.grade = atcoder(median(l.map(x => x.d)), true);
    }
  }

  // Typical 90 has no difficulty model, but its author gave each problem 2 to 7 stars.
  const stars = name => { const m = /★(\d)/.exec(name || ''); return m ? make(300 + 300 * m[1], true) : null; };

  // CSES publishes no difficulty, only how many people solved each task. Every halving adds about 235 points.
  const cses = solvers => make(clamp(800 + 235 * (17.5 - Math.log2(solvers + 1)), 800, 2700), true);

  // Grades for guide problems. A hand-set level wins only where the judge offers nothing better.
  function external(judge, id, hand) {
    if (judge === 'ac') {
      const live = M.store.data.ac[id], d = live ? live.d : (M.AC_SNAPSHOT[id] || [])[1];
      if (d != null) return atcoder(d, live && live.x);
    }
    if (judge === 'cs' && !hand && M.CSES[id]) return cses(M.CSES[id]);
    if (judge === 'kt' && M.KATTIS[id]) return make(500 + 320 * M.KATTIS[id], true);
    return hand ? make(hand, true) : null;
  }
  const odds = (rating, level) => 1 / (1 + Math.pow(10, (level - rating) / 400));

  M.grade = { TIERS, make, compute, external, atcoder, newAtcoder, stars, shown, division, odds };
})();
