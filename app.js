/* Menu app: render, item sheet, cart, checkout, WhatsApp message.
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
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- theme ---------- */
  const t = R.theme || {};
  const map = { bg: '--bg', card: '--card', ink: '--ink', ink2: '--ink-2', muted: '--muted', line: '--line', brand: '--brand', onBrand: '--on-brand', cta: '--cta', onCta: '--on-cta', ok: '--ok', bad: '--bad' };
  Object.entries(map).forEach(([k, v]) => { if (t[k]) document.documentElement.style.setProperty(v, t[k]); });

  /* ---------- index ---------- */
  const items = new Map();
  R.categories.forEach((c) => c.items.forEach((it) => items.set(it.id, { ...it, cat: c.id })));
  const orderable = (it) => (it.variants && it.variants.length) || typeof it.price === 'number';
  const unit = (it, v) => (it.variants ? it.variants[v].price : it.price);
  const vName = (it, v) => (it.variants ? it.variants[v].name : '');
  const count = (n) => (n === 1 ? 'صنف واحد' : n === 2 ? 'صنفين' : n <= 10 ? `${n} أصناف` : `${n} صنف`);
  const dishes = (n) => (n === 1 ? 'طبق واحد' : n === 2 ? 'طبقين' : n <= 10 ? `${n} أطباق` : `${n} طبق`);

  /* ---------- state (persisted per restaurant) ---------- */
  const KEY = 'menu-cart-v2-' + R.slug;
  let state = { type: R.orderTypes[0], lines: [] };
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.lines)) state = s; } catch (e) { /* storage blocked */ }
  // Stored data is untrusted (anyone can edit their own storage): keep only well-formed lines.
  if (!R.orderTypes.includes(state.type)) state.type = R.orderTypes[0];
  state.lines = state.lines.filter((l) => {
    const it = l && items.get(l.id);
    if (!it || !orderable(it) || !Number.isInteger(l.qty) || l.qty < 1 || l.qty > 99 || !Number.isInteger(l.v)) return false;
    return it.variants ? l.v >= 0 && l.v < it.variants.length : l.v === -1;
  }).map((l) => ({ id: l.id, v: l.v, qty: l.qty }));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } };
  const totals = () => state.lines.reduce((a, l) => { a.n += l.qty; a.sum += l.qty * unit(items.get(l.id), l.v); return a; }, { n: 0, sum: 0 });

  /* ---------- hero ---------- */
  document.title = `${R.name} – المنيو`;
  $('#r-name').textContent = R.name;
  $('#r-tag').textContent = R.tagline || '';
  $('#r-claim').textContent = R.claim || ''; $('#r-claim').hidden = !R.claim;
  $('#r-hours').textContent = R.hours || '';
  $('#r-open').hidden = !R.open24;
  if (R.cover) $('#cover-img').src = R.cover; else $('#cover-img').remove();
  $('#wa-top').href = `https://wa.me/${R.whatsapp}`;
  $('#r-addr').href = R.mapsUrl;
  $('#r-a1').textContent = R.address.line1; $('#r-a2').textContent = R.address.line2;
  $('#r-phone').textContent = R.phoneDisplay; $('#r-tel').href = 'tel:' + R.phone; $('#r-tel').setAttribute('aria-label', 'اتصل بينا ' + R.phoneDisplay);
  $('#share').addEventListener('click', async () => {
    const data = { title: R.name, text: `منيو ${R.name}`, url: location.href.split('#')[0] };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); toast('تم نسخ رابط المنيو'); }
    } catch (e) { /* user closed the share sheet */ }
  });

  /* ---------- order type ---------- */
  const TYPES = {
    pickup: { label: 'استلام من داخل المطعم', sub: 'تطلب من طاولتك أو تستلمه من الكاشير', hint: 'تطلب من طاولتك أو تستلم طلبك من الكاشير.', icon: 'store', msg: 'استلام من داخل المطعم' },
    delivery: { label: 'توصيل إلى بيتك', sub: 'نوصله لباب بيتك، والأجرة تتأكد على واتساب', hint: 'نوصل طلبك لباب بيتك، وأجرة التوصيل تتأكد على واتساب.', icon: 'home', msg: 'توصيل إلى البيت' }
  };
  // Built once; switching only moves the sliding thumb and swaps the line under it, so the change is felt.
  $$('.seg').forEach((el) => {
    el.innerHTML = R.orderTypes.map((k) => `<button type="button" data-type="${k}">${icon(TYPES[k].icon)}<span>${TYPES[k].label}</span></button>`).join('');
  });
  $('#co-types').innerHTML = R.orderTypes.map((k) => `
    <label class="type"><input type="radio" name="otype" value="${k}">
      <span class="ic">${icon(TYPES[k].icon)}</span>
      <span class="tt"><b>${TYPES[k].label}</b><small>${TYPES[k].sub}</small></span>
      <span class="dot" aria-hidden="true"></span></label>`).join('');
  const hint = $('#seg-hint');
  let hintT;
  function paintTypes(animate) {
    $$('.seg').forEach((el) => {
      el.dataset.i = R.orderTypes.indexOf(state.type);
      $$('button', el).forEach((b) => { const on = b.dataset.type === state.type; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    });
    $$('#co-types input').forEach((r) => { r.checked = r.value === state.type; });
    const txt = TYPES[state.type].hint;
    clearTimeout(hintT);
    if (!animate || reduced) { hint.textContent = txt; hint.classList.remove('swap'); return; }
    hint.classList.add('swap');
    hintT = setTimeout(() => { hint.textContent = txt; hint.classList.remove('swap'); }, 160);
  }
  function setType(k) { if (!TYPES[k] || state.type === k) return; state.type = k; save(); paintTypes(true); syncCheckout(); }
  document.addEventListener('click', (e) => { const b = e.target.closest('.seg button[data-type]'); if (b) setType(b.dataset.type); });
  $('#co-types').addEventListener('change', (e) => { if (e.target.name === 'otype') setType(e.target.value); });
  paintTypes(false);

  /* ---------- menu ---------- */
  const priceHtml = (it) => {
    if (it.variants) // every choice with its own price, so the card says plainly what each one costs
      return `<span class="vlist">${it.variants.map((x) => `<span><span>${esc(x.short || x.name)}</span><b>${money(x.price)}</b></span>`).join('')}</span>`;
    return typeof it.price === 'number' ? `<span class="price">${money(it.price)}</span>` : '<span class="price na">السعر عند الكاشير</span>';
  };
  const thumb = (src) => (src && src.startsWith('img/') ? 'img/t/' + src.slice(4) : src);
  const img = (src, w, alt = '') => src ? `<img src="${esc(src)}" alt="${esc(alt)}" width="${w}" height="${w}" loading="lazy" decoding="async">` : '';

  $('#cats-row').innerHTML = R.categories.map((c) => `<a href="#c-${esc(c.id)}" data-cat="${esc(c.id)}">${img(thumb(c.img), 34)}<span>${esc(c.name)}</span></a>`).join('');
  $('#menu').innerHTML = R.categories.map((c) => `
    <section class="sec" id="c-${esc(c.id)}" aria-labelledby="h-${esc(c.id)}">
      <div class="sec-h"><h2 id="h-${esc(c.id)}">${esc(c.name)}</h2>${c.items.length > 1 ? `<span class="cnt">${count(c.items.length)}</span>` : ''}</div>
      ${c.desc ? `<p class="sd">${esc(c.desc)}</p>` : ''}
      <div class="list">${c.items.map((it) => `
        <article class="card${it.variants ? ' has-v' : ''}" data-id="${esc(it.id)}" data-text="${esc([it.name, it.desc, ...(it.variants || []).map((x) => x.name)].join(' ').toLowerCase())}">
          <button type="button" class="card-main" data-open="${esc(it.id)}" aria-label="${esc(it.name)}">
            <span class="txt"><span class="nm">${esc(it.name)}</span>${it.desc ? `<span class="desc">${esc(it.desc)}</span>` : ''}<span class="pr-row">${priceHtml(it)}</span></span>
            <span class="pic">${img(thumb(it.img), 104)}</span>
          </button>${orderable(it) ? `<button type="button" class="add" data-add="${esc(it.id)}" aria-label="أضف ${esc(it.name)}">${icon('plus')}</button>` : ''}
        </article>`).join('')}</div>
    </section>`).join('') + '<p class="empty-search" id="no-res" hidden>ما لقينا شي بهذا الاسم.</p>';

  /* ---------- search ---------- */
  const q = $('#q');
  q.addEventListener('input', () => {
    const term = q.value.trim().toLowerCase().slice(0, 40);
    let any = false;
    $$('.sec').forEach((sec) => {
      let shown = 0;
      $$('.card', sec).forEach((card) => { const ok = !term || card.dataset.text.includes(term); card.hidden = !ok; if (ok) shown++; });
      sec.hidden = !shown; if (shown) any = true;
    });
    $('#no-res').hidden = any;
    measure(); spy();
  });

  /* ---------- sticky category bar: scroll spy on cached offsets (no layout reads while scrolling) ---------- */
  const catsRow = $('#cats-row'), cats = $('#cats');
  let offs = [], curCat, spyQueued = false;
  function measure() {
    offs = $$('.sec').filter((s) => !s.hidden).map((s) => ({ id: s.id.slice(2), top: s.getBoundingClientRect().top + scrollY }));
  }
  function markCat(id) {
    $$('a', catsRow).forEach((a) => { const on = a.dataset.cat === id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    const on = $('a.on', catsRow);
    if (on) catsRow.scrollTo({ left: on.offsetLeft - (catsRow.clientWidth - on.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
  }
  function spy() {
    spyQueued = false;
    if ($('#view-menu').hidden || !offs.length) return;
    const line = scrollY + cats.offsetHeight + 16;
    let id = null;
    for (const o of offs) { if (o.top <= line) id = o.id; else break; }
    if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) id = offs[offs.length - 1].id; // page end
    if (id !== curCat) { curCat = id; markCat(id); }
  }
  addEventListener('scroll', () => { if (!spyQueued) { spyQueued = true; requestAnimationFrame(spy); } }, { passive: true });
  addEventListener('resize', () => { measure(); spy(); });
  addEventListener('load', () => { measure(); spy(); });
  if (document.fonts) document.fonts.ready.then(() => { measure(); spy(); });
  catsRow.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-cat]'); if (!a) return; e.preventDefault();
    const sec = $('#c-' + a.dataset.cat); if (!sec) return;
    window.scrollTo({ top: sec.getBoundingClientRect().top + scrollY - cats.offsetHeight + 2, behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ---------- sheets ---------- */
  function openSheet(d) {
    if (d.open) return;
    d.classList.remove('out');
    d.showModal(); document.body.style.overflow = 'hidden';
    void d.offsetHeight; d.classList.add('in'); // reflow first so the slide-up transition runs
  }
  function closeSheet(d) {
    if (!d.open) return Promise.resolve();
    d.classList.add('out'); d.classList.remove('in');
    return wait(reduced ? 0 : 220).then(() => { d.close(); d.classList.remove('out'); if (!$$('dialog[open]').length) document.body.style.overflow = ''; });
  }
  $$('dialog.sheet').forEach((d) => {
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) closeSheet(d); });
    d.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(d); });
  });

  /* ---------- item sheet: picture, name, contents, price, choices, quantity ---------- */
  const itemSheet = $('#item-sheet');
  let cur = null; // { it, v, qty }
  function openItem(id) {
    const it = items.get(id); if (!it) return;
    if (!orderable(it)) { toast('سعر هذا الصنف عند الكاشير'); return; }
    cur = { it, v: it.variants ? 0 : -1, qty: 1 };
    $('#it-body').innerHTML = `
      ${it.img ? `<div class="it-img"><img src="${esc(it.img)}" alt="${esc(it.name)}" width="720" height="540"></div>` : ''}
      <div class="pad">
        <h2 id="it-h">${esc(it.name)}</h2>
        ${it.desc ? `<div class="contains"><b>يحتوي على</b><p>${esc(it.desc)}</p></div>` : ''}
        <p class="it-price" id="it-price"></p>
        ${it.variants ? `<fieldset class="vars"><legend>${esc(it.variantLabel || 'اختار')}<small>مطلوب</small></legend><div class="vgrid">
          ${it.variants.map((x, i) => `<label class="vopt"><input type="radio" name="var" value="${i}" ${i === 0 ? 'checked' : ''}><span>${esc(x.name)}</span><em>${money(x.price)}</em></label>`).join('')}
        </div></fieldset>` : ''}
        <div class="qrow"><span id="q-l">كم طبق تريد؟</span>
          <div class="qty" role="group" aria-labelledby="q-l"><button type="button" id="it-minus" aria-label="إنقاص">${icon('minus')}</button><b id="it-qty" aria-live="polite">1</b><button type="button" id="it-plus" aria-label="زيادة">${icon('plus')}</button></div>
        </div>
      </div>`;
    $('#it-body').scrollTop = 0;
    paintItem(); openSheet(itemSheet);
  }
  function paintItem() {
    const u = unit(cur.it, cur.v);
    $('#it-price').textContent = money(u);
    $('#it-qty').textContent = cur.qty;
    $('#it-minus').disabled = cur.qty <= 1;
    $('#it-add').innerHTML = `أضف إلى طلبي · <span class="num">${money(u * cur.qty)}</span>`;
  }
  $('#it-body').addEventListener('change', (e) => { if (cur && e.target.name === 'var') { cur.v = +e.target.value; paintItem(); } });
  $('#it-body').addEventListener('click', (e) => {
    if (!cur) return;
    if (e.target.closest('#it-minus') && cur.qty > 1) { cur.qty--; paintItem(); }
    if (e.target.closest('#it-plus') && cur.qty < 50) { cur.qty++; paintItem(); }
  });
  $('#it-add').addEventListener('click', () => {
    const from = $('.it-img img', itemSheet);
    addLine(cur.it, cur.v, cur.qty, from);
    closeSheet(itemSheet);
  });

  document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add) {
      const it = items.get(add.dataset.add);
      if (it.variants) openItem(it.id); // needs a choice first
      else addLine(it, -1, 1, $('.pic img', add.closest('.card')));
      return;
    }
    const op = e.target.closest('[data-open]'); if (op) openItem(op.dataset.open);
  });

  /* ---------- cart ---------- */
  const cartbar = $('#cartbar');
  let flashT;
  function addLine(it, v, qty, fromImg) {
    const ex = state.lines.find((l) => l.id === it.id && l.v === v);
    if (ex) ex.qty = Math.min(99, ex.qty + qty); else state.lines.push({ id: it.id, v, qty });
    save();
    const wasShown = cartbar.classList.contains('show');
    syncCart();
    fly(fromImg, wasShown);
    // The bar itself confirms: it turns green and says what was added, then returns to count + total.
    $('#cb-ok-t').textContent = `أُضيف ${qty > 1 ? dishes(qty) + ' ' : ''}${it.name} لطلبك`;
    cartbar.classList.add('flash');
    clearTimeout(flashT); flashT = setTimeout(() => cartbar.classList.remove('flash'), 1500);
    if (!reduced) { const n = $('#cb-n'); n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); }
  }
  function fly(fromImg, wasShown) {
    if (reduced || !fromImg || !fromImg.complete) return;
    const a = fromImg.getBoundingClientRect(); if (!a.width) return;
    const n = $('#cb-n').getBoundingClientRect();
    const barShift = wasShown ? 0 : new DOMMatrix(getComputedStyle(cartbar).transform).m42; // bar may still be sliding in
    const size = Math.min(a.width, 120), x0 = a.left + (a.width - size) / 2, y0 = a.top + (a.height - size) / 2;
    const tx = n.left + n.width / 2 - (x0 + size / 2), ty = n.top - barShift + n.height / 2 - (y0 + size / 2);
    const el = document.createElement('img'); el.src = fromImg.currentSrc || fromImg.src; el.className = 'fly'; el.alt = '';
    Object.assign(el.style, { left: x0 + 'px', top: y0 + 'px', width: size + 'px', height: size + 'px' });
    document.body.appendChild(el);
    el.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1, borderRadius: '14px' },
      { transform: `translate(${tx}px,${ty}px) scale(.18)`, opacity: .6, borderRadius: '50%' }
    ], { duration: 520, easing: 'cubic-bezier(.5,0,.2,1)' }).finished.then(() => el.remove(), () => el.remove());
  }
  function changeQty(i, d) {
    const l = state.lines[i]; if (!l) return;
    l.qty = Math.max(0, Math.min(99, l.qty + d));
    state.lines = state.lines.filter((x) => x.qty > 0);
    save(); syncCart();
  }
  const lineHtml = (l, i) => {
    const it = items.get(l.id), u = unit(it, l.v), sub = [vName(it, l.v), `${money(u)} للطبق`].filter(Boolean).join(' · ');
    return `<li class="ln"><span class="th">${img(thumb(it.img), 58)}</span>
      <span class="ln-t"><b>${esc(it.name)}</b><small>${esc(sub)}</small></span>
      <span class="ln-r"><b class="ln-p">${money(u * l.qty)}</b>
        <span class="qty sm"><button type="button" data-q="-1" data-i="${i}" class="${l.qty === 1 ? 'del' : ''}" aria-label="${l.qty === 1 ? 'حذف' : 'إنقاص'}">${icon(l.qty === 1 ? 'trash' : 'minus')}</button><b>${l.qty}</b><button type="button" data-q="1" data-i="${i}" aria-label="زيادة">${icon('plus')}</button></span>
      </span></li>`;
  };
  function syncCart() {
    const { n, sum } = totals();
    cartbar.classList.toggle('show', n > 0 && !$('#view-menu').hidden);
    $('#cb-n').textContent = n; $('#cb-t').textContent = money(sum);
    $('#cartbar-btn').setAttribute('aria-label', `عرض طلبي: ${dishes(n)}، ${money(sum)}`);
    $('#cart-lines').innerHTML = state.lines.map(lineHtml).join('');
    $('#cart-n').textContent = dishes(n);
    $('#cart-total').textContent = money(sum);
    if (!n) closeSheet($('#cart-sheet'));
    syncCheckout();
  }
  $('#cart-lines').addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) changeQty(+b.dataset.i, +b.dataset.q); });
  $('#cartbar-btn').addEventListener('click', () => openSheet($('#cart-sheet')));
  $('#to-co').addEventListener('click', (e) => { e.preventDefault(); closeSheet($('#cart-sheet')).then(() => { location.hash = 'checkout'; }); });

  let toastT;
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 1800); }

  /* ---------- checkout ---------- */
  const co = $('#co');
  $('#cc').textContent = R.countryCode;
  function normPhone(v) {
    let d = String(v).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\D/g, '');
    if (d.startsWith('00964')) d = d.slice(5); else if (d.startsWith('964')) d = d.slice(3);
    if (d.startsWith('0')) d = d.slice(1);
    return /^7\d{9}$/.test(d) ? '0' + d : null;
  }
  const FIELDS = {
    name: () => co.name.value.trim().length >= 2,
    phone: () => !!normPhone(co.phone.value),
    address: () => state.type !== 'delivery' || co.address.value.trim().length >= 6
  };
  const BOX = { name: '#f-name', phone: '#f-phone', address: '#f-addr' };
  const touched = new Set(); let tried = false;
  // A field turns red only after the customer has left it with something typed, or pressed send. Never while untouched.
  function paintErrors() {
    let first = null;
    Object.keys(FIELDS).forEach((k) => {
      const bad = (tried || touched.has(k)) && !FIELDS[k]();
      $(BOX[k]).classList.toggle('bad', bad);
      const input = co[k]; input.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad && !first) first = k;
    });
    return first;
  }
  co.addEventListener('input', (e) => { const k = e.target.name; if (k in FIELDS && $(BOX[k]).classList.contains('bad')) paintErrors(); });
  co.addEventListener('focusout', (e) => { const k = e.target.name; if (k in FIELDS && e.target.value.trim()) { touched.add(k); paintErrors(); } });

  function syncCheckout() {
    const del = state.type === 'delivery';
    $('#delivery-f').hidden = !del; $('#pickup-f').hidden = del;
    $('#co-lines').innerHTML = state.lines.map((l) => {
      const it = items.get(l.id);
      return `<li><span class="q">${l.qty}×</span><span class="m"><b>${esc(it.name)}</b>${it.variants ? `<small>${esc(vName(it, l.v))}</small>` : ''}</span><span class="p">${money(unit(it, l.v) * l.qty)}</span></li>`;
    }).join('');
    const { n, sum } = totals();
    $('#sum').innerHTML = `<div><span>المجموع (${dishes(n)})</span><span>${money(sum)}</span></div>
      ${del ? '<div class="mut"><span>أجرة التوصيل</span><span>تتأكد على واتساب</span></div>' : ''}
      <div class="mut"><span>طريقة الدفع</span><span>نقداً عند ${del ? 'التسليم' : 'الاستلام'}</span></div>
      <div class="tot"><span>الإجمالي</span><span>${money(sum)}${del ? ' + التوصيل' : ''}</span></div>`;
    $('#send').innerHTML = `${icon('chat')}<span>إرسال الطلب على واتساب</span>`;
    if (tried || touched.size) paintErrors();
    if (!n && !$('#view-co').hidden) location.hash = '';
  }
  $('#co-edit').addEventListener('click', () => { location.hash = ''; setTimeout(() => openSheet($('#cart-sheet')), 60); });

  function message() {
    const f = co, del = state.type === 'delivery';
    const clean = (s, n) => String(s || '').replace(/[*_~`]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
    const L = [`*طلب جديد – ${R.name}*`, `طريقة الطلب: ${TYPES[state.type].msg}`];
    if (!del && f.table.value.trim()) L.push(`رقم الطاولة: ${clean(f.table.value.replace(/\D/g, ''), 3)}`);
    L.push(`الاسم: ${clean(f.name.value, 60)}`, `الهاتف: ${normPhone(f.phone.value)}`);
    if (del) {
      L.push(`العنوان: ${clean(f.address.value, 200)}`);
      if (f.landmark.value.trim()) L.push(`أقرب نقطة دالة: ${clean(f.landmark.value, 100)}`);
    }
    L.push('', '*الطلب:*');
    state.lines.forEach((l) => {
      const it = items.get(l.id), vn = vName(it, l.v);
      L.push(`${l.qty} × ${it.name}${vn ? ` (${vn})` : ''} = ${money(unit(it, l.v) * l.qty)}`);
    });
    L.push('', `*الإجمالي: ${money(totals().sum)}*${del ? ' + أجرة التوصيل' : ''}`);
    L.push(`الدفع: نقداً عند ${del ? 'التسليم' : 'الاستلام'}`);
    if (f.notes.value.trim()) L.push(`ملاحظات: ${clean(f.notes.value, 200)}`);
    return L.join('\n');
  }
  co.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!state.lines.length) return;
    tried = true;
    const first = paintErrors();
    if (first) { const el = co[first]; el.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' }); el.focus({ preventScroll: true }); return; }
    window.location.href = `https://wa.me/${R.whatsapp}?text=${encodeURIComponent(message())}`;
  });
  window.__menuMessage = message; // for testing

  /* ---------- routing ---------- */
  let lastY = 0;
  function route() {
    const onCo = location.hash === '#checkout' && state.lines.length > 0;
    if (onCo && $('#view-co').hidden) lastY = scrollY;
    $('#view-menu').hidden = onCo; $('#view-co').hidden = !onCo; document.body.classList.toggle('co-on', onCo);
    const v = onCo ? $('#view-co') : $('#view-menu');
    if (!reduced) { v.classList.remove('view-enter'); void v.offsetWidth; v.classList.add('view-enter'); }
    window.scrollTo(0, onCo ? 0 : lastY);
    if (location.hash === '#checkout' && !onCo) history.replaceState(null, '', location.pathname);
    syncCart(); measure(); spy();
  }
  $('.back').addEventListener('click', (e) => { e.preventDefault(); location.hash = ''; });
  addEventListener('hashchange', route);
  route();

  /* ---------- keep files on the phone so the next visit opens at once, even on a weak line ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
