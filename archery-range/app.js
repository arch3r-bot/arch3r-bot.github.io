// Plays back a recorded run. No AI calls, no connectors, no requests beyond this folder.
{
  const $ = id => document.getElementById(id), L = globalThis.Lab, ids = ['A', 'B', 'C', 'D'];
  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(k => k != null)); return n; };
  const H = Run.history, name = id => L.CRITICS.find(c => c.id === id).name, nf = n => Math.round(n).toLocaleString('en-US'), item = (r, id) => H[r].items.find(i => i.id === id);
  const PLAN = { ads: 4, cpm: 25, ctr: 1, book: 4, lift: 40, daily: 100, target: 75 };
  const why = i => i.reason.replace(/^(Kept|Rejected): /, '').replace(/^./, c => c.toUpperCase()) + '.';
  const before = (r, id) => { let s; for (let k = 0; k < r; k++) if (item(k, id).accepted) s = item(k, id); return s; };
  const paint = (concept, size = 'square', width = 640) => { const c = el('canvas', { role: 'img', ariaLabel: `Ad ${concept.id}: ${concept.headline} ${concept.support}` }); Ads.paint(c, size, concept, Run.brand, width); return c; };
  const spread = (box, nodes) => { nodes.forEach((n, i) => n.style.setProperty('--i', i)); box.classList.add('go'); box.append(...nodes); return box; };
  const nums = (...rows) => spread(el('div', { className: 'nums' }), rows.map(([a, b]) => el('div', {}, el('strong', { textContent: a }), el('span', { textContent: b }))));

  /* ---------- Scenes ---------- */
  function collect() {
    const by = {}; for (const e of Run.evidence) { const b = by[e.who] ??= { live: 0, top: e.headline }; b.live += e.live; }
    return spread(el('div', { className: 'names' }), Object.entries(by).sort((a, b) => b[1].live - a[1].live).map(([who, b]) => el('div', {}, el('strong', { textContent: b.live }), el('b', { textContent: who }), el('q', { textContent: b.top }))));
  }
  function rank() {
    return spread(el('div'), Run.evidence.slice(0, 6).map(e => { const bar = el('i'); bar.style.width = e.score * .78 + '%';
      return el('div', { className: 'rank' + (e.outlier ? ' hit' : '') }, el('div', {}, el('b', { textContent: e.headline }), el('small', { textContent: `${e.who}. ${e.age} days, ${e.live} live version${e.live > 1 ? 's' : ''}${e.outlier ? '. Outlier' : ''}` })), el('div', { className: 'track' }, bar, el('strong', { textContent: e.score }))); }));
  }
  const four = f => spread(el('div', { className: 'ads' }), ids.map(f));
  const drafts = () => four(id => { const c = item(0, id).concept; return el('figure', {}, paint(c), el('figcaption', {}, el('b', { textContent: `Ad ${id}` }), c.angle)); });
  function scores() {
    const t = el('table', { className: 'grid' }, el('thead', {}, el('tr', {}, el('th', { textContent: 'Critic' }), ...ids.map(i => el('th', { textContent: 'Ad ' + i })))));
    t.append(spread(el('tbody'), L.CRITICS.map(c => el('tr', {}, el('th', { scope: 'row', textContent: c.name }), ...ids.map(i => { const s = item(0, i).reviews.find(x => x.critic === c.id).score; return el('td', { textContent: s, className: s < 5 ? 'low' : '' }); })))),
      el('tfoot', {}, el('tr', {}, el('th', { textContent: 'Out of 100' }), ...ids.map(i => el('td', { textContent: item(0, i).score })))));
    return t;
  }
  const round = r => () => four(id => { const n = item(r, id), was = before(r, id);
    return el('figure', { className: n.accepted ? 'yes' : 'no' }, el('div', { className: 'shot' }, paint(n.concept), n.accepted ? null : el('span', { className: 'stamp', textContent: 'Out' })), el('figcaption', {}, el('b', { textContent: `Ad ${id} ${n.accepted ? 'kept' : 'rejected'}: ${was.score} to ${n.score}` }), why(n))); });
  function claims() {
    return four(id => { const c = Run.concepts.find(x => x.id === id), hits = L.checkConcept(c, Run.brand, Run.evidence);
      return el('figure', {}, paint(c), el('figcaption', {}, el('b', { textContent: `Ad ${id}: ${hits.length ? 'a person must look' : 'nothing flagged'}` }), hits.map(h => `${h.name}. ${h.fix}`).join(' ') || 'Every figure matches the brand facts.')); });
  }
  const p0 = L.planTest(PLAN);
  const plan = () => nums(['$' + nf(p0.spend), 'to show all four ads enough times'], [p0.days + ' days', `at $${PLAN.daily} a day`], [nf(p0.clickN), 'views for each ad'], ['$' + p0.stop, 'and no booking: that ad is turned off'], [Math.round(L.simulate(PLAN, p0.clickN, 3000, 11).found * 100) + '%', `chance of spotting an ad with a ${PLAN.lift}% better click rate`]);
  const kept = r => H[r].items.filter(i => i.accepted).length, tally = r => kept(r) ? `${['', 'One', 'Two', 'Three', 'Four'][kept(r)]} of four kept` : 'All four thrown out';
  const SCENES = [
    ['Collect', `${Run.total} live ads from six rivals`, `The lab reads them through Meta's official Ad Library search. It does not scrape. ${Run.skipped} had no real headline and were dropped, which leaves these ${Run.total - Run.skipped}.`, collect, 7],
    ['Rank', 'Four messages stand out', 'Days live, live versions, repeat launches and survival become one score. It shows what rivals keep running. It does not show sales.', rank, 8],
    ['Write', 'Four angles rivals leave alone', 'The AI writer gets the brand facts and the ranked messages. It must build each ad on a different angle.', drafts, 8],
    ['Review', 'Nobody loved the first drafts', 'Claude reviews each ad as five critics who cannot see each other. A score of 5 is an average paid ad.', scores, 9],
    ['Rewrite 1', tally(1), 'The writer answers the critics. The council scores the new version, then the blind judge picks between old and new.', round(1), 9],
    ['Rewrite 2', tally(2), 'Ad C gained 1.5 points, which is under the 2 it needed. A close call goes to the ad already standing.', round(2), 9],
    ['Rewrite 3', tally(3), 'Ad A gave way to a lower-scoring rewrite because the evidence auditor had vetoed the original for implying a winner.', round(3), 9],
    ['Rewrite 4', tally(4), 'Ad A finally opens on the buyer\'s own question, and the blind judge agrees. The other three stay as they were.', round(4), 9],
    ['Check', 'One ad needs a second look', 'Fixed rules read the four final ads. They catch promised results, unsupported figures and copied rivals. No critic can overrule them.', claims, 9],
    ['Plan', 'A budget and a way out', 'The lab works out the test before any money moves. These numbers assume a $25 cost per 1,000 views and a 1% click rate. It stops here: a person approves every ad and loads it by hand.', plan, 10]
  ];
  let at = 0, playing = false, left = 0, last = 0;
  const total = SCENES.reduce((s, x) => s + x[4], 0), clock = s => `0:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const passed = () => SCENES.slice(0, at).reduce((s, x) => s + x[4], 0) + (SCENES[at][4] - left);
  function osd() { $('osd-state').textContent = playing ? 'PLAY \u25B6' : at === SCENES.length - 1 && left <= 0 ? 'END' : passed() ? 'PAUSE' : 'STOP'; $('osd-time').textContent = `SP ${clock(passed())} / ${clock(total)}`; $('play').textContent = playing ? 'Pause' : at === SCENES.length - 1 && left <= 0 ? 'Play again' : passed() > 0 || at ? 'Keep playing' : 'Play the run'; }
  function show(i, focus) {
    at = i; left = SCENES[i][4]; const [, title, text, draw] = SCENES[i];
    $('scene-title').textContent = title; $('scene-text').textContent = text; $('scene').replaceChildren(draw());
    $('count').textContent = `${i + 1} of ${SCENES.length}`; $('back').disabled = !i; $('next').disabled = i === SCENES.length - 1;
    [...$('chapters').querySelectorAll('button')].forEach((b, k) => { b.className = k < i ? 'done' : ''; k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
    osd(); if (focus) $('scene-title').focus({ preventScroll: true });
  }
  function stop() { playing = false; osd(); }
  function tick(now) { if (!playing) return; if (!document.hidden) left -= Math.min(.25, (now - last) / 1000); last = now;
    if (left <= 0) { if (at === SCENES.length - 1) { left = 0; return stop(); } show(at + 1); } osd(); requestAnimationFrame(tick); }
  $('play').onclick = () => { if (playing) return stop(); if (at === SCENES.length - 1 && left <= 0) show(0); playing = true; last = performance.now(); osd(); requestAnimationFrame(tick); };
  $('watch').onclick = () => { $('replay').scrollIntoView(); $('play').focus({ preventScroll: true }); if (!playing) $('play').click(); };
  const go = i => { stop(); show(i, true); };
  $('back').onclick = () => go(at - 1); $('next').onclick = () => go(at + 1);
  $('chapters').append(...SCENES.map((s, i) => el('li', {}, el('button', { onclick: () => go(i), title: s[0] }, el('span', { textContent: s[0] })))));

  /* ---------- Finished ads ---------- */
  const seg = (box, opts, pick) => { const bs = opts.map(([k, t]) => el('button', { textContent: t, onclick: () => set(k) })); const set = k => { bs.forEach((b, i) => b.setAttribute('aria-pressed', opts[i][0] === k)); pick(k); }; box.append(...bs); set(opts[0][0]); };
  const finals = () => seg($('sizes'), [['square', 'Square'], ['portrait', 'Portrait'], ['story', 'Story']], s => $('final').replaceChildren(...Run.concepts.map(c => el('figure', {}, paint(c, s, 760)))));

  /* ---------- Breakdown ---------- */
  const STEPS = [
    ['Collect rivals\' ads', 'Connected tool', '', 'Rival page names go in. Meta\'s Ad Library search returns their live public ads with start dates and links.', 'No scraping, because Meta bans it. Ads with a blank or placeholder headline are dropped.'],
    ['Rank what they keep running', 'Plain code', '', 'Repeated headlines become one message, scored on days live (40%), live versions (25%), separate launch days (20%) and share still running (15%).', 'An old ad with nothing else behind it is graded weak. It may just be forgotten.'],
    ['Write four concepts', 'AI writer', 'ai', 'It gets the brand facts and the ranked messages, and returns four ads on four angles, each with the reason behind it.', 'It may only use figures from the fact list. It must say when a reason is a guess.'],
    ['Review them', 'Claude, agent council', 'ai', 'Five critics score every ad from 1 to 10 for their own job. The scores are weighted into one number out of 100.', 'If any critic gives no usable score, the run stops.'],
    ['Rewrite', 'AI writer', 'ai', 'It gets each ad with its scores, the criticism and the changes that already failed. It returns one new version.', 'It cannot change the angle, so the test still compares four different ideas.'],
    ['Keep or reject', 'Claude judge, then plain code', 'ai', 'The blind judge sees old and new in random order. Code then applies the three conditions and the veto.', 'A tie goes to the old ad. The loop ends when a round improves nothing, or after four rounds.'],
    ['Check every claim', 'Plain code', '', 'Rules look for promised results, superlatives, testimonials, health claims, personal attributes and more. Every figure must match a brand fact.', 'A blocked claim cannot ship. A near copy of a rival\'s headline is blocked too.'],
    ['Draw the ads', 'Plain code', '', 'The same drawing code makes each ad in three sizes from the approved copy and the brand colors.', 'Text shrinks to fit its space, so a long headline gets smaller instead of running off the ad.'],
    ['Plan the test', 'Plain code', '', 'Costs and click rates go in. Out come the views each ad needs, the budget, the days and the spend at which an ad is turned off.', 'It corrects for comparing several ads at once, so a lucky ad is less likely to look like a winner.'],
    ['Approve', 'A person', 'me', 'Someone reads each ad, edits it if needed, approves it and loads it into the ad account.', 'The lab cannot publish or spend.']
  ];
  $('steps').append(...STEPS.map(([t, who, k, does, stops]) => el('li', {}, el('div', {}, el('h3', { textContent: t }), el('span', { className: 'who ' + k, textContent: who })), el('p', { textContent: does }), el('p', { className: 'stop', textContent: stops }))));

  /* ---------- Council ---------- */
  const JOB = { buyer: 'Runs a small shop and has wasted money on ads. Gives each one about two seconds.', media: 'Asks if it stops the scroll, and if a win or a loss would teach anything.', copy: 'Wants plain, specific words. Marks down any line a rival could run unchanged.', art: 'Asks if one picture carries the idea at thumb size with the sound off.', proof: 'Checks each reason against the evidence and each claim against the facts. Holds the veto.' };
  $('critics').append(...L.CRITICS.map(c => el('div', {}, el('h3', { textContent: c.name }), el('p', { textContent: JOB[c.id] }), el('small', { textContent: `${Math.round(c.weight * 100)}% of the score` }))),
    el('div', {}, el('h3', { textContent: 'Blind judge' }), el('p', { textContent: 'Picks the ad more likely to earn the click, without being told which is newer.' }), el('small', { textContent: 'Gives no score' })));
  seg($('tabs'), ids.map(i => [i, 'Ad ' + i]), id => $('versions').replaceChildren(...H.map(h => { const i = h.items.find(x => x.id === id);
    return el('div', { className: 'ver' + (i.accepted ? '' : ' no') }, el('div', { className: 'big' }, String(i.score), el('small', { textContent: h.round ? 'Rewrite ' + h.round : 'First draft' })),
      el('div', { className: 'txt' }, el('p', { className: 'head', textContent: i.concept.headline }), el('p', { textContent: i.concept.support }), h.round ? el('p', {}, el('b', { textContent: i.accepted ? 'Kept. ' : 'Rejected. ' }), why(i)) : null),
      el('details', {}, el('summary', { textContent: 'What the council said' }), el('div', { className: 'say' }, ...i.reviews.map(r => el('p', {}, el('b', { textContent: `${name(r.critic)}, ${r.score} of 10. ` }), r.why)), i.judgeWhy ? el('p', {}, el('b', { textContent: `Blind judge, ${{ new: 'chose the rewrite', old: 'chose the old ad', tie: 'called a tie' }[i.judge]}. ` }), i.judgeWhy) : null))); })));
  $('p-critic').textContent = Run.prompts.critic; $('p-judge').textContent = Run.prompts.judge;

  /* ---------- Try it ---------- */
  const check = () => { const t = $('line').value.trim(), hits = t ? L.checkText(t, Run.brand, Run.evidence) : [];
    $('line-out').replaceChildren(...!t ? [] : hits.length ? hits.map(h => el('p', { className: 'res' }, el('b', { textContent: `${h.level === 'block' ? 'Blocked' : 'Look again'}: ${h.name}. ` }), `Found "${h.found}". ${h.fix}`)) : [el('p', { className: 'res good', textContent: 'No rule matched. That does not make the claim true.' })]); };
  $('line').oninput = check; check();
  const IN = [['cpm', 'Cost per 1,000 views $', 1, 500], ['ctr', 'Click rate %', .1, 20], ['lift', 'Smallest gap to find %', 10, 300], ['daily', 'Daily budget $', 5, 100000]], P = { ...PLAN };
  const calc = () => { const bad = IN.find(([k, , a, b]) => !(P[k] >= a && P[k] <= b)); if (bad) return $('calc-out').replaceChildren(el('p', { className: 'res', textContent: `${bad[1].replace(/ [$%]$/, '')} must be between ${bad[2]} and ${nf(bad[3])}.` }));
    const p = L.planTest(P); $('calc-out').replaceChildren(el('div', { className: 'nums' }, ...[['$' + nf(p.spend), 'total for four ads'], [nf(p.clickN), 'views for each ad'], [nf(p.days), 'days']].map(([a, b]) => el('div', {}, el('strong', { textContent: a }), el('span', { textContent: b }))))); };
  $('calc').onsubmit = e => e.preventDefault();
  $('calc').append(...IN.map(([k, t, a, b]) => { const i = el('input', { type: 'number', id: 'c-' + k, min: a, max: b, step: 'any', value: P[k], inputMode: 'decimal' }); i.oninput = () => { P[k] = i.value === '' ? NaN : +i.value; calc(); }; return el('div', {}, el('label', { htmlFor: 'c-' + k, textContent: t }), i); }));
  calc();
  Ads.fonts().then(() => { show(0); finals(); });
}
