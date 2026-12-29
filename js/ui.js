/* Small rendering helpers shared by every page. */
window.M = window.M || {};

(function () {
  const S = () => M.store;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => Number(n || 0).toLocaleString('en-US');
  const plural = (n, one, many) => `${num(n)} ${n === 1 ? one : many || one + 's'}`;

  function ago(sec) {
    const d = Date.now() / 1000 - sec;
    if (d < 60) return 'just now';
    if (d < 3600) return Math.floor(d / 60) + ' min ago';
    if (d < 86400) return Math.floor(d / 3600) + ' h ago';
    if (d < 86400 * 30) return Math.floor(d / 86400) + ' d ago';
    return new Date(sec * 1000).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }
  const date = sec => sec ? new Date(sec * 1000).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '';

  function chip(g, title) {
    if (!g) return '<span class="chip none" title="Not graded">n/a</span>';
    const tip = title || `${g.name}, hardness ${g.text}${g.est ? ' (estimate)' : ''}, about ${g.level} in rating points`;
    return `<span class="chip t${g.tier}" title="${esc(tip)}"><i aria-hidden="true"></i>${g.est ? '~' : ''}${g.text}</span>`;
  }

  /* Look up any problem key and return what is needed to show it. */
  function problem(key, fallbackName) {
    const [judge, id] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)];
    if (judge === 'cf') {
      const p = S().data.byKey.get(key), m = id.match(/^(\d+)(.*)$/) || [0, 0, ''];
      const gym = +m[1] >= 100000;
      return { key, judge, id, name: p ? p.n : fallbackName || id, grade: p ? p.grade : null, url: `https://codeforces.com/${gym ? 'gym' : 'contest'}/${m[1]}/problem/${encodeURIComponent(m[2])}`, label: id };
    }
    if (judge === 'ac') {
      const a = S().data.ac[id], contest = a ? a.c : (M.AC_SNAPSHOT[id] || [])[0] || id.replace(/_[^_]+$/, '');
      return { key, judge, id, name: a ? a.n : fallbackName || '', grade: M.grade.external('ac', id), url: `https://atcoder.jp/contests/${encodeURIComponent(contest)}/tasks/${encodeURIComponent(id)}`, label: id.replace('_', ' ').toUpperCase() };
    }
    const other = { kt: ['Kattis', 'https://open.kattis.com/problems/'], oz: ['oj.uz', 'https://oj.uz/problem/view/'], tj: ['TIOJ', 'https://tioj.ck.tp.edu.tw/problems/'], bj: ['BOJ', 'https://www.acmicpc.net/problem/'] }[judge];
    if (other) return { key, judge, id, name: fallbackName || id, grade: M.grade.external(judge, id), url: other[1] + encodeURIComponent(id), label: other[0] };
    return { key, judge, id, name: fallbackName || id, grade: M.grade.external('cs', id), url: 'https://cses.fi/problemset/task/' + encodeURIComponent(id), label: 'CSES' };
  }
  const ext = (url, text, cls) => `<a href="${esc(url)}" target="_blank" rel="noopener"${cls ? ` class="${cls}"` : ''}>${text}</a>`;
  function problemLine(key, name) {
    const p = problem(key, name);
    return `<span class="pline">${chip(p.grade)}${ext(p.url, `<span class="pid">${esc(p.label)}</span> ${esc(p.name)}`)}</span>`;
  }

  /* Marking a problem. app.js handles both controls, on every page. */
  const BUBBLE = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><g stroke="currentColor" stroke-width="1.4"><ellipse cx="8.4" cy="6" rx="6.4" ry="4.6"/><circle cx="4.2" cy="12.2" r="1.3"/></g><circle cx="1.9" cy="14.7" r=".9" class="dot"/></svg>';
  function thinkButton(key, name) {
    const on = S().isThinking(key);
    if (S().settings().marks[key] === 'solved') return '';   // solved by hand: a second mark would replace the first
    return `<button type="button" class="think" data-act="think" data-key="${esc(key)}" aria-pressed="${on}" aria-label="Thinking about ${esc(name)}" title="${on ? 'Remove from Thinking' : 'Mark as thinking'}">${BUBBLE}</button>`;
  }
  const PSTATE = [['', 'Not started'], ['solving', 'Thinking'], ['solved', 'Solved'], ['skipped', 'Skipped']];
  function progress(key, name) {
    const me = S().me();
    if (me && me.solved[key]) return `<span class="auto"><span title="Read from your submissions">Solved</span>${thinkButton(key, name)}</span>`;
    const cur = S().settings().marks[key] || '';
    return `<select data-mark="${esc(key)}" aria-label="Your progress on ${esc(name)}">${PSTATE.map(([k, l]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${!k && me && me.tried[key] ? 'Tried' : l}</option>`).join('')}</select>`;
  }

  // Codeforces' own rank colours, because people already know them.
  function rankClass(r) {
    return r >= 2400 ? 'r-red' : r >= 2100 ? 'r-orange' : r >= 1900 ? 'r-violet' : r >= 1600 ? 'r-blue' : r >= 1400 ? 'r-cyan' : r >= 1200 ? 'r-green' : 'r-gray';
  }
  const acClass = d => d < 400 ? 'r-gray' : d < 800 ? 'a-brown' : d < 1200 ? 'r-green' : d < 1600 ? 'r-cyan' : d < 2000 ? 'r-blue' : d < 2400 ? 'a-yellow' : d < 2800 ? 'r-orange' : 'r-red';

  /* What each site says about a person: [{ site, handle, url, rating, best, cls, known }]. */
  function sites(p, u) {
    const cf = u && p.cf && u.info, ac = u && p.ac && u.acInfo;
    return [
      p.cf && { site: 'Codeforces', handle: cf ? cf.handle : p.cf, url: 'https://codeforces.com/profile/' + encodeURIComponent(p.cf), rating: cf ? cf.rating : 0, best: cf ? cf.max : 0, cls: rankClass, known: !!cf },
      p.ac && { site: 'AtCoder', handle: p.ac, url: 'https://atcoder.jp/users/' + encodeURIComponent(p.ac), rating: ac ? ac.rating : 0, best: 0, cls: acClass, known: !!ac && (ac.ok || !!ac.had), failed: !!ac && !ac.ok && !ac.busy }
    ].filter(Boolean);
  }
  const ratingText = x => x.rating ? `<b class="${x.cls(x.rating)}">${x.rating}</b>` : x.known ? 'unrated' : x.failed ? 'rating unavailable' : '';
  // The colour of a name: the Codeforces rank, or the AtCoder one for someone without a Codeforces rating.
  const nameClass = (p, u) => { const x = sites(p, u).find(x => x.rating); return x ? x.cls(x.rating) : 'r-gray'; };

  const VERDICT = {
    OK: 'Solved', AC: 'Solved', WRONG_ANSWER: 'Wrong answer', TIME_LIMIT_EXCEEDED: 'Time limit', MEMORY_LIMIT_EXCEEDED: 'Memory limit',
    RUNTIME_ERROR: 'Runtime error', COMPILATION_ERROR: 'Compile error', CHALLENGED: 'Hacked', SKIPPED: 'Skipped', PARTIAL: 'Partial',
    IDLENESS_LIMIT_EXCEEDED: 'Idle limit', PRESENTATION_ERROR: 'Presentation error', TESTING: 'Judging', REJECTED: 'Rejected', FAILED: 'Judge failed',
    WA: 'Wrong answer', TLE: 'Time limit', MLE: 'Memory limit', RE: 'Runtime error', CE: 'Compile error'
  };
  function verdict(r) {
    const t = VERDICT[r.v] || r.v;
    return r.test && ['WRONG_ANSWER', 'TIME_LIMIT_EXCEEDED', 'MEMORY_LIMIT_EXCEEDED', 'RUNTIME_ERROR'].includes(r.v) ? `${t} on test ${r.test}` : t;
  }

  // Count solved problems per tier, on Codeforces unless told otherwise.
  function tierCounts(u, set = S().data) {
    const c = Array(11).fill(0);
    if (u) for (const k in u.solved) { const p = set.byKey.get(k); if (p && p.grade) c[p.grade.tier]++; }
    return c;
  }

  let toastTimer;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg; el.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 4000);
  }

  function dataProblem() {
    const d = S().data;
    if (d.ready) return d.error ? `<p class="note warn">${esc(d.error)}. Showing the last saved problem list. <button type="button" class="link" data-act="retry">Try again</button></p>` : '';
    return d.error
      ? `<div class="empty"><h2>The problem list did not load</h2><p>${esc(d.error)}. Codeforces is sometimes down during maintenance.</p><button type="button" class="btn" data-act="retry">Try again</button></div>`
      : '<div class="empty loading"><p>Loading problems from Codeforces…</p></div>';
  }

  M.ui = { esc, num, plural, ago, date, chip, problem, problemLine, BUBBLE, thinkButton, progress, ext, rankClass, acClass, sites, ratingText, nameClass, verdict, tierCounts, toast, dataProblem };
})();
