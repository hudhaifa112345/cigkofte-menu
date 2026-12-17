/* Menu app: render, item sheet with options, cart, checkout, WhatsApp message.
   Everything user-visible comes from window.RESTAURANT (data.js). Text is escaped before it reaches innerHTML. */
(function () {
  'use strict';
  const R = window.RESTAURANT;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => Number(n).toLocaleString('en-US');
  const money = (n) => `${fmt(n)} ${R.currency}`;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icon = (id) => `<svg class="i"><use href="#i-${id}"/></svg>`;

  /* ---------- theme ---------- */
  const t = R.theme || {};
  const map = { bg: '--bg', card: '--card', ink: '--ink', ink2: '--ink-2', muted: '--muted', line: '--line', brand: '--brand', onBrand: '--on-brand', cta: '--cta', onCta: '--on-cta', ok: '--ok', bad: '--bad' };
  Object.entries(map).forEach(([k, v]) => { if (t[k]) document.documentElement.style.setProperty(v, t[k]); });

  /* ---------- index ---------- */
  const items = new Map();
  R.categories.forEach((c) => c.items.forEach((it) => items.set(it.id, { ...it, cat: c.id })));
  const priced = (it) => typeof it.price === 'number';
  const mono = (name) => esc(name.replace(/^(وجبة|دورم|سوشي|شراب)\s+/, '').trim().charAt(0));

  /* ---------- state (persisted per restaurant) ---------- */
  const KEY = 'menu-cart-' + R.slug;
  let state = { type: R.orderTypes[0], lines: [] };
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.lines)) state = s; } catch (e) { /* storage blocked */ }
  // Stored data is untrusted (anyone can edit their own storage): keep only well-formed lines.
  if (!R.orderTypes.includes(state.type)) state.type = R.orderTypes[0];
  state.lines = state.lines.filter((l) => l && items.has(l.id) && Number.isInteger(l.qty) && l.qty > 0 && l.qty < 100
    && Array.isArray(l.picks) && l.picks.every((p) => Array.isArray(p) && p.every(Number.isInteger)))
    .map((l) => ({ id: l.id, qty: l.qty, picks: l.picks, key: String(l.key || ''), note: typeof l.note === 'string' ? l.note.slice(0, 140) : '' }));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } };

  /* ---------- pricing ---------- */
  function unitPrice(it, picks) {
    let base = it.price, add = 0;
    (it.options || []).forEach((g, gi) => {
      const sel = picks[gi] || [];
      sel.forEach((ci) => {
        const ch = g.choices[ci]; if (!ch) return;
        if (g.type === 'one' && g.sets) base = ch.price; else add += ch.price || 0;
      });
    });
    return base + add;
  }
  const lineLabel = (it, picks) => (it.options || []).flatMap((g, gi) => (picks[gi] || []).map((ci) => g.choices[ci] && g.choices[ci].name)).filter(Boolean).join('، ');
  const totals = () => state.lines.reduce((a, l) => { const it = items.get(l.id); a.n += l.qty; a.sum += l.qty * unitPrice(it, l.picks); return a; }, { n: 0, sum: 0 });

  /* ---------- header ---------- */
  document.title = `${R.name} – المنيو`;
  $('#r-name').textContent = R.name;
  $('#r-branch').textContent = R.branch;
  $('#r-hours').textContent = R.hours;
  $('#r-open').hidden = !R.open24;
  $('#logo').src = R.logo; $('#logo').alt = `شعار ${R.name}`;
  if (R.cover) $('#cover-img').src = R.cover; else $('#cover-img').remove();
  $('#wa-top').href = `https://wa.me/${R.whatsapp}`;
  $('#share').addEventListener('click', async () => {
    const data = { title: R.name, text: `منيو ${R.name}`, url: location.href.split('#')[0] };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); toast('تم نسخ رابط المنيو'); }
    } catch (e) { /* user closed the share sheet */ }
  });
  $('#r-addr span').textContent = R.address; $('#r-addr').href = R.mapsUrl;
  $('#r-tel bdi').textContent = R.phoneDisplay; $('#r-tel').href = 'tel:' + R.phone; $('#r-tel').setAttribute('aria-label', 'اتصال ' + R.phoneDisplay);

  /* ---------- order type segments ---------- */
  const TYPE_LABEL = { pickup: 'استلام', delivery: 'توصيل' };
  function renderSeg(el) {
    el.innerHTML = R.orderTypes.map((k) => `<button type="button" data-type="${k}" aria-pressed="${state.type === k}" class="${state.type === k ? 'on' : ''}">${TYPE_LABEL[k]}</button>`).join('');
  }
  function setType(k) { state.type = k; save(); $$('.seg').forEach(renderSeg); syncCheckout(); }
  $$('.seg').forEach((el) => { renderSeg(el); el.addEventListener('click', (e) => { const b = e.target.closest('button[data-type]'); if (b) setType(b.dataset.type); }); });

  /* ---------- filters ---------- */
  const allTags = [...new Set([...items.values()].flatMap((i) => i.tags || []))];
  const activeTags = new Set();
  const filters = $('#tags');
  filters.innerHTML = allTags.map((tg) => `<button type="button" aria-pressed="false">${esc(tg)}</button>`).join('');
  filters.hidden = !allTags.length;
  filters.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const tg = b.textContent; activeTags.has(tg) ? activeTags.delete(tg) : activeTags.add(tg);
    b.classList.toggle('on'); b.setAttribute('aria-pressed', activeTags.has(tg)); applyFilter();
  });

  /* ---------- cards ---------- */
  const chipsFor = (it) => (it.tags || []).map((tg) => `<span class="chip ${tg === 'حار' ? 'hot' : 'tag'}">${esc(tg)}</span>`).join('') + (it.soldOut ? '<span class="chip so">نفد</span>' : '');
  const priceHtml = (it) => priced(it) ? `${it.from ? '<small>من </small>' : ''}${money(it.price)}` : 'السعر عند الكاشير';
  const pic = (it) => it.img ? `<img src="${esc(it.img)}" alt="" loading="lazy" decoding="async">` : `<span class="mono" aria-hidden="true">${mono(it.name)}</span>`;
  const addBtn = (it, cls = 'add') => priced(it) && !it.soldOut ? `<button type="button" class="${cls}" data-add="${esc(it.id)}" aria-label="أضف ${esc(it.name)}">${icon('plus')}</button>` : '';
  const badgeCls = (tg) => (tg === 'جديد' ? ' new' : tg === 'حار' ? ' hot' : '');

  function renderMenu() {
    $('#cats-row').innerHTML = R.categories.map((c) => `<a href="#c-${esc(c.id)}" data-cat="${esc(c.id)}">${esc(c.name)}</a>`).join('');
    $('#menu').innerHTML = R.categories.map((c) => `
      <section class="sec" id="c-${esc(c.id)}" aria-labelledby="h-${esc(c.id)}">
        <h2 id="h-${esc(c.id)}">${esc(c.name)}</h2>${c.desc ? `<p class="sd">${esc(c.desc)}</p>` : ''}
        <div class="list">${c.items.map((it) => `
          <article class="card${it.soldOut ? ' sold' : ''}" data-id="${esc(it.id)}" data-text="${esc((it.name + ' ' + (it.desc || '')).toLowerCase())}" data-tags="${esc((it.tags || []).join('|'))}">
            <button type="button" class="card-main" data-open="${esc(it.id)}">
              <span class="txt"><span class="nm">${esc(it.name)}</span>${it.desc ? `<span class="desc">${esc(it.desc)}</span>` : ''}<span class="chips">${chipsFor(it)}</span><span class="price${priced(it) ? '' : ' na'}">${priceHtml(it)}</span></span>
              <span class="pic">${pic(it)}</span>
            </button>${addBtn(it)}
          </article>`).join('')}</div>
      </section>`).join('') + '<p class="empty-search" id="no-res" hidden>ما لقينا شي بهذا الاسم.</p>';

    $('#carousels').innerHTML = (R.carousels || []).map((cv, ci) => {
      const list = cv.ids.map((id) => items.get(id)).filter(Boolean);
      if (!list.length) return '';
      return `<section class="fs" aria-labelledby="fs-h${ci}">
        <h2 class="sec-t" id="fs-h${ci}">${esc(cv.title)}</h2>
        <ul class="fs-track">${list.map((it, i) => `
          <li class="fs-slide" role="group" aria-roledescription="شريحة" aria-label="الشريحة ${i + 1} من ${list.length}">
            <div class="fc"><button type="button" class="fc-main" data-open="${esc(it.id)}">
              <span class="fc-ph">${pic(it)}${(it.tags || [])[0] ? `<span class="badge${badgeCls(it.tags[0])}">${esc(it.tags[0])}</span>` : ''}</span>
              <span class="fc-nm">${esc(it.name)}</span><span class="fc-d">${esc(it.desc || '')}</span>
              <span class="fc-pr">${priceHtml(it)}</span>
            </button>${addBtn(it, 'fc-add')}</div>
          </li>`).join('')}</ul>
        <div class="fs-dots">${list.map((_, i) => `<button type="button" aria-label="الشريحة ${i + 1}"></button>`).join('')}</div>
      </section>`;
    }).join('');
  }
  renderMenu();

  /* ---------- search + filter ---------- */
  const q = $('#q');
  function applyFilter() {
    const term = q.value.trim().toLowerCase().slice(0, 40);
    let any = false;
    $$('.sec').forEach((sec) => {
      let shown = 0;
      $$('.card', sec).forEach((card) => {
        const tags = card.dataset.tags ? card.dataset.tags.split('|') : [];
        const ok = (!term || card.dataset.text.includes(term)) && [...activeTags].every((tg) => tags.includes(tg));
        card.hidden = !ok; if (ok) shown++;
      });
      sec.hidden = !shown; if (shown) any = true;
    });
    $('#no-res').hidden = any;
    $('#carousels').hidden = !!(term || activeTags.size);
  }
  q.addEventListener('input', applyFilter);

  /* ---------- carousels: dots + autoplay ---------- */
  $$('.fs').forEach((fs) => {
    const track = $('.fs-track', fs), dots = $$('.fs-dots button', fs);
    const slides = () => $$('.fs-slide', track);
    const current = () => {
      const mid = track.getBoundingClientRect().left + track.clientWidth / 2;
      let best = 0, bd = Infinity;
      slides().forEach((sl, i) => { const r = sl.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = i; } });
      return best;
    };
    const go = (i) => { const sl = slides()[i]; if (!sl) return; const tr = track.getBoundingClientRect(), r = sl.getBoundingClientRect(); track.scrollTo({ left: track.scrollLeft + (r.left + r.width / 2) - (tr.left + tr.width / 2), behavior: reduced ? 'auto' : 'smooth' }); };
    const paint = () => { const c = current(); dots.forEach((d, i) => { d.classList.toggle('on', i === c); d.setAttribute('aria-current', i === c ? 'true' : 'false'); }); };
    let raf; track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); }, { passive: true });
    dots.forEach((d, i) => d.addEventListener('click', () => { pause(); go(i); }));
    paint();
    let hold = false, t;
    const pause = () => { hold = true; clearTimeout(t); t = setTimeout(() => { hold = false; }, 6000); };
    ['pointerdown', 'touchstart', 'wheel', 'focusin'].forEach((ev) => track.addEventListener(ev, pause, { passive: true }));
    if (!reduced && slides().length > 1) setInterval(() => {
      if (hold || document.hidden || $('#view-menu').hidden) return;
      const r = track.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      go((current() + 1) % slides().length);
    }, 4000);
  });

  /* ---------- sticky category bar ---------- */
  const catsRow = $('#cats-row'), cats = $('#cats');
  function markCat(id) {
    $$('a', catsRow).forEach((a) => { const on = a.dataset.cat === id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    const on = $('a.on', catsRow);
    if (on) catsRow.scrollTo({ left: on.offsetLeft - (catsRow.clientWidth - on.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
  }
  // Scroll spy: the active chip is the last section whose top has passed under the bar.
  let curCat;
  function spy() {
    if ($('#view-menu').hidden) return;
    const line = cats.getBoundingClientRect().bottom + 12;
    let id = null;
    const secs = $$('.sec').filter((sec) => !sec.hidden);
    for (const sec of secs) { if (sec.getBoundingClientRect().top <= line) id = sec.id.slice(2); else break; }
    if (secs.length && scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) id = secs[secs.length - 1].id.slice(2); // page end
    if (id !== curCat) { curCat = id; markCat(id); }
  }
  addEventListener('scroll', spy, { passive: true }); // a handful of rect reads per scroll event
  catsRow.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-cat]'); if (!a) return; e.preventDefault();
    const sec = $('#c-' + a.dataset.cat); if (!sec) return;
    window.scrollTo({ top: sec.getBoundingClientRect().top + scrollY - cats.offsetHeight + 1, behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ---------- sheets ---------- */
  function openSheet(d) {
    d.showModal(); document.body.style.overflow = 'hidden';
    void d.offsetHeight; d.classList.add('in'); // reflow first so the slide-up transition runs
  }
  function closeSheet(d) {
    if (!d.open) return;
    d.classList.remove('in');
    const done = () => { d.close(); if (!$$('dialog[open]').length) document.body.style.overflow = ''; };
    reduced ? done() : setTimeout(done, 300);
  }
  $$('dialog.sheet').forEach((d) => {
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) closeSheet(d); });
    d.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(d); });
  });

  /* ---------- item sheet ---------- */
  const itemSheet = $('#item-sheet');
  let cur = null; // { it, picks, qty }
  function openItem(id) {
    const it = items.get(id); if (!it || !priced(it) || it.soldOut) { if (it) toast(it.soldOut ? 'هذا الصنف نفد حالياً' : 'اسأل الكاشير عن سعره'); return; }
    cur = { it, qty: 1, picks: (it.options || []).map((g) => (g.type === 'one' && g.required ? [0] : [])) };
    $('#it-body').innerHTML = `
      <div class="hero-img">${it.img ? `<img src="${esc(it.img)}" alt="${esc(it.name)}">` : `<span class="mono" aria-hidden="true">${mono(it.name)}</span>`}</div>
      <div class="pad"><h2 id="it-h">${esc(it.name)}</h2>${it.desc ? `<p class="pdesc">${esc(it.desc)}</p>` : ''}
      ${(it.options || []).map((g, gi) => `
        <fieldset class="grp" data-g="${gi}">
          <legend class="sr">${esc(g.name)}</legend>
          <h4 aria-hidden="true"><span>${esc(g.name)}</span>${g.required ? '<small class="req">مطلوب</small>' : g.max ? `<small>حتى ${g.max}</small>` : ''}</h4>
          ${g.choices.map((ch, ci) => `<label class="opt"><input type="${g.type === 'one' ? 'radio' : 'checkbox'}" name="g${gi}" value="${ci}" ${cur.picks[gi].includes(ci) ? 'checked' : ''}><span>${esc(ch.name)}</span>${g.type === 'one' && g.sets ? `<em>${money(ch.price)}</em>` : ch.price ? `<em>+${money(ch.price)}</em>` : ''}</label>`).join('')}
        </fieldset>`).join('')}
      <label class="note fld"><span>ملاحظات <small>(اختياري)</small></span><textarea class="inp" id="it-note" maxlength="140" placeholder="مثلاً: بدون بصل"></textarea></label></div>`;
    $('#it-body').scrollTop = 0;
    paintItem(); openSheet(itemSheet);
  }
  $('#it-body').addEventListener('change', (e) => {
    const inp = e.target; if (!cur || !inp.name || !inp.name.startsWith('g')) return;
    const gi = +inp.name.slice(1), g = cur.it.options[gi];
    if (g.type === 'one') cur.picks[gi] = [+inp.value];
    else {
      const sel = $$(`input[name="g${gi}"]:checked`, itemSheet).map((x) => +x.value);
      if (g.max && sel.length > g.max) { inp.checked = false; toast(`تگدر تختار ${g.max} بس`); return; }
      cur.picks[gi] = sel;
    }
    $(`.grp[data-g="${gi}"]`, itemSheet).classList.remove('err');
    paintItem();
  });
  function paintItem() {
    $('#it-qty').textContent = cur.qty;
    $('#it-minus').disabled = cur.qty <= 1;
    $('#it-add').textContent = `أضف إلى الطلب · ${money(unitPrice(cur.it, cur.picks) * cur.qty)}`;
  }
  $('#it-minus').addEventListener('click', () => { if (cur.qty > 1) { cur.qty--; paintItem(); } });
  $('#it-plus').addEventListener('click', () => { if (cur.qty < 50) { cur.qty++; paintItem(); } });
  $('#it-add').addEventListener('click', () => {
    const miss = (cur.it.options || []).findIndex((g, gi) => g.required && !cur.picks[gi].length);
    if (miss > -1) { const el = $(`.grp[data-g="${miss}"]`, itemSheet); el.classList.add('err'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    const note = ($('#it-note').value || '').trim().slice(0, 140);
    addLine(cur.it.id, cur.picks, cur.qty, note);
    closeSheet(itemSheet);
  });

  document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add) {
      e.stopPropagation();
      const it = items.get(add.dataset.add);
      if (it.options && it.options.length) openItem(it.id); else addLine(it.id, [], 1, '');
      return;
    }
    const op = e.target.closest('[data-open]'); if (op) openItem(op.dataset.open);
  });

  /* ---------- cart ---------- */
  function addLine(id, picks, qty, note) {
    const key = id + '|' + JSON.stringify(picks) + '|' + note;
    const ex = state.lines.find((l) => l.key === key);
    if (ex) ex.qty = Math.min(99, ex.qty + qty); else state.lines.push({ key, id, picks, qty, note });
    save(); syncCart(true); toast('تمت الإضافة إلى طلبك');
  }
  function changeQty(key, d) {
    const l = state.lines.find((x) => x.key === key); if (!l) return;
    l.qty = Math.max(0, Math.min(99, l.qty + d));
    state.lines = state.lines.filter((x) => x.qty > 0);
    save(); syncCart(false);
  }
  const lineHtml = (l, sm) => {
    const it = items.get(l.id), sub = [lineLabel(it, l.picks), l.note].filter(Boolean).join(' · ');
    return `<li><span class="nm2">${esc(it.name)}${sub ? `<span class="ls">${esc(sub)}</span>` : ''}</span>
      <span class="qty${sm ? ' sm' : ''}"><button type="button" data-q="-1" data-k="${esc(l.key)}" aria-label="إنقاص">−</button><b>${l.qty}</b><button type="button" data-q="1" data-k="${esc(l.key)}" aria-label="زيادة">+</button></span>
      <span class="pr">${money(unitPrice(it, l.picks) * l.qty)}</span></li>`;
  };
  function syncCart(bump) {
    const { n, sum } = totals();
    $('#cartbar').classList.toggle('show', n > 0 && !$('#view-menu').hidden);
    $('#cb-n').textContent = n; $('#cb-t').textContent = money(sum);
    if (bump && !reduced) { const c = $('#cb-n'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
    $('#cart-lines').innerHTML = state.lines.map((l) => lineHtml(l, true)).join('');
    $('#to-co').textContent = `إتمام الطلب · ${money(sum)}`;
    if (!n) closeSheet($('#cart-sheet'));
    syncCheckout();
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) changeQty(b.dataset.k, +b.dataset.q); });
  $('#cartbar-btn').addEventListener('click', () => openSheet($('#cart-sheet')));
  $('#to-co').addEventListener('click', () => closeSheet($('#cart-sheet')));

  let toastT;
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 1800); }

  /* ---------- checkout ---------- */
  const co = $('#co');
  $('#co-sub').textContent = `${R.name} · ${R.branch}`;
  $('#cc').textContent = R.countryCode;
  const PAY = { pickup: [['cash', 'نقدي'], ['counter', 'الدفع عند الكاشير']], delivery: [['cod', 'نقدي عند التسليم']] };
  let geo = '';
  function normPhone(v) {
    let d = String(v).replace(/[^\d٠-٩]/g, '').replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
    if (d.startsWith('964')) d = d.slice(3);
    if (d.startsWith('0')) d = d.slice(1);
    return /^7\d{9}$/.test(d) ? '0' + d : null;
  }
  function syncCheckout() {
    const del = state.type === 'delivery';
    $('#delivery-f').hidden = !del; $('#pickup-f').hidden = del;
    const pay = $('#pay'), chosen = (co.querySelector('input[name=pay]:checked') || {}).value;
    pay.innerHTML = PAY[state.type].map(([v, l], i) => `<label><input type="radio" name="pay" value="${v}" ${(chosen ? chosen === v : i === 0) ? 'checked' : ''}>${l}</label>`).join('');
    if (!co.querySelector('input[name=pay]:checked')) pay.querySelector('input').checked = true;
    $('#co-lines').innerHTML = state.lines.map((l) => lineHtml(l, false)).join('') || '<li class="empty-co">طلبك فارغ.</li>';
    const { n, sum } = totals();
    $('#sum').innerHTML = `<div><span>المجموع الفرعي</span><span>${money(sum)}</span></div>${del ? '<div><span>رسوم التوصيل</span><span>تتأكد على واتساب</span></div>' : ''}<div class="tot"><span>الإجمالي</span><span>${money(sum)}${del ? ' + التوصيل' : ''}</span></div><div class="sub2"><span>يوصلك تأكيد الطلب على واتساب.</span></div>`;
    $('#send').textContent = `تأكيد الطلب · ${money(sum)}`;
    validate(false);
    if (!n && !$('#view-co').hidden) location.hash = '';
  }
  function validate(show) {
    const name = co.name.value.trim(), phone = normPhone(co.phone.value), addr = co.address.value.trim();
    const okName = name.length >= 2, okPhone = !!phone, okAddr = state.type !== 'delivery' || addr.length >= 6;
    if (show) { $('#f-name').classList.toggle('bad', !okName); $('#f-phone').classList.toggle('bad', !okPhone); $('#f-addr').classList.toggle('bad', !okAddr); }
    const ok = okName && okPhone && okAddr && state.lines.length > 0;
    $('#send').disabled = !ok;
    return ok;
  }
  co.addEventListener('input', (e) => { const f = e.target.closest('.fld'); if (f) f.classList.remove('bad'); validate(false); });
  co.addEventListener('focusout', (e) => { if (e.target.value) validate(true); });
  $('#geo').addEventListener('click', () => {
    const st = $('#geo-st');
    if (!navigator.geolocation) { st.textContent = 'جهازك ما يدعم تحديد الموقع.'; return; }
    st.textContent = 'جاري تحديد موقعك…';
    navigator.geolocation.getCurrentPosition((p) => {
      geo = `https://maps.google.com/?q=${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`;
      st.textContent = 'تم تحديد موقعك ✓';
    }, () => { st.textContent = 'ما گدرنا نحدد موقعك، اكتب العنوان.'; }, { enableHighAccuracy: true, timeout: 10000 });
  });
  function message() {
    const f = co, del = state.type === 'delivery';
    const clean = (s, n) => String(s || '').replace(/[*_~`]/g, '').trim().slice(0, n);
    const L = [`*طلب جديد – ${R.name}*`, `نوع الطلب: ${TYPE_LABEL[state.type]}`];
    if (!del && f.table.value.trim()) L.push(`رقم الطاولة: ${clean(f.table.value.replace(/\D/g, ''), 3)}`);
    L.push(`الاسم: ${clean(f.name.value, 60)}`, `الهاتف: ${normPhone(f.phone.value)}`);
    if (del) {
      L.push(`العنوان: ${clean(f.address.value, 200)}`);
      if (f.landmark.value.trim()) L.push(`علامة مميزة: ${clean(f.landmark.value, 100)}`);
      if (geo) L.push(`الموقع: ${geo}`);
    }
    L.push('', '*الطلب:*');
    state.lines.forEach((l) => {
      const it = items.get(l.id), opt = lineLabel(it, l.picks);
      L.push(`${l.qty} × ${it.name}${opt ? ` (${opt})` : ''} = ${money(unitPrice(it, l.picks) * l.qty)}`);
      if (l.note) L.push(`   ملاحظة: ${clean(l.note, 140)}`);
    });
    L.push('', `*الإجمالي: ${money(totals().sum)}*${del ? ' + التوصيل' : ''}`);
    const pay = co.querySelector('input[name=pay]:checked');
    if (pay) L.push(`الدفع: ${pay.parentElement.textContent.trim()}`);
    if (f.notes.value.trim()) L.push(`ملاحظات: ${clean(f.notes.value, 200)}`);
    return L.join('\n');
  }
  co.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate(true)) { const bad = $('.fld.bad', co); if (bad) bad.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    const url = `https://wa.me/${R.whatsapp}?text=${encodeURIComponent(message())}`;
    window.location.href = url;
  });
  window.__menuMessage = message; // for testing

  /* ---------- routing ---------- */
  let lastY = 0;
  function route() {
    const co = location.hash === '#checkout' && state.lines.length > 0;
    if (co && $('#view-co').hidden) lastY = scrollY;
    $('#view-menu').hidden = co; $('#view-co').hidden = !co; document.body.classList.toggle('co-on', co);
    const v = co ? $('#view-co') : $('#view-menu');
    if (!reduced) { v.classList.remove('view-enter'); void v.offsetWidth; v.classList.add('view-enter'); }
    window.scrollTo(0, co ? 0 : lastY);
    if (location.hash === '#checkout' && !co) history.replaceState(null, '', location.pathname);
    syncCart(false); spy();
  }
  $('.back').addEventListener('click', (e) => { e.preventDefault(); history.length > 1 && location.hash === '#checkout' ? history.back() : (location.hash = ''); });
  addEventListener('hashchange', route);
  route();

})();
