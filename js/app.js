/* Routing, the header, the settings dialog, and page-wide events. */
(function () {
  const S = M.store, { esc, toast } = M.ui, $ = s => document.querySelector(s);
  const app = $('#app'), dlg = $('#settings');
  let page = null;

  function route() {
    const [name, arg] = location.hash.replace(/^#\/?/, '').split('/').map(x => { try { return decodeURIComponent(x); } catch { return x; } });
    const key = name === 'friends' && arg ? 'friend' : name === 'learn' && arg ? 'topic' : M.pages[name] && !['friend', 'topic'].includes(name) ? name : 'problems';
    if (page && page.leave) page.leave();
    page = M.pages[key];
    document.title = page.title + ' · Road to IOI and EGOI';
    document.querySelectorAll('[data-nav]').forEach(a => {
      if (a.dataset.nav === { friend: 'friends', topic: 'learn' }[key] || a.dataset.nav === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    app.className = 'p-' + key;
    page.mount(app, arg);
    scrollTo(0, 0);
  }

  function header() {
    const me = S.settings().me.cf || S.settings().me.ac, u = S.me(), b = $('#account');
    b.innerHTML = me ? `<span class="handle ${u && u.info ? M.ui.nameClass(S.settings().me, u) : ''}">${esc(u && u.info ? u.info.handle : me)}</span>` : 'Add your handle';
    b.setAttribute('aria-label', me ? `Settings for ${me}` : 'Add your handle');
    const n = $('#think-n');   // missing while a browser still holds an older index.html
    if (n) n.textContent = S.thinking().length || '';
  }
  M.refresh = () => { header(); if (page) page.update(); };

  /* ---------- people ---------- */
  // Accept a pasted profile link as well as a bare handle.
  const tidy = s => (s || '').trim().replace(/^https?:\/\/[^/]+\/(?:profile|users)\//, '').replace(/[/?#].*$/, '').replace(/^@/, '');
  async function setMe(cf, ac) {
    const s = S.settings(), old = s.me, had = old.cf || old.ac, has = cf || ac;
    if (cf && !S.HANDLE.test(cf)) return 'That does not look like a Codeforces handle.';
    if (ac && !S.HANDLE.test(ac)) return 'That does not look like an AtCoder handle.';
    s.me = { cf, ac }; S.save();
    if (had && (!has || S.uid(old) !== S.uid(s.me)) && !s.friends.some(f => S.uid(f) === S.uid(old))) S.forget(old);
    if (has) S.syncUser(s.me);
    M.refresh();
    return '';
  }
  const same = (a, b) => !!a && !!b && a.toLowerCase() === b.toLowerCase();
  const clean = f => S.clean({ friends: [f] }).friends[0] || { cf: '', ac: '', name: '' };

  /* Save a new friend (f is null) or a change to one. Returns what is wrong, or ''.
   * If a handle already sits on another entry for the same person, the two are combined. */
  function saveFriend(f, { name, cf, ac }) {
    const s = S.settings();
    if (!cf && !ac) return 'Enter a Codeforces or an AtCoder handle.';
    if (cf && !S.HANDLE.test(cf)) return 'That does not look like a Codeforces handle.';
    if (ac && !S.HANDLE.test(ac)) return 'That does not look like an AtCoder handle.';
    if (same(cf, s.me.cf) || same(ac, s.me.ac)) return 'That is your own handle.';
    const twins = s.friends.filter(x => x !== f && (same(x.cf, cf) || same(x.ac, ac)));
    const other = twins.find(x => (x.cf && !same(x.cf, cf)) || (x.ac && !same(x.ac, ac)));
    if (other) return `${same(other.cf, cf) ? cf : ac} already belongs to ${S.nameOf(other)}.`;

    const before = [...s.friends], old = f && { ...f }, oldId = f && S.uid(f), next = clean({ name, cf, ac });
    if (!next.name) next.name = (twins.find(x => x.name) || {}).name || '';
    const p = Object.assign(f || {}, next), id = S.uid(p);
    s.friends = s.friends.filter(x => !twins.includes(x));
    if (!f) s.friends.push(p);
    S.save();
    for (const x of new Set([oldId, ...twins.map(x => S.uid(x))])) if (x && x !== id) S.forget(x);
    if (f && oldId !== id && location.hash === '#/friends/' + encodeURIComponent(oldId)) location.replace('#/friends/' + encodeURIComponent(id));
    if (twins.length) toast(`Combined two entries for ${S.nameOf(p)}.`);
    M.refresh();

    if (f && same(old.cf, p.cf) === !!(old.cf || p.cf) && same(old.ac, p.ac) === !!(old.ac || p.ac)) return '';   // only the name changed
    (async () => {
      await S.syncUser(p);
      // A sync that was already running may have started before the new handle was there.
      const u = S.user(p);
      if (s.friends.includes(p) && u && (u.acHandle || '') !== p.ac) await S.syncUser(p);
      const st = S.data.state[id];
      if (!st || st.error !== 'No such Codeforces handle' || !s.friends.includes(p) || S.uid(p) !== id || (old && same(old.cf, cf))) return;
      // Put things back as they were, rather than keep a handle that does not exist.
      s.friends = before; if (f) Object.assign(f, old);
      S.save(); S.forget(id);
      if (f && location.hash === '#/friends/' + encodeURIComponent(id)) location.replace('#/friends/' + encodeURIComponent(oldId));
      M.refresh(); toast(`There is no Codeforces user called ${cf}.`);
      for (const x of [f, ...twins]) if (x) S.syncUser(x);
    })();
    return '';
  }
  function addFriend(form) {
    const cf = tidy(form.cf.value), ac = tidy(form.ac.value), name = form.name_.value, s = S.settings();
    const known = s.friends.find(f => same(f.cf, cf) || same(f.ac, ac));
    if (known && !name.trim() && (!cf || same(known.cf, cf)) && (!ac || same(known.ac, ac))) return toast(`${S.nameOf(known)} is already in your list.`);
    const err = saveFriend(known || null, known ? { name: name.trim() ? name : known.name, cf: cf || known.cf, ac: ac || known.ac } : { name, cf, ac });
    if (err) return toast(err);
    form.reset(); form.name_.focus();
  }
  function openFriend(id) {
    const f = S.settings().friends.find(x => S.uid(x) === id);
    if (!f) return;
    dlg.innerHTML = `<form data-form="edit-friend" data-id="${esc(id)}" novalidate><h2 id="settings-title">Edit friend</h2>
      <label for="e-name">Name <span class="dim">(optional, only you see it)</span></label><input id="e-name" name="name_" maxlength="30" value="${esc(f.name)}" placeholder="${esc(f.cf || f.ac)}" autocomplete="off" spellcheck="false">
      <label for="e-cf">Codeforces handle</label><input id="e-cf" name="cf" value="${esc(f.cf)}" autocomplete="off" spellcheck="false">
      <label for="e-ac">AtCoder handle</label><input id="e-ac" name="ac" value="${esc(f.ac)}" autocomplete="off" spellcheck="false">
      <p class="err" id="s-err" role="alert"></p>
      <div class="row"><button class="btn">Save</button><button type="button" class="btn quiet" data-act="close">Cancel</button></div></form>`;
    dlg.showModal();
    const empty = !f.cf ? '#e-cf' : !f.ac ? '#e-ac' : '#e-name';
    $(empty).focus();
  }

  /* ---------- settings ---------- */
  function openSettings() {
    const s = S.settings();
    dlg.innerHTML = `<form data-form="settings" novalidate><h2 id="settings-title">Settings</h2>
      <label for="s-cf">Codeforces handle</label><input id="s-cf" name="cf" value="${esc(s.me.cf)}" autocomplete="off" spellcheck="false">
      <label for="s-ac">AtCoder handle <span class="dim">(marks what you solved on AtCoder)</span></label><input id="s-ac" name="ac" value="${esc(s.me.ac)}" autocomplete="off" spellcheck="false">
      <p class="err" id="s-err" role="alert"></p>
      <div class="row"><button class="btn">Save</button><button type="button" class="btn quiet" data-act="close">Cancel</button></div>
      <hr><p>Your friends list and progress are stored in this browser only. Export them to move to another device.</p>
      <div class="row"><button type="button" class="btn quiet" data-act="export">Export</button><label class="btn quiet file">Import<input type="file" accept="application/json,.json" id="s-import"></label></div></form>`;
    dlg.showModal();
  }
  function exportData() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(S.settings(), null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'road-to-ioi-and-egoi-backup.json' });
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function importData(file) {
    try {
      const raw = JSON.parse(await file.text());
      if (!raw || typeof raw !== 'object' || !raw.me || !Array.isArray(raw.friends)) throw 0;
      S.replace(raw); applyTheme(); dlg.close(); route(); header(); S.syncStale(0);
      toast('Imported your friends and progress.');
    } catch { $('#s-err').textContent = 'That file is not a backup from this site.'; }
  }
  function applyTheme() { const t = S.settings().theme; if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; }

  /* ---------- events ---------- */
  // Save a mark, redraw, and put the keyboard back on the control that was used.
  function setMark(key, value, control) {
    S.mark(key, value);
    control.blur();   // pages do not redraw under a menu in use
    M.refresh();
    const again = app.querySelector(`[data-${control.dataset.mark ? 'mark' : 'key'}="${CSS.escape(key)}"]`);
    if (again) again.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-act]');
    if (a) {
      const act = a.dataset.act;
      if (act === 'settings') openSettings();
      else if (act === 'think') {
        const on = !S.isThinking(a.dataset.key);
        setMark(a.dataset.key, on ? 'solving' : '', a);
        toast(on ? 'Added to Thinking. Find it from the menu at the top.' : 'Removed from Thinking.');
      }
      else if (act === 'edit-friend') openFriend(a.dataset.id);
      else if (act === 'close') dlg.close();
      else if (act === 'export') exportData();
      else if (act === 'retry') { S.data.error = ''; M.refresh(); S.retry(); }
      else if (act === 'retry-ac') { S.data.at.error = ''; toast('Trying AtCoder Problems again…'); S.retryAc(); M.refresh(); }
      else if (act === 'wipe') {
        if (!a.dataset.sure) { a.dataset.sure = '1'; a.textContent = 'Press again to delete for good'; }
        else S.wipe().then(() => location.reload());
      }
      else if (act === 'sync-me') S.syncUser(S.settings().me);
      else if (act === 'theme') {
        const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
        S.settings().theme = dark ? 'light' : 'dark'; S.save(); applyTheme();
      }
      return;
    }
    if (e.target === dlg) return dlg.close();
    if (page && page.click && app.contains(e.target)) page.click(e.target);
  });
  document.addEventListener('input', e => { if (page && page.input && app.contains(e.target)) page.input(e.target); });
  document.addEventListener('change', e => {
    if (e.target.id === 's-import') { if (e.target.files[0]) importData(e.target.files[0]); return; }
    if (e.target.dataset.mark) return setMark(e.target.dataset.mark, e.target.value, e.target);
    if (page && page.changeEv && app.contains(e.target)) page.changeEv(e.target);
  });
  document.addEventListener('submit', async e => {
    const f = e.target, kind = f.dataset.form;
    if (!kind) return;
    e.preventDefault();
    if (kind === 'friend') addFriend(f);
    else if (kind === 'edit-friend') {
      const p = S.settings().friends.find(x => S.uid(x) === f.dataset.id);
      const err = p ? saveFriend(p, { name: f.name_.value, cf: tidy(f.cf.value), ac: tidy(f.ac.value) }) : '';
      if (err) $('#s-err').textContent = err; else dlg.close();
    }
    else if (kind === 'me') { document.activeElement.blur(); const h = tidy(f.handle.value), me = S.settings().me, cf = f.dataset.judge === 'cf'; const err = await setMe(cf ? h : me.cf, cf ? me.ac : h); if (err) toast(err); }
    else if (kind === 'settings') { const err = await setMe(tidy(f.cf.value), tidy(f.ac.value)); if (err) $('#s-err').textContent = err; else dlg.close(); }
  });
  // A profile photo that fails to load becomes an initial.
  document.addEventListener('error', e => { if (e.target.dataset && e.target.dataset.i) e.target.replaceWith(e.target.dataset.i); }, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) S.syncStale(300e3); });
  $('.skip').addEventListener('click', e => { e.preventDefault(); app.focus(); });
  addEventListener('hashchange', route);

  S.on(M.refresh);
  header(); route(); S.start();
})();
