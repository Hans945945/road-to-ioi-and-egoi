/* The problem pages: contest table, sortable list, and the hardness ladder.
 * One engine, two sources: Codeforces and AtCoder. */
window.M = window.M || {};
M.pages = M.pages || {};

(function () {
  const { esc, num, chip, ext, ago, date, tierCounts, acClass, thinkButton } = M.ui;
  const S = M.store;
  const byIndex = (a, b) => a.localeCompare(b, 'en', { numeric: true });

  /* A row is { c, tab, slots: Map(column -> [{ p, i, from }]) }. "from" marks a problem borrowed from another contest. */
  const columns = list => {
    const m = new Map();
    for (const x of list) {
      const L = x.i === 'Ex' ? 'H' : /^[A-Z]\d*$/.test(x.i) ? x.i[0] : x.i;
      if (!m.has(L)) m.set(L, []);
      m.get(L).push(x);
    }
    for (const l of m.values()) l.sort((a, b) => byIndex(a.i, b.i));
    return new Map([...m].sort((a, b) => byIndex(a[0], b[0])));
  };

  /* ================================================================ Codeforces */
  const codeforces = {
    page: 'problems', title: 'Codeforces', handle: 'cf',
    tabs: [['div2', 'Div. 2'], ['div1', 'Div. 1'], ['div12', 'Div. 1 + 2'], ['edu', 'Educational'], ['div3', 'Div. 3'], ['div4', 'Div. 4'], ['other', 'Other']],
    set: () => S.data, ready: () => S.data.ready, notice: () => M.ui.dataProblem(),
    contestUrl: c => 'https://codeforces.com/contest/' + c.id,
    url: p => `https://codeforces.com/contest/${p.c}/problem/${encodeURIComponent(p.i)}`,
    label: p => p.c + p.i, search: 'Name or number, e.g. 1352A', hasTags: true, hasOdds: true,
    valueHead: 'Rating', value: p => p.r || '<span class="dim">unrated</span>',
    shortName: n => n.replace(/^Codeforces /, '').replace(/ ?\((?:Div|Rated|based|Unrated|Technocup|ICPC)[^)]*\)?.*$/i, '')
      .replace(/^Educational (Codeforces )?Round/, 'Educational').replace(/^Beta Round/, 'Beta').trim() || n,

    /* A lower division borrows the problems it shares with the division above: the API lists those
     * only under the higher one, so the empty letters are filled in order. */
    rows() {
      const D = S.data, own = new Map(), byStart = new Map(), rows = [];
      for (const p of D.problems) { if (!own.has(p.c)) own.set(p.c, []); own.get(p.c).push({ p, i: p.i }); }
      for (const c of D.contests) if (own.has(c.id)) {
        const row = { c, tab: D.div.get(c.id), slots: columns(own.get(c.id)) };
        rows.push(row);
        if (!byStart.has(c.t)) byStart.set(c.t, {});
        byStart.get(c.t)[row.tab] = row;
      }
      const stem = p => p.n.replace(/\s*\((?:easy|medium|hard|extreme|simplified|constructive)[^)]*\)\s*$/i, '').toLowerCase();
      const borrow = (low, high, name, extendTo) => {
        if (!low || !high) return;
        const queue = [...high.slots.values()].map(l => l.map(x => ({ p: x.p, i: x.i, from: name })));
        // "X (Easy Version)" here and "X (Hard Version)" above are two halves of one slot.
        for (const [L, l] of low.slots) {
          const at = queue.findIndex(q => q.some(x => stem(x.p) !== x.p.n.toLowerCase() && stem(x.p) === stem(l[0].p)));
          if (at < 0) continue;
          const [half] = queue.splice(at, 1);
          low.slots.set(L, [...l, ...half].sort((a, b) => a.p.grade && b.p.grade ? a.p.grade.level - b.p.grade.level : 0));
        }
        const last = Math.max(extendTo, ...[...low.slots.keys()].map(L => L.charCodeAt(0)));
        for (let ch = 65; ch <= last && queue.length; ch++) {
          const L = String.fromCharCode(ch);
          if (!low.slots.has(L)) low.slots.set(L, queue.shift());
        }
        low.slots = new Map([...low.slots].sort((a, b) => byIndex(a[0], b[0])));
      };
      for (const g of byStart.values()) {
        borrow(g.div2, g.div1, 'Div. 1', 69);
        borrow(g.div3, g.div2, 'Div. 2', 0);
      }
      return rows;
    },
    fromTip: 'Shared with the higher division. Codeforces lists it once, so this column is inferred.'
  };

  /* =================================================================== AtCoder */

  const family = c => {
    const m = /^(abc|arc|agc|awc|ahc)\d+$/.exec(c.id);
    if (m) return m[1];
    if (/^(joi|apio)/.test(c.id)) return 'joi';
    if (/^past/.test(c.id)) return 'past';
    return c.rate && c.rate.trim() !== '-' ? 'rated' : 'other';
  };
  const atcoder = {
    page: 'atcoder', title: 'AtCoder', handle: 'ac',
    tabs: [['abc', 'ABC'], ['arc', 'ARC'], ['agc', 'AGC'], ['awc', 'AWC'], ['joi', 'JOI'], ['past', 'PAST'], ['rated', 'Other rated'], ['ahc', 'AHC'], ['other', 'Other']],
    set: () => S.data.at, ready: () => S.data.at.ready,
    notice() {
      const a = S.data.at;
      if (a.ready) {
        const when = date(a.stamp / 1000);
        if (a.source === 'daily') return `<p class="note${Date.now() - a.stamp > 4 * 86400e3 ? ' warn' : ''}">New contests are added from AtCoder once a day. Last checked ${when}.</p>`;
        return a.source === 'bundled' ? `<p class="note warn">AtCoder Problems could not be reached, so this is a saved copy from ${when}. Your solves still sync. <button type="button" class="link" data-act="retry-ac">Try again</button></p>`
          : a.old ? `<p class="note warn">AtCoder Problems could not be reached. Showing the list from ${when}. <button type="button" class="link" data-act="retry-ac">Try again</button></p>` : '';
      }
      return a.error ? `<div class="empty"><h2>The AtCoder list did not load</h2><p>${esc(a.error)}.</p><button type="button" class="btn" data-act="retry-ac">Try again</button></div>`
        : '<div class="empty loading"><p>Loading AtCoder problems…</p></div>';
    },
    contestUrl: c => 'https://atcoder.jp/contests/' + encodeURIComponent(c.id),
    url: p => `https://atcoder.jp/contests/${encodeURIComponent(p.c)}/tasks/${encodeURIComponent(p.id)}`,
    label: p => /^(abc|arc|agc|awc)/.test(p.c) ? p.c.toUpperCase() + ' ' + p.i : p.c + ' ' + p.i,
    search: 'Name or number, e.g. abc138 d', hasTags: false, hasOdds: false,
    valueHead: 'Difficulty', value: p => p.d == null ? '<span class="dim">none</span>' : `<span class="${acClass(M.grade.shown(p.d))}">${M.grade.shown(p.d)}</span>`,
    shortName(n, c) {
      const m = /^(abc|arc|agc|awc|ahc)(\d+)$/.exec(c.id);
      return m ? m[1].toUpperCase() + m[2] : n.replace(/\s*[（(]?過去問[)）]?/, '');
    },
    rows() {
      const D = S.data.at, own = new Map();
      const put = (c, x) => { if (!own.has(c)) own.set(c, []); own.get(c).push(x); };
      for (const p of D.problems) put(p.c, { p, i: p.i });
      for (const [c, i, id] of D.extra) put(c, { p: S.data.ac[id], i });
      return D.contests.filter(c => own.has(c.id)).map(c => ({ c, tab: family(c), slots: columns(own.get(c.id)) }));
    }
  };

  /* ================================================================ the engine */
  const ORDERS = [['new1', 'Newest first'], ['new-1', 'Oldest first'], ['hard1', 'Easiest first'], ['hard-1', 'Hardest first'], ['solves1', 'Most solved'], ['solves-1', 'Least solved'], ['name1', 'Name, A to Z'], ['name-1', 'Name, Z to A']];
  const WORD = { solved: 'Solved', tried: 'Tried', solving: 'Thinking', skipped: 'Skipped', '': '' };
  const statusCell = (p, st) => `<td class="st"><span>${thinkButton(p.key, p.n)}<span class="w">${WORD[st]}</span></span></td>`;

  function makePage(src) {
    const v = { view: 'table', tab: src.tabs[0][0], hideDone: false, showGrade: true, q: '', lo: 1, hi: 10, status: '', tag: '', tags: false, sort: 'new', dir: 1 };
    const saved = S.settings().prefs[src.page];
    if (saved && typeof saved === 'object') {
      if (['table', 'list', 'picks'].includes(saved.view)) v.view = saved.view;
      if (src.tabs.some(t => t[0] === saved.tab)) v.tab = saved.tab;
      for (const k of ['hideDone', 'showGrade', 'tags']) if (typeof saved[k] === 'boolean') v[k] = saved[k];
    }
    const remember = () => { const { view, tab, hideDone, showGrade, tags } = v; S.settings().prefs[src.page] = { view, tab, hideDone, showGrade, tags }; S.save(); };
    const problems = () => src.set().problems;
    const handle = () => S.settings().me[src.handle];
    let root, shown = 40, picked = '', observer, stamp = null, typing;

    function ladder() {
      const total = Array(11).fill(0);
      for (const p of problems()) if (p.grade) total[p.grade.tier]++;
      const has = !!handle() && !!S.me(), mine = tierCounts(has ? S.me() : null, src.set());
      return '<div class="ladder" role="group" aria-label="Filter by hardness">' + M.grade.TIERS.map(t => {
        const on = v.view === 'list' && v.lo === t.n && v.hi === t.n;
        return `<button type="button" class="step t${t.n}${on ? ' on' : ''}" data-tier="${t.n}" aria-pressed="${on}" title="Show only ${t.name} problems">
          <b>${t.n}</b><span>${t.name}</span>
          <small>${has ? `${num(mine[t.n])} / ` : ''}${num(total[t.n])}</small>
          <i class="fill"><i style="width:${total[t.n] ? (100 * mine[t.n] / total[t.n]).toFixed(1) : 0}%"></i></i>
        </button>`;
      }).join('') + '</div>';
    }

    let rowCache = null, rowStamp = null;
    const allRows = () => { if (rowStamp !== problems()) { rowCache = src.rows(); rowStamp = problems(); } return rowCache; };
    function rowsFor(tab) {
      return allRows().filter(r => r.tab === tab).sort((a, b) => b.c.t - a.c.t || byIndex(String(b.c.id), String(a.c.id)));
    }

    function box({ p, i, from }, showIndex) {
      const st = S.status(p.key), who = S.friendsWho(p.key);
      const tag = from ? `<span class="from" title="${src.fromTip}">${esc(from)} ${esc(i)}</span>` : showIndex ? `<span class="sub">${esc(i)}</span>` : '';
      return `<div class="pc ${st}">
        ${ext(src.url(p), esc(p.n), 'pn')}
        <div class="pm">${v.showGrade ? chip(p.grade) : ''}${tag}${who.length ? `<span class="who" title="Solved by ${esc(who.join(', '))}">${who.length === 1 ? esc(who[0]) : who.length + ' friends'}</span>` : ''}${thinkButton(p.key, p.n)}</div>
      </div>`;
    }

    function table() {
      let rows = rowsFor(v.tab);
      if (v.hideDone) rows = rows.filter(r => ![...r.slots.values()].flat().every(x => S.status(x.p.key) === 'solved'));
      if (!rows.length) return { html: '<div class="empty"><h2>Every contest here is complete</h2><p>Turn off “Hide completed” to see them again.</p></div>', total: 0 };
      const letter = L => /^[A-Z]$/.test(L), cols = new Map();
      rows.forEach(r => r.slots.forEach((_, L) => letter(L) && cols.set(L, (cols.get(L) || 0) + 1)));
      // A handful of oversized contests should not stretch the table: their tail shares the last column.
      const common = [...cols].filter(([, n]) => n >= Math.max(1, rows.length * 0.04)).map(x => x[0]).sort();
      const heads = common.length ? common : ['A', 'B', 'C', 'D', 'E', 'F'], end = heads[heads.length - 1];
      const body = rows.slice(0, shown).map(r => {
        const keys = [...r.slots.keys()];
        // Contests numbered 001, 002… or far longer than the rest are laid out as one flowing cell.
        const flat = keys.some(L => !letter(L)) || keys.filter(L => L > end).length > 3;
        const cells = flat
          ? `<td colspan="${heads.length}"><div class="flow">${[...r.slots.values()].flat().map(x => box(x, true)).join('')}</div></td>`
          : heads.map(L => {
            const list = keys.filter(k => L === end ? k >= L : k === L).flatMap(k => r.slots.get(k));
            return list.length ? `<td>${list.map(x => box(x, list.length > 1 || x.i !== L)).join('')}</td>` : '<td class="nil"></td>';
          }).join('');
        return `<tr><th scope="row">${ext(src.contestUrl(r.c), esc(src.shortName(r.c.n, r.c)))}<small>${r.c.t > 0 ? date(r.c.t) : ''}</small></th>${cells}</tr>`;
      }).join('');
      return {
        total: rows.length,
        html: `<div class="scroll" tabindex="0" role="region" aria-label="Contests and problems"><table class="grid" style="min-width:${130 + heads.length * 124}px"><thead><tr><th scope="col">Contest</th>${heads.map(h => `<th scope="col">${h}${h === end && [...cols.keys()].some(k => k > end) ? '+' : ''}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`
      };
    }

    const time = p => { const c = src.set().contest.get(p.c); return c ? c.t : 0; };
    function filtered() {
      const q = v.q.trim().toLowerCase(), code = q.replace(/\s/g, ''), full = v.lo === 1 && v.hi === 10;
      const list = problems().filter(p => {
        if (p.grade ? p.grade.tier < v.lo || p.grade.tier > v.hi : !full) return false;
        if (v.tag && !p.g.includes(v.tag)) return false;
        if (q && !(p.n.toLowerCase().includes(q) || (p.c + p.i).toLowerCase().startsWith(code))) return false;
        if (v.status) {
          const s = S.status(p.key);
          if (v.status === 'todo' ? s === 'solved' : v.status === 'solving' ? !S.isThinking(p.key) : v.status === 'friends' ? s === 'solved' || !S.friendsWho(p.key).length : v.status === 'tried' ? !(s === 'tried' || (s === 'solving' && S.me() && S.me().tried[p.key])) : s !== v.status) return false;
        }
        return true;
      });
      const by = { new: p => -time(p), hard: p => p.grade ? p.grade.level : 1e9 * v.dir, solves: p => -p.s }[v.sort];
      if (v.sort === 'name') list.sort((a, b) => a.n.localeCompare(b.n) * v.dir);
      else list.sort((a, b) => (by(a) - by(b)) * v.dir || time(b) - time(a) || (v.sort === 'new' ? byIndex(b.i, a.i) : 0));
      return list;
    }

    function list() {
      const items = filtered(), me = S.me(), rating = src.hasOdds && me && me.info && me.info.rating, friends = S.settings().friends.length;
      if (!items.length) return { html: '<div class="empty"><h2>No problems match</h2><p>Widen the hardness range or clear a filter.</p><button type="button" class="btn" data-p="clear">Clear filters</button></div>', total: 0 };
      const th = (k, label, cls) => `<th scope="col"${cls ? ` class="${cls}"` : ''} aria-sort="${v.sort === k ? (v.dir > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-sort="${k}">${label}${v.sort === k ? (v.dir > 0 ? ' ↓' : ' ↑') : ''}</button></th>`;
      const row = p => {
        const st = S.status(p.key), who = S.friendsWho(p.key);
        return `<tr class="${st}${p.key === picked ? ' picked' : ''}">
          ${statusCell(p, st)}
          <td class="nm">${ext(src.url(p), `<span class="pid">${esc(src.label(p))}</span> ${esc(p.n)}`)}${v.tags && p.g.length ? `<small>${esc(p.g.join(', '))}</small>` : ''}</td>
          <td>${chip(p.grade)}</td>
          <td class="n">${src.value(p)}</td>
          ${rating ? `<td class="n">${p.grade ? Math.round(100 * M.grade.odds(rating, p.grade.level)) + '%' : ''}</td>` : ''}
          <td class="n">${p.s == null ? '<span class="dim">n/a</span>' : num(p.s)}</td>
          ${friends ? `<td class="fr">${esc(who.slice(0, 3).join(', '))}${who.length > 3 ? ` +${who.length - 3}` : ''}</td>` : ''}
        </tr>`;
      };
      const pick = picked && items.find(p => p.key === picked);
      const rows = (pick ? [pick, ...items.filter(p => p !== pick)] : items).slice(0, shown * 2);
      return {
        total: Math.ceil(items.length / 2), count: items.length,
        html: `<div class="scroll" tabindex="0" role="region" aria-label="Problem list"><table class="list"><thead><tr>
          <th scope="col">Status</th>${th('name', 'Problem')}${th('hard', 'Hardness')}<th scope="col" class="n">${src.valueHead}</th>
          ${rating ? '<th scope="col" class="n" title="Chance to solve it in a contest at your current rating">Your odds</th>' : ''}
          ${th('solves', 'Solved by', 'n')}${friends ? '<th scope="col">Friends</th>' : ''}
        </tr></thead><tbody>${rows.map(row).join('')}</tbody></table></div>`
      };
    }

    /* Recommendations stay put while the page is open: a problem you solve turns green instead of vanishing. */
    let recs = null, recsFor = '', recsSeen = new Set();
    function picks() {
      const mine = S.settings().me, u = S.me(), st = S.data.state[S.uid(mine)] || {};
      const box = (h, p) => ({ total: 0, html: `<div class="empty"><h2>${h}</h2><p>${p}</p>${mine.cf || mine.ac ? '' : '<button type="button" class="btn" data-act="settings">Add my handle</button>'}</div>` });
      if (!mine.cf && !mine.ac) return box('Add your handle to get recommendations', 'Problems are picked from what you have solved, and what you solve during contests counts most.');
      if (!u || (mine.cf && !S.data.ready) || (mine.cf && !u.arena && !st.error)) return st.error ? box('Your solves could not be read', esc(st.error) + '.') : box('Reading your solves…', 'Recommendations appear as soon as your submissions are in.');
      // Solves only count once their site's problem list is in, so pick again when that changes.
      const key = [S.uid(mine), mine.ac, S.data.ready, S.data.at.ready, !!u.arena, !!u.acInfo && !u.acInfo.busy].join();
      if (key !== recsFor) { recs = null; recsFor = key; recsSeen = new Set(); }
      if (!recs) {
        const from = { page: src.page, set: src.set, rows: allRows, shortName: src.shortName };
        recs = M.recommend(from, u, recsSeen);
        if (recs.groups.length < 2 && recsSeen.size) { recsSeen = new Set(); recs = M.recommend(from, u, recsSeen); }
        for (const g of recs.groups) for (const x of g.items) recsSeen.add(x.k);
      }
      const row = ({ k, why }) => {
        const p = src.set().byKey.get(k), s = S.status(k);
        return p ? `<tr class="${s}">${statusCell(p, s)}<td class="nm">${ext(src.url(p), `<span class="pid">${esc(src.label(p))}</span> ${esc(p.n)}`)}<small>${esc(why)}</small></td><td>${chip(p.grade)}</td><td class="n">${src.value(p)}</td></tr>` : '';
      };
      const basis = recs.total ? `Based on ${M.ui.plural(recs.live, 'contest solve')} and ${num(recs.total - recs.live)} in practice` : 'You have no solves yet, so these are problems to start with';
      const missing = mine[src.handle] ? '' : ` Add your ${src.title} handle in <button type="button" class="link" data-act="settings">Settings</button> so problems you have already solved there are left out.`;
      return {
        total: 0,
        html: `<div class="count"><span>${basis}.${recs.total ? ` Your level is about ${chip(M.grade.make(recs.level), `About ${recs.level} in rating points`)}.` : ''}${missing}</span><button type="button" class="btn quiet" data-p="again">Show different ones</button></div>
          ${recs.groups.map(g => `<section class="picks"><h2>${g.title}</h2><div class="scroll"><table class="list"><thead><tr><th scope="col">Status</th><th scope="col">Problem</th><th scope="col">Hardness</th><th scope="col" class="n">${src.valueHead}</th></tr></thead><tbody>${g.items.map(row).join('')}</tbody></table></div></section>`).join('') || '<div class="empty"><h2>Nothing left to recommend</h2><p>You have solved everything here near your level.</p></div>'}`
      };
    }

    const check = (k, label) => `<label class="check"><input type="checkbox" data-pref="${k}"${v[k] ? ' checked' : ''}> ${label}</label>`;
    const opts = (list, cur) => list.map(([k, l]) => `<option value="${esc(k)}"${String(k) === String(cur) ? ' selected' : ''}>${esc(l)}</option>`).join('');
    function controls() {
      const sw = `<div class="seg" role="group" aria-label="View">${[['table', 'Contests'], ['list', 'List'], ['picks', 'Recommended']].map(([k, l]) => `<button type="button" data-view="${k}" aria-pressed="${v.view === k}">${l}</button>`).join('')}</div>`;
      if (v.view === 'picks') return `<div class="bar">${sw}</div>`;
      if (v.view === 'table') {
        return `<div class="bar">${sw}<div class="tabs" role="group" aria-label="Contest type">${src.tabs.map(([k, l]) => `<button type="button" data-tab="${k}" aria-pressed="${v.tab === k}">${l}</button>`).join('')}</div>
          <div class="push">${check('showGrade', 'Show hardness')}${check('hideDone', 'Hide completed')}</div></div>`;
      }
      const tiers = M.grade.TIERS.map(t => [t.n, `${t.n} ${t.name}`]);
      const tags = src.hasTags ? [...new Set(problems().flatMap(p => p.g))].filter(t => t[0] !== '*').sort() : [];
      return `<div class="bar">${sw}
        <input type="search" id="q" placeholder="${src.search}" aria-label="Search problems" value="${esc(v.q)}">
        <span class="range"><select data-f="lo" aria-label="Lowest hardness">${opts(tiers, v.lo)}</select> to <select data-f="hi" aria-label="Highest hardness">${opts(tiers, v.hi)}</select></span>
        <select data-f="status" aria-label="Status">${opts([['', 'Any status'], ['todo', 'Not solved'], ['solving', 'Thinking'], ['tried', 'Tried, not solved'], ['solved', 'Solved'], ['friends', 'Friends solved, I have not']], v.status)}</select>
        ${src.hasTags ? `<select data-f="tag" aria-label="Tag">${opts([['', 'Any tag'], ...tags.map(t => [t, t])], v.tag)}</select>` : ''}
        <select data-f="order" aria-label="Sort by">${opts(ORDERS, v.sort + v.dir)}</select>
        ${src.hasTags ? check('tags', 'Show tags') : ''}</div>`;
    }

    function summary() {
      const h = handle();
      if (!h) {
        return `<form class="hello" data-form="me" data-judge="${src.handle}"><label for="me-h">Enter your ${src.title} handle to mark what you have solved.</label>
          <span><input id="me-h" name="handle" placeholder="${src.title} handle" autocomplete="off" spellcheck="false" required><button class="btn">Track my solves</button></span></form>`;
      }
      const st = S.data.state[S.uid(S.settings().me)] || {}, u = S.me();
      if (st.error && (!st.judge || st.judge === src.handle)) return `<p class="note warn">Could not sync ${esc(h)}: ${esc(st.error)}. <button type="button" class="link" data-act="sync-me">Try again</button></p>`;
      if (!u) return `<p class="note">Reading ${esc(h)}'s submissions…</p>`;
      const n = Object.keys(u.solved).filter(k => src.set().byKey.has(k)).length;
      const site = M.ui.sites(S.settings().me, u).find(x => x.site === src.title), rate = site && site.known ? `Your rating: ${M.ui.ratingText(site)}. ` : '';
      return `<p class="note"><b>${num(n)}</b> of ${num(problems().length)} solved. ${rate}${st.busy ? 'Syncing…' : `Synced ${ago(u.syncedAt / 1000)}. <button type="button" class="link" data-act="sync-me">Sync now</button>`}</p>`;
    }

    function paintBody() {
      const el = root.querySelector('#pbody');
      if (!el) return;
      const wrap = el.querySelector('.scroll'), x = wrap ? wrap.scrollLeft : 0;
      const out = v.view === 'table' ? table() : v.view === 'picks' ? picks() : list();
      el.innerHTML = (out.count != null ? `<div class="count"><span>${M.ui.plural(out.count, 'problem')}</span><button type="button" class="btn quiet" data-p="pick">Pick one for me</button></div>` : '') + out.html + (out.total > shown ? '<div class="more" aria-hidden="true">Loading more…</div>' : '');
      if (x) { const w = el.querySelector('.scroll'); if (w) w.scrollLeft = x; }
      if (observer) observer.disconnect();
      const more = el.querySelector('.more');
      if (more) {
        observer = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { shown += 40; paintBody(); } }, { rootMargin: '1200px' });
        observer.observe(more);
      }
    }
    function paintTop() {
      root.querySelector('#psum').innerHTML = summary();
      root.querySelector('#pladder').innerHTML = ladder();
    }
    function paintAll() {
      if (!src.ready()) { root.innerHTML = `<h1>${src.title}</h1>${src.notice()}`; stamp = null; return; }
      root.innerHTML = `<div class="head"><h1>${src.title}</h1><div id="psum"></div></div><div id="pnote">${src.notice()}</div><div id="pladder"></div><div id="pcontrols">${controls()}</div><div id="pbody"></div>`;
      stamp = problems();
      paintTop(); paintBody();
    }
    function change() {
      shown = 40; remember();
      root.querySelector('#pcontrols').innerHTML = controls();
      paintTop(); paintBody();
    }
    const refocus = sel => { const e = root.querySelector(sel); if (e) e.focus(); };

    M.pages[src.page] = {
      title: src.title,
      mount(el) { root = el; shown = 40; picked = ''; paintAll(); },
      update() {
        if (stamp !== problems() || !root.querySelector('#pbody')) return paintAll();
        root.querySelector('#pnote').innerHTML = src.notice();
        // Do not redraw the handle form under someone who is typing in it.
        if (root.querySelector('#psum input:focus')) return;
        paintTop(); paintBody();
      },
      leave() { if (observer) observer.disconnect(); clearTimeout(typing); },
      click(t) {
        const b = t.closest('button');
        if (!b) return;
        const d = b.dataset;
        if (d.view) { v.view = d.view; change(); refocus(`[data-view="${d.view}"]`); }
        else if (d.tab) { v.tab = d.tab; change(); refocus(`[data-tab="${d.tab}"]`); }
        else if (d.tier) {
          const n = +d.tier, off = v.view === 'list' && v.lo === n && v.hi === n;
          v.view = 'list'; v.lo = off ? 1 : n; v.hi = off ? 10 : n; change(); refocus(`[data-tier="${n}"]`);
        } else if (d.sort) { if (v.sort === d.sort) v.dir = -v.dir; else { v.sort = d.sort; v.dir = 1; } change(); refocus(`[data-sort="${d.sort}"]`); }
        else if (d.p === 'clear') { Object.assign(v, { q: '', lo: 1, hi: 10, status: '', tag: '' }); change(); }
        else if (d.p === 'again') { recs = null; paintBody(); refocus('[data-p="again"]'); }
        else if (d.p === 'pick') {
          const pool = filtered().filter(p => S.status(p.key) !== 'solved');
          if (!pool.length) return M.ui.toast('Nothing left to pick with these filters.');
          picked = pool[Math.floor(Math.random() * pool.length)].key; shown = 40; paintBody();
          M.ui.toast('Your pick is at the top of the list.');
        }
      },
      input(t) {
        if (t.id === 'q') { clearTimeout(typing); typing = setTimeout(() => { v.q = t.value; shown = 40; paintBody(); }, 150); }
      },
      changeEv(t) {
        if (t.dataset.pref) { v[t.dataset.pref] = t.checked; remember(); paintBody(); }
        else if (t.dataset.f) {
          const f = t.dataset.f;
          if (f === 'order') { const m = t.value.match(/^([a-z]+)(-?1)$/); v.sort = m[1]; v.dir = +m[2]; }
          else v[f] = f === 'lo' || f === 'hi' ? +t.value : t.value;
          if (v.lo > v.hi) { if (f === 'lo') v.hi = v.lo; else v.lo = v.hi; }
          change(); refocus(`[data-f="${f}"]`);
        }
      }
    };
  }

  makePage(codeforces);
  makePage(atcoder);
})();
