/* Customer / student kiosk pages — Multi-stall cart, shared Voucher Code engine, GCash QR / Cash / ₱0 Free checkout & order tracking */
const C = PAGES.customer, FOODS = {};
const myOrders = () => store.get('myOrders', []).filter(x => x && x.no);
const curV = () => +(qs.get('vendor') || qs.get('v') || store.get('vendorId') || 0);
const PAYS = { cash: ['cash-coin', 'Cash at Counter'], gcash: ['qr-code-scan', 'GCash'], voucher: ['ticket-perforated-fill', 'Covered by Voucher'] };
const head = (t, s = '') => `<div class="page-header mb-4"><h1 id="page-title" tabindex="-1" class="page-title">${t}</h1>${s ? `<p class="text-muted mb-0">${s}</p>` : ''}</div>`;

const defaultRating = id => +(4.5 + ((id * 7) % 5) * 0.1).toFixed(1);
const defaultPrep = id => `${8 + ((id * 3) % 7)}–${13 + ((id * 3) % 7)} min`;

/* Shared search helpers */
const hl = (t, q) => {
  t = String(t ?? '');
  if (!q) return esc(t);
  const i = t.toLowerCase().indexOf(q);
  return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark class="hl">' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length));
};
const searchBox = (id, ph) => `<div class="search-box"><label for="${id}" class="visually-hidden">${esc(ph)}</label><i class="bi bi-search search-ico" aria-hidden="true"></i><input id="${id}" type="search" class="search-input" placeholder="${esc(ph)}" autocomplete="off" spellcheck="false"><button type="button" class="search-clear" id="${id}Clear" aria-label="Clear search" hidden><i class="bi bi-x-lg" aria-hidden="true"></i></button><kbd class="search-kbd d-none d-md-inline" aria-hidden="true">/</kbd></div>`;
const bindSearch = (id, onChange) => {
  const inp = $('#' + id), clr = $('#' + id + 'Clear'); if (!inp || !clr) return () => {};
  let t;
  const apply = () => { clr.hidden = !inp.value; onChange(inp.value.toLowerCase().trim()) };
  inp.addEventListener('input', () => { clearTimeout(t); clr.hidden = !inp.value; t = setTimeout(apply, 140) });
  clr.onclick = () => { inp.value = ''; apply(); inp.focus() };
  inp.addEventListener('keydown', e => { if (e.key === 'Escape' && inp.value) { inp.value = ''; apply() } });
  document.onkeydown = e => { if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '') && !document.querySelector('.modal.show, dialog[open]')) { e.preventDefault(); inp.focus() } };
  return () => { inp.value = ''; apply() };
};

/* Render order item list with real 480px thumb_path thumbnails (or neutral fallback) */
const orderItemsThumbsHtml = items => `<div class="order-item-chips">${items.map(i => `
  <span class="order-item-chip">
    ${dishThumbHtml(i)}
    <span><strong>${i.qty}×</strong> ${esc(i.name)}</span>
  </span>`).join('')}</div>`;

function getStallOrderCode(vid, stallName) {
  const key = 'wmsu_gcash_codes';
  let map = {};
  try { map = JSON.parse(sessionStorage.getItem(key) || '{}') } catch {}
  if (!map[vid]) {
    const pfx = String(stallName || 'WM').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'WMS';
    const rnd = Array.from(crypto.getRandomValues(new Uint8Array(3)), b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    map[vid] = `${pfx}-${rnd}`;
    sessionStorage.setItem(key, JSON.stringify(map));
  }
  return map[vid];
}

/* ===== Shared Customer Voucher UI & Re-validation Controller (Used on Cart, Checkout & Payment) ===== */
function voucherWidgetMarkup(prefix = 'chk') {
  const saved = voucherStore.getCode();
  const startOpen = !!saved;
  return `
    <div class="voucher-box mb-3" id="${prefix}VoucherRoot">
      <button type="button" class="voucher-mobile-toggle" id="${prefix}VoucherToggle" aria-expanded="${startOpen ? 'true' : 'false'}" aria-controls="${prefix}VoucherBody">
        <span><i class="bi bi-ticket-perforated-fill me-1" aria-hidden="true"></i>Have a voucher code?</span>
        <i class="bi bi-chevron-down vch-chev" aria-hidden="true"></i>
      </button>
      <div class="voucher-panel-body ${startOpen ? '' : 'is-mobile-collapsed'}" id="${prefix}VoucherBody">
        <label class="form-label mb-1 d-flex align-items-center gap-1" for="${prefix}VoucherInput">
          <i class="bi bi-ticket-perforated-fill text-wmsu" aria-hidden="true"></i>
          <span>Voucher code</span>
        </label>
        <div id="${prefix}VoucherFormRow" class="voucher-input-row">
          <input
            type="text"
            id="${prefix}VoucherInput"
            class="form-control voucher-input"
            maxlength="32"
            placeholder="e.g. WELCOME10"
            value="${esc(saved)}"
            autocorrect="off"
            autocapitalize="characters"
            spellcheck="false"
            enterkeyhint="done"
            aria-invalid="false">
          <button type="button" class="btn btn-wmsu voucher-apply-btn" id="${prefix}VoucherBtn">Apply</button>
        </div>
        <div id="${prefix}VoucherChipWrap" hidden></div>
        <div id="${prefix}VoucherMsg" class="voucher-msg" aria-live="polite"></div>
      </div>
    </div>

    <div class="d-flex justify-content-between align-items-center small mb-2">
      <span class="text-muted fw-semibold">Subtotal</span>
      <span class="fw-semibold" id="${prefix}SumSubtotal">${peso(cart.total())}</span>
    </div>
    <div class="voucher-breakdown-collapse" id="${prefix}DiscountCollapse">
      <div class="voucher-breakdown-inner">
        <div class="d-flex justify-content-between align-items-center small mb-1 text-discount">
          <span><i class="bi bi-check-circle-fill me-1" aria-hidden="true"></i>Discount (<span id="${prefix}DiscCode"></span>)</span>
          <span id="${prefix}DiscTotal">-₱0.00</span>
        </div>
        <div id="${prefix}PerStallDisc" class="ps-3 mb-2"></div>
      </div>
    </div>`;
}

function mountVoucherController({ prefix = 'chk', getCustomerName = () => '', onTotalsChange = () => {} }) {
  const toggleBtn = $(`#${prefix}VoucherToggle`);
  const bodyEl = $(`#${prefix}VoucherBody`);
  const inp = $(`#${prefix}VoucherInput`);
  const btn = $(`#${prefix}VoucherBtn`);
  const formRow = $(`#${prefix}VoucherFormRow`);
  const chipWrap = $(`#${prefix}VoucherChipWrap`);
  const msgEl = $(`#${prefix}VoucherMsg`);
  const subEl = $(`#${prefix}SumSubtotal`);
  const discCol = $(`#${prefix}DiscountCollapse`);
  const discCodeEl = $(`#${prefix}DiscCode`);
  const discTotEl = $(`#${prefix}DiscTotal`);
  const perStallEl = $(`#${prefix}PerStallDisc`);
  if (!inp || !btn) return { revalidate: async () => null, getActive: () => null };

  const setMobileOpen = open => {
    if (!toggleBtn || !bodyEl) return;
    toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    bodyEl.classList.toggle('is-mobile-collapsed', !open);
  };

  if (toggleBtn) {
    toggleBtn.onclick = () => {
      const next = toggleBtn.getAttribute('aria-expanded') !== 'true';
      setMobileOpen(next);
      if (next) inp.focus();
    };
  }

  let activeVoucher = null;
  let busy = false;

  const setMsg = (txt, kind = '') => {
    msgEl.textContent = '';
    msgEl.className = 'voucher-msg' + (kind === 'err' ? ' is-err' : kind === 'ok' ? ' is-ok' : '');
    if (txt) {
      msgEl.innerHTML = `<i class="bi bi-${kind === 'err' ? 'exclamation-circle-fill' : 'info-circle-fill'} me-1" aria-hidden="true"></i>${esc(txt)}`;
      setMobileOpen(true);
    }
    inp.setAttribute('aria-invalid', kind === 'err' ? 'true' : 'false');
    if (kind === 'err') inp.setAttribute('aria-describedby', `${prefix}VoucherMsg`);
    else inp.removeAttribute('aria-describedby');
  };

  const paintState = () => {
    const rawSub = cart.total();
    if (activeVoucher && activeVoucher.valid) {
      formRow.hidden = true;
      chipWrap.hidden = false;
      chipWrap.innerHTML = `
        <div class="voucher-applied-chip">
          <span><i class="bi bi-check-circle-fill me-1" aria-hidden="true"></i>${esc(activeVoucher.code)} applied: -${peso(activeVoucher.discount_total)}</span>
          <button type="button" class="voucher-rm-btn" id="${prefix}VoucherRm" aria-label="Remove voucher ${esc(activeVoucher.code)}"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
        </div>`;
      $(`#${prefix}VoucherRm`).onclick = () => {
        const old = activeVoucher.code;
        activeVoucher = null;
        voucherStore.clear();
        inp.value = '';
        setMsg('');
        paintState();
        toast(`Voucher ${old} removed`);
        inp.focus();
      };
      setMobileOpen(true);
      subEl.textContent = peso(activeVoucher.subtotal);
      discCodeEl.textContent = activeVoucher.code;
      discTotEl.textContent = `-${peso(activeVoucher.discount_total)}`;
      const multi = (activeVoucher.per_stall || []).length > 1;
      perStallEl.innerHTML = multi
        ? activeVoucher.per_stall.filter(s => s.discount_amount > 0).map(s => `<div class="d-flex justify-content-between text-muted" style="font-size:.76rem"><span>${esc(s.vendor_name)}</span><span class="text-discount">-${peso(s.discount_amount)}</span></div>`).join('')
        : '';
      discCol.classList.add('is-open');
      onTotalsChange({
        active: activeVoucher,
        subtotal: activeVoucher.subtotal,
        discountTotal: activeVoucher.discount_total,
        newTotal: activeVoucher.new_total,
        code: activeVoucher.code,
        perStall: activeVoucher.per_stall || []
      });
    } else {
      formRow.hidden = false;
      chipWrap.hidden = true;
      chipWrap.innerHTML = '';
      subEl.textContent = peso(rawSub);
      discCol.classList.remove('is-open');
      perStallEl.innerHTML = '';
      onTotalsChange({
        active: null,
        subtotal: rawSub,
        discountTotal: 0,
        newTotal: rawSub,
        code: '',
        perStall: []
      });
    }
  };

  const applyCode = async (rawCode, { silentAuto = false } = {}) => {
    const clean = String(rawCode || '').replace(/\s+/g, '').toUpperCase();
    const items = cart.get().items;
    if (!items.length) {
      activeVoucher = null;
      voucherStore.clear();
      paintState();
      return null;
    }
    if (!clean) {
      if (!silentAuto) {
        setMsg('Enter a voucher code first.', 'err');
        inp.focus();
      }
      return null;
    }
    busy = true;
    btn.disabled = true;
    const origBtn = btn.innerHTML;
    btn.innerHTML = `<span class="spinner-border spinner-border-sm" aria-hidden="true"></span><span class="visually-hidden">Applying…</span>`;
    try {
      const res = await API.applyVoucher(clean, items, getCustomerName());
      if (res.valid) {
        activeVoucher = res;
        voucherStore.setCode(res.code);
        setMsg('');
        paintState();
        if (!silentAuto) toast(res.message, 'success');
        return res;
      } else {
        const hadPrev = !!activeVoucher || silentAuto;
        activeVoucher = null;
        voucherStore.clear();
        inp.value = silentAuto ? '' : clean;
        paintState();
        const why = silentAuto ? `Voucher ${clean} was removed: ${res.message}` : res.message;
        setMsg(why, 'err');
        if (hadPrev && silentAuto) toast(why, 'danger');
        return null;
      }
    } catch (err) {
      if (!silentAuto) setMsg(err.message || 'Could not check voucher right now.', 'err');
      return null;
    } finally {
      busy = false;
      btn.disabled = false;
      btn.innerHTML = origBtn;
    }
  };

  inp.addEventListener('input', () => {
    const cleaned = inp.value.replace(/\s+/g, '').toUpperCase().slice(0, 32);
    if (inp.value !== cleaned) inp.value = cleaned;
    if (inp.getAttribute('aria-invalid') === 'true') setMsg('');
  });

  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      e.stopPropagation();
      if (!busy) applyCode(inp.value, { silentAuto: false });
    }
  });

  btn.onclick = () => {
    if (!busy) applyCode(inp.value, { silentAuto: false });
  };

  const revalidate = async () => {
    const code = voucherStore.getCode();
    if (code) {
      return applyCode(code, { silentAuto: true });
    }
    activeVoucher = null;
    paintState();
    return null;
  };

  return { revalidate, getActive: () => activeVoucher };
}

/* Surgical dish CTA / inline stepper */
const dishActionHtml = f => {
  if (!f.vendorOpen) return `<span class="badge-status badge-neutral">Stall closed</span>`;
  if (!f.available) return `<button type="button" class="btn btn-light btn-sm" disabled>Sold out</button>`;
  const q = cart.qtyOf(f.id);
  return q > 0
    ? `<div class="stepper-inline" role="group" aria-label="Quantity for ${esc(f.name)}">
        <button type="button" data-act="stepDish" data-id="${f.id}" data-d="-1" aria-label="Decrease ${esc(f.name)} quantity">−</button>
        <span aria-live="polite">${q}</span>
        <button type="button" data-act="stepDish" data-id="${f.id}" data-d="1" aria-label="Increase ${esc(f.name)} quantity">+</button>
      </div>`
    : `<button type="button" class="btn btn-wmsu btn-sm px-3" data-act="addDish" data-id="${f.id}" aria-label="Add ${esc(f.name)} to cart"><i class="bi bi-plus-lg" aria-hidden="true"></i> Add</button>`;
};

function syncDishControls(id) {
  const f = FOODS[id];
  if (!f) return;
  document.querySelectorAll(`[data-dish-ctrl="${id}"]`).forEach(box => {
    box.innerHTML = `<span class="price-ink${box.closest('.special-card') ? ' fs-4' : ''}">${peso(f.price)}</span>${dishActionHtml(f)}`;
  });
}

acts.addDish = async d => { const f = FOODS[+d.id]; if (f) { await cart.add(f, 1); syncDishControls(f.id) } };
acts.stepDish = d => { const id = +d.id; cart.setQty(id, +d.d); syncDishControls(id) };
acts.addHome = acts.addDish;
acts.stepHome = acts.stepDish;
acts.quick = d => { const f = FOODS[+d.id]; if (f) { cart.add(f, 1); syncDishControls(f.id) } };

/* ===== 1. Home / Vendors Page ===== */
C.vendors = async v => {
  const cached = getCachedKiosk();
  const renderHome = async (pack, isReval = false) => {
    const { vendors: allVendors, categories: cs, foods: fs, settings } = pack;
    cart.syncMedia(fs);
    const vs = allVendors.filter(x => x.status === 'active');
    fs.forEach(f => {
      const ven = vs.find(x => x.id === f.vendorId);
      if (ven) { f.vendorName = ven.name; f.vendorOpen = ven.open; f.vendorGcash = ven.hasGcash }
      FOODS[f.id] = f;
    });

    const openCount = vs.filter(x => x.open).length;
    const openStr = fmtTime12(settings?.open || KC.campus?.defaultOpen || '07:00');
    const closeStr = fmtTime12(settings?.close || KC.campus?.defaultClose || '18:00');
    const sharedCats = cs.filter(c => c.vendorId === null || fs.some(f => f.catId === c.id));
    let q = '', onlyOpen = false, onlyGcash = false, selCat = 0, prevGridSig = '';

    const candidates = fs.filter(f => f.available && f.vendorOpen && f.price <= 500);
    const special = candidates.find(f => f.isFeatured)
      || candidates.find(f => /chicken adobo|pork sinigang|tapsilog/i.test(f.name))
      || candidates[0] || fs[0] || null;

    const heroMosaicDishes = fs.filter(f => f.thumbPath || f.imagePath).slice(0, 4);
    if (heroMosaicDishes[0]) preloadImageHead(heroMosaicDishes[0].thumbPath || heroMosaicDishes[0].imagePath);

    if (!isReval) {
      const aboveUrls = [
        ...heroMosaicDishes.map(d => d.thumbPath || d.imagePath),
        ...vs.slice(0, 3).map(st => stallCoverUrl(st, fs.filter(f => f.vendorId === st.id), false))
      ];
      await predecodeUrls(aboveUrls, 600);
    }

    const dbCombos = (pack.combos || []).map(cb => {
      const matched = [];
      for (const sp of (cb.itemSpecs || [])) {
        const f = candidates.find(x => x.id === sp.foodId);
        if (!f) return null;
        matched.push(f);
      }
      if (matched.length < 2) return null;
      const regularTotal = matched.reduce((s, f, idx) => s + f.price * (cb.itemSpecs[idx]?.qty || 1), 0);
      const stalls = [...new Set(matched.map(f => f.vendorName))];
      return { ...cb, items: matched, total: cb.price, regularTotal, stallLabel: stalls.join(' + ') };
    }).filter(Boolean);

    const cfgCombos = (KC.combos || []).map(cb => {
      const matched = cb.matchNames.map(n => candidates.find(f => f.name.toLowerCase().includes(n))).filter(Boolean);
      if (matched.length < 2) return null;
      const total = matched.reduce((s, f) => s + f.price, 0);
      const stalls = [...new Set(matched.map(f => f.vendorName))];
      return { ...cb, items: matched, total, regularTotal: total, stallLabel: stalls.join(' + ') };
    }).filter(Boolean);

    const liveCombos = [...dbCombos, ...cfgCombos];

    const trending = [...fs]
      .filter(f => f.price <= 500)
      .sort((a, b) => (b.orderCount - a.orderCount) || (+Boolean(b.imagePath) - +Boolean(a.imagePath)) || (+b.vendorOpen - +a.vendorOpen) || a.id - b.id)
      .slice(0, 8);
    const promos = KC.promos || [];

    v.innerHTML = `
      <div class="${isReval ? '' : 'content-fade-in'}">
        <!-- Hero Section: Compact, task-focused entry for students between classes -->
        <section class="canteen-hero" aria-labelledby="page-title">
          <div class="canteen-hero-grid">
            <div class="canteen-hero-body">
              <div class="hero-status-wrap">
                <button type="button" class="hero-eyebrow hero-status-btn" id="heroStatusBtn" aria-expanded="false" aria-controls="heroStallHours">
                  <span class="hero-dot ${openCount === 0 ? 'is-closed' : ''}" aria-hidden="true"></span>
                  <span>${openCount} of ${vs.length} stalls open · ${esc(openStr)} – ${esc(closeStr)}</span>
                  <i class="bi bi-chevron-down hero-status-chev" aria-hidden="true"></i>
                </button>
                <div class="hero-stall-hours" id="heroStallHours" hidden>
                  <div class="hero-stall-hours-head">
                    <span>Stall Hours Today</span>
                    <button type="button" class="hero-hours-close" id="heroHoursClose" aria-label="Close stall hours">&times;</button>
                  </div>
                  <ul class="hero-stall-hours-list" role="list">
                    ${vs.map(st => {
                      const stOpen = st.openTime ? fmtTime12(st.openTime) : openStr;
                      const stClose = st.closeTime ? fmtTime12(st.closeTime) : closeStr;
                      return `<li>
                        <a href="menu.html?vendor=${st.id}" class="hero-hours-link">
                          <span class="hero-dot ${st.open ? '' : 'is-closed'}" aria-hidden="true"></span>
                          <span class="hero-hours-name">${esc(st.name)}</span>
                          <span class="hero-hours-time">${st.open ? `${esc(stOpen)} – ${esc(stClose)}` : 'Closed'}</span>
                        </a>
                      </li>`;
                    }).join('')}
                  </ul>
                </div>
              </div>

              <h1 id="page-title" tabindex="-1">One Cart. <em>Every Campus Stall.</em></h1>
              <p class="hero-subline">Rice meals, burgers, snacks and cold drinks from every WMSU stall, in one order.</p>

              <!-- Hero Combobox Search (debounce 200ms, '/' shortcut, Esc clear/blur, Arrow Up/Down + Enter) -->
              <div class="hero-search-wrap" id="heroSearchWrap">
                <div class="hero-search-box">
                  <i class="bi bi-search hero-search-ico" aria-hidden="true"></i>
                  <input
                    type="search"
                    id="heroSearchInput"
                    class="hero-search-input"
                    placeholder="What are you craving?"
                    autocomplete="off"
                    spellcheck="false"
                    role="combobox"
                    aria-label="Search dishes or stalls"
                    aria-autocomplete="list"
                    aria-expanded="false"
                    aria-controls="heroSearchList"
                    aria-activedescendant="">
                  <kbd class="hero-search-kbd" aria-hidden="true">/</kbd>
                </div>
                <div class="hero-search-dropdown" id="heroSearchList" role="listbox" aria-label="Search suggestions" hidden></div>
              </div>

              <div class="hero-actions">
                <a href="#stalls-section" class="btn btn-warm hero-btn-primary">Order Now <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
                <a href="#how-it-works" class="hero-link-secondary">How It Works <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
              </div>
              <p class="hero-pay-note"><i class="bi bi-shield-check me-1" aria-hidden="true"></i>Cash at Counter or GCash QR</p>
            </div>

            ${heroMosaicDishes.length ? `
            <div class="hero-mosaic" aria-label="Featured campus dishes">
              ${heroMosaicDishes.map((d, idx) => `
                <a href="food-details.html?id=${d.id}" class="hero-tile">
                  <span class="lqip-frame"${lqipStyleAttr(d.avgColor, d.lqip)}>
                    <img class="smooth-img" data-smooth-img src="${esc(d.thumbPath || d.imagePath)}" alt="${esc(d.name)} from ${esc(d.vendorName)}" width="480" height="360" ${idx === 0 ? 'fetchpriority="high"' : ''} data-neutral-fallback="tile">
                  </span>
                  <span class="hero-tile-label">${esc(d.name)} · ${esc(d.vendorName)}</span>
                </a>`).join('')}
            </div>` : ''}
          </div>
        </section>

        <section class="home-sec" aria-labelledby="catSecHeading">
          <div class="sec-head">
            <div>
              <h2 id="catSecHeading">Explore <span>Categories</span></h2>
              <p>Filter campus stalls and dishes by what you're craving today.</p>
            </div>
          </div>
          <div class="cat-tile-grid" id="catTiles"></div>
        </section>

        <section class="home-sec" id="stalls-section" aria-labelledby="stallsHeading">
          <div class="sec-head">
            <div>
              <h2 id="stallsHeading">Campus <span>Food Stalls</span></h2>
              <p>Tap any stall to browse its menu — check each stall's badge for GCash QR or Cash at Counter.</p>
            </div>
            <span class="small text-muted fw-semibold" id="vcount" aria-live="polite"></span>
          </div>
          <div class="search-bar mb-4">
            ${searchBox('vq', 'Search stalls or dishes (e.g. adobo, burger, halo-halo)…')}
            <button type="button" class="chip" id="openOnly" aria-pressed="false"><i class="bi bi-door-open" aria-hidden="true"></i> Open now</button>
            <button type="button" class="chip" id="gcashOnly" aria-pressed="false"><i class="bi bi-check-circle-fill" aria-hidden="true"></i> GCash available</button>
            <button type="button" class="btn btn-light d-none" id="clearAllFilters"><i class="bi bi-x-circle" aria-hidden="true"></i> Reset filters</button>
          </div>
          <div class="stall-grid" id="vgrid" aria-busy="false"></div>
          <div id="dishFilterResults" class="mt-4"></div>
        </section>

        ${special || liveCombos.length ? `
        <section class="home-sec" aria-labelledby="specialsHeading">
          <div class="sec-head">
            <div>
              <h2 id="specialsHeading">Today's <span>Specials &amp; Combos</span></h2>
              <p>Handpicked campus favorites and multi-item student bundles.</p>
            </div>
          </div>
          <div class="showcase-split">
            ${special ? `
            <article class="special-card" id="specialBox">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="badge-accent"><i class="bi bi-stars" aria-hidden="true"></i> Today's Special</span>
                <span class="small text-muted"><i class="bi bi-clock" aria-hidden="true"></i> ${special.prepMinutes ? `~${special.prepMinutes} min` : defaultPrep(special.id)}</span>
              </div>
              <a href="food-details.html?id=${special.id}" class="special-media">
                ${dishTileHtml(special, { full: true, sizes: '(max-width: 991px) 100vw, 480px' })}
              </a>
              <div class="small text-muted fw-semibold mb-1"><i class="bi bi-shop text-wmsu me-1" aria-hidden="true"></i>${esc(special.vendorName)}</div>
              <h3 class="h4 fw-bold mb-1"><a href="food-details.html?id=${special.id}" class="text-dark">${esc(special.name)}</a></h3>
              <p class="text-muted small mb-3 flex-grow-1">${esc(special.desc || 'Prepared fresh daily at the campus food court.')}</p>
              <div class="d-flex justify-content-between align-items-center pt-2 border-top" data-dish-ctrl="${special.id}">
                <span class="price-ink fs-4">${peso(special.price)}</span>
                ${dishActionHtml(special)}
              </div>
            </article>` : ''}
            ${liveCombos.length ? `
            <div>
              <div class="combo-grid">
                ${liveCombos.map(cb => `
                  <article class="combo-card">
                    <div class="combo-media">
                      ${comboMediaHtml(cb)}
                    </div>
                    <div class="combo-body">
                      <div class="d-flex justify-content-between align-items-center gap-1 mb-1">
                        <span class="badge-accent">${esc(cb.badge)}</span>
                        <small class="text-muted text-truncate"><i class="bi bi-shop" aria-hidden="true"></i> ${esc(cb.stallLabel)}</small>
                      </div>
                      <h3 class="h6 fw-bold mb-1">${esc(cb.title)}</h3>
                      <p class="text-muted small mb-2">${esc(cb.items.map(i => i.name).join(' + '))}</p>
                      <div class="d-flex justify-content-between align-items-center mt-auto pt-2 border-top">
                        <div>
                          <span class="price-ink">${peso(cb.total)}</span>
                          ${cb.regularTotal > cb.total ? `<del class="text-muted small ms-1">${peso(cb.regularTotal)}</del>` : ''}
                        </div>
                        <button type="button" class="btn btn-outline-wmsu btn-sm" data-act="addCombo" data-cid="${esc(cb.id)}" aria-label="Add ${esc(cb.title)} combo to cart"><i class="bi bi-plus-lg" aria-hidden="true"></i> Add Combo</button>
                      </div>
                    </div>
                  </article>`).join('')}
              </div>
            </div>` : ''}
          </div>
        </section>` : ''}

        ${trending.length ? `
        <section class="home-sec" aria-labelledby="trendHeading">
          <div class="sec-head">
            <div>
              <h2 id="trendHeading">Trending <span>Dishes</span></h2>
              <p>Most ordered meals and snacks across WMSU stalls.</p>
            </div>
            <div class="d-flex gap-2">
              <button type="button" class="btn btn-light btn-sm" id="trPrev" aria-label="Scroll trending dishes left"><i class="bi bi-chevron-left" aria-hidden="true"></i></button>
              <button type="button" class="btn btn-light btn-sm" id="trNext" aria-label="Scroll trending dishes right"><i class="bi bi-chevron-right" aria-hidden="true"></i></button>
            </div>
          </div>
          <div class="trending-rail" id="trendRail">
            ${trending.map(f => {
              const r = (f.ratingAvg || defaultRating(f.id)).toFixed(1);
              return `
              <article class="trend-card">
                <a href="food-details.html?id=${f.id}" class="trend-media">
                  ${dishTileHtml(f)}
                </a>
                <div class="p-3 d-flex flex-column flex-grow-1">
                  <div class="d-flex justify-content-between align-items-center small text-muted mb-1">
                    <span class="text-truncate"><i class="bi bi-shop text-wmsu me-1" aria-hidden="true"></i>${esc(f.vendorName)}</span>
                    <span class="fw-semibold text-dark"><i class="bi bi-star-fill text-warning" aria-hidden="true"></i> ${r}</span>
                  </div>
                  <h3 class="h6 fw-bold mb-1 text-truncate"><a href="food-details.html?id=${f.id}" class="text-dark">${esc(f.name)}</a></h3>
                  <div class="small text-muted mb-2">${f.orderCount > 0 ? `<span class="text-accent fw-semibold">${f.orderCount} ordered</span> · ` : ''}${f.prepMinutes ? `~${f.prepMinutes} min` : defaultPrep(f.id)}</div>
                  <div class="d-flex justify-content-between align-items-center mt-auto pt-2 border-top" data-dish-ctrl="${f.id}">
                    <span class="price-ink">${peso(f.price)}</span>
                    ${dishActionHtml(f)}
                  </div>
                </div>
              </article>`;
            }).join('')}
          </div>
        </section>` : ''}

        <section class="home-sec how-band" id="how-it-works" aria-labelledby="howHeading">
          <div class="d-flex justify-content-between align-items-end flex-wrap gap-3">
            <div>
              <span class="badge-accent mb-2">Fast Campus Pickup</span>
              <h2 id="howHeading" class="mb-1">How Kiosk Ordering Works</h2>
              <p class="mb-0 opacity-85 small">One cart across all stalls — apply a promo voucher at checkout, then pay GCash QR or Cash per stall.</p>
            </div>
            <a href="tracking.html" class="btn btn-warm"><i class="bi bi-geo-alt-fill" aria-hidden="true"></i> Track Existing Order</a>
          </div>
          <ol class="how-steps" role="list">
            <li class="how-step"><div class="how-step-ico" aria-hidden="true"><i class="bi bi-basket2-fill"></i></div><h3>1. Placed</h3><p>Pick dishes across stalls, apply any voucher code, and choose Cash or GCash QR.</p></li>
            <li class="how-step"><div class="how-step-ico" aria-hidden="true"><i class="bi bi-fire"></i></div><h3>2. Preparing</h3><p>Once verified or accepted, each stall releases your tracking code and cooks fresh.</p></li>
            <li class="how-step"><div class="how-step-ico" aria-hidden="true"><i class="bi bi-bell-fill"></i></div><h3>3. Ready</h3><p>Watch your 6-character tracking code turn Ready for Pickup on the live tracker.</p></li>
            <li class="how-step"><div class="how-step-ico" aria-hidden="true"><i class="bi bi-bag-check-fill"></i></div><h3>4. Completed</h3><p>Show your tracking code at the stall counter and pick up your meal.</p></li>
          </ol>
        </section>

        ${promos.length ? `
        <section class="home-sec mb-2" aria-label="Canteen highlights">
          <div class="promo-grid">
            ${promos.map(p => `
              <article class="promo-card tone-${esc(p.tone || 'maroon')}">
                <div>
                  <div class="promo-eyebrow"><i class="bi bi-${esc(p.icon || 'stars')} me-1" aria-hidden="true"></i>${esc(p.eyebrow)}</div>
                  <h3>${esc(p.title)}</h3>
                  <p>${esc(p.body)}</p>
                </div>
                <div><a href="${esc(p.href || '#stalls-section')}" class="btn ${p.tone === 'warm' ? 'btn-wmsu' : 'btn-light'} btn-sm px-3">${esc(p.cta || 'Learn more')} <i class="bi bi-arrow-right" aria-hidden="true"></i></a></div>
              </article>`).join('')}
          </div>
        </section>` : ''}
      </div>`;

    let initialStallPass = !isReval;
    const draw = () => {
      $('#catTiles').innerHTML = [
        { id: 0, name: 'All Stalls', imageUrl: catImageUrl('All Stalls'), icon: '🍽️', count: `${vs.length} stalls` },
        ...sharedCats.map(c => {
          const dishCnt = fs.filter(f => f.catId === c.id).length;
          return { id: c.id, name: c.name, imageUrl: c.imageUrl || catImageUrl(c.name), icon: c.icon, count: `${dishCnt} dish${dishCnt === 1 ? '' : 'es'}` };
        })
      ].map(c => `
        <button type="button" class="cat-tile" aria-pressed="${selCat === c.id}" data-act="homeCat" data-id="${c.id}">
          <span class="cat-tile-ico" aria-hidden="true">${c.imageUrl ? `<img class="cat-tile-img" src="${esc(c.imageUrl)}" alt="" width="58" height="58" decoding="async">` : c.icon}</span>
          <span class="cat-tile-name">${esc(c.name)}</span>
          <span class="cat-tile-sub">${esc(c.count)}</span>
        </button>`).join('');

      const hasFilters = !!(q || onlyOpen || onlyGcash || selCat);
      $('#clearAllFilters').classList.toggle('d-none', !hasFilters);

      const stallFoods = vid => fs.filter(f => f.vendorId === vid);
      const filteredStalls = vs.filter(x => {
        if (onlyOpen && !x.open) return false;
        if (onlyGcash && !x.hasGcash) return false;
        const myF = stallFoods(x.id);
        if (selCat && !myF.some(f => f.catId === selCat)) return false;
        if (q) {
          const matchStall = x.name.toLowerCase().includes(q) || x.desc.toLowerCase().includes(q);
          const matchDish = myF.some(f => f.name.toLowerCase().includes(q) || f.desc.toLowerCase().includes(q));
          if (!matchStall && !matchDish) return false;
        }
        return true;
      });

      $('#vcount').textContent = hasFilters
        ? `Showing ${filteredStalls.length} of ${vs.length} stalls`
        : `${vs.length} campus stalls (${openCount} open now)`;

      const nextSig = `${q}|${onlyOpen}|${onlyGcash}|${selCat}|` + filteredStalls.map(s => `${s.id}:${s.open}:${s.hasGcash}:${s.logo || ''}`).join(',');
      if (nextSig !== prevGridSig) {
        prevGridSig = nextSig;
        $('#vgrid').innerHTML = filteredStalls.length ? filteredStalls.map((x, idx) => {
          const myF = stallFoods(x.id);
          const catNames = [...new Set(myF.map(f => f.catName).filter(Boolean))].slice(0, 3);
          const cov = stallCoverMeta(x, myF, false);
          const rating = (x.ratingAvg || defaultRating(x.id)).toFixed(1);
          const prep = defaultPrep(x.id);
          const openAt = x.openTime ? fmtTime12(x.openTime) : '8:00 AM';
          const minP = myF.length ? Math.min(...myF.map(f => f.price)) : null;
          const above = idx < 3;
          return `
            <article class="stall-card ${x.open ? '' : 'is-closed'}">
              <div class="stall-cover">
                ${cov.url
                  ? `<span class="lqip-frame ratio-16x9"${lqipStyleAttr(cov.avgColor, cov.lqip)}><img class="stall-cover-img smooth-img" data-smooth-img src="${esc(cov.url)}" alt="${esc(x.name)} stall cover" width="480" height="270" ${above ? '' : 'loading="lazy" decoding="async"'} data-neutral-fallback="cover"></span>`
                  : `<div class="stall-neutral-cover" aria-hidden="true"><i class="bi bi-shop-window"></i></div>`}
                <div class="stall-cover-badges">
                  <div class="stall-cover-left">
                    ${x.open
                      ? `<span class="badge-status badge-success">Open now</span>`
                      : `<span class="stall-closed-ribbon"><i class="bi bi-clock-history me-1" aria-hidden="true"></i>Closed · Opens at ${esc(openAt)}</span>`}
                    ${gcashBadgeHtml(x.hasGcash)}
                  </div>
                  <span class="stall-rating-pill"><i class="bi bi-star-fill" aria-hidden="true"></i> ${rating}</span>
                </div>
              </div>
              <div class="stall-body">
                <div class="stall-head-row">
                  <div class="stall-avatar" aria-hidden="true">
                    ${x.logo ? `<img src="${esc(x.logo)}" width="54" height="54" alt="">` : esc(stallInitials(x.name))}
                  </div>
                  <h3 class="stall-title text-truncate">
                    <a class="card-link" href="menu.html?vendor=${x.id}" aria-label="View menu for ${esc(x.name)}, ${x.hasGcash ? 'GCash available' : 'Cash only'}">${hl(x.name, q)}</a>
                  </h3>
                </div>
                <p class="stall-desc">${hl(x.desc, q)}</p>
                <div class="stall-meta-row">
                  <span><i class="bi bi-clock text-wmsu" aria-hidden="true"></i> ${prep}</span>
                  <span><i class="bi bi-journal-text text-wmsu" aria-hidden="true"></i> ${myF.length} dish${myF.length === 1 ? '' : 'es'}</span>
                  ${minP !== null ? `<span>From <strong class="text-dark">${peso(minP)}</strong></span>` : ''}
                </div>
                <div class="stall-tags">
                  ${catNames.length ? catNames.map(cn => `<span class="stall-tag">${esc(cn)}</span>`).join('') : '<span class="stall-tag">Campus Specials</span>'}
                </div>
              </div>
            </article>`;
        }).join('') : empty('search', q ? `No stalls match “${esc(q)}”.` : 'No stalls match the selected filters.', `<button type="button" class="btn btn-wmsu mt-2" data-act="vClear"><i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i> Clear filters</button>`);
        initialStallPass = false;
        hydrateSmoothImages($('#vgrid'));
      }

      const dishBox = $('#dishFilterResults');
      if (selCat || q) {
        const matchedDishes = fs.filter(f => {
          if (onlyOpen && !f.vendorOpen) return false;
          if (onlyGcash && !f.vendorGcash) return false;
          if (selCat && f.catId !== selCat) return false;
          if (q && !f.name.toLowerCase().includes(q) && !f.desc.toLowerCase().includes(q) && !f.catName.toLowerCase().includes(q)) return false;
          return true;
        }).slice(0, 8);
        dishBox.innerHTML = matchedDishes.length ? `
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h3 class="h5 fw-bold mb-0">Matching Dishes (${matchedDishes.length})</h3>
          </div>
          <div class="combo-grid">
            ${matchedDishes.map(f => `
              <article class="combo-card">
                <a href="food-details.html?id=${f.id}" class="combo-media">
                  ${dishTileHtml(f)}
                </a>
                <div class="combo-body">
                  <small class="text-muted mb-1"><i class="bi bi-shop text-wmsu me-1" aria-hidden="true"></i>${esc(f.vendorName)}</small>
                  <h4 class="h6 fw-bold mb-1"><a href="food-details.html?id=${f.id}" class="text-dark">${hl(f.name, q)}</a></h4>
                  <div class="d-flex justify-content-between align-items-center mt-auto pt-2 border-top" data-dish-ctrl="${f.id}">
                    <span class="price-ink">${peso(f.price)}</span>
                    ${dishActionHtml(f)}
                  </div>
                </div>
              </article>`).join('')}
          </div>` : '';
        hydrateSmoothImages(dishBox);
      } else {
        dishBox.innerHTML = '';
      }
    };

    const resetSearch = bindSearch('vq', s => { q = s; draw() });
    $('#openOnly').onclick = e => { onlyOpen = !onlyOpen; e.currentTarget.setAttribute('aria-pressed', String(onlyOpen)); draw() };
    $('#gcashOnly').onclick = e => { onlyGcash = !onlyGcash; e.currentTarget.setAttribute('aria-pressed', String(onlyGcash)); draw() };
    const clearAll = () => {
      onlyOpen = false; onlyGcash = false; selCat = 0;
      $('#openOnly').setAttribute('aria-pressed', 'false');
      $('#gcashOnly').setAttribute('aria-pressed', 'false');
      resetSearch();
    };
    $('#clearAllFilters').onclick = clearAll;
    acts.vClear = clearAll;
    acts.homeCat = d => { selCat = selCat === +d.id ? 0 : +d.id; draw() };
    acts.addCombo = d => {
      const cb = liveCombos.find(x => x.id === d.cid);
      if (cb) { cart.addMany(cb.items, cb.title); cb.items.forEach(i => syncDishControls(i.id)) }
    };

    const rail = $('#trendRail');
    if (rail) {
      $('#trPrev').onclick = () => rail.scrollBy({ left: -290, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      $('#trNext').onclick = () => rail.scrollBy({ left: 290, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
    draw();
    hydrateSmoothImages(v);

    /* ---- Hero Status Pill: Toggle Stall Hours Panel ---- */
    const statusBtn = $('#heroStatusBtn'), hoursBox = $('#heroStallHours'), hoursClose = $('#heroHoursClose');
    if (statusBtn && hoursBox) {
      const setHoursOpen = open => {
        statusBtn.setAttribute('aria-expanded', String(open));
        hoursBox.hidden = !open;
      };
      statusBtn.onclick = e => {
        e.stopPropagation();
        setHoursOpen(hoursBox.hidden);
      };
      if (hoursClose) hoursClose.onclick = () => { setHoursOpen(false); statusBtn.focus(); };
      document.addEventListener('click', e => {
        if (!hoursBox.hidden && !e.target.closest('.hero-status-wrap')) setHoursOpen(false);
      });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !hoursBox.hidden) { setHoursOpen(false); statusBtn.focus(); }
      });
    }

    /* ---- Hero Combobox Search: 200ms debounce, '/' shortcut, Esc, Arrow Up/Down + Enter ---- */
    const hsInput = $('#heroSearchInput'), hsList = $('#heroSearchList');
    if (hsInput && hsList) {
      let hsTimer = null, hsSkelTimer = null, hsActiveIdx = -1, hsItems = [], hsLoadErr = false;

      const closeHs = () => {
        hsList.hidden = true;
        hsInput.setAttribute('aria-expanded', 'false');
        hsInput.setAttribute('aria-activedescendant', '');
        hsActiveIdx = -1;
      };

      const renderHsSkeleton = () => {
        hsList.hidden = false;
        hsInput.setAttribute('aria-expanded', 'true');
        hsList.innerHTML = `<div class="hero-search-skel" aria-hidden="true">${Array.from({ length: 3 }, () => `<div class="skel hero-search-skel-row"></div>`).join('')}</div>`;
      };

      const runHsSearch = async (term, showFocusEmpty = false) => {
        clearTimeout(hsSkelTimer);
        const s = String(term || '').trim().toLowerCase();
        if (!s && !showFocusEmpty) { closeHs(); return; }
        hsLoadErr = false;
        if (!fs.length && !vs.length) {
          hsSkelTimer = setTimeout(renderHsSkeleton, 300);
          try {
            await API.kioskData({ force: true });
          } catch {
            hsLoadErr = true;
          } finally {
            clearTimeout(hsSkelTimer);
          }
        }
        if (hsLoadErr) {
          hsItems = [];
          hsList.hidden = false;
          hsInput.setAttribute('aria-expanded', 'true');
          hsList.innerHTML = `<div class="hero-search-state"><span>Couldn't load the menu.</span> <button type="button" class="btn btn-link btn-sm p-0 text-wmsu fw-semibold" id="hsRetryBtn">Retry</button></div>`;
          const rb = $('#hsRetryBtn');
          if (rb) rb.onclick = () => runHsSearch(hsInput.value, true);
          return;
        }

        const stallHits = vs
          .filter(st => !s || st.name.toLowerCase().includes(s) || st.desc.toLowerCase().includes(s))
          .slice(0, 2)
          .map(st => ({
            id: `hs-v-${st.id}`,
            title: st.name,
            meta: st.open ? 'Open stall' : 'Closed stall',
            price: '',
            href: `menu.html?vendor=${st.id}`,
            thumb: stallCoverUrl(st, fs.filter(f => f.vendorId === st.id), false)
          }));

        const dishHits = fs
          .filter(f => !s || f.name.toLowerCase().includes(s) || f.vendorName.toLowerCase().includes(s) || f.catName.toLowerCase().includes(s))
          .slice(0, 6 - stallHits.length)
          .map(f => ({
            id: `hs-f-${f.id}`,
            title: f.name,
            meta: f.vendorName,
            price: peso(f.price),
            href: `food-details.html?id=${f.id}`,
            thumb: f.thumbPath || f.imagePath || ''
          }));

        hsItems = [...dishHits, ...stallHits].slice(0, 6);
        hsActiveIdx = -1;
        hsList.hidden = false;
        hsInput.setAttribute('aria-expanded', 'true');
        hsInput.setAttribute('aria-activedescendant', '');

        if (!hsItems.length) {
          hsList.innerHTML = `<div class="hero-search-state"><span>No dishes found. Try 'rice' or 'burger'</span> <a href="#stalls-section" class="hero-search-browse" id="hsBrowseAll">Browse all stalls</a></div>`;
          const ba = $('#hsBrowseAll');
          if (ba) ba.onclick = () => closeHs();
          return;
        }

        hsList.innerHTML = hsItems.map((it, idx) => `
          <a href="${esc(it.href)}" id="${esc(it.id)}" role="option" aria-selected="false" class="hero-search-opt" data-hs-idx="${idx}">
            ${it.thumb ? `<img src="${esc(it.thumb)}" alt="" width="36" height="36" class="hero-search-thumb">` : `<span class="hero-search-thumb hero-search-thumb-empty" aria-hidden="true"><i class="bi bi-shop"></i></span>`}
            <span class="hero-search-opt-main">
              <span class="hero-search-opt-title">${esc(it.title)}</span>
              <span class="hero-search-opt-meta">${esc(it.meta)}</span>
            </span>
            ${it.price ? `<span class="hero-search-opt-price">${esc(it.price)}</span>` : `<span class="hero-search-opt-meta">Stall</span>`}
          </a>`).join('');
      };

      const setActiveOption = idx => {
        const opts = hsList.querySelectorAll('[role="option"]');
        opts.forEach((el, i) => {
          const on = i === idx;
          el.setAttribute('aria-selected', String(on));
          el.classList.toggle('is-active', on);
        });
        hsActiveIdx = idx;
        hsInput.setAttribute('aria-activedescendant', idx >= 0 && opts[idx] ? opts[idx].id : '');
        if (idx >= 0 && opts[idx]) opts[idx].scrollIntoView({ block: 'nearest' });
      };

      hsInput.addEventListener('input', () => {
        clearTimeout(hsTimer);
        hsTimer = setTimeout(() => runHsSearch(hsInput.value, false), 200);
      });
      hsInput.addEventListener('focus', () => runHsSearch(hsInput.value, true));
      hsInput.addEventListener('keydown', e => {
        const opts = hsList.querySelectorAll('[role="option"]');
        if (e.key === 'ArrowDown') {
          if (hsList.hidden) { runHsSearch(hsInput.value, true); return; }
          if (!opts.length) return;
          e.preventDefault();
          setActiveOption((hsActiveIdx + 1) % opts.length);
        } else if (e.key === 'ArrowUp') {
          if (!opts.length) return;
          e.preventDefault();
          setActiveOption(hsActiveIdx <= 0 ? opts.length - 1 : hsActiveIdx - 1);
        } else if (e.key === 'Enter') {
          if (hsActiveIdx >= 0 && opts[hsActiveIdx]) {
            e.preventDefault();
            location = opts[hsActiveIdx].getAttribute('href');
          } else if (opts.length) {
            e.preventDefault();
            location = opts[0].getAttribute('href');
          }
        } else if (e.key === 'Escape') {
          e.preventDefault();
          hsInput.value = '';
          closeHs();
          hsInput.blur();
        }
      });

      document.addEventListener('click', e => {
        if (!e.target.closest('#heroSearchWrap')) closeHs();
      });
      document.addEventListener('keydown', e => {
        if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '')) {
          e.preventDefault();
          hsInput.focus();
        }
      });
    }
  };

  if (cached) {
    await renderHome(cached, false);
    API.kioskData({ force: true }).then(fresh => {
      if (B.page === 'vendors' && fresh.sig !== cached.sig && !$('#vq')?.value && !$('#heroSearchInput')?.value) {
        const y = window.scrollY;
        renderHome(fresh, true).then(() => {
          if (y > 0) window.scrollTo({ top: y, left: 0, behavior: 'instant' });
        });
      }
    }).catch(() => {});
  } else {
    const slowTimer = setTimeout(() => {
      if (B.page === 'vendors' && !$('#stalls-section')) {
        const note = document.createElement('div');
        note.id = 'slowLoadNote';
        note.className = 'small text-muted text-center py-2';
        note.innerHTML = '<span class="spinner-border spinner-border-sm text-wmsu me-2" role="status" aria-hidden="true"></span>Still loading campus stalls…';
        v.prepend(note);
      }
    }, 1000);
    try {
      const fresh = await API.kioskData();
      clearTimeout(slowTimer);
      await renderHome(fresh, false);
    } catch (err) {
      clearTimeout(slowTimer);
      v.innerHTML = empty('exclamation-triangle', `Couldn't load campus stalls (${esc(err.message)}).`, '<button type="button" class="btn btn-wmsu mt-2" onclick="refresh()"><i class="bi bi-arrow-clockwise" aria-hidden="true"></i> Retry</button>');
    }
  }
};

acts.pickV = d => { store.set('vendorId', +d.id); location = 'menu.html?vendor=' + d.id };

/* ===== 2. Menu Page ===== */
C.menu = async v => {
  const vid = curV(); if (!vid) return location = 'vendors.html';
  store.set('vendorId', vid);

  const heroBannerHtml = (ven, heroCover) => {
    const payLine = ven.hasGcash
      ? 'Pay with GCash or cash at the counter.'
      : 'This stall accepts cash at the counter only.';
    const heroVars = [];
    if (heroCover.avgColor) heroVars.push(`--hero-bg:${heroCover.avgColor}`);
    if (heroCover.lqip) heroVars.push(`--hero-lqip:url('${heroCover.lqip}')`);
    const styleAttr = heroVars.length ? ` style="${esc(heroVars.join(';'))}"` : '';
    return `
      <div class="storefront-banner" id="menuHero"${styleAttr}>
        ${heroCover.url ? `<img class="storefront-banner-img smooth-img" id="menuHeroImg" data-smooth-img src="${esc(heroCover.url)}" alt="${esc(ven.name)} banner" width="960" height="720" fetchpriority="high" data-neutral-fallback="cover">` : ''}
        <div class="storefront-banner-body d-flex align-items-center gap-3 flex-wrap">
          <div id="menuHeroLogoWrap"${ven.logo ? '' : ' hidden'}>${ven.logo ? `<img src="${esc(ven.logo)}" alt="${esc(ven.name)} logo" width="68" height="68" style="width:68px;height:68px;border-radius:16px;border:2.5px solid rgba(255,255,255,.92);box-shadow:0 6px 18px rgba(0,0,0,.28);object-fit:cover;flex-shrink:0">` : ''}</div>
          <div class="flex-grow-1" style="min-width:220px">
            <div class="d-flex flex-wrap align-items-center gap-2 mb-2" id="menuHeroBadges">
              ${badge(ven.open ? 'Open now' : 'Closed')}
              ${gcashBadgeHtml(ven.hasGcash)}
            </div>
            <h1 id="page-title" tabindex="-1" class="page-title mb-1">${esc(ven.name)}</h1>
            <p class="mb-1" id="menuHeroDesc">${esc(ven.desc)}</p>
            <p class="small mb-0 fw-semibold opacity-90" id="menuHeroPay"><i class="bi bi-${ven.hasGcash ? 'qr-code-scan' : 'cash-coin'} me-1" aria-hidden="true"></i>${esc(payLine)}</p>
          </div>
        </div>
      </div>`;
  };

  const heroCacheKey = `wmsu_hero_${vid}`;
  const cachedHero = sstore.get(heroCacheKey, null);
  const cachedPack = getCachedKiosk();

  if (cachedHero && !cachedPack) {
    if (cachedHero.cover?.url) preloadImageHead(cachedHero.cover.url);
    const skelCount = getLastKnownMenuCount(vid);
    v.innerHTML = `
      <div class="mb-3">
        <a href="vendors.html" class="text-wmsu text-decoration-none small fw-semibold d-inline-flex align-items-center gap-1 mb-2">
          <i class="bi bi-arrow-left" aria-hidden="true"></i> All Stalls
        </a>
        ${heroBannerHtml(cachedHero.ven, cachedHero.cover || { url: '' })}
      </div>
      <div class="search-bar mb-3">
        ${searchBox('q', 'Search dishes, ingredients or categories…')}
        <button type="button" class="pill" id="availOnly" aria-pressed="false"><i class="bi bi-check2-circle" aria-hidden="true"></i> In stock only</button>
      </div>
      <div class="pills mb-3" id="pills"><div class="skel skel-pill" style="width:84px"></div><div class="skel skel-pill" style="width:124px"></div></div>
      <div class="small text-muted mb-3" id="mcount" aria-live="polite"></div>
      <div class="row g-4" id="grid" aria-busy="true">${menuCardSkeletons(skelCount)}</div>`;
    hydrateSmoothImages(v);
  }

  let cat = 0, q = '', avail = false, curGridSig = '';

  const applyPack = async (pack, isBackgroundUpdate = false) => {
    const { vendors: vs, categories: cs, foods: fs } = pack;
    cart.syncMedia(fs);
    const ven = vs.find(x => x.id === vid);
    if (!ven) {
      v.innerHTML = head('Stall not found') + empty('shop', 'We could not find this campus stall.', '<a class="btn btn-wmsu mt-2" href="vendors.html"><i class="bi bi-arrow-left" aria-hidden="true"></i> Back to all stalls</a>');
      return;
    }

    const all = fs.filter(f => f.vendorId === vid);
    all.forEach(f => { f.vendorOpen = ven.open; FOODS[f.id] = f });
    const mine = cs.filter(c => all.some(f => f.catId === c.id));
    const heroCover = stallCoverMeta(ven, all, true);
    sstore.set(heroCacheKey, { ven, cover: heroCover });
    if (heroCover.url) preloadImageHead(heroCover.url);

    if (!isBackgroundUpdate) {
      const firstRowThumbs = all.slice(0, 4).map(f => f.thumbPath || f.imagePath).filter(Boolean);
      await predecodeUrls([heroCover.url, ...firstRowThumbs], 600);
    }

    if (!$('#menuHero')) {
      v.innerHTML = `
        <div class="content-fade-in">
          <div class="mb-3">
            <a href="vendors.html" class="text-wmsu text-decoration-none small fw-semibold d-inline-flex align-items-center gap-1 mb-2">
              <i class="bi bi-arrow-left" aria-hidden="true"></i> All Stalls
            </a>
            ${heroBannerHtml(ven, heroCover)}
          </div>
          <div class="search-bar mb-3">
            ${searchBox('q', 'Search dishes, ingredients or categories…')}
            <button type="button" class="pill" id="availOnly" aria-pressed="false"><i class="bi bi-check2-circle" aria-hidden="true"></i> In stock only</button>
          </div>
          <div class="pills mb-3" id="pills"></div>
          <div class="small text-muted mb-3" id="mcount" aria-live="polite"></div>
          <div class="row g-4" id="grid" aria-busy="true"></div>
        </div>`;
      hydrateSmoothImages($('#menuHero'));
    } else {
      const titleEl = $('#page-title'), descEl = $('#menuHeroDesc'), badgesEl = $('#menuHeroBadges'), payEl = $('#menuHeroPay'), heroEl = $('#menuHero'), logoWrap = $('#menuHeroLogoWrap');
      if (titleEl && titleEl.textContent !== ven.name) titleEl.textContent = ven.name;
      if (descEl && descEl.textContent !== ven.desc) descEl.textContent = ven.desc;
      if (logoWrap) {
        logoWrap.hidden = !ven.logo;
        const curLogo = logoWrap.querySelector('img');
        if (ven.logo && (!curLogo || curLogo.getAttribute('src') !== ven.logo)) {
          logoWrap.innerHTML = `<img src="${esc(ven.logo)}" alt="${esc(ven.name)} logo" width="68" height="68" style="width:68px;height:68px;border-radius:16px;border:2.5px solid rgba(255,255,255,.92);box-shadow:0 6px 18px rgba(0,0,0,.28);object-fit:cover;flex-shrink:0">`;
        } else if (!ven.logo) {
          logoWrap.innerHTML = '';
        }
      }
      const newBadges = `${badge(ven.open ? 'Open now' : 'Closed')}${gcashBadgeHtml(ven.hasGcash)}`;
      if (badgesEl && badgesEl.innerHTML.trim() !== newBadges.trim()) badgesEl.innerHTML = newBadges;
      const payLine = ven.hasGcash ? 'Pay with GCash or cash at the counter.' : 'This stall accepts cash at the counter only.';
      const newPayHtml = `<i class="bi bi-${ven.hasGcash ? 'qr-code-scan' : 'cash-coin'} me-1" aria-hidden="true"></i>${esc(payLine)}`;
      if (payEl && payEl.innerHTML !== newPayHtml) payEl.innerHTML = newPayHtml;
      const curImg = $('#menuHeroImg');
      if (heroCover.url && (!curImg || curImg.getAttribute('src') !== heroCover.url)) {
        if (curImg) curImg.remove();
        heroEl.classList.remove('hero-img-ready');
        heroEl.insertAdjacentHTML('afterbegin', `<img class="storefront-banner-img smooth-img" id="menuHeroImg" data-smooth-img src="${esc(heroCover.url)}" alt="${esc(ven.name)} banner" width="960" height="720" fetchpriority="high" data-neutral-fallback="cover">`);
        hydrateSmoothImages(heroEl);
      }
    }

    const catName = id => cs.find(c => c.id === id)?.name || '';
    let firstGridReveal = !isBackgroundUpdate;

    const draw = () => {
      $('#pills').innerHTML = [{ id: 0, name: 'All', imageUrl: catImageUrl('All'), icon: '🍽️' }, ...mine].map(c => {
        const img = c.imageUrl || catImageUrl(c.name);
        const icoHtml = img ? `<img class="cat-pill-img" src="${esc(img)}" alt="" width="24" height="24" decoding="async">` : c.icon;
        return `<button type="button" class="pill ${c.id === cat ? 'active' : ''}" aria-pressed="${c.id === cat}" data-act="cat" data-id="${c.id}">${icoHtml} ${esc(c.name)}</button>`;
      }).join('');
      const l = all.filter(f => (!cat || f.catId === cat) && (!avail || f.available) && (!q || f.name.toLowerCase().includes(q) || (f.desc || '').toLowerCase().includes(q) || catName(f.catId).toLowerCase().includes(q)));
      const countTxt = q || cat || avail ? `${l.length} of ${all.length} item${all.length === 1 ? '' : 's'}` : `${all.length} item${all.length === 1 ? '' : 's'} on the menu`;
      if ($('#mcount').textContent !== countTxt) $('#mcount').textContent = countTxt;

      const sig = `${cat}|${avail}|${q}|${ven.open}|` + l.map(f => `${f.id}:${f.price}:${f.available}:${f.stockQty}:${f.thumbPath}`).join(',');
      const gridEl = $('#grid');
      gridEl.setAttribute('aria-busy', 'false');
      if (sig === curGridSig) return;
      curGridSig = sig;

      gridEl.innerHTML = l.length ? l.map((f, idx) => {
        const isFirstRow = idx < 4;
        const staggerCls = firstGridReveal ? ' stagger-card' : '';
        const staggerStyle = firstGridReveal ? ` style="--stagger-i:${Math.min(idx, 7)}"` : '';
        return `
        <div class="col-6 col-lg-4 col-xl-3${staggerCls}"${staggerStyle}>
          <article class="card fcard h-100 ${f.available ? '' : 'opacity-75'}">
            <a href="food-details.html?id=${f.id}" class="fimg">${dishTileHtml(f, { priority: isFirstRow, aboveFold: isFirstRow })}</a>
            <div class="p-3 d-flex flex-column flex-grow-1">
              <h2 class="h6 fw-bold mb-1 text-truncate" title="${esc(f.name)}"><a href="food-details.html?id=${f.id}" class="text-dark">${hl(f.name, q)}</a></h2>
              <p class="text-muted small mb-2 text-truncate">${hl(f.desc || '', q)}</p>
              ${f.available && f.stockQty != null && f.stockQty <= 10 ? `<div class="mb-2"><span class="badge-status badge-pending">${f.stockQty} left</span></div>` : ''}
              <div class="d-flex justify-content-between align-items-center mt-auto pt-2 border-top" data-dish-ctrl="${f.id}">
                <span class="price-ink">${peso(f.price)}</span>
                ${dishActionHtml(f)}
              </div>
            </div>
          </article>
        </div>`;
      }).join('') : `<div class="col-12">${empty('search', q ? `No dishes match “${esc(q)}”.` : 'No items in this view.', `<button type="button" class="btn btn-light mt-2" data-act="mClear"><i class="bi bi-x-circle me-1" aria-hidden="true"></i> Clear search &amp; filters</button>`)}</div>`;

      firstGridReveal = false;
      hydrateSmoothImages(gridEl);
    };

    if (!$('#q').dataset.bound) {
      $('#q').dataset.bound = '1';
      const reset = bindSearch('q', s => { q = s; draw() });
      $('#availOnly').onclick = e => { avail = !avail; e.currentTarget.classList.toggle('active', avail); e.currentTarget.setAttribute('aria-pressed', avail); draw() };
      acts.cat = d => { cat = +d.id; draw() };
      acts.mClear = () => { cat = 0; avail = false; $('#availOnly').classList.remove('active'); $('#availOnly').setAttribute('aria-pressed', 'false'); reset() };
    }
    draw();
  };

  if (cachedPack) {
    await applyPack(cachedPack, false);
    API.kioskData({ force: true }).then(fresh => {
      if (B.page === 'menu' && fresh.sig !== cachedPack.sig) applyPack(fresh, true);
    }).catch(() => {});
  } else {
    const fresh = await API.kioskData();
    await applyPack(fresh, false);
  }
};

/* ===== 3. Food Details Page ===== */
C['food-details'] = async v => {
  const fid = +qs.get('id');
  const cachedPack = getCachedKiosk();
  let renderedSig = '';

  const renderDetail = async (pack, isReval = false) => {
    const fs = pack.foods;
    cart.syncMedia(fs);
    const f = fs.find(x => x.id === fid);
    if (!f) {
      v.innerHTML = empty('search', 'This food item was not found.', '<a class="btn btn-wmsu" href="vendors.html">Back to stalls</a>');
      return;
    }
    FOODS[f.id] = f;
    const sig = `${f.id}|${f.name}|${f.price}|${f.available}|${f.stockQty}|${f.imagePath}`;
    if (sig === renderedSig) return;
    renderedSig = sig;

    if (f.imagePath) {
      preloadImageHead(f.imagePath);
      if (!isReval) await predecodeUrls([f.imagePath], 600);
    }

    let n = 1;
    v.innerHTML = `
      <div class="${isReval ? '' : 'content-fade-in'}">
        <a href="menu.html?vendor=${f.vendorId}" class="text-wmsu text-decoration-none small fw-semibold d-inline-flex align-items-center gap-1 mb-3">
          <i class="bi bi-arrow-left" aria-hidden="true"></i> Back to ${esc(f.vendorName)}
        </a>
        <div class="row g-4">
          <div class="col-lg-6">
            <div class="fimg big">${dishTileHtml(f, { full: true, sizes: '(max-width: 991px) 100vw, 640px', priority: true })}</div>
          </div>
          <div class="col-lg-6 d-flex flex-column justify-content-center">
            <div class="small text-muted fw-semibold mb-1"><i class="bi bi-shop text-wmsu me-1" aria-hidden="true"></i>${esc(f.vendorName)} · ${esc(f.catName)}</div>
            <h1 id="page-title" tabindex="-1" class="fw-bold mb-2">${esc(f.name)}</h1>
            <div class="price-ink fs-3 mb-2">${peso(f.price)}</div>
            ${f.stockQty != null ? `<div class="mb-3"><span class="badge-status badge-${f.stockQty > 5 ? 'neutral' : f.stockQty > 0 ? 'pending' : 'danger'}">${f.stockQty > 0 ? f.stockQty + ' serving(s) remaining' : 'Sold out'}</span></div>` : ''}
            <p class="lead text-muted mb-4">${esc(f.desc)}</p>
            <div class="d-flex align-items-center gap-3 mb-4">
              <span class="fw-semibold">Quantity:</span>
              <div class="qty"><button type="button" data-act="dq" data-d="-1" aria-label="Decrease quantity">−</button><span id="n" class="fs-4" aria-live="polite">1</span><button type="button" data-act="dq" data-d="1" aria-label="Increase quantity">+</button></div>
            </div>
            <div>
              <button type="button" class="btn btn-wmsu btn-lg px-4" id="add" ${f.available && f.vendorOpen ? '' : 'disabled'}>
                <i class="bi bi-cart-plus me-1" aria-hidden="true"></i> ${!f.vendorOpen ? 'Stall closed' : f.available ? 'Add to cart' : 'Sold out'}
              </button>
            </div>
          </div>
        </div>
      </div>`;
    hydrateSmoothImages(v);
    const maxQ = f.stockQty != null ? Math.max(1, Math.min(20, f.stockQty)) : 20;
    acts.dq = d => { n = Math.max(1, Math.min(maxQ, n + +d.d)); $('#n').textContent = n };
    $('#add').onclick = async () => { if (await cart.add(f, n)) location = 'cart.html' };
  };

  if (cachedPack) {
    await renderDetail(cachedPack, false);
    API.kioskData({ force: true }).then(fresh => {
      if (B.page === 'food-details' && fresh.sig !== cachedPack.sig) renderDetail(fresh, true);
    }).catch(() => {});
  } else {
    const fresh = await API.kioskData();
    await renderDetail(fresh, false);
  }
};

/* ===== 4. Cart Page — Shared Voucher Component + Auto Re-validation on Cart Changes ===== */
let _cartVchCtrl = null;
C.cart = async v => {
  const { vendors: vs, foods: fs } = await API.kioskData();
  const c = cart.syncMedia(fs);
  if (!c.items.length) {
    voucherStore.clear();
    _cartVchCtrl = null;
    v.innerHTML = `<div class="content-fade-in">${head('Your cart')}${empty('cart-x', 'Your cart is empty.', '<a class="btn btn-wmsu btn-lg mt-3" href="vendors.html"><i class="bi bi-shop me-1" aria-hidden="true"></i> Start ordering</a>')}</div>`;
    return;
  }

  const groups = {};
  c.items.forEach(i => {
    if (!groups[i.vendorId]) groups[i.vendorId] = [];
    groups[i.vendorId].push(i);
  });
  const stallEntries = Object.entries(groups).map(([vid, items]) => {
    const ven = vs.find(x => x.id === +vid) || { id: +vid, name: 'Campus Stall', open: true, hasGcash: false };
    const cb = cart.comboBreakdown(items);
    const sub = cart.stallSubtotal(items);
    return { ven, items, sub, cb };
  });
  const anyClosed = stallEntries.some(g => !g.ven.open);

  v.innerHTML = `<div class="content-fade-in">${head('Your cart', `Items grouped across ${stallEntries.length} campus stall${stallEntries.length === 1 ? '' : 's'}. Payment method is chosen per stall at checkout.`)}
    ${anyClosed ? `<div class="alert alert-warning d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4" role="alert"><div><i class="bi bi-exclamation-triangle-fill me-1" aria-hidden="true"></i> <b>One or more stalls in your cart are currently closed.</b> Remove items from closed stalls to continue to checkout.</div></div>` : ''}
    <div class="row g-4">
      <div class="col-lg-8">
        ${stallEntries.map(({ ven, items, sub, cb }) => `
          <section class="cart-stall-card" data-stall-card="${ven.id}" aria-label="${esc(ven.name)} items">
            <div class="cart-stall-head">
              <div class="d-flex align-items-center flex-wrap gap-2">
                <a href="menu.html?vendor=${ven.id}" class="fw-bold text-dark fs-6 text-decoration-none"><i class="bi bi-shop text-wmsu me-1" aria-hidden="true"></i>${esc(ven.name)}</a>
                ${badge(ven.open ? 'Open now' : 'Closed')}
                ${gcashBadgeHtml(ven.hasGcash)}
              </div>
              ${!ven.open ? `<button type="button" class="btn btn-sm btn-outline-danger" data-act="rmStall" data-vid="${ven.id}"><i class="bi bi-trash" aria-hidden="true"></i> Remove stall</button>` : ''}
            </div>
            <div class="p-3">
              ${items.map((i, idx) => `
                <div class="d-flex align-items-center gap-3 flex-wrap ${idx < items.length - 1 ? 'pb-3 mb-3 border-bottom' : ''}" data-cart-row="${i.id}">
                  <a href="food-details.html?id=${i.id}">${dishThumbHtml(i)}</a>
                  <div class="flex-grow-1">
                    <h2 class="h6 fw-bold mb-0"><a href="food-details.html?id=${i.id}" class="text-dark">${esc(i.name)}</a></h2>
                    <div class="text-muted small fw-semibold">${peso(i.price)} each</div>
                  </div>
                  <div class="qty">
                    <button type="button" data-act="cq" data-id="${i.id}" data-d="-1" aria-label="Decrease ${esc(i.name)} quantity">−</button>
                    <span aria-live="polite" data-cart-qty="${i.id}">${i.qty}</span>
                    <button type="button" data-act="cq" data-id="${i.id}" data-d="1" aria-label="Increase ${esc(i.name)} quantity">+</button>
                  </div>
                  <b style="min-width:92px" class="text-end price-ink" data-cart-line="${i.id}">${peso(i.price * i.qty)}</b>
                  <button type="button" class="btn btn-light text-danger" aria-label="Remove ${esc(i.name)}" data-act="cr" data-id="${i.id}"><i class="bi bi-trash" aria-hidden="true"></i></button>
                </div>`).join('')}
            </div>
            <div class="cart-stall-foot">
              <div>
                <span class="small text-muted fw-semibold" data-stall-cnt="${ven.id}">Stall Subtotal (${items.reduce((s, x) => s + x.qty, 0)} item${items.reduce((s, x) => s + x.qty, 0) === 1 ? '' : 's'})</span>
                <div class="small text-discount" data-stall-cb="${ven.id}">${cb.savings > 0 ? `<i class="bi bi-stars me-1" aria-hidden="true"></i>Combo (${esc(cb.applied.map(a => a.sets > 1 ? `${a.sets}× ${a.title}` : a.title).join(', '))}): -${peso(cb.savings)}` : ''}</div>
              </div>
              <strong class="price-ink" data-stall-sub="${ven.id}">${peso(sub)}</strong>
            </div>
          </section>`).join('')}
        <button type="button" class="btn btn-light text-danger" data-act="cclear"><i class="bi bi-trash me-1" aria-hidden="true"></i> Clear entire cart</button>
      </div>
      <div class="col-lg-4">
        <div class="card p-4" style="position:sticky;top:96px">
          <h2 class="h5 fw-bold mb-3">Order Summary</h2>
          ${stallEntries.map(g => `<div class="d-flex justify-content-between small mb-2"><span class="text-muted">${esc(g.ven.name)}</span><span class="fw-semibold" data-sum-stall="${g.ven.id}">${peso(g.sub)}</span></div>`).join('')}
          ${stallEntries.length > 1 ? `<div class="small text-muted bg-light rounded p-2 mt-1 mb-3"><i class="bi bi-info-circle me-1" aria-hidden="true"></i> Paid separately per stall at checkout (GCash QR where available, or Cash at Counter).</div>` : ''}
          <hr class="my-3">
          ${voucherWidgetMarkup('cart')}
          <hr class="my-3">
          <div class="d-flex justify-content-between align-items-center mb-4"><b class="fs-5">Grand Total</b><b class="price-ink fs-4" id="cartGrandTotal">${peso(cart.total())}</b></div>
          ${anyClosed
            ? `<button type="button" class="btn btn-wmsu btn-lg w-100 mb-2" disabled>Remove Closed Stall Items First</button>`
            : `<a href="checkout.html" class="btn btn-wmsu btn-lg w-100 mb-2">Proceed to Checkout <i class="bi bi-arrow-right" aria-hidden="true"></i></a>`}
          <a href="vendors.html" class="btn btn-light w-100"><i class="bi bi-plus-lg me-1" aria-hidden="true"></i> Add items from other stalls</a>
        </div>
      </div>
    </div>
  </div>`;
  hydrateSmoothImages(v);

  _cartVchCtrl = mountVoucherController({
    prefix: 'cart',
    getCustomerName: () => sessionStorage.getItem('kiosk_cname') || '',
    onTotalsChange: ({ newTotal }) => {
      const gEl = $('#cartGrandTotal');
      if (gEl) gEl.textContent = peso(newTotal);
    }
  });
  await _cartVchCtrl.revalidate();
};

acts.cq = async d => {
  const curItem = cart.get().items.find(x => x.id == d.id);
  if (!curItem) return;
  if (curItem.qty + +d.d < 1) {
    cart.setQty(d.id, +d.d);
    return refresh();
  }
  cart.setQty(d.id, +d.d);
  const updated = cart.get();
  const it = updated.items.find(x => x.id == d.id);
  if (!it) return refresh();
  const qEl = $(`[data-cart-qty="${it.id}"]`), lEl = $(`[data-cart-line="${it.id}"]`);
  if (qEl) qEl.textContent = it.qty;
  if (lEl) lEl.textContent = peso(it.qty * it.price);
  const stallItems = updated.items.filter(x => x.vendorId === it.vendorId);
  const stallCnt = stallItems.reduce((s, x) => s + x.qty, 0);
  const stallCb = cart.comboBreakdown(stallItems);
  const stallSub = cart.stallSubtotal(stallItems);
  const cEl = $(`[data-stall-cnt="${it.vendorId}"]`), sEl = $(`[data-stall-sub="${it.vendorId}"]`), sumEl = $(`[data-sum-stall="${it.vendorId}"]`), cbEl = $(`[data-stall-cb="${it.vendorId}"]`);
  if (cEl) cEl.textContent = `Stall Subtotal (${stallCnt} item${stallCnt === 1 ? '' : 's'})`;
  if (cbEl) cbEl.innerHTML = stallCb.savings > 0 ? `<i class="bi bi-stars me-1" aria-hidden="true"></i>Combo (${esc(stallCb.applied.map(a => a.sets > 1 ? `${a.sets}× ${a.title}` : a.title).join(', '))}): -${peso(stallCb.savings)}` : '';
  if (sEl) sEl.textContent = peso(stallSub);
  if (sumEl) sumEl.textContent = peso(stallSub);
  const vSubEl = $('#cartSumSubtotal');
  if (vSubEl) vSubEl.textContent = peso(cart.total());
  if (_cartVchCtrl) await _cartVchCtrl.revalidate();
  else {
    const gEl = $('#cartGrandTotal');
    if (gEl) gEl.textContent = peso(cart.total());
  }
};
acts.cr = async d => {
  const c = cart.get(), removed = c.items.find(i => i.id == d.id);
  if (!removed) return;
  c.items = c.items.filter(i => i.id != d.id);
  cart.save(c);
  await refresh();
  toast(`${removed.name} removed`, 'dark', () => { const cur = cart.get(); cur.items.push(removed); cart.save(cur, true); refresh() });
};
acts.rmStall = d => {
  const c = cart.get();
  c.items = c.items.filter(i => i.vendorId !== +d.vid);
  cart.save(c);
  refresh();
};
acts.cclear = async () => { if (await confirmBox('Remove everything from your cart?', 'Clear cart')) { voucherStore.clear(); cart.clear(); refresh() } };

/* ===== 5. Checkout Page — Voucher Code Box in Order Summary above Total ===== */
C.checkout = async v => {
  if (!cart.count()) return location = 'cart.html';
  const [{ vendors: vs, foods: fs }, o] = await Promise.all([API.kioskData(), Promise.resolve(store.get('draft', { type: 'Dine-In', customer: '' }))]);
  const c = cart.syncMedia(fs);
  v.innerHTML = `<div class="content-fade-in">${head('Checkout', 'Tell us how you want to receive your order and apply any promo voucher.')}
    <form id="cf" novalidate class="row g-4">
      <div class="col-lg-7">
        <fieldset class="mb-4">
          <legend class="form-label mb-2">Dining preference</legend>
          <div class="pay-method-grid">
            ${[['Dine-In', 'cup-hot', 'Served on a tray for campus food court seating.'], ['Take-Out', 'bag', 'Packed in a bag ready for grab-and-go pickup.']].map(t => `
              <label class="pay-choice">
                <input type="radio" class="visually-hidden" name="type" value="${t[0]}" ${o.type === t[0] ? 'checked' : ''}>
                <span class="pay-choice-ico" aria-hidden="true"><i class="bi bi-${t[1]}"></i></span>
                <span>
                  <strong class="d-block">${t[0]}</strong>
                  <small class="text-muted">${t[2]}</small>
                </span>
                <i class="bi bi-check-circle-fill pay-choice-check" aria-hidden="true"></i>
              </label>`).join('')}
          </div>
        </fieldset>
        <div class="mb-3">
          <label class="form-label" for="custName">Customer Name <span class="text-danger" aria-hidden="true">*</span></label>
          <input id="custName" name="customer" class="form-control form-control-lg" placeholder="Enter your full name" value="${esc(sessionStorage.getItem('kiosk_cname') || '')}" autocomplete="name" minlength="2" maxlength="60" required>
          <div class="invalid-feedback">Please enter your name (at least 2 characters).</div>
        </div>
      </div>
      <div class="col-lg-5">
        <div class="card p-4">
          <h2 class="h5 fw-bold mb-3">Order Summary</h2>
          ${c.items.map(i => {
            const ven = vs.find(x => x.id === i.vendorId);
            return `<div class="d-flex align-items-center gap-2 mb-3">${dishThumbHtml(i)}<div class="flex-grow-1"><div class="fw-semibold">${i.qty}× ${esc(i.name)}</div>${ven ? `<small class="text-muted"><i class="bi bi-shop" aria-hidden="true"></i> ${esc(ven.name)}</small>` : ''}</div><b>${peso(i.qty * i.price)}</b></div>`;
          }).join('')}
          ${(() => { const cb = cart.comboBreakdown(c.items); return cb.savings > 0 ? `<div class="d-flex justify-content-between small text-discount mb-2"><span><i class="bi bi-stars me-1" aria-hidden="true"></i>Combo (${esc(cb.applied.map(a => a.sets > 1 ? `${a.sets}× ${a.title}` : a.title).join(', '))})</span><span>-${peso(cb.savings)}</span></div>` : ''; })()}
          <hr class="my-3">
          ${voucherWidgetMarkup('chk')}
          <hr class="my-3">
          <div class="d-flex justify-content-between align-items-center fs-4 mb-4"><b>Total</b><b class="price-ink fs-4" id="chkGrandTotal">${peso(cart.total())}</b></div>
          <button type="submit" class="btn btn-wmsu btn-lg w-100">Continue to Payment <i class="bi bi-arrow-right" aria-hidden="true"></i></button>
        </div>
      </div>
    </form></div>`;
  hydrateSmoothImages(v);

  const custInp = $('#custName');
  const vchCtrl = mountVoucherController({
    prefix: 'chk',
    getCustomerName: () => custInp.value.trim(),
    onTotalsChange: ({ newTotal }) => {
      const el = $('#chkGrandTotal');
      if (el) el.textContent = peso(newTotal);
    }
  });
  await vchCtrl.revalidate();

  custInp.addEventListener('input', e => sessionStorage.setItem('kiosk_cname', e.target.value));
  custInp.addEventListener('blur', () => {
    if (voucherStore.getCode()) vchCtrl.revalidate();
  });

  onForm('#cf', async d => {
    const cleanName = d.customer.trim();
    sessionStorage.setItem('kiosk_cname', cleanName);
    if (voucherStore.getCode()) {
      const ok = await vchCtrl.revalidate();
      if (!ok) return;
    }
    store.set('draft', { ...d, customer: cleanName });
    location = 'payment.html';
  });
};

/* ===== 6. Payment Page — Discounted Per-Stall Amounts + ₱0 Free Order Support ===== */
C.payment = async v => {
  if (!cart.count()) return location = 'cart.html';
  const { settings: s, vendors: vs, foods: fs } = await API.kioskData();
  const cSync = cart.syncMedia(fs);
  const gcashGlobalOn = !!s?.gcash;
  const dr = store.get('draft', { type: 'Dine-In', customer: sessionStorage.getItem('kiosk_cname') || '' });
  if (!dr.customer || dr.customer.trim().length < 2) return location = 'checkout.html';

  /* Re-validate stored voucher against current cart + customer name on load */
  let activeVoucher = null;
  const savedCode = voucherStore.getCode();
  if (savedCode) {
    try {
      const res = await API.applyVoucher(savedCode, cSync.items, dr.customer);
      if (res.valid) {
        activeVoucher = res;
      } else {
        voucherStore.clear();
        toast(`Voucher ${savedCode} removed: ${res.message}`, 'danger');
      }
    } catch { }
  }

  const byV = {};
  cSync.items.forEach(i => {
    if (!byV[i.vendorId]) byV[i.vendorId] = { items: [], sub: 0 };
    byV[i.vendorId].items.push(i);
  });
  Object.values(byV).forEach(g => { g.sub = cart.stallSubtotal(g.items); });

  const buildStalls = () => Object.entries(byV).map(([vid, g]) => {
    const ven = vs.find(x => x.id === +vid) || { id: +vid, name: 'Campus Stall', hasGcash: false };
    const vStall = activeVoucher?.per_stall?.find(p => +p.vendor_id === +vid);
    const sub = vStall ? +vStall.subtotal : g.sub;
    const disc = vStall ? +vStall.discount_amount : 0;
    const payable = vStall ? +vStall.payable : Math.max(0, sub - disc);
    const isFree = payable <= 0;
    const canGcash = !isFree && gcashGlobalOn && ven.hasGcash && !!ven.gcashQrPath;
    const orderCode = canGcash ? getStallOrderCode(+vid, ven.name) : '';
    return { vid: +vid, ven, items: g.items, sub, disc, tot: payable, isFree, canGcash, orderCode };
  });

  let stalls = buildStalls();
  const state = {};
  stalls.forEach(st => {
    state[st.vid] = { method: st.isFree ? 'voucher' : 'cash', ref: '', touched: false };
  });

  const rawGrandSubtotal = () => stalls.reduce((acc, st) => acc + st.sub, 0);
  const grandPayable = () => stalls.reduce((acc, st) => acc + st.tot, 0);
  const grandDiscount = () => activeVoucher ? +activeVoucher.discount_total : 0;

  v.innerHTML = `<div class="content-fade-in">
    <div id="payHeaderWrap"></div>
    <form id="pf" novalidate class="row g-4">
      <div class="col-lg-8">
        <div id="stallPayList"></div>
      </div>
      <div class="col-lg-4">
        <div class="card p-4" style="position:sticky;top:96px">
          <h2 class="h5 fw-bold mb-3">Payment Summary</h2>
          <div id="paySummaryRows" class="mb-3"></div>
          <hr class="my-3">
          ${voucherWidgetMarkup('pay')}
          <div class="d-flex justify-content-between align-items-center pt-2 mb-3 border-top">
            <b class="fs-5">Total Payable</b>
            <b class="price-ink fs-4" id="payGrandTotal">${peso(grandPayable())}</b>
          </div>
          <div id="payGateHint" class="small text-muted mb-3" aria-live="polite"></div>
          <div id="submitErrBox" class="mb-3" aria-live="assertive"></div>
          <div class="d-grid gap-2">
            <button type="submit" class="btn btn-wmsu btn-lg" id="placeOrderBtn">Place Order</button>
            <a href="checkout.html" class="btn btn-light">Back to Checkout</a>
          </div>
        </div>
      </div>
    </form></div>`;

  const renderHeader = () => {
    const discBadge = activeVoucher ? ` · ${voucherPillHtml(activeVoucher.code, grandDiscount())}` : '';
    $('#payHeaderWrap').innerHTML = head(
      'Choose payment per stall',
      `Amount Due: <b class="price-ink">${peso(grandPayable())}</b> · Customer: <b>${esc(dr.customer)}</b> (${esc(dr.type)})${discBadge}`
    );
  };

  const renderSummaryAndGate = () => {
    $('#paySummaryRows').innerHTML = stalls.map(st => {
      const m = st.isFree ? 'voucher' : state[st.vid].method;
      const methodLbl = m === 'voucher'
        ? '<i class="bi bi-ticket-perforated-fill text-success" aria-hidden="true"></i> Covered by Voucher'
        : m === 'gcash'
          ? '<i class="bi bi-qr-code-scan text-success" aria-hidden="true"></i> GCash QR'
          : '<i class="bi bi-cash-coin" aria-hidden="true"></i> Cash at Counter';
      return `<div class="d-flex justify-content-between align-items-start small mb-2">
        <div>
          <div class="fw-semibold text-dark">${esc(st.ven.name)}</div>
          <span class="text-muted">${methodLbl}</span>
          ${st.disc > 0 ? `<div class="text-discount" style="font-size:.76rem">Subtotal ${peso(st.sub)} · -${peso(st.disc)}</div>` : ''}
        </div>
        <b class="price-ink">${peso(st.tot)}</b>
      </div>`;
    }).join('');

    const gtEl = $('#payGrandTotal');
    if (gtEl) gtEl.textContent = peso(grandPayable());

    const gcashStalls = stalls.filter(st => !st.isFree && state[st.vid].method === 'gcash');
    const missingRefs = gcashStalls.filter(st => !/^\d{13}$/.test(state[st.vid].ref));
    const refs = gcashStalls.map(st => state[st.vid].ref).filter(Boolean);
    const hasDupInForm = new Set(refs).size !== refs.length;
    const btn = $('#placeOrderBtn');
    const hint = $('#payGateHint');

    if (grandPayable() <= 0) {
      btn.disabled = false;
      hint.innerHTML = `<span class="text-success fw-semibold"><i class="bi bi-check-circle-fill me-1" aria-hidden="true"></i> Your order total is ₱0.00 — no payment required!</span>`;
    } else if (missingRefs.length > 0) {
      btn.disabled = true;
      hint.innerHTML = `<i class="bi bi-info-circle text-wmsu me-1" aria-hidden="true"></i> Enter the 13-digit GCash Reference No. for <b>${esc(missingRefs.map(x => x.ven.name).join(', '))}</b> to enable Place Order.`;
    } else if (hasDupInForm) {
      btn.disabled = true;
      hint.innerHTML = `<span class="text-danger"><i class="bi bi-exclamation-circle me-1" aria-hidden="true"></i> Each GCash stall payment must have a unique 13-digit Reference No.</span>`;
    } else {
      btn.disabled = false;
      hint.innerHTML = gcashStalls.length
        ? `<span class="text-success fw-semibold"><i class="bi bi-check-circle-fill me-1" aria-hidden="true"></i> GCash reference ready — your order will be sent for stall verification.</span>`
        : `<i class="bi bi-cash-coin me-1" aria-hidden="true"></i> Pay directly at the stall counter(s) when called.`;
    }
  };

  const renderStallCards = () => {
    $('#stallPayList').innerHTML = stalls.map(st => {
      const stState = state[st.vid];
      const isG = !st.isFree && stState.method === 'gcash';
      const amtNum = Number(st.tot).toFixed(2);
      const refInvalid = stState.touched && !/^\d{13}$/.test(stState.ref);
      const dlSlug = st.ven.name.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'Stall';

      return `
        <section class="stall-pay-card" aria-labelledby="spHead_${st.vid}">
          <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 pb-3 mb-3 border-bottom">
            <div>
              <div class="d-flex align-items-center flex-wrap gap-2 mb-2">
                <h2 class="h5 fw-bold mb-0" id="spHead_${st.vid}"><i class="bi bi-shop text-wmsu me-1" aria-hidden="true"></i>${esc(st.ven.name)}</h2>
                ${gcashBadgeHtml(st.ven.hasGcash && gcashGlobalOn && !!st.ven.gcashQrPath)}
              </div>
              ${orderItemsThumbsHtml(st.items)}
            </div>
            <div class="text-end">
              ${st.disc > 0 ? `
                <div class="small text-muted">Subtotal: ${peso(st.sub)}</div>
                <div class="small text-discount">Voucher ${esc(activeVoucher.code)}: -${peso(st.disc)}</div>
              ` : `<div class="small text-muted">Stall Subtotal</div>`}
              <div class="price-ink fs-4">${peso(st.tot)}</div>
            </div>
          </div>

          ${st.isFree ? `
            <div class="free-order-banner">
              <i class="bi bi-check-circle-fill fs-4" aria-hidden="true"></i>
              <div>
                <strong class="d-block">Covered by voucher (${peso(0)} due)</strong>
                <span class="small">GCash / counter payment skipped — your tracking code will be issued immediately.</span>
              </div>
            </div>
          ` : `
            <fieldset>
              <legend class="form-label mb-2">Payment method for ${esc(st.ven.name)}</legend>
              <div class="pay-method-grid">
                <label class="pay-choice">
                  <input type="radio" class="visually-hidden" name="pm_${st.vid}" value="cash" data-vid="${st.vid}" ${!isG ? 'checked' : ''}>
                  <span class="pay-choice-ico" aria-hidden="true"><i class="bi bi-cash-coin"></i></span>
                  <span>
                    <strong class="d-block">Cash at Counter</strong>
                    <small class="text-muted">Pay ${peso(st.tot)} when your order is called.</small>
                  </span>
                  <i class="bi bi-check-circle-fill pay-choice-check" aria-hidden="true"></i>
                </label>

                <label class="pay-choice ${st.canGcash ? '' : 'is-locked'}">
                  <input type="radio" class="visually-hidden" name="pm_${st.vid}" value="gcash" data-vid="${st.vid}" ${isG ? 'checked' : ''} ${st.canGcash ? '' : 'disabled'}>
                  <span class="pay-choice-ico" aria-hidden="true"><i class="bi bi-qr-code-scan"></i></span>
                  <span>
                    <strong class="d-block">GCash</strong>
                    <small class="text-muted">${st.canGcash ? `Scan InstaPay QR & pay ${peso(st.tot)}.` : 'Unavailable for this stall.'}</small>
                  </span>
                  <i class="bi bi-check-circle-fill pay-choice-check" aria-hidden="true"></i>
                </label>
              </div>
            </fieldset>

            ${!st.canGcash ? `
              <div class="small text-muted mt-2 pt-1">
                <i class="bi bi-info-circle me-1" aria-hidden="true"></i> GCash isn't available for this stall — pay at the counter.
              </div>` : ''}

            ${st.canGcash && isG ? `
              <div class="gcash-qr-panel">
                <div class="gcash-qr-layout">
                  <div class="qr-frame">
                    <button type="button" class="qr-frame-btn" data-act="lightbox" data-src="${esc(st.ven.gcashQrPath)}" data-alt="GCash QR code for ${esc(st.ven.name)}" data-cap="GCash QR — ${esc(st.ven.name)} (${peso(st.tot)})" aria-label="Enlarge GCash QR code for ${esc(st.ven.name)}">
                      <img class="qr-frame-img" src="${esc(st.ven.gcashQrPath)}" alt="GCash QR code for ${esc(st.ven.name)}" width="256" height="256">
                    </button>
                    <div class="small text-muted mt-2"><i class="bi bi-zoom-in me-1" aria-hidden="true"></i>Tap QR to enlarge</div>
                    <div class="d-flex justify-content-center gap-2 mt-2">
                      <button type="button" class="btn btn-sm btn-light" data-act="lightbox" data-src="${esc(st.ven.gcashQrPath)}" data-alt="GCash QR code for ${esc(st.ven.name)}" data-cap="GCash QR — ${esc(st.ven.name)}"><i class="bi bi-arrows-fullscreen" aria-hidden="true"></i> Enlarge</button>
                      <a class="btn btn-sm btn-outline-wmsu" href="${esc(st.ven.gcashQrPath)}" download="${esc(dlSlug)}-GCash-QR.png"><i class="bi bi-download" aria-hidden="true"></i> Download QR</a>
                    </div>
                  </div>

                  <div>
                    <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                      <div>
                        <div class="small text-muted">GCash Account Name</div>
                        <strong class="fs-5 text-dark">${esc(st.ven.gcashAccountName || 'Verified Stall')}</strong>
                      </div>
                      <div class="text-sm-end">
                        <div class="small text-muted">Amount to Pay${st.disc > 0 ? ' (after voucher)' : ''}</div>
                        <div class="d-flex align-items-center gap-2">
                          <strong class="price-ink fs-3">${peso(st.tot)}</strong>
                          <button type="button" class="btn btn-sm btn-light" data-act="copy" data-v="${esc(amtNum)}" aria-label="Copy exact amount ${esc(amtNum)}"><i class="bi bi-clipboard" aria-hidden="true"></i> Copy amount</button>
                        </div>
                      </div>
                    </div>

                    <div class="gcash-code-box mb-3">
                      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
                        <div>
                          <span class="small text-muted d-block">Order Code (put in GCash message)</span>
                          <code class="fs-5 fw-bold text-wmsu">${esc(st.orderCode)}</code>
                        </div>
                        <button type="button" class="btn btn-sm btn-light" data-act="copy" data-v="${esc(st.orderCode)}" aria-label="Copy order code ${esc(st.orderCode)}"><i class="bi bi-clipboard" aria-hidden="true"></i> Copy code</button>
                      </div>
                    </div>

                    <div class="alert alert-light border small py-2 px-3 mb-2">
                      <strong>How to pay:</strong> Open GCash &gt; Scan QR &gt; enter exactly <b>${peso(st.tot)}</b> &gt; put your order code (<b>${esc(st.orderCode)}</b>) in the message.
                    </div>
                    <div class="small text-muted mb-3">
                      <i class="bi bi-exclamation-circle text-warning me-1" aria-hidden="true"></i> <strong>Notice:</strong> Transfer fees may apply (InstaPay QR).
                    </div>

                    <div>
                      <div class="d-flex justify-content-between align-items-center">
                        <label class="form-label mb-1" for="ref_${st.vid}">Reference No. (13 digits) <span class="text-danger" aria-hidden="true">*</span></label>
                        <small class="text-muted" id="refCnt_${st.vid}">${stState.ref.length}/13 digits</small>
                      </div>
                      <input
                        type="text"
                        id="ref_${st.vid}"
                        class="form-control ${refInvalid ? 'is-invalid' : ''}"
                        inputmode="numeric"
                        autocorrect="off"
                        autocapitalize="none"
                        spellcheck="false"
                        maxlength="13"
                        pattern="\\d{13}"
                        placeholder="Enter 13-digit GCash Ref. No."
                        value="${esc(stState.ref)}"
                        aria-invalid="${refInvalid}"
                        aria-describedby="refErr_${st.vid}"
                        data-ref-vid="${st.vid}"
                        required>
                      <div id="refErr_${st.vid}" class="invalid-feedback">Enter all 13 digits from your GCash receipt (numbers only).</div>
                    </div>
                  </div>
                </div>
              </div>` : ''}
          `}
        </section>`;
    }).join('');

    hydrateSmoothImages($('#stallPayList'));

    document.querySelectorAll('#stallPayList input[type="radio"][data-vid]').forEach(r => {
      r.onchange = e => {
        const vid = +e.target.dataset.vid;
        state[vid].method = e.target.value;
        $('#submitErrBox').innerHTML = '';
        renderStallCards();
        renderSummaryAndGate();
      };
    });

    document.querySelectorAll('#stallPayList input[data-ref-vid]').forEach(inp => {
      const vid = +inp.dataset.refVid;
      inp.oninput = () => {
        const cleaned = inp.value.replace(/\D+/g, '').slice(0, 13);
        if (inp.value !== cleaned) inp.value = cleaned;
        state[vid].ref = cleaned;
        const cnt = $(`#refCnt_${vid}`); if (cnt) cnt.textContent = `${cleaned.length}/13 digits`;
        if (/^\d{13}$/.test(cleaned)) {
          inp.classList.remove('is-invalid');
          inp.setAttribute('aria-invalid', 'false');
        }
        $('#submitErrBox').innerHTML = '';
        renderSummaryAndGate();
      };
      inp.onblur = () => {
        state[vid].touched = true;
        const bad = !/^\d{13}$/.test(state[vid].ref);
        inp.classList.toggle('is-invalid', bad);
        inp.setAttribute('aria-invalid', String(bad));
      };
    });
  };

  let submitting = false;
  const submitOrder = async () => {
    if (submitting) return;
    const gcashStalls = stalls.filter(st => !st.isFree && state[st.vid].method === 'gcash');
    for (const st of gcashStalls) {
      if (!/^\d{13}$/.test(state[st.vid].ref)) {
        state[st.vid].touched = true;
        renderStallCards();
        $(`#ref_${st.vid}`)?.focus();
        return;
      }
    }
    submitting = true;
    const btn = $('#placeOrderBtn');
    const origHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Placing Order…`;
    $('#submitErrBox').innerHTML = '';

    try {
      const stallPayments = {};
      stalls.forEach(st => {
        if (st.isFree) {
          stallPayments[st.vid] = { method: 'voucher' };
          return;
        }
        const stS = state[st.vid];
        stallPayments[st.vid] = stS.method === 'gcash'
          ? { method: 'gcash', reference: stS.ref, order_code: st.orderCode }
          : { method: 'cash' };
      });
      const o = await API.place({
        items: cSync.items,
        type: dr.type,
        customer: dr.customer,
        stallPayments,
        voucherCode: activeVoucher ? activeVoucher.code : ''
      });
      store.set('myOrders', [{ no: o.no, token: o.token, code: o.code || '' }, ...myOrders()]);
      store.set('lastOrder', { no: o.no, token: o.token, code: o.code || '' });
      localStorage.removeItem('draft');
      sessionStorage.removeItem('kiosk_cname');
      sessionStorage.removeItem('wmsu_gcash_codes');
      voucherStore.clear();
      cart.clear();
      location = 'confirmation.html?no=' + encodeURIComponent(o.no) + '&token=' + encodeURIComponent(o.token);
    } catch (err) {
      submitting = false;
      btn.innerHTML = origHtml;

      /* If the voucher became invalid at submission (e.g., last use just claimed), clear it & let customer continue without it */
      if (err.fields?.voucher) {
        activeVoucher = null;
        voucherStore.clear();
        stalls = buildStalls();
        stalls.forEach(st => { if (state[st.vid]?.method === 'voucher') state[st.vid].method = 'cash' });
        renderHeader();
        renderStallCards();
        renderSummaryAndGate();
        $('#submitErrBox').innerHTML = `
          <div class="alert alert-warning small mb-0" role="alert">
            <div class="fw-bold mb-1"><i class="bi bi-exclamation-triangle-fill me-1" aria-hidden="true"></i> Voucher could not be applied</div>
            <div class="mb-2">${esc(err.message)} — your totals have been updated without the discount. Review the amount and place your order to continue.</div>
            <button type="button" class="btn btn-sm btn-wmsu" id="continueNoVoucherBtn">Place Order Without Voucher (${peso(grandPayable())})</button>
          </div>`;
        $('#continueNoVoucherBtn').onclick = submitOrder;
        return;
      }

      renderSummaryAndGate();
      $('#submitErrBox').innerHTML = `
        <div class="alert alert-danger small mb-0" role="alert">
          <div class="fw-bold mb-1"><i class="bi bi-exclamation-triangle-fill me-1" aria-hidden="true"></i> Could not place order</div>
          <div class="mb-2">${esc(err.message)}</div>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" class="btn btn-sm btn-danger" id="retryOrderBtn"><i class="bi bi-arrow-clockwise" aria-hidden="true"></i> Retry</button>
            <button type="button" class="btn btn-sm btn-light" id="switchCashBtn"><i class="bi bi-cash-coin" aria-hidden="true"></i> Pay with cash instead</button>
          </div>
        </div>`;
      $('#retryOrderBtn').onclick = submitOrder;
      $('#switchCashBtn').onclick = () => {
        stalls.forEach(st => { if (!st.isFree) state[st.vid].method = 'cash' });
        $('#submitErrBox').innerHTML = '';
        renderStallCards();
        renderSummaryAndGate();
        toast('Switched all stalls to Cash at Counter.');
      };
    }
  };

  $('#pf').addEventListener('submit', e => {
    e.preventDefault();
    submitOrder();
  });

  renderHeader();
  renderStallCards();
  renderSummaryAndGate();

  const payVchCtrl = mountVoucherController({
    prefix: 'pay',
    getCustomerName: () => dr.customer,
    onTotalsChange: ({ active }) => {
      activeVoucher = active;
      stalls = buildStalls();
      stalls.forEach(st => {
        if (st.isFree) state[st.vid].method = 'voucher';
        else if (state[st.vid].method === 'voucher') state[st.vid].method = 'cash';
      });
      renderHeader();
      renderStallCards();
      renderSummaryAndGate();
    }
  });
  await payVchCtrl.revalidate();
};

/* ===== 7. Confirmation, Receipt, Track Order & History (with Reorder) ===== */
const cleanK = s => { const v = String(s || '').trim(); return (!v || v.toLowerCase() === 'null' || v.toLowerCase() === 'undefined') ? '' : v.toUpperCase() };
const findKey = no => { const m = myOrders().find(x => x.no === no); return m ? (cleanK(m.token) || cleanK(m.code)) : '' };
const findCode = no => cleanK(myOrders().find(x => x.no === no)?.code);
const syncCodes = orders => {
  const first = orders.find(o => o.code);
  if (!first) return;
  const mine = myOrders().map(m => orders.some(o => o.no === m.no) ? { ...m, code: orders.find(o => o.no === m.no).code || m.code } : m);
  store.set('myOrders', mine);
  const last = store.get('lastOrder', null);
  if (last && orders.some(o => o.no === last.no)) store.set('lastOrder', { ...last, code: first.code });
};
const getOrders = async () => {
  const no = cleanK(qs.get('no') || store.get('lastOrder', {}).no);
  const key = cleanK(qs.get('token')) || cleanK(qs.get('code')) || findKey(no) || cleanK(store.get('lastOrder', {}).token) || cleanK(store.get('lastOrder', {}).code);
  if (!no) return null;
  try {
    const r = await API.order(no, key);
    const list = Array.isArray(r) ? r : [r];
    syncCodes(list);
    return list;
  } catch { return null }
};
const orderLink = (page, o) => { const k = qs.get('token') || findKey(o.no) || o.code || ''; return `${page}.html?no=${encodeURIComponent(o.no)}&${k.length > 6 ? 'token' : 'code'}=${encodeURIComponent(k)}` };

const payMethodLabel = pay => pay === 'gcash' ? 'GCash QR' : pay === 'voucher' ? 'Voucher (₱0 due)' : 'Cash at Counter';

const stallPaySummaryText = o => {
  if (o.pay === 'voucher') return 'Covered in full by voucher — tracking number released!';
  if (o.pay === 'cash') {
    if (o.payStatus === 'Paid') return 'Cash payment received at counter.';
    return o.code
      ? 'Cash order accepted! Please pay at the stall counter when called.'
      : 'Waiting for stall to accept your cash order and release your tracking code.';
  }
  if (o.payStatus === 'Paid') return `GCash verified by stall${o.ref ? ` (Ref: ${o.ref})` : ''}. Tracking number released!`;
  if (o.payStatus === 'Rejected') return `GCash payment rejected${o.rejectReason ? `: ${o.rejectReason}` : '.'}`;
  return `Waiting for stall to confirm your GCash payment${o.ref ? ` (Ref: ${o.ref})` : ''}. Tracking code unlocks once verified.`;
};

C.confirmation = async v => {
  clearInterval(window._confPoll);
  const orders = await getOrders();
  if (!orders || !orders.length) return v.innerHTML = empty('receipt', 'No order found.', '<a class="btn btn-wmsu" href="vendors.html">Order now</a>');
  const primary = orders[0];
  const grandSubtotal = orders.reduce((sum, o) => sum + o.subtotal, 0);
  const grandDiscount = orders.reduce((sum, o) => sum + o.discountAmount, 0);
  const grandTotal = orders.reduce((sum, o) => sum + o.total, 0);
  const vCode = orders.find(o => o.voucherCode)?.voucherCode || '';
  const released = orders.filter(o => o.code);
  const waitingAny = orders.some(o => !o.code && o.orderStatus !== 'Cancelled' && o.payStatus !== 'Rejected');

  v.innerHTML = `
    <div class="text-center card p-4 p-md-5 mx-auto content-fade-in" style="max-width:720px" aria-live="polite">
      <i class="bi bi-${released.length === orders.length ? 'check-circle-fill text-success' : 'hourglass-split text-wmsu'}" style="font-size:3.8rem" aria-hidden="true"></i>
      <h1 id="page-title" tabindex="-1" class="h3 fw-bold mt-2">${released.length === orders.length ? 'Order Confirmed!' : 'Order Submitted!'}</h1>
      <p class="text-muted small mb-2">${esc(primary.type)} · Customer: <b>${esc(primary.customer)}</b> · Total Paid/Due: <b class="price-ink">${peso(grandTotal)}</b></p>
      ${grandDiscount > 0 ? `<div class="mb-3"><span class="small text-muted me-2">Subtotal: ${peso(grandSubtotal)}</span>${voucherPillHtml(vCode, grandDiscount)}</div>` : '<div class="mb-2"></div>'}

      <div class="text-start mb-4">
        <h2 class="h6 fw-bold mb-2">Stall Orders (${orders.length}):</h2>
        ${orders.map(o => `
          <div class="card bg-light p-3 mb-3 border">
            <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 pb-2 border-bottom">
              <div>
                <span class="badge-status badge-neutral me-1">#${esc(o.no)}</span>
                <strong class="fs-6"><i class="bi bi-shop text-wmsu me-1" aria-hidden="true"></i>${esc(cleanStallName(o.vendorName || 'Stall'))}</strong>
              </div>
              <div class="d-flex align-items-center flex-wrap gap-2">
                <span class="small fw-semibold text-muted">${payMethodLabel(o.pay)}</span>
                ${badge(o.payStatus)}
                <b class="price-ink">${peso(o.total)}</b>
              </div>
            </div>
            ${o.discountAmount > 0 ? `<div class="d-flex justify-content-between small pt-2">
              <span class="text-muted">Original Subtotal: ${peso(o.subtotal)}</span>
              <span class="text-discount"><i class="bi bi-ticket-perforated-fill me-1" aria-hidden="true"></i>Voucher ${esc(o.voucherCode)}: -${peso(o.discountAmount)}</span>
            </div>` : ''}
            <div class="py-2">${orderItemsThumbsHtml(o.items)}</div>

            ${o.code ? `
              <div class="bg-white border rounded p-3 d-flex justify-content-between align-items-center flex-wrap gap-2 mt-1">
                <div>
                  <span class="small text-muted d-block">Tracking Number</span>
                  <strong class="order-no" style="font-size:2rem">${esc(o.code)}</strong>
                </div>
                <button type="button" class="btn btn-sm btn-outline-wmsu" data-act="copy" data-v="${esc(o.code)}" aria-label="Copy tracking code ${esc(o.code)}"><i class="bi bi-clipboard" aria-hidden="true"></i> Copy code</button>
              </div>` : o.payStatus === 'Rejected' || o.status === 'rejected' ? `
              <div class="alert alert-danger small py-2 mb-0 mt-1">
                <i class="bi bi-x-circle-fill me-1" aria-hidden="true"></i> <b>${esc(o.cancelReason || stallPaySummaryText(o))}</b>
              </div>` : `
              <div class="alert alert-warning small py-2 mb-0 mt-1">
                <i class="bi bi-hourglass-split me-1" aria-hidden="true"></i> <b>Waiting for stall to confirm:</b> ${esc(stallPaySummaryText(o))}
                ${o.orderCode ? `<div class="mt-1">GCash Order Code: <code>${esc(o.orderCode)}</code></div>` : ''}
              </div>`}
          </div>`).join('')}
      </div>

      <div class="d-grid gap-2">
        <a class="btn btn-wmsu btn-lg" href="${orderLink('tracking', primary)}"><i class="bi bi-geo-alt me-1" aria-hidden="true"></i> Track Order</a>
        <a class="btn btn-light" href="${orderLink('receipt', primary)}"><i class="bi bi-receipt me-1" aria-hidden="true"></i> View Receipt</a>
      </div>
      <div class="mt-4 pt-3 border-top d-flex justify-content-between align-items-center flex-wrap gap-2 small text-muted" id="kioskBar">
        <span id="kioskTimer">${waitingAny ? 'Auto-checking verification status every 10 seconds…' : ''}</span>
        <button type="button" class="btn btn-sm btn-light" id="kioskReset"><i class="bi bi-arrow-repeat me-1" aria-hidden="true"></i> New Customer (Clear Session)</button>
      </div>
    </div>`;
  hydrateSmoothImages(v);

  const clearKiosk = () => {
    localStorage.removeItem('cart2'); localStorage.removeItem('draft'); localStorage.removeItem('lastOrder'); localStorage.removeItem('myOrders');
    sessionStorage.removeItem('kiosk_cname'); sessionStorage.removeItem('wmsu_gcash_codes'); voucherStore.clear();
    location = 'vendors.html';
  };
  $('#kioskReset').onclick = clearKiosk;
  clearInterval(window._kioskT);
  if (waitingAny) {
    window._confPoll = setInterval(() => { if (!document.hidden) refresh() }, 10000);
  } else {
    let sec = 60;
    const tick = () => { const el = $('#kioskTimer'); if (!el) return clearInterval(window._kioskT); el.innerHTML = `Kiosk privacy reset in <b>${sec}s</b> · <a href="#" id="kioskStay">Keep open</a>`; $('#kioskStay').onclick = e => { e.preventDefault(); clearInterval(window._kioskT); el.textContent = 'Auto-reset paused.' }; if (sec-- <= 0) { clearInterval(window._kioskT); clearKiosk() } };
    tick(); window._kioskT = setInterval(tick, 1000);
  }
};

C.receipt = async v => {
  const orders = await getOrders();
  if (!orders || !orders.length) return v.innerHTML = empty('receipt', 'Receipt not found.');
  const primary = orders[0];
  const grandSubtotal = orders.reduce((sum, o) => sum + o.subtotal, 0);
  const grandDiscount = orders.reduce((sum, o) => sum + o.discountAmount, 0);
  const grandTotal = orders.reduce((sum, o) => sum + o.total, 0);
  const vCode = orders.find(o => o.voucherCode)?.voucherCode || '';
  v.innerHTML = `
    <div class="receipt card p-4 content-fade-in">
      <div class="text-center"><h1 id="page-title" tabindex="-1" class="h6 fw-bold mb-0">WMSU CAMPUS CANTEEN</h1><small class="text-muted">${fmt(primary.time)}</small></div>
      <hr>
      <div>Customer: <b>${esc(primary.customer)}</b></div>
      <div>Order Type: ${esc(primary.type)}</div>
      <hr>
      ${orders.map(o => `
        <div class="mb-3">
          <div class="d-flex justify-content-between border-bottom pb-1">
            <strong>${esc(cleanStallName(o.vendorName || 'Stall'))}</strong>
            <small class="text-muted">#${esc(o.no)}</small>
          </div>
          <div class="small text-muted py-1">Method: ${payMethodLabel(o.pay)} · ${esc(SLBL[o.payStatus] ? SLBL[o.payStatus]() : o.payStatus)}${o.code ? ` · Track: <b>${esc(o.code)}</b>` : ''}</div>
          ${o.ref ? `<div class="small text-muted">Ref No.: <code>${esc(o.ref)}</code></div>` : ''}
          ${o.items.map(i => `<div class="d-flex justify-content-between ps-2 pt-1"><span>${i.qty}× ${esc(i.name)}</span><span>${peso(i.qty * i.price)}</span></div>`).join('')}
          ${o.discountAmount > 0 ? `
            <div class="d-flex justify-content-between ps-2 pt-1 small text-muted"><span>Subtotal</span><span>${peso(o.subtotal)}</span></div>
            <div class="d-flex justify-content-between ps-2 small text-discount"><span>Voucher ${esc(o.voucherCode)}</span><span>-${peso(o.discountAmount)}</span></div>
          ` : ''}
          <div class="text-end small fw-semibold text-muted pt-1">Stall Total: ${peso(o.total)}</div>
        </div>`).join('')}
      <hr>
      ${grandDiscount > 0 ? `
        <div class="d-flex justify-content-between small"><span>SUBTOTAL</span><span>${peso(grandSubtotal)}</span></div>
        <div class="d-flex justify-content-between small text-discount mb-1"><span>VOUCHER ${esc(vCode)}</span><span>-${peso(grandDiscount)}</span></div>
      ` : ''}
      <div class="d-flex justify-content-between fs-5"><b>GRAND TOTAL</b><b>${peso(grandTotal)}</b></div>
      <hr>
      <div class="text-center small text-muted">Thank you! Please keep this receipt.</div>
    </div>
    <div class="text-center mt-3 no-print">
      <button type="button" class="btn btn-wmsu" onclick="print()"><i class="bi bi-printer me-1" aria-hidden="true"></i> Print Receipt</button>
    </div>`;
};

const STEPS = [['pending', 'hourglass-split', 'Placed'], ['preparing', 'fire', 'Preparing'], ['ready', 'bag-check', 'Ready'], ['completed', 'emoji-smile', 'Completed']];
let poll;
C.tracking = async v => {
  clearInterval(poll);
  const no0 = (qs.get('no') || store.get('lastOrder', {}).no || '').toUpperCase();
  const code0 = (qs.get('code') || findCode(no0)).toUpperCase();
  const tok0 = (qs.get('token') || findKey(no0) || store.get('lastOrder', {}).token || '').toUpperCase();
  v.innerHTML = `<div class="content-fade-in">${head('Track my order', 'Updates automatically every 10 seconds. Tracking numbers appear once your stall confirms the order.')}
    <form id="tf" class="row g-2 mb-4" style="max-width:700px" novalidate>
      <div class="col-sm-5"><label for="tNo" class="visually-hidden">Order number</label><input id="tNo" name="no" class="form-control form-control-lg" placeholder="Order no. (e.g. WM...)" value="${esc(no0)}" required></div>
      <div class="col-sm-4"><label for="tCode" class="visually-hidden">Tracking or access code</label><input id="tCode" name="code" class="form-control form-control-lg" placeholder="Tracking code" maxlength="16" value="${esc(code0 || tok0)}" required></div>
      <div class="col-sm-3"><button class="btn btn-wmsu btn-lg w-100">Track</button></div>
    </form>
    <div id="tr" aria-live="polite"></div></div>`;
  let cur = null, prevTrackSig = '';
  const show = async () => {
    try {
      const r = await API.order(...cur);
      const orders = Array.isArray(r) ? r : [r];
      if (!orders.length) return $('#tr').innerHTML = empty('search', 'No orders found.');
      syncCodes(orders);
      const nextSig = orders.map(o => `${o.id}:${o.status}:${o.payStatus}:${o.code}:${o.queueAhead}:${o.estMinutes}`).join('|');
      if (nextSig === prevTrackSig) return;
      prevTrackSig = nextSig;
      const primary = orders[0];
      const released = orders.filter(o => o.code);
      $('#tr').innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <div>
            <h2 class="h4 mb-0 fw-bold">${released.length ? `Tracking Code${released.length > 1 ? 's' : ''}: <span class="text-wmsu">${released.map(o => esc(o.code)).filter((x, i, a) => a.indexOf(x) === i).join(' · ')}</span>` : `<span class="badge-status badge-pending"><i class="bi bi-hourglass-split me-1" aria-hidden="true"></i> Waiting for stall to confirm</span>`}</h2>
            <small class="text-muted">${orders.length} stall(s) in this order · Customer: ${esc(primary.customer)}</small>
          </div>
          <a class="btn btn-light btn-sm" href="${orderLink('receipt', primary)}"><i class="bi bi-receipt me-1" aria-hidden="true"></i> View receipt</a>
        </div>
        ${orders.map(o => `
          <div class="card p-4 mb-3 ${o.status === 'ready' ? 'border-success border-2' : ''}">
            <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div>
                <h3 class="h5 fw-bold mb-0"><i class="bi bi-shop me-1" aria-hidden="true"></i> ${esc(cleanStallName(o.vendorName || 'Stall'))}</h3>
                <small class="text-muted">Order <strong class="text-wmsu">#${esc(o.no)}</strong> · ${o.discountAmount > 0 ? `Subtotal ${peso(o.subtotal)} · <span class="text-discount">Voucher ${esc(o.voucherCode)}: -${peso(o.discountAmount)}</span> · <strong>${peso(o.total)}</strong>` : peso(o.total)} · ${payMethodLabel(o.pay)}${o.code ? ` · Track: <strong class="text-wmsu">${esc(o.code)}</strong>` : ''}</small>
              </div>
              <div class="d-flex gap-1 align-items-center flex-wrap">
                ${badge(o.status)} ${o.pay === 'cash' && o.payStatus === 'Unpaid' ? '' : badge(o.payStatus)}
              </div>
            </div>
            ${!o.code && o.status !== 'rejected' && o.payStatus !== 'Rejected' ? `
              <div class="alert alert-warning small py-2 mt-3 mb-0">
                <i class="bi bi-hourglass-split me-1" aria-hidden="true"></i> <b>Waiting for stall to confirm:</b> ${esc(stallPaySummaryText(o))}
                ${o.orderCode ? ` · Order Code: <code>${esc(o.orderCode)}</code>` : ''}
              </div>` : ''}
            <div class="stepper my-3">
              ${STEPS.map((s, i) => `<div class="step ${i <= STEPS.findIndex(x => x[0] === o.status) ? 'done' : ''}"><i class="bi bi-${s[1]}" aria-hidden="true"></i>${s[2]}</div>`).join('')}
            </div>
            ${o.status === 'ready' ? `<div class="alert alert-success small py-2 mb-2"><i class="bi bi-bell-fill me-1" aria-hidden="true"></i> <b>Ready for pickup!</b> Present tracking code <b>${esc(o.code)}</b> at ${esc(cleanStallName(o.vendorName))}.</div>` : ''}
            ${o.status === 'rejected' || o.payStatus === 'Rejected' ? `<div class="alert alert-danger small py-2 mb-2"><i class="bi bi-x-circle-fill me-1" aria-hidden="true"></i> <b>${esc(o.cancelReason || stallPaySummaryText(o))}</b></div>` : o.estMinutes != null && (o.status === 'pending' || o.status === 'preparing') ? `<div class="small text-wmsu fw-semibold mb-2"><i class="bi bi-clock me-1" aria-hidden="true"></i> Est. prep time: ~${o.estMinutes} mins${o.queueAhead > 0 ? ` (${o.queueAhead} order${o.queueAhead > 1 ? 's' : ''} ahead)` : ' (next in queue)'}</div>` : ''}
            <div class="pt-2 border-top">${orderItemsThumbsHtml(o.items)}</div>
          </div>`).join('')}`;
      hydrateSmoothImages($('#tr'));
    } catch (e) { clearInterval(poll); $('#tr').innerHTML = empty('search', esc(e.message)) }
  };
  const go = async () => { clearInterval(poll); await show(); poll = setInterval(() => { if (!document.hidden) show() }, 10000) };
  onForm('#tf', async d => { cur = [d.no.trim().toUpperCase(), d.code.trim().toUpperCase()]; prevTrackSig = ''; history.replaceState(0, '', '?no=' + encodeURIComponent(cur[0]) + '&code=' + encodeURIComponent(cur[1])); await go() });
  if (no0 && (code0 || tok0)) { cur = [no0, code0 || tok0]; await go() }
};

let _historyOrdersCache = [];
C.history = async v => {
  const mine = myOrders();
  const results = await Promise.all(mine.map(m => API.order(m.no, m.token || m.code).catch(() => null)));
  const orders = results.flat().filter(Boolean);
  _historyOrdersCache = orders;
  syncCodes(orders);
  v.innerHTML = `<div class="content-fade-in">${head('Order history', 'Orders placed from this browser.')}${table([
    ['Order', o => `<b>#${esc(o.no)}</b>${o.code ? ` <span class="badge-status badge-wmsu">${esc(o.code)}</span>` : ''}<br><small class="text-muted"><i class="bi bi-shop" aria-hidden="true"></i> ${esc(cleanStallName(o.vendorName || ''))}</small>`],
    ['Date', o => fmt(o.time)],
    ['Items', o => orderItemsThumbsHtml(o.items)],
    ['Total', o => `<b class="price-ink">${peso(o.total)}</b>${o.discountAmount > 0 ? `<div class="small text-muted">Subtotal ${peso(o.subtotal)}</div><div class="small text-discount">Voucher ${esc(o.voucherCode)}: -${peso(o.discountAmount)}</div>` : ''}`],
    ['Payment', o => `${payMethodLabel(o.pay)} ${badge(o.payStatus)}`],
    ['Status', o => badge(o.status)],
    ['Actions', o => `<div class="d-flex flex-wrap gap-1 justify-content-end">
      <button type="button" class="btn btn-sm btn-outline-wmsu" data-act="reorder" data-id="${o.id}" aria-label="Reorder items from order #${esc(o.no)}"><i class="bi bi-arrow-repeat" aria-hidden="true"></i> Reorder</button>
      <a class="btn btn-sm btn-light" href="${orderLink('tracking', o)}"><i class="bi bi-geo-alt" aria-hidden="true"></i> Track</a>
      <a class="btn btn-sm btn-light" href="${orderLink('receipt', o)}"><i class="bi bi-receipt" aria-hidden="true"></i> Receipt</a>
    </div>`]
  ], orders, 'You have not placed any orders yet.')}</div>`;
  hydrateSmoothImages(v);
};

/* Reorder from History: adds available items to cart and NEVER reapplies a past/used voucher automatically */
acts.reorder = async d => {
  const ord = _historyOrdersCache.find(x => x.id === +d.id);
  if (!ord) return;
  const { foods } = await API.kioskData();
  const toAdd = [];
  ord.items.forEach(it => {
    const live = foods.find(f => f.id === it.id && f.available && f.vendorOpen);
    if (live) {
      for (let k = 0; k < it.qty; k++) toAdd.push(live);
    }
  });
  if (!toAdd.length) {
    return toast('Items from this order are currently unavailable or the stall is closed.', 'danger');
  }
  voucherStore.clear(); // Explicitly ensure no previous voucher is auto-reapplied
  const c = cart.get();
  ord.items.forEach(it => {
    const live = foods.find(f => f.id === it.id && f.available && f.vendorOpen);
    if (!live) return;
    const maxQ = live.stockQty != null ? Math.min(20, live.stockQty) : 20;
    const existing = c.items.find(x => x.id === live.id);
    if (existing) existing.qty = Math.min(maxQ, existing.qty + it.qty);
    else c.items.push({ id: live.id, vendorId: live.vendorId, name: live.name, price: live.price, emoji: live.emoji, imagePath: live.imagePath || '', thumbPath: live.thumbPath || live.imagePath || '', avgColor: live.avgColor || '', lqip: live.lqip || '', qty: Math.min(maxQ, it.qty), note: '' });
  });
  cart.save(c, true);
  toast(`Order #${ord.no} items added to your cart`);
  location = 'cart.html';
};
