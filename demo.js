// Bygones in-page demo. Mirrors the app's flow on made-up screenshots:
// scan → results → swipe review → iOS confirmation → All clear.
(function () {
  const root = document.getElementById('bg-demo');
  if (!root) return;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const screen = $('.bd-screen');
  const wait = ms => new Promise(r => setTimeout(r, reduceMotion ? 0 : ms));

  // ---------- Sample screenshots -------------------------------------------
  const ART = {
    code: (app, code) => `<div class="k">Messages</div><div class="bub">Your ${app} code is<div class="cd">${code}</div><div class="m">Valid for 10 minutes</div></div>`,
    pass: () => `<div class="k">Wallet</div><div class="bp"><div style="opacity:.75">Skyline Air</div><div class="rt"><span>SFO</span><span>SEA</span></div><div>Aug 2 · 07:10 · 14A</div></div><div class="qr"></div>`,
    promo: () => `<div class="k">Maison Lume</div><div class="pr"><div>Spring sale</div><div class="big">25%</div><div>off · ends Mar 3</div></div><div class="m" style="margin-top:.8em">Use code SPRING25</div>`,
    tix: () => `<div class="k">Tickets</div><div class="tx"><div style="opacity:.75">The Arena</div><div class="big">Neon Harbor</div><div>Sat 12 Aug · 7:00 PM</div></div><div class="m" style="margin-top:.8em">Row F · Seat 12</div>`,
    del: () => `<div class="k">Parcel</div><div class="box"></div><div class="trk"><i></i><i></i><i></i><i></i></div><div style="font-weight:600;font-size:.9em">Delivered</div><div class="m">Left at front door · 18 Sep</div>`,
    map: () => `<div class="k">Maps</div><div class="mp"><i class="pin"></i></div><div style="font-weight:600;font-size:.9em;margin-top:.6em">Rua Augusta</div><div class="m">Lisbon · 12 min walk</div>`,
    blur: () => `<div class="bw"><div class="k">Notes</div><div class="m" style="margin-top:.8em">Ideas for the weekend: farmers market, call Sam, pick up the frame</div><div class="dish" style="margin-top:.8em;height:5em;border-radius:.6em;background:#D9DCEB"></div></div>`,
    lock: () => `<div class="tm">9:41</div><div class="dt">Tuesday 3 October</div>`,
    rc: () => `<div class="k">Corner Grocer</div><div class="rc"><div><span>Coffee</span><span>4.50</span></div><div><span>Bread</span><span>6.20</span></div><div><span>Fruit</span><span>9.80</span></div><div><span>Olive oil</span><span>13.70</span></div><div class="tot"><span>Total</span><span>34.20</span></div></div>`,
    dish: () => `<div class="k">Lemon garlic pasta</div><div class="dish"></div><div class="m" style="margin-top:.7em">Serves 4 · 25 min</div>`,
    addr: () => `<div class="k">Notes</div><div class="ad"><b>New flat</b><br>Flat 4B, 22 Elm Row<br>Edinburgh EH7 4AA</div><div class="m" style="margin-top:.7em">Door code in the welcome email</div>`,
    appt: () => `<div class="k">Bright Smile Dental</div><div class="day">14</div><div style="font-weight:600;font-size:.9em">January</div><div class="ap" style="margin-top:.6em">Check-up · 10:30<br><span class="m">Dr Patel</span></div>`,
  };
  // g: expired · clutter · keep · doSomething   kb: file size
  const ITEMS = [
    { id: 'c1', v: 'Expired', g: 'expired', a: 'code', args: ['Northbank', '482 913'], title: 'Login code', detail: 'from 3 Mar · expired', cap: 'Code · 3 Mar', kb: 410 },
    { id: 'b1', v: 'Flown', g: 'expired', a: 'pass', title: 'Flight SFO → SEA', detail: '2 Aug · already flown', cap: 'Flown', kb: 1240 },
    { id: 'p1', v: 'Ended', g: 'expired', a: 'promo', title: 'Maison Lume promo', detail: 'ended 3 Mar', cap: 'Promo · ended', kb: 880 },
    { id: 't1', v: 'Over', g: 'expired', a: 'tix', title: 'Neon Harbor ticket', detail: '12 Aug · over', cap: 'Ticket · over', kb: 960 },
    { id: 'd1', v: 'Arrived', g: 'expired', a: 'del', title: 'Parcel tracking', detail: 'from 18 Sep · arrived', cap: 'Delivery', kb: 640 },
    { id: 'c2', v: 'Expired', g: 'expired', a: 'code', args: ['Kite Pay', '207 554'], title: 'Login code', detail: 'from 21 Oct · expired', cap: 'Code · 21 Oct', kb: 390 },
    { id: 'm1', v: 'Double', g: 'clutter', a: 'map', title: 'Map screenshot', detail: 'saved twice · this is the double', cap: 'Double', kb: 1820 },
    { id: 'z1', v: 'Blurry', g: 'clutter', a: 'blur', title: 'Blurry screenshot', detail: 'too blurry to read', cap: 'Blurry', kb: 720 },
    { id: 'l1', v: 'Accidental', g: 'clutter', a: 'lock', title: 'Accidental screenshot', detail: 'lock screen, taken by accident', cap: 'Accidental', kb: 1340 },
    { id: 'r1', v: 'Keep', g: 'keep', a: 'rc', title: 'Receipt', detail: '4 Oct · kept', cap: 'Receipt', kb: 560 },
    { id: 'f1', v: 'Keep', g: 'keep', a: 'dish', title: 'Recipe', detail: '12 Sep · kept', cap: 'Recipe', kb: 1100 },
    { id: 'a1', v: 'Keep', g: 'keep', a: 'addr', title: 'Address', detail: '28 Aug · kept', cap: 'Address', kb: 430 },
    { id: 'e1', v: 'Calendar', g: 'doSomething', a: 'appt', title: 'Dentist appointment', detail: '14 Jan · add to Calendar', cap: 'Event', kb: 520 },
  ];
  const GROUP = {
    expired: { title: 'Expired', sub: 'Codes, flown flights, ended promos', icon: '<circle cx="10" cy="10" r="7"/><path d="M10 6v4l2.5 2"/>' },
    clutter: { title: 'Clutter', sub: 'Doubles, blurry and accidental', icon: '<rect x="6.5" y="6.5" width="9" height="9" rx="2"/><path d="M4 12.5V5.5a1.5 1.5 0 0 1 1.5-1.5h7"/>' },
    keep: { title: 'Worth keeping', icon: '<path d="M10 3l6 7-6 7-6-7z"/>' },
    doSomething: { title: 'Do something', icon: '<path d="M10 4v12M4 10h12"/>' },
  };
  const thumb = it => `<div class="bd-th"><div class="bd-art a-${it.a}">${ART[it.a](...(it.args || []))}</div></div>`;
  const size = kb => kb >= 1000 ? (kb / 1000).toFixed(1) + ' MB' : kb + ' KB';
  const ic = (p, cls = '') => `<svg class="${cls}" viewBox="0 0 20 20" aria-hidden="true">${p}</svg>`;
  const SPARK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l1.9 5.1 5.1 1.9-5.1 1.9L10 15.5l-1.9-5.1L3 8.5l5.1-1.9zM16 13l.8 2.2 2.2.8-2.2.8L16 19l-.8-2.2L13 16l2.2-.8z"/></svg>';
  const badge = sm => `<span class="bd-badge${sm ? ' sm' : ''}">${SPARK}${sm ? 'Private AI' : 'Private AI · On iPhone'}</span>`;
  const reason = t => `<div class="bd-reason"><i class="bd-seal"></i><span>${t}</span></div>`;

  // ---------- State ----------------------------------------------------------
  const S = { screen: 'start', group: 'expired', idx: 0, marked: new Set(), hist: [], gone: new Set(), alert: false, cleared: { n: 0, kb: 0 }, scanI: 0 };
  const inGroup = g => ITEMS.filter(i => i.g === g && !S.gone.has(i.id));
  const clearable = () => [...inGroup('expired'), ...inGroup('clutter')];
  const markedHere = () => inGroup(S.group).filter(i => S.marked.has(i.id));

  // ---------- Screens --------------------------------------------------------
  function viewStart() {
    const fan = [ITEMS[1], ITEMS[9], ITEMS[0], ITEMS[3], ITEMS[10]];
    const rot = [-11, -5.5, 0, 5.5, 11];
    return `<div class="bd-scr bd-start">${badge()}
      <div class="bd-fan"><i class="bd-glow"></i>${fan.map((it, i) =>
        `<div style="position:absolute;inset:0;transform:translateX(${(i - 2) * 29}px) rotate(${rot[i]}deg);transform-origin:50% 120%">${thumb(it).replace('class="bd-th"', 'class="bd-th" style="margin-left:-56px"')}</div>`).join('')}</div>
      <h3 class="bd-disp">${ITEMS.length} sample screenshots, ready to read.</h3>
      <p>Bygones reads each one on this iPhone and finds the ones you'll never need again.</p>
      <button class="bd-primary" data-a="scan">Read these ${ITEMS.length}</button></div>`;
  }
  function counter(g) {
    return `<div class="bd-counter" data-c="${g}"><small>${GROUP[g].title}</small><b>0</b><div class="bd-bar"><i style="width:0"></i></div></div>`;
  }
  function viewScan() {
    return `<div class="bd-scr bd-scan">${badge()}
      <div class="bd-scanstage"><i class="bd-glow"></i><div class="bd-ghost l"></div><div class="bd-ghost r"></div><div class="bd-cur"><div class="bd-curin"></div><i class="bd-sweep"></i></div></div>
      <div class="bd-reason-slot" style="height:22px"></div>
      <h3 class="bd-disp">AI is reading…</h3><p class="bd-sub">0 of ${ITEMS.length} screenshots, on this iPhone</p>
      <div class="bd-counters">${['expired', 'clutter', 'keep', 'doSomething'].map(counter).join('')}</div>
      <p class="bd-foot">Feel free to put your phone down.</p></div>`;
  }
  function groupCard(g) {
    const items = inGroup(g), kb = items.reduce((s, i) => s + i.kb, 0);
    return `<button class="bd-gcard" data-a="open" data-g="${g}" aria-label="${GROUP[g].title}, ${items.length} screenshots">
      <div class="bd-gtop"><span class="bd-glyph${g === 'expired' ? ' hot' : ''}">${ic(GROUP[g].icon)}</span>
      <span class="bd-gname"><b>${GROUP[g].title}</b><small>${GROUP[g].sub}</small></span>
      <span class="bd-gnum"><b>${items.length}</b><small>${size(kb)}</small></span></div>
      ${items.length ? `<div class="bd-thumbs">${items.slice(0, 4).map(thumb).join('')}${items.length > 4 ? `<span class="bd-more">+${items.length - 4}</span>` : ''}</div>`
        : '<div class="bd-empty">Nothing here right now.</div>'}</button>`;
  }
  function smallCard(g, detail) {
    return `<button class="bd-gcard" data-a="open" data-g="${g}"><span class="bd-glyph${g === 'keep' ? ' dia' : ''}">${ic(GROUP[g].icon)}</span>
      <span class="bd-gname"><b>${GROUP[g].title}</b><small>${inGroup(g).length} · ${detail}</small></span></button>`;
  }
  function viewHome() {
    const n = clearable().length, kb = clearable().reduce((s, i) => s + i.kb, 0);
    return `<div class="bd-scr bd-home"><div class="bd-scroll">
      <div class="bd-row">${badge()}<button class="bd-round" data-a="settings" aria-label="Settings">${ic('<circle cx="10" cy="10" r="2.6"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4"/>')}</button></div>
      <p class="bd-meta">${ITEMS.length} sample screenshots checked · just now</p>
      ${n ? `<div class="bd-herorow"><div class="bd-herofan" aria-hidden="true">${clearable().slice(0, 3).reverse().map((it, i, a) => thumb(it).replace('class="bd-th"', `class="bd-th" style="transform:rotate(${(i - (a.length - 1) / 2) * 11}deg)"`)).join('')}</div>
          <div class="bd-hero-n bd-disp">${n}</div><p class="bd-hero-l bd-disp">screenshot${n === 1 ? '' : 's'} you'll never need again.</p></div>`
          : `<div class="bd-allclear bd-disp">All clear.</div><p class="bd-hero-l bd-disp">Nothing to let go of right now. We'll keep an eye out.</p>`}
      <div class="bd-chips">${n ? `<span class="bd-chip acc">${size(kb)} to free up</span>` : ''}<span class="bd-chip">${inGroup('keep').length} kept safe</span></div>
      ${groupCard('expired')}${groupCard('clutter')}
      <div class="bd-small">${smallCard('keep', 'always kept')}${smallCard('doSomething', 'for Calendar')}</div>
      </div>
      ${n ? `<div class="bd-glassbar"><div><b>${n} to review</b><small>Nothing goes without your OK</small></div><button class="bd-pill" data-a="review">Review</button></div>` : ''}</div>`;
  }
  function viewReview() {
    const items = inGroup(S.group), total = items.length, m = markedHere();
    const left = items.slice(S.idx, S.idx + 3);
    const body = left.length
      ? `<div class="bd-stack">${left.map((it, d) => `<div class="bd-card d${d}" data-id="${it.id}" data-g="${it.g}" style="z-index:${3 - d}"><span class="bd-tag">${ic(GROUP[it.g].icon)}${it.v}</span>${thumb(it)}<h4>${it.title}</h4>${reason(it.detail)}${d === 0 ? '<span class="bd-verdict"></span>' : ''}</div>`).reverse().join('')}</div>`
      : `<div class="bd-finished">${m.length ? ic('<path d="M3 11l2-6h10l2 6v4H3z"/><path d="M3 11h4l1 2h4l1-2h4"/>') : ic('<circle cx="10" cy="10" r="7"/><path d="M7 10l2 2 4-4"/>')}
          <h3 class="bd-disp">${m.length ? 'Ready when you are.' : 'All reviewed.'}</h3><p>${m.length ? 'Tap Delete to clear what you marked.' : 'Nothing marked in this group.'}</p></div>`;
    const done = !left.length;
    return `<div class="bd-scr bd-review">
      <div class="bd-nav"><button class="bd-round" data-a="home" aria-label="Back">${ic('<path d="M12.5 4.5L7 10l5.5 5.5"/>')}</button>
        <div class="bd-navt"><b>${GROUP[S.group].title}</b>${done ? '' : `<small>${Math.min(S.idx + 1, total)} of ${total}</small>`}</div><span></span></div>
      ${badge(true)}${body}
      <div class="bd-actions"><button class="bd-clear${done ? ' gone' : ''}" data-a="clear">${ic('<path d="M5 5l10 10M15 5L5 15"/>')}Clear</button>
        <button class="bd-undo" data-a="undo" aria-label="Undo" ${S.hist.length ? '' : 'disabled'}>${ic('<path d="M7 5L3.5 8.5 7 12"/><path d="M4 8.5h7.5a4.5 4.5 0 0 1 0 9H9"/>')}</button>
        <button class="bd-keep${done ? ' gone' : ''}" data-a="keep">${ic('<path d="M4.5 10.5l3.5 3.5 7.5-8"/>')}Keep</button></div>
      ${!m.length && !done ? '<p class="bd-hint">Swipe left to clear, right to keep</p>' : ''}
      <div class="bd-glassbar bd-delbar${m.length ? (S.lastMarked === 0 ? ' enter' : m.length > S.lastMarked ? ' bump' : '') : ' off'}"><div><b>${m.length ? `${m.length} marked · ${size(m.reduce((s, i) => s + i.kb, 0))}` : 'Nothing marked yet'}</b><small>Restorable for 30 days</small></div>
        <button class="bd-pill" data-a="delete" ${m.length ? '' : 'disabled'}>Delete ${m.length}</button></div></div>`;
  }
  function viewKept() {
    const items = inGroup(S.group);
    return `<div class="bd-scr"><div class="bd-nav"><button class="bd-round" data-a="home" aria-label="Back">${ic('<path d="M12.5 4.5L7 10l5.5 5.5"/>')}</button>
      <div class="bd-navt"><b>${GROUP[S.group].title}</b></div><span></span></div>
      <div class="bd-scroll"><div class="bd-grid">${items.map(it => `<div class="bd-tile">${thumb(it)}<span class="bd-capchip">${it.cap}</span></div>`).join('')}</div>
      <p class="bd-gridnote">${S.group === 'keep' ? 'Receipts, documents, recipes and addresses are always kept.' : 'Tap one to add it to your calendar.'}</p></div></div>`;
  }
  function viewDone() {
    const { n, kb } = S.cleared;
    return `<div class="bd-scr bd-done"><div class="bd-donevis"><i class="bd-glow"></i><i class="bd-ring"></i>
      <div class="bd-share"><div class="t"><span class="bd-disp">Bygones</span><small>DEC 2026</small></div><div class="n bd-disp">${n}</div>
      <div class="l bd-disp">screenshots I'll never need again, gone.</div><hr><div class="f">${size(kb)} · back on my iPhone</div><div class="p"><i class="bd-seal" style="width:6px;height:6px"></i>Cleaned privately on iPhone</div></div></div>
      <h3 class="bd-disp">All clear.</h3><p>${n} screenshot${n === 1 ? '' : 's'} gone, ${size(kb)} back. Your receipts and recipes are right where you left them.</p>
      <button class="bd-primary" data-a="share">Share to Stories</button><button class="bd-glassbtn" data-a="home">Done</button>
      <p class="bd-note">Changed your mind? Recently Deleted keeps them for 30 days.</p></div>`;
  }
  const VIEWS = { start: viewStart, scan: viewScan, home: viewHome, review: viewReview, kept: viewKept, done: viewDone };

  function render() {
    const status = '<div class="bd-status"><span>9:41</span><i class="bd-island"></i><span class="bd-sig"><b></b><i></i></span></div>';
    const n = markedHere().length;
    const alert = S.alert ? `<div class="bd-alertwrap"><div class="bd-alert" role="alertdialog" aria-label="Confirm delete"><b>Allow “Bygones” to delete ${n} photo${n === 1 ? '' : 's'}?</b>
      <p>${n === 1 ? 'This photo' : 'These photos'} will be moved to Recently Deleted.</p><div><button data-a="alert-no">Don’t Allow</button><button data-a="alert-yes">Delete</button></div></div></div>` : '';
    screen.innerHTML = status + VIEWS[S.screen]() + alert + '<div class="bd-toast" role="status"></div>';
    renderSteps();
    S.lastMarked = S.screen === 'review' ? markedHere().length : 0;
  }

  let toastT;
  function toast(t) {
    const el = $('.bd-toast'); el.textContent = t; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // ---------- Actions --------------------------------------------------------
  let scanTimer;
  function runScan() {
    S.screen = 'scan'; S.scanI = 0; render();
    const counts = { expired: 0, clutter: 0, keep: 0, doSomething: 0 };
    const tick = () => {
      const it = ITEMS[S.scanI];
      if (!it) {
        $('.bd-scan h3').textContent = 'Almost done';
        $('.bd-scan .bd-sub').textContent = 'Looking for doubles';
        scanTimer = setTimeout(() => { S.screen = 'home'; render(); }, reduceMotion ? 0 : 650);
        return;
      }
      S.scanI++; counts[it.g]++;
      $('.bd-curin').innerHTML = thumb(it) + `<span class="bd-readtag" data-g="${it.g}">${ic(GROUP[it.g].icon)}${it.v}</span>`;
      $('.bd-cur').dataset.g = it.g;
      $('.bd-reason-slot').innerHTML = reason(`${it.title} · ${it.detail}`).replace('bd-reason', 'bd-reason" style="justify-content:center');
      $('.bd-scan .bd-sub').textContent = `${S.scanI} of ${ITEMS.length} screenshots, on this iPhone`;
      const c = $(`[data-c="${it.g}"]`);
      c.querySelector('b').textContent = counts[it.g];
      c.querySelector('i').style.width = Math.min(100, counts[it.g] / S.scanI * 200) + '%';
      scanTimer = setTimeout(tick, reduceMotion ? 0 : 290);
    };
    tick();
  }
  let flying = false;
  function specks(card) {
    const sr = screen.getBoundingClientRect(), r = card.getBoundingClientRect(), k = sr.width / 360;
    const cx = (r.left - sr.left) / k, cy = (r.top - sr.top) / k, w = r.width / k, h = r.height / k;
    let html = '';
    for (let i = 0; i < 22; i++) {
      const a = (i * 137.5) % 360 * Math.PI / 180, d = 60 + (i * 53) % 110;
      html += `<i class="bd-speck" data-g="${card.dataset.g}" style="--s:${4 + i % 4 * 2}px;--x:${12 + cx + w * (0.15 + (i * 0.37) % 0.7)}px;--y:${12 + cy + h * (0.15 + (i * 0.53) % 0.7)}px;--dx:${Math.cos(a) * d - 40}px;--dy:${Math.sin(a) * d - 30}px;--r:${i * 47}deg"></i>`;
    }
    phone.insertAdjacentHTML('beforeend', html);
    setTimeout(() => $$('.bd-speck', phone).forEach(e => e.remove()), 800);
  }
  function decide(cleared) {
    const items = inGroup(S.group), it = items[S.idx];
    if (!it || flying) return;
    const card = $('.bd-card.d0');
    const commit = () => {
      flying = false;
      cleared ? S.marked.add(it.id) : S.marked.delete(it.id);
      S.hist.push({ id: it.id, cleared }); S.idx++; render();
      const t = $('.bd-navt small'); if (t) t.classList.add('tick');
      if (navigator.vibrate && tour.manual) try { navigator.vibrate(cleared ? 12 : 6); } catch (_) {}
    };
    if (card && !reduceMotion) {
      flying = true;
      card.classList.remove('drag'); card.style.transform = '';
      if (cleared) { specks(card); card.classList.add('dissolve'); }
      else card.classList.add('fly-r');
      setTimeout(commit, cleared ? 330 : 230);
    } else commit();
  }
  function act(a, el) {
    switch (a) {
      case 'scan': runScan(); break;
      case 'review': S.group = inGroup('expired').length ? 'expired' : 'clutter'; S.idx = 0; S.hist = []; S.screen = 'review'; render(); break;
      case 'open': {
        const g = el.dataset.g;
        if (!inGroup(g).length) return;
        S.group = g; S.idx = 0; S.hist = [];
        S.screen = g === 'keep' || g === 'doSomething' ? 'kept' : 'review'; render(); break;
      }
      case 'home': S.screen = 'home'; S.alert = false; render(); break;
      case 'clear': decide(true); break;
      case 'keep': decide(false); break;
      case 'undo': {
        const last = S.hist.pop(); if (!last) return;
        if (last.cleared) S.marked.delete(last.id);
        S.idx = Math.max(0, S.idx - 1); render(); break;
      }
      case 'delete': if (markedHere().length) { S.alert = true; render(); } break;
      case 'alert-no': S.alert = false; render(); break;
      case 'alert-yes': {
        const m = markedHere();
        m.forEach(i => { S.gone.add(i.id); S.marked.delete(i.id); });
        S.cleared = { n: m.length, kb: m.reduce((s, i) => s + i.kb, 0) };
        S.alert = false; S.hist = []; S.idx = 0; S.screen = 'done'; render(); break;
      }
      case 'share': toast('In the app, this opens the share sheet with your story card.'); break;
      case 'settings': toast('Settings has group switches, a weekly reminder and the privacy page.'); break;
    }
  }
  screen.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (b && !b.disabled) act(b.dataset.a, b);
  });

  // Swipe the front card, like the app.
  let drag = null;
  screen.addEventListener('pointerdown', e => {
    const card = e.target.closest('.bd-card.d0');
    if (card) drag = { card, x: e.clientX, y: e.clientY, on: false };
  });
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
      drag.on = true; if (!tour.manual) takeOver();
      drag.card.classList.add('drag');
    }
    const k = dx / (fitScale || 1);
    drag.card.style.transform = `translateX(${k}px) rotate(${k / 296 * 8}deg)`;
    const v = drag.card.querySelector('.bd-verdict');
    v.textContent = k < 0 ? 'Clear' : 'Keep'; v.className = 'bd-verdict ' + (k < 0 ? 'c' : 'k'); v.style.opacity = Math.abs(k) > 30 ? 1 : 0;
  });
  const endDrag = e => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.on) return;
    const k = (e.clientX - d.x) / (fitScale || 1);
    if (Math.abs(k) > 90) decide(k < 0);
    else { d.card.classList.remove('drag'); d.card.style.transform = ''; d.card.querySelector('.bd-verdict').style.opacity = 0; }
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  // ---------- Fit the phone to the space ------------------------------------
  const phone = $('.bd-phone'), box = $('.bd-phonebox'), stage = $('.bd-stage');
  let fitScale = 1;
  function fit() {
    const r = stage.getBoundingClientRect();
    fitScale = Math.min(1, r.height / 804, r.width / 384);
    phone.style.transform = `scale(${fitScale})`;
    box.style.width = 384 * fitScale + 'px'; box.style.height = 804 * fitScale + 'px';
  }
  addEventListener('resize', fit);
  fit();

  // ---------- Scroll-driven tour --------------------------------------------
  // The demo is pinned (sticky) in a tall .demo-scroll. Scrolling moves
  // through five stages; a fingertip performs each step going forward,
  // scrolling back rewinds. A tap on the phone hands control to the visitor;
  // "Start over" or a step number gives it back to the scroll.
  // Stages: 0 ready · 1 scanned · 2 reviewing · 3 all marked · 4 deleted.
  const tour = { manual: false, stage: 0, target: 0, busy: false };
  const scroller = root.closest('.demo-scroll');
  const bar = $('.bd-tourbar');
  const pointer = $('.bd-pointer');
  const callout = $('.bd-callout');
  const STEPS = {
    1: ['Scan', 'Apple Intelligence reads each screenshot on the iPhone and sorts it: expired, clutter, worth keeping.'],
    2: ['Review', 'Bygones lists what it thinks you’re done with. Each card says why. Nothing is deleted yet.'],
    3: ['Clear or keep', 'Tap Clear or Keep, or swipe the card. Undo takes back the last one.'],
    4: ['Delete', 'iOS asks you to confirm. Cleared screenshots wait in Recently Deleted for 30 days.'],
  };

  function renderSteps() {
    $$('.bd-steps li').forEach(li => {
      const n = +li.dataset.step;
      li.classList.toggle('on', n === Math.max(1, tour.stage));
      li.classList.toggle('past', n < tour.stage);
    });
  }

  let lit = null;
  function showCallout(el, n) {
    hideCallout();
    if (!el || !STEPS[n]) return;
    lit = el; el.classList.add('bd-lit');
    const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(), pb = box.getBoundingClientRect();
    callout.innerHTML = `<small>Step ${n} of 4</small><strong>${STEPS[n][0]}</strong>${STEPS[n][1]}` +
      (n < 4 ? '<em>Keep scrolling for the next step</em>' : '<em>Tap the phone to try it yourself</em>');
    const cw = callout.offsetWidth;
    let left = r.left - s.left + r.width / 2 - cw / 2;
    left = Math.max(pb.left - s.left - 40, Math.min(left, pb.right - s.left - cw + 40));
    left = Math.max(0, Math.min(left, s.width - cw));
    callout.style.left = left + 'px';
    const below = r.top + r.height / 2 - pb.top < pb.height * 0.5;
    const ch = callout.offsetHeight;
    let top = below ? r.bottom - s.top + 12 : r.top - s.top - ch - 12;
    top = Math.max(0, Math.min(top, s.height - ch));
    callout.style.top = top + 'px';
    callout.classList.add('show');
  }
  function hideCallout() {
    if (lit) { lit.classList.remove('bd-lit'); lit = null; }
    callout.classList.remove('show');
  }

  function updateBar() {
    screen.classList.toggle('bd-lock', !tour.manual);
    bar.innerHTML = tour.manual
      ? '<span class="bd-tb-note">You’re in control</span><button type="button" data-tour="restart">Start over</button>'
      : `<span class="bd-tb-note live">${tour.stage < 4 ? 'Keep scrolling' : 'Done · tap the phone to try it'}</span><button type="button" data-tour="take">Take over</button>`;
  }

  // The animation for step n only continues while the scroll still asks for
  // step n. Scroll on (or back) and it's dropped, so the demo never lags.
  const onScreen = () => { const r = scroller.getBoundingClientRect(); return r.top <= 2 && r.bottom >= innerHeight - 2; };
  const live = n => { if (tour.manual || tour.target !== n || !onScreen()) throw 0; };
  const pause = async (ms, n) => { await wait(ms); live(n); };
  async function press(sel, n, quick) {
    live(n);
    const el = $(sel, screen);
    if (!el) throw 0;
    showCallout(el, n);
    const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
    root.classList.add('pointing');
    pointer.style.transform = `translate(${r.left - s.left + r.width / 2}px, ${r.top - s.top + r.height / 2}px)`;
    await pause(quick ? 260 : 600, n);
    pointer.classList.add('down');
    await pause(110, n);
    pointer.classList.remove('down');
    el.click();
  }
  const until = test => new Promise(r => { const t = setInterval(() => { if (test()) { clearInterval(t); r(); } }, 50); });

  function setStage(n) {
    hideCallout(); clearTimeout(scanTimer); flying = false;
    Object.assign(S, { group: 'expired', idx: 0, hist: [], alert: false, marked: new Set(), gone: new Set(), cleared: { n: 0, kb: 0 } });
    const exp = ITEMS.filter(i => i.g === 'expired');
    S.screen = ['start', 'home', 'review', 'review', 'done'][n];
    if (n === 3) { exp.forEach(i => { S.marked.add(i.id); S.hist.push({ id: i.id, cleared: true }); }); S.idx = exp.length; }
    if (n === 4) { exp.forEach(i => S.gone.add(i.id)); S.cleared = { n: exp.length, kb: exp.reduce((s, i) => s + i.kb, 0) }; }
    tour.stage = n;
    render();
  }

  async function stepForward(n) {
    if (n === 1) {
      await press('[data-a="scan"]', 1);
      await until(() => S.screen === 'home' || tour.manual || tour.target !== 1);
      live(1);
      showCallout($('.bd-hero-n', screen), 1);
    }
    if (n === 2) { await press('[data-a="review"]', 2); showCallout($('.bd-card.d0 .bd-reason', screen), 2); }
    if (n === 3) {
      let first = true;
      while (S.idx < inGroup('expired').length) { await press('[data-a="clear"]', 3, !first); first = false; await pause(380, 3); }
      showCallout($('.bd-delbar', screen), 3);
    }
    if (n === 4) {
      await press('[data-a="delete"]', 4);
      await pause(450, 4);
      await press('[data-a="alert-yes"]', 4);
      showCallout($('.bd-note', screen), 4);
    }
    tour.stage = n;
    renderSteps();
  }

  async function drive() {
    if (tour.busy || tour.manual) return;
    tour.busy = true; updateBar();
    while (!tour.manual && tour.stage !== tour.target) {
      const next = tour.target;
      if (next === tour.stage + 1 && !reduceMotion && onScreen()) {
        try { await stepForward(next); }
        catch (_) {
          if (tour.manual) break;
          // Scrolled on mid-animation: finish this step at once, then go on.
          setStage(tour.target > next ? next : tour.target);
        }
      } else setStage(next);
    }
    tour.busy = false;
    root.classList.remove('pointing');
    updateBar();
  }

  function stageFromScroll() {
    const r = scroller.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / ((r.height - innerHeight) || 1)));
    return p < 0.08 ? 0 : p < 0.27 ? 1 : p < 0.46 ? 2 : p < 0.66 ? 3 : 4;
  }
  function scrollToStage(n) {
    const r = scroller.getBoundingClientRect();
    const p = [0, 0.17, 0.36, 0.56, 0.8][n];
    scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * p + (n === 0 ? 1 : 0), behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (tour.manual) return;
      tour.target = stageFromScroll();
      drive();
    });
  }, { passive: true });

  function takeOver() {
    hideCallout();
    tour.manual = true; tour.target = tour.stage;
    root.classList.remove('pointing');
    updateBar();
  }
  function startOver() {
    tour.manual = false;
    setStage(0); tour.target = 0;
    updateBar();
    scrollToStage(0);
  }

  // A real tap or key press on the phone = the visitor takes over.
  ['click', 'keydown'].forEach(type => screen.addEventListener(type, e => {
    if (e.isTrusted && !tour.manual) takeOver();
  }, { capture: true }));
  // While the tour drives, the wheel over the phone scrolls the page.
  screen.addEventListener('wheel', e => {
    if (tour.manual || e.ctrlKey) return;
    e.preventDefault();
    scrollBy(0, e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY);
  }, { passive: false });
  bar.addEventListener('click', e => {
    const b = e.target.closest('[data-tour]');
    if (b) b.dataset.tour === 'restart' ? startOver() : takeOver();
  });
  $('.bd-steps').addEventListener('click', e => {
    const li = e.target.closest('li');
    if (!li) return;
    tour.manual = false; updateBar();
    scrollToStage(+li.dataset.step);
  });

  render();
  updateBar();
  tour.target = stageFromScroll();
  if (tour.target) setStage(tour.target);
})();

// Light / Dark, shared by the demo and the footer.
(function () {
  function set(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('bygones-theme', t); } catch (_) {}
    document.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === t)));
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.bd-themes [data-t], .theme-switch [data-t]');
    if (b) set(b.dataset.t);
  });
  set(document.documentElement.dataset.theme || 'light');
})();
