/* The learning guide: an index of topics, and one page per topic. */
window.M = window.M || {};

(function () {
  const { esc, plural, chip, ext, problem } = M.ui;
  const S = M.store;
  M.pages = M.pages || {};

  /* ---------- parse the guide's text format once ---------- */
  const SOURCE = {
    us: { name: 'USACO Guide', url: p => 'https://usaco.guide/' + p, key: p => p },
    oi: { name: 'OI Wiki', url: p => 'https://oi-wiki.org/' + p, key: p => p, lang: 'Chinese' },
    cpa: { name: 'cp-algorithms', url: p => `https://cp-algorithms.com/${p}.html`, key: p => p + '.html' },
    cph: { name: 'CPH', url: () => 'https://cses.fi/book/book.pdf', key: p => p },
    web: { name: 'Olympiad', url: p => p, key: p => p }
  };
  for (const t of M.TOPICS) {
    t.resources = t.res.map(l => {
      const [line, given] = l.split(' | '), [src, path] = line.split(' '), s = SOURCE[src];
      return { src, name: s.name, lang: s.lang, url: s.url(path), title: given ? given : src === 'cph' ? `Chapter ${path}: ${M.CPH[path]}` : M.RES_TITLES[s.key(path)] || path };
    });
    t.problems = t.probs.map(l => {
      const m = l.match(/^(\w+) (\S+) (.+?)(?: ~(\d+))?$/);
      return { key: m[1] + ':' + m[2], judge: m[1], id: m[2], name: m[3], hand: +m[4] || 0 };
    });
  }
  const JUDGE = { cf: 'Codeforces', ac: 'AtCoder', kt: 'Kattis', cs: 'CSES', oz: 'oj.uz', tj: 'TIOJ', bj: 'BOJ' };

  /* Which olympiad a problem comes from, read from its id. Empty for everything else, which the guide shows as a warm-up. */
  const MIRROR = { 1192: 'CEOI 2019', 1193: 'CEOI 2019', 1386: 'BOI 2020', 1387: 'BOI 2020', 1402: 'CEOI 2020', 1403: 'CEOI 2020',
    // Codeforces rounds built from an olympiad's problems
    853: 'Olympiad of Metropolises 2017 round', 875: 'Moscow Team Olympiad 2017 round', 1012: 'EJOI 2018 round', 1039: 'Olympiad of Metropolises 2018 round', 1063: 'Moscow Team Olympiad 2018 round', 1214: 'Olympiad of Metropolises 2019 round', 1239: 'Moscow Team Olympiad 2019 round',
    1322: 'Moscow Open Olympiad 2020 round', 1444: 'Moscow Team Olympiad 2020 round', 1500: 'Moscow Open Olympiad 2021 round', 1648: 'Moscow Open Olympiad 2022 round' };
  const TOI = [[1971, 1982, 'TOI 選訓營 2017'], [2051, 2055, 'TOI 初選 2018'], [2188, 2192, 'TOI 初選 2020'], [2193, 2197, 'TOI 初選 2021'], [2246, 2250, 'TOI 初選 2022'], [2330, 2334, 'TOI 初選 2023'], [2361, 2365, 'TOI 初選 2024'], [2455, 2459, 'TOI 初選 2025']];
  const KOI = { 25299: 2019, 25300: 2019, 25302: 2019, 25008: 2020, 22028: 2021, 27510: 2023, 31286: 2024, 31573: 2024, 33319: 2025, 35341: 2026, 35345: 2026 };
  const OZ = { JOI: 'JOI Open', NOI: 'NOI Singapore' };
  function olympiad(judge, id) {
    if (judge === 'cf') return MIRROR[parseInt(id)] || '';
    if (judge === 'tj') return (TOI.find(r => id >= r[0] && id <= r[1]) || [])[2] || 'TOI';
    if (judge === 'bj') return `KOI selection ${KOI[id] || ''}`.trim();
    let m;
    if (judge === 'oz' && (m = id.match(/^([a-z]+)(\d\d)_/i))) return `${OZ[m[1]] || m[1]} 20${m[2]}`;
    if (judge === 'ac' && (m = id.match(/^(joig?)(sc|sp)?(\d{4})(ho|_yo2|_semifinal)?/)))
      return `${m[1].toUpperCase()} ${m[3]}` + (m[2] ? ' spring camp' : { ho: ' final', _yo2: ' second qualifier', _semifinal: ' semifinal' }[m[4]] || '');
    return '';
  }
  for (const t of M.TOPICS) for (const p of t.problems) p.from = olympiad(p.judge, p.id);
  const TOPIC_STATE = [['', 'Not started'], ['reading', 'Reading'], ['practicing', 'Practicing'], ['done', 'Done']];
  const doneIn = (t, status) => t.problems.filter(p => status(p.key) === 'solved').length;
  const meter = (n, of) => `<span class="meter"><i style="width:${of ? 100 * n / of : 0}%"></i></span>`;

  /* ---------- index ---------- */
  let root;
  function paintIndex() {
    const all = M.TOPICS.flatMap(t => t.problems), keys = new Set(all.map(p => p.key));
    const solved = [...keys].filter(k => S.status(k) === 'solved').length;
    const current = M.TOPICS.find(t => ['reading', 'practicing'].includes(S.settings().topics[t.id])) || M.TOPICS.find(t => S.settings().topics[t.id] !== 'done');
    root.innerHTML = `<div class="head"><h1>Road to IOI and EGOI</h1><p class="lead">${M.TOPICS.length} topics with reading and practice problems, in the order of Taiwan's TOI selection. TOI publishes no syllabus, so the stages come from the ${ext('https://apcs.csie.ntnu.edu.tw/index.php/questionstypes/', 'APCS scope')}, ${ext('https://tpmso.k12ea.gov.tw/toi/index.php/reg/', 'TOI practice topics')}, past selection papers and the ${ext('https://ioinformatics.org/page/syllabus/12', 'IOI syllabus')}. Most topics start with a few warm-ups and go on to olympiad problems since 2016, from TOI, JOI, CEOI, BOI, IOI, EGOI and others. Topics that only Codeforces and AtCoder ask for are in <a href="#/learn" data-jump="additional">Additional</a>, at the bottom.</p>
      <p class="note"><b>${solved}</b> of ${keys.size} guide problems solved.${current ? ` Continue with <a href="#/learn/${current.id}">${esc(current.title)}</a>.` : ''}</p></div>` +
      M.UNITS.map(u => {
        const ts = M.TOPICS.filter(t => t.unit === u.id);
        return `<section class="unit" id="u-${u.id}"><div class="uhead"><h2>${u.name}</h2><p class="stage">${u.stage}</p><p>${u.blurb}</p></div><ol class="topics">${ts.map(t => {
          const n = doneIn(t, S.status), st = S.settings().topics[t.id] || '';
          return `<li><a href="#/learn/${t.id}" class="${st}"><span class="tt">${esc(t.title)}</span><span class="ts">${esc(t.sum)}</span><span class="tp">${st ? `<em>${TOPIC_STATE.find(x => x[0] === st)[1]}</em>` : ''}${n} / ${t.problems.length}${meter(n, t.problems.length)}</span></a></li>`;
        }).join('')}</ol></section>`;
      }).join('');
  }
  M.pages.learn = { title: 'Guide', mount(el) { root = el; paintIndex(); }, update: paintIndex,
    click(t) { const a = t.closest('[data-jump]'); if (a) setTimeout(() => root.querySelector('#u-' + a.dataset.jump).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })); } };

  /* ---------- topic ---------- */
  let page, topic;
  const PSTATE = [['', 'Not started'], ['solving', 'Solving'], ['solved', 'Solved'], ['skipped', 'Skipped']];

  function progress(p) {
    const me = S.me(), auto = me && me.solved[p.key];
    if (auto) return '<span class="auto" title="Read from your submissions">Solved</span>';
    const cur = S.settings().marks[p.key] || '';
    return `<select data-mark="${esc(p.key)}" aria-label="Your progress on ${esc(p.name)}">${PSTATE.map(([k, l]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${!k && me && me.tried[p.key] ? 'Tried' : l}</option>`).join('')}</select>`;
  }
  function problemRows() {
    const list = topic.problems.map(p => {
      const info = problem(p.key, p.name);
      // A level set by hand in the guide replaces a CSES estimate, which only knows how many people solved it.
      return { ...p, info, grade: (p.judge === 'cf' && info.grade) || M.grade.external(p.judge, p.id, p.hand) };
    }).sort((a, b) => (a.grade ? a.grade.level : 9e9) - (b.grade ? b.grade.level : 9e9));
    const friends = S.settings().friends.length, warm = list.filter(p => !p.from), oi = list.filter(p => p.from);
    const row = p => {
      const st = S.status(p.key), who = S.friendsWho(p.key);
      return `<tr class="${st}"><td class="st">${progress(p)}</td><td class="nm">${ext(p.info.url, esc(p.name))}${p.from ? `<small class="dim">${esc(p.from)}</small>` : ''}</td><td>${chip(p.grade)}</td><td class="jd">${JUDGE[p.judge]} <span class="pid">${esc(p.judge === 'cf' ? p.id : p.from ? '' : p.judge === 'ac' ? p.info.label : '')}</span></td>${friends ? `<td class="fr">${esc(who.join(', '))}</td>` : ''}</tr>`;
    };
    const group = (title, note, l) => l.length ? `<tbody>${warm.length && oi.length ? `<tr class="grp"><th scope="rowgroup" colspan="${friends ? 5 : 4}">${title} <span>${note}</span></th></tr>` : ''}${l.map(row).join('')}</tbody>` : '';
    return `<div class="scroll plain"><table class="list guide"><thead><tr><th scope="col">Progress</th><th scope="col">Problem</th><th scope="col">Hardness</th><th scope="col">Judge</th>${friends ? '<th scope="col">Friends</th>' : ''}</tr></thead>${group('Warm-ups', 'to get the technique working', warm)}${group('Olympiad problems', 'from contests since 2016', oi)}</table></div>`;
  }
  // What to expect on the judges this topic uses.
  function judgeNote(t) {
    const has = f => t.problems.some(f), by = j => has(p => p.judge === j), out = ['Codeforces and AtCoder solves are filled in for you. Other judges do not share yours with this site, so mark those yourself.'];
    if (by('tj')) out.push('TIOJ, which hosts the TOI papers, is in Chinese.');
    if (by('bj')) out.push('KOI selection problems on BOJ are in Korean, so use your browser\'s translator.');
    if (has(p => p.judge === 'ac' && /JOIG|qualifier|semifinal/.test(p.from))) out.push('JOIG problems and JOI qualifiers and semifinals are in Japanese only.');
    return out.join(' ');
  }
  function side() {
    return M.UNITS.map(u => `<h3>${u.name}</h3><ul>${M.TOPICS.filter(t => t.unit === u.id).map(t => `<li><a href="#/learn/${t.id}"${t === topic ? ' aria-current="page"' : ''} class="${S.settings().topics[t.id] || ''}">${esc(t.title)}</a></li>`).join('')}</ul>`).join('');
  }
  function paintTopic() {
    page.querySelector('#tprob').innerHTML = problemRows();
    page.querySelector('#tcount').textContent = `${doneIn(topic, S.status)} of ${topic.problems.length} solved`;
  }
  M.pages.topic = {
    title: 'Guide',
    mount(el, id) {
      page = el; topic = M.TOPIC[id];
      if (!topic) { el.innerHTML = '<div class="empty"><h2>There is no topic with that name</h2><p>It may have been renamed.</p><a class="btn" href="#/learn">See all topics</a></div>'; topic = null; return; }
      document.title = topic.title + ' · Road to IOI and EGOI';
      const i = M.TOPICS.indexOf(topic), prev = M.TOPICS[i - 1], next = M.TOPICS[i + 1], unit = M.UNITS.find(u => u.id === topic.unit), st = S.settings().topics[topic.id] || '';
      el.innerHTML = `<div class="split"><aside><nav aria-label="Topics">${side()}</nav></aside><article>
        <p class="crumb"><a href="#/learn">Guide</a> / ${unit.name}</p>
        <div class="thead"><h1>${esc(topic.title)}</h1><label>Your progress <select data-topic="${topic.id}">${TOPIC_STATE.map(([k, l]) => `<option value="${k}"${k === st ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>
        <p class="lead">${esc(topic.sum)}</p><p>${esc(topic.body)}</p><p class="tip"><b>Worth knowing.</b> ${esc(topic.tip)}</p>${topic.toi ? `<p class="tip"><b>In TOI.</b> ${esc(topic.toi)}</p>` : topic.unit === 'camp' ? '<p class="tip"><b>In TOI.</b> Not in the papers checked for this guide (初選 2018 and 2020 to 2025, and some 選訓營 mocks from 2017 and 2021). It is here for IOI and EGOI preparation.</p>' : ''}
        <h2>Reading</h2><ul class="res">${topic.resources.map(r => `<li>${ext(r.url, `<span class="src s-${r.src}">${r.name}</span><span class="rt">${esc(r.title)}</span>${r.lang ? `<span class="dim">${r.lang}</span>` : ''}`)}</li>`).join('')}</ul>
        <div class="bar"><h2>Problems</h2><span class="dim" id="tcount"></span></div><p class="dim">${judgeNote(topic)}</p><div id="tprob"></div>
        <nav class="pn" aria-label="Previous and next topic">${prev ? `<a href="#/learn/${prev.id}"><small>Previous</small>${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="#/learn/${next.id}" class="nx"><small>Next</small>${esc(next.title)}</a>` : ''}</nav>
      </article></div>`;
      paintTopic();
      const cur = el.querySelector('aside [aria-current]'), box = el.querySelector('aside');
      if (cur) box.scrollTop = cur.offsetTop - box.clientHeight / 2;
    },
    update() { if (topic && !page.querySelector('#tprob select:focus')) paintTopic(); },
    changeEv(t) {
      const s = S.settings();
      if (t.dataset.mark) { const k = t.dataset.mark; if (t.value) s.marks[k] = t.value; else delete s.marks[k]; S.save(); paintTopic(); const again = page.querySelector(`[data-mark="${CSS.escape(k)}"]`); if (again) again.focus(); }
      else if (t.dataset.topic) { if (t.value) s.topics[t.dataset.topic] = t.value; else delete s.topics[t.dataset.topic]; S.save(); page.querySelector('aside nav').innerHTML = side(); }
    }
  };

  /* ---------- how grading works ---------- */
  M.pages.grading = {
    title: 'How hardness works',
    mount(el) {
      const T = M.grade.TIERS;
      el.innerHTML = `<article class="prose"><h1>How hardness works</h1>
        <p class="lead">Every problem gets a number from 1.0 to 10, on steps named after the Mohs scale of mineral hardness. A harder mineral scratches a softer one, and practice at one step prepares you for the next.</p>
        <table class="scale"><thead><tr><th scope="col">Step</th><th scope="col">Rating points</th></tr></thead><tbody>${T.map((t, i) => `<tr><td><span class="chip t${t.n}"><i></i>${t.n}</span> ${t.name}</td><td>${i ? t.lo : 'below ' + T[1].lo}${i === 0 ? '' : i === 9 ? ' and up' : ' to ' + (T[i + 1].lo - 1)}</td></tr>`).join('')}</tbody></table>
        <h2>Rated problems</h2><p>The starting point is the Codeforces rating. It is then moved by up to 150 points depending on how many people solved the problem, compared with problems of similar rating from the same period. Two problems rated 1800 can differ: the one that far fewer people have solved comes out harder.</p>
        <h2>New problems</h2><p>Codeforces takes a few days to rate a new round. Until then the grade is an estimate, marked with ~. It uses the usual rating of that slot, such as Div. 2 D, and how the problem did against the rest of its contest. Tested on 629 problems that already have a rating, the estimate was 127 points off on average.</p>
        <h2>AtCoder</h2><p>Grades come from the difficulty model on ${ext('https://kenkoooo.com/atcoder/', 'AtCoder Problems')} by kenkoooo, converted to the same scale. ~ marks difficulties that the model calls experimental. Old contests and most JOI and PAST problems have no difficulty there, so they show n/a. A contest too new to have one gets an estimate, also marked ~: the middle difficulty of the same letter in the 40 contests of that kind before it. Tested on 402 recent problems, that was off by 0.4 of a step on average for ABC, but 1.3 steps for ARC and AGC.</p>
        <h2>Olympiad problems</h2><p>Olympiads publish no difficulty. Unless a problem also has a Codeforces rating, its grade is set by hand, with the difficulty that Luogu users give the same problem as a guide where there is one, so treat it as approximate. A full score is what it measures. The first subtasks are usually much easier. Problems marked "round" come from Codeforces rounds built on that olympiad, which can change or add a few problems.</p>
        <h2>CSES and Kattis</h2><p>Kattis grades come from the site's own difficulty number. CSES publishes no difficulty, so those grades are estimated from how many people have solved each task, and set by hand where that misleads. A few guide problems from AtCoder without a difficulty are set by hand too. Treat all of these as approximate.</p>
        <h2>Your odds</h2><p>With a handle set, the list view shows the chance that someone with your rating solves the problem during a contest. At 50% the problem matches your rating.</p>
        <h2>Recommended problems</h2><p>The Recommended view on the problem pages works out your level from your rating and from what you have solved on both sites. A solve during a contest counts four times as much as one in practice, and older solves count less. Codeforces reports contest and virtual contest solves directly. AtCoder solves count as made in a contest when their time falls within its usual length. The picks come from three places: contests you took part in, problems a little above your level, and topics you solve less often or that the guide covers. The work is done in your browser.</p></article>`;
    }, update() {}
  };

  /* ---------- about and privacy ---------- */
  M.pages.about = {
    title: 'About and privacy',
    mount(el) {
      el.innerHTML = `<article class="prose"><h1>About and privacy</h1>
        <p class="lead">A free practice site for olympiad students. It has no accounts, no ads and no tracking, and it is not affiliated with Codeforces, AtCoder, AtCoder Problems, Kattis, CSES, oj.uz, TIOJ, BOJ, Luogu, TOI, IOI, EGOI or any other olympiad.</p>
        <h2>What it looks up</h2><p>When you enter a handle, yours or a friend's, your browser asks for that person's public record: rating, rank, profile photo, when they were last online, and submissions. Codeforces records come from the ${ext('https://codeforces.com/apiHelp', 'Codeforces API')}. AtCoder records come from ${ext('https://kenkoooo.com/atcoder/', 'AtCoder Problems')} by kenkoooo, because AtCoder asks programs not to read its submission pages. AtCoder ratings come from a ${ext('https://github.com/renbaoshuo/atcoder-rating', 'rating badge by renbaoshuo')}, read through ${ext('https://shields.io/', 'shields.io')}. The site never asks for a password and cannot see anything private.</p>
        <h2>Where it is kept</h2><p>Handles, friends, the names you give them, progress and the records above are saved in this browser only. This site has no database, and whoever runs it cannot see them. Removing a friend also deletes that friend's saved record.</p>
        <h2>Who else sees your visit</h2><p>As with any website, the services your browser contacts can see your IP address: the web host, Codeforces, AtCoder Problems, shields.io, and Google, which supplies the fonts. Codeforces, AtCoder Problems, shields.io and the rating badge also see which handles you look up. The names you give friends are never sent anywhere.</p>
        <h2>Delete your data</h2><p>This removes your handles, friends, progress and saved records from this browser. It cannot be undone, so export a backup from Settings first if you may want them again. Your Codeforces and AtCoder accounts are not affected.</p>
        <p><button type="button" class="btn quiet" data-act="wipe">Delete everything saved here</button></p>
        <h2>Problems and credits</h2><p>Problems belong to their authors and judges. This site shows titles, links and difficulty figures, and never copies statements, so you always read and submit on the judge's own site. New AtCoder contests and their problem titles are read once a day from AtCoder's public contest pages. AtCoder difficulties are estimates by AtCoder Problems, or by this site for the newest contests. Kattis difficulties and CSES solve counts were read from those sites on 28 December 2026. Olympiad problems link to oj.uz, TIOJ, BOJ, Codeforces and AtCoder, and their topics were checked against tags on ${ext('https://usaco.guide/', 'USACO Guide')} and ${ext('https://www.luogu.com.cn/', 'Luogu')} or against the statement itself. Reading links lead to their authors' own pages.</p></article>`;
    }, update() {}
  };
})();
