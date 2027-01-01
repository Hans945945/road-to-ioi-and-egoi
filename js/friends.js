/* Friends overview, activity feed, and a page per friend. */
window.M = window.M || {};

(function () {
  const { esc, num, plural, ago, ext, chip, problem, problemLine, nameClass, sites, ratingText, verdict, tierCounts } = M.ui;
  const S = M.store, DAY = 86400;
  M.pages = M.pages || {};

  const nameOf = S.nameOf;
  const handle = (p, link = true) => {
    const cls = nameClass(p, S.user(p)), n = esc(nameOf(p));
    return link ? `<a class="handle ${cls}" title="${n}" href="#/friends/${encodeURIComponent(S.uid(p))}">${n}</a>` : `<span class="handle ${cls}">${n}</span>`;
  };
  function avatar(p) {
    const u = S.user(p), src = u && u.info && /^https:\/\//.test(u.info.photo) ? u.info.photo : '';
    const on = u && u.info && Date.now() / 1000 - u.info.seen < 600;
    return `<span class="ava${on ? ' on' : ''}"${on ? ' title="Online on Codeforces"' : ''}>${src ? `<img src="${esc(src)}" alt="" data-i="${esc(initial(p))}" loading="lazy" referrerpolicy="no-referrer">` : esc(initial(p))}</span>`;
  }
  const initial = p => [...nameOf(p)][0].toUpperCase();
  // One line per site: its rating, and the handle where that is not already the name shown.
  const ratings = p => sites(p, S.user(p)).map(x => `<span class="site">${x.site} ${ratingText(x)}${x.handle.toLowerCase() === nameOf(p).toLowerCase() ? '' : ` <i>${esc(x.handle)}</i>`}</span>`).join('');
  const editButton = (p, text, cls = 'link') => `<button type="button" class="${cls}" data-act="edit-friend" data-id="${esc(S.uid(p))}">${text}</button>`;
  // The person's own submissions on AtCoder, in the contest they last sent something to. Only a link: AtCoder asks programs not to read these pages.
  function acLink(p, text) {
    const u = S.user(p), r = u && p.ac && u.recent.find(x => x.k.startsWith('ac:'));
    if (!r) return '';
    const c = r.c || problem(r.k).url.split('/')[4];
    return `<a href="https://atcoder.jp/contests/${encodeURIComponent(c)}/submissions?f.User=${encodeURIComponent(p.ac)}" target="_blank" rel="noopener" title="${esc(nameOf(p))}: submissions in ${esc(c.toUpperCase())}">${text}</a>`;
  }
  const PENCIL = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M2.5 13.5l.7-3L11 2.7l2.3 2.3-7.8 7.8z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  const solvedSince = (u, sec) => { let n = 0; for (const k in u.solved) if (u.solved[k] >= sec) n++; return n; };

  // Problems accepted per day over the last seven days, oldest first. Solving an old one again counts.
  function week(u) {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const days = Array(7).fill(0), base = start.getTime() / 1000;
    const seen = new Set();
    for (const r of u.recent) {
      const d = 6 + Math.floor((r.t - base) / DAY);
      if (d < 0) break;
      if (r.v === 'OK' && !seen.has(r.k)) { seen.add(r.k); days[Math.min(d, 6)]++; }
    }
    const max = Math.max(4, ...days), n = days.reduce((a, b) => a + b, 0);
    const label = i => new Date((base - (6 - i) * DAY) * 1000).toLocaleDateString('en-US', { weekday: 'short' });
    return `<span class="week"><b>${n}</b><span class="bars" role="img" aria-label="${days.map((x, i) => `${label(i)} ${x}`).join(', ')}">${days.map((x, i) => `<i style="height:${x ? Math.max(3, 22 * x / max) : 1}px" title="${label(i)}: ${x} solved"></i>`).join('')}</span></span>`;
  }

  function liveContest(u) {
    const r = u.recent[0], c = r && r.live && S.data.contest.get(r.c);
    return c && Date.now() / 1000 < c.t + c.d ? c : null;
  }
  function working(u) {
    const live = liveContest(u);
    if (live) return `<span class="live">In contest</span> ${ext('https://codeforces.com/contest/' + live.id, esc(live.n))}`;
    const w = S.workingOn(u)[0];
    if (!w) return '<span class="dim">Nothing open this week</span>';
    return `${problemLine(w.k, w.n)}<small>${plural(w.tries, 'try', 'tries')}, last ${ago(w.t)}: ${esc(verdict(w))}</small>`;
  }
  function latest(u) {
    const r = u.recent.find(x => x.v === 'OK');
    return r ? `${problemLine(r.k, r.n)}<small>${ago(r.t)}</small>` : '<span class="dim">No recent solve</span>';
  }

  function row(p, mine) {
    const u = S.user(p), st = S.data.state[S.uid(p)] || {};
    const who = `<td class="person">${avatar(p)}<div>${handle(p)}${mine ? ' <em>you</em>' : ''}<small>${ratings(p)}${mine || (p.cf && p.ac) ? '' : `<span class="site">${editButton(p, p.cf ? 'Add AtCoder handle' : 'Add Codeforces handle')}</span>`}${!mine && acLink(p, '') ? `<span class="site">${acLink(p, 'View on AtCoder')}</span>` : ''}${st.busy ? '<span class="site">Syncing…</span>' : ''}</small></div></td>`;
    const act = mine ? '<td></td>' : `<td class="act"><button type="button" class="ghost" data-act="edit-friend" data-id="${esc(S.uid(p))}" aria-label="Edit ${esc(nameOf(p))}" title="Edit name and handles">${PENCIL}</button><button type="button" class="ghost" data-remove="${esc(S.uid(p))}" aria-label="Remove ${esc(nameOf(p))}" title="Remove"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.8"/></svg></button></td>`;
    if (!u) return `<tr>${who}<td colspan="3">${st.error ? `<span class="err">${esc(st.error)}.</span>` : '<span class="dim">Reading submissions…</span>'}</td>${act}</tr>`;
    return `<tr>${who}<td data-l="Working on">${working(u)}</td><td data-l="Last solved">${latest(u)}</td><td data-l="Last 7 days">${week(u)}${st.error ? `<small class="err">${esc(st.error)}</small>` : ''}</td>${act}</tr>`;
  }

  let feedMode = 'all', feedShown = 40;
  function feed() {
    const all = [], my = S.settings().me, isMe = p => (my.cf || my.ac) && S.uid(p) === S.uid(my);
    // Yours are listed with your friends'. A friend entry for your own account counts once.
    for (const p of [my, ...S.settings().friends.filter(f => !isMe(f))]) {
      if (!p.cf && !p.ac) continue;
      const u = S.user(p);
      if (!u) continue;
      const seen = new Set();
      // One line per person and problem: the solve if there is one, otherwise the latest attempt.
      for (const r of u.recent) if (r.v === 'OK' && !seen.has(r.k)) { seen.add(r.k); all.push({ p, r, ok: true }); }
      for (const r of u.recent) if (r.v !== 'OK' && !seen.has(r.k) && !u.solved[r.k]) { seen.add(r.k); all.push({ p, r, ok: false }); }
    }
    const list = all.filter(x => feedMode === 'all' || x.ok === (feedMode === 'solved')).sort((a, b) => b.r.t - a.r.t);
    if (!list.length) return '<p class="dim">No activity to show yet.</p>';
    let day = '';
    const out = list.slice(0, feedShown).map(({ p, r, ok }) => {
      const d = new Date(r.t * 1000).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
      const h = d !== day ? `<h3>${d}</h3>` : ''; day = d;
      const mine = isMe(p) ? '' : S.status(r.k);
      return `${h}<div class="ev"><span class="mk ${ok ? 'ok' : 'no'}">${ok ? 'Solved' : 'Tried'}</span><span class="by">${handle(p)}${isMe(p) ? ' <em>you</em>' : ''}</span>${problemLine(r.k, r.n)}<span class="rest">${!ok ? esc(verdict(r)) + ', ' : ''}${ago(r.t)}${mine === 'solved' ? ', you solved it too' : ''}</span></div>`;
    }).join('');
    return out + (list.length > feedShown ? '<button type="button" class="btn quiet" data-feedmore>Show more</button>' : '');
  }

  let root, timer;
  const addForm = `<form class="add" data-form="friend"><div><label for="f-name">Name <span class="dim">(optional)</span></label><input id="f-name" name="name_" maxlength="30" autocomplete="off" spellcheck="false"></div><div><label for="f-cf">Codeforces handle</label><input id="f-cf" name="cf" autocomplete="off" spellcheck="false"></div>
    <div><label for="f-ac">AtCoder handle</label><input id="f-ac" name="ac" autocomplete="off" spellcheck="false"></div><button class="btn">Add friend</button></form>`;

  function paint() {
    const s = S.settings(), box = root.querySelector('#fbody');
    const invite = s.friends.length ? '' : '<div class="empty"><h2>Add a friend to see what they are solving</h2><p>Submissions on Codeforces and AtCoder are public, so your friends do not need an account here. You will see the problem they are working on, what they solved last, and which problems they have done that you have not.</p></div>';
    if (invite && !s.me.cf && !s.me.ac) { box.innerHTML = invite; return; }
    const people = [...s.friends].sort((a, b) => { const t = p => { const u = S.user(p); return u && u.recent[0] ? u.recent[0].t : 0; }; return t(b) - t(a); });
    box.innerHTML = `${invite}<div class="scroll plain"><table class="people"><thead><tr><th scope="col">${invite ? 'You' : 'Friend'}</th><th scope="col">Working on</th><th scope="col">Last solved</th><th scope="col">Solved, last 7 days</th><th scope="col"><span class="sr">Edit or remove</span></th></tr></thead>
      <tbody>${people.map(p => row(p)).join('')}${s.me.cf || s.me.ac ? row(s.me, true) : ''}</tbody></table></div>
      <section class="feed"><div class="bar"><h2>Activity</h2><div class="seg" role="group" aria-label="Activity filter">${[['all', 'All'], ['solved', 'Solved'], ['tried', 'Still trying']].map(([k, l]) => `<button type="button" data-feed="${k}" aria-pressed="${feedMode === k}">${l}</button>`).join('')}</div></div>${feed()}</section>`;
  }

  // Keep the page current while it is open and visible.
  const startPolling = () => { stopPolling(); timer = setInterval(() => { if (!document.hidden) { S.syncStale(90e3); M.refresh(); } }, 30e3); };
  const stopPolling = () => clearInterval(timer);

  M.pages.friends = {
    title: 'Friends',
    mount(el) {
      root = el; feedShown = 40;
      el.innerHTML = `<div class="head"><h1>Friends</h1>${addForm}</div><div id="fbody"></div>`;
      paint(); S.syncStale(90e3); startPolling();
    },
    update: () => paint(),
    leave: stopPolling,
    click(t) {
      const b = t.closest('button');
      if (!b) return;
      if (b.dataset.feed) { feedMode = b.dataset.feed; feedShown = 40; paint(); root.querySelector(`[data-feed="${feedMode}"]`).focus(); }
      else if ('feedmore' in b.dataset) { feedShown += 40; paint(); }
      else if (b.dataset.remove) {
        const h = b.dataset.remove, s = S.settings(), i = s.friends.findIndex(f => S.uid(f) === h);
        if (i < 0) return;
        const name = nameOf(s.friends[i]);
        s.friends.splice(i, 1); S.save(); S.forget(h); paint(); M.ui.toast(`Removed ${name}. Add the handle again to bring them back.`);
      }
    }
  };

  /* ---------- one friend ---------- */
  let fr, who, gapShown = 25;
  function paintOne() {
    const p = S.people().find(x => S.uid(x) === S.uid(who));
    if (!p) { fr.innerHTML = `<p class="crumb"><a href="#/friends">Friends</a></p><div class="empty"><h2>${esc(who)} is not in your friends list</h2><p>Add the handle on the Friends page first.</p><a class="btn" href="#/friends">Go to Friends</a></div>`; return; }
    const my = S.settings().me, u = S.user(p), me = S.me(), mine = (my.cf || my.ac) && S.uid(my) === S.uid(p), st = S.data.state[S.uid(p)] || {};
    if (!u || (p.cf && !S.data.ready)) { fr.innerHTML = `<p class="crumb"><a href="#/friends">Friends</a></p><h1>${esc(nameOf(p))}</h1><p class="note">${st.error ? esc(st.error) + '.' : 'Reading submissions…'}</p>`; return; }
    const both = x => { const a = tierCounts(x), b = tierCounts(x, S.data.at); return a.map((n, i) => n + b[i]); };
    const T = both(u), Y = both(me), max = Math.max(1, ...T, ...(mine ? [] : Y)), compare = me && !mine;
    const total = Object.keys(u.solved).length, wk = S.workingOn(u, 30).slice(0, 8), month = solvedSince(u, Date.now() / 1000 - 30 * DAY);
    const solved = Object.entries(u.solved).sort((a, b) => b[1] - a[1]).slice(0, 15), names = Object.fromEntries(u.recent.map(r => [r.k, r.n]));
    const item = (k, t, extra) => `<li>${problemLine(k, names[k])}<small>${extra || ''}${ago(t)}</small></li>`;
    let gap = [];
    if (compare) {
      const level = me.info.rating || (me.acInfo && me.acInfo.rating ? M.grade.atcoder(me.acInfo.rating).level : 1200);
      // Only judges you have a handle for: elsewhere we cannot tell what you have solved.
      gap = Object.keys(u.solved).filter(k => my[k.slice(0, 2)] && S.status(k) !== 'solved').map(k => S.data.byKey.get(k) || S.data.at.byKey.get(k)).filter(x => x && x.grade)
        .sort((a, b) => Math.abs(a.grade.level - level - 100) - Math.abs(b.grade.level - level - 100));
    }
    fr.innerHTML = `<p class="crumb"><a href="#/friends">Friends</a></p>
      <div class="profile">${avatar(p)}<div><h1>${handle(p, false)}</h1>${sites(p, u).map(x => `<p>${x.site} ${ext(x.url, esc(x.handle))}${ratingText(x) ? ', ' + ratingText(x) : ''}${x.best ? `, best ${x.best}` : ''}${x.site === 'AtCoder' && acLink(p, '') ? ', ' + acLink(p, 'latest submissions') : ''}</p>`).join('')}
        <p>${num(total)} solved, ${num(month)} new in the last 30 days.${mine ? '' : ' ' + editButton(p, 'Edit name and handles')}</p></div></div>
      ${st.error ? `<p class="note warn">${esc(st.error)}.</p>` : ''}
      <section><h2>Solved by hardness</h2>${compare ? `<p class="key"><span><i class="k1"></i>${esc(nameOf(p))}</span><span><i class="k2"></i>You</span></p>` : ''}
        <div class="cmp">${M.grade.TIERS.map(t => `<div class="cr"><span class="t${t.n} lab"><b>${t.n}</b> ${t.name}</span><div>
          <span class="cb"><i style="width:${88 * T[t.n] / max}%"></i>${num(T[t.n])}</span>${compare ? `<span class="cb you"><i style="width:${88 * Y[t.n] / max}%"></i>${num(Y[t.n])}</span>` : ''}</div></div>`).join('')}</div></section>
      <div class="cols"><section><h2>Working on</h2>${wk.length ? `<ul class="plist">${wk.map(r => item(r.k, r.t, `${plural(r.tries, 'try', 'tries')}, ${esc(verdict(r)).toLowerCase()}, `)).join('')}</ul>` : '<p class="dim">No open attempts in the last 30 days.</p>'}</section>
      <section><h2>Solved recently</h2>${solved.length ? `<ul class="plist">${solved.map(([k, t]) => item(k, t)).join('')}</ul>` : '<p class="dim">Nothing solved yet.</p>'}</section></div>
      ${compare ? `<section><h2>Solved by ${esc(nameOf(p))}, not by you</h2><p class="dim">${plural(gap.length, 'problem')}, closest to your level first.</p><ul class="plist two">${gap.slice(0, gapShown).map(x => `<li>${problemLine(x.key)}</li>`).join('')}</ul>${gap.length > gapShown ? '<button type="button" class="btn quiet" data-gap>Show more</button>' : ''}</section>`
        : mine ? '' : '<p class="note">Add your own handle to see which of these you have not solved. <button type="button" class="link" data-act="settings">Add my handle</button></p>'}`;
  }
  M.pages.friend = {
    title: 'Friend',
    mount(el, arg) { fr = el; who = arg; gapShown = 25; const p = S.people().find(x => S.uid(x) === S.uid(arg)); document.title = (p ? nameOf(p) : arg.replace(/^@/, '')) + ' · Road to IOI and EGOI'; paintOne(); S.syncStale(90e3); startPolling(); },
    update: paintOne, leave: stopPolling,
    click(t) { if (t.closest('[data-gap]')) { gapShown += 25; paintOne(); } }
  };
})();
