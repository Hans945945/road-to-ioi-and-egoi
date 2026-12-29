/* The Thinking page: every problem marked as being thought about, from all judges, so an interrupted one is easy to find again. */
window.M = window.M || {};

(function () {
  const { esc, plural, chip, ext, ago, problem } = M.ui;
  const S = M.store;
  M.pages = M.pages || {};

  // What the guide knows about a problem: its name, a level set by hand, and its topics.
  const guide = new Map();
  for (const t of M.TOPICS) for (const p of t.problems) {
    if (!guide.has(p.key)) guide.set(p.key, { name: p.name, hand: p.hand, from: p.from, topics: [] });
    guide.get(p.key).topics.push(t);
  }
  const JUDGE = { cf: 'Codeforces', ac: 'AtCoder' };

  function row(key) {
    const g = guide.get(key) || { topics: [] }, p = problem(key, g.name), D = S.data, st = S.status(key), t = S.settings().since[key];
    const own = D.byKey.get(key) || D.at.byKey.get(key), c = own && (p.judge === 'cf' ? D : D.at).contest.get(own.c);
    const where = [c ? esc(c.n) : g.from ? esc(g.from) : '', ...g.topics.map(t => `Guide: <a href="#/learn/${t.id}">${esc(t.title)}</a>`)].filter(Boolean).join(', ');
    const grade = (p.judge === 'cf' && p.grade) || M.grade.external(p.judge, p.id, g.hand);
    return `<tr class="${st}"><td class="st">${M.ui.progress(key, p.name || p.id)}</td>
      <td class="nm">${ext(p.url, esc(p.name || p.id))}${where ? `<small>${where}</small>` : ''}</td>
      <td>${chip(grade)}</td>
      <td class="jd">${JUDGE[p.judge] || p.label} <span class="pid">${JUDGE[p.judge] ? esc(p.label) : ''}</span></td>
      <td class="jd dim">${t ? ago(t) : ''}</td></tr>`;
  }

  /* A row stays until you leave the page, so a wrong choice can be put right. */
  let root, keys = [];
  function paint() {
    const now = S.thinking();
    keys = [...now.filter(k => !keys.includes(k)), ...keys];
    root.innerHTML = `<div class="head"><h1>Thinking</h1>${now.length ? `<p class="note">${plural(now.length, 'problem')} to come back to, the latest first.</p>` : ''}</div>` + (keys.length
      ? `<div class="scroll plain"><table class="list guide"><thead><tr><th scope="col">Progress</th><th scope="col">Problem</th><th scope="col">Hardness</th><th scope="col">Judge</th><th scope="col">Marked</th></tr></thead><tbody>${keys.map(row).join('')}</tbody></table></div>`
      : `<div class="empty"><h2>Nothing marked yet</h2><p>Press ${M.ui.BUBBLE} next to a problem on the Codeforces or AtCoder page, or set its progress to Thinking in the guide. It stays here until you take the mark off.</p></div>`);
  }
  M.pages.thinking = {
    title: 'Thinking',
    mount(el) { root = el; keys = []; paint(); },
    update() { if (!root.querySelector('select:focus')) paint(); }
  };
})();
