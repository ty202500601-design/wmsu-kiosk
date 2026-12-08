/* Core: config, single-request SWR/ETag API layer, zero-CLS shell & skeletons, LQIP smooth media, shared voucher widget & staff voucher manager */
const B = document.body.dataset, ROOT = B.root || '', PAGES = { customer: {}, vendor: {}, admin: {} }, acts = {};
const $ = (s, r = document) => r.querySelector(s), sleep = ms => new Promise(r => setTimeout(r, ms)), qs = new URLSearchParams(location.search);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const peso = n => '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set: (k, v) => localStorage.setItem(k, JSON.stringify(v)) };
const sstore = {
  get: (k, d = null) => { try { const v = sessionStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d } },
  set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)) } catch { } }
};
const SES = () => sstore.get('wmsu_session', null);
const fmt = t => new Date(t).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' });
const KC = window.KIOSK_CONFIG || { campus: {}, combos: [], promos: [] };
const relUrl = p => p ? `${ROOT}${String(p).replace(/^\/+/, '')}` : '';
const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/* Persistent device_id (localStorage + cookie) for guest per-customer voucher limits */
function getDeviceId() {
  let id = '';
  try { id = localStorage.getItem('wmsu_device_id') || '' } catch { }
  if (!/^[A-Za-z0-9_-]{12,64}$/.test(id)) {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    id = 'dev_' + Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    try { localStorage.setItem('wmsu_device_id', id) } catch { }
  }
  try { document.cookie = `wmsu_device_id=${encodeURIComponent(id)}; path=/; max-age=31536000; SameSite=Lax` } catch { }
  return id;
}
if (B.role === 'customer') getDeviceId();

/* Shared customer voucher session storage helper */
const VCH_SESSION_KEY = 'wmsu_voucher_code';
const voucherStore = {
  getCode: () => {
    try { return (sessionStorage.getItem(VCH_SESSION_KEY) || '').trim().toUpperCase() } catch { return '' }
  },
  setCode: code => {
    try {
      const c = String(code || '').replace(/\s+/g, '').toUpperCase();
      if (c) sessionStorage.setItem(VCH_SESSION_KEY, c);
      else sessionStorage.removeItem(VCH_SESSION_KEY);
    } catch { }
  },
  clear: () => {
    try { sessionStorage.removeItem(VCH_SESSION_KEY) } catch { }
  }
};

const fmtTime12 = hm => {
  if (!hm) return '';
  const [h0, m0] = String(hm).split(':').map(Number);
  if (Number.isNaN(h0)) return hm;
  const ap = h0 >= 12 ? 'PM' : 'AM', h = h0 % 12 || 12;
  return `${h}:${String(m0 || 0).padStart(2, '0')} ${ap}`;
};

const catIcon = (name = '', raw = '') => {
  if (raw && raw !== '?' && !/^\?+$/.test(raw.trim())) return raw;
  const s = name.toLowerCase();
  if (/noodle|pancit|ramen/.test(s)) return '🍜';
  if (/rice|silog|ulam|meal/.test(s)) return '🍚';
  if (/burger|sandwich|hatdog|bite/.test(s)) return '🍔';
  if (/snack|fries|merienda|chip/.test(s)) return '🍟';
  if (/drink|tea|soda|juice|coffee|beverage/.test(s)) return '🥤';
  if (/dessert|sweet|halo|flan|cake/.test(s)) return '🍨';
  return '🍽️';
};

const catImageUrl = (name = '', rawPath = '') => {
  if (rawPath) return relUrl(rawPath);
  const s = String(name || '').toLowerCase();
  if (/^all\b/.test(s)) return relUrl('uploads/categories/all-stalls.webp');
  if (/noodle|pancit|ramen|pasta/.test(s)) return relUrl('uploads/categories/noodles.webp');
  if (/rice|silog|ulam|meal/.test(s)) return relUrl('uploads/categories/rice-meals.webp');
  if (/burger|sandwich|hatdog|bite/.test(s)) return relUrl('uploads/categories/burgers-sandwiches.webp');
  if (/snack|fries|merienda|chip/.test(s)) return relUrl('uploads/categories/snacks.webp');
  if (/drink|tea|soda|juice|coffee|beverage/.test(s)) return relUrl('uploads/categories/drinks.webp');
  if (/dessert|sweet|halo|flan|cake/.test(s)) return relUrl('uploads/categories/desserts.webp');
  return relUrl('uploads/categories/all-stalls.webp');
};

const stallInitials = name => {
  const words = String(name || 'Stall').replace(/[^A-Za-z0-9 ]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  return (words.length >= 2 ? words[0][0] + words[1][0] : (words[0] || 'WM').slice(0, 2)).toUpperCase();
};

const cleanStallName = n => {
  const s = String(n || '').trim();
  if (/^aga('s campus bites?)?$/i.test(s)) return "Aga's Campus Bite";
  if (/^practice vendor$/i.test(s)) return 'Crimson Snack Stop';
  return s || 'Campus Stall';
};

const cleanStallDesc = (d, n = '') => {
  const s = String(d || '').trim();
  if (!s || /^campus food stall$/i.test(s) || /^stall\s*\d+$/i.test(s)) {
    return `Freshly prepared campus meals and snacks from ${cleanStallName(n)}.`;
  }
  return s;
};

const gcashBadgeHtml = hasGcash => hasGcash
  ? `<span class="badge-gcash-yes"><i class="bi bi-check-circle-fill" aria-hidden="true"></i> GCash available</span>`
  : `<span class="badge-cash-only"><i class="bi bi-cash-coin" aria-hidden="true"></i> Cash only</span>`;

const voucherPillHtml = (code, amt) => (code && amt > 0)
  ? `<span class="voucher-inline-pill"><i class="bi bi-ticket-perforated-fill" aria-hidden="true"></i> Voucher ${esc(code)}: -${peso(amt)}</span>`
  : '';

/* ---- Preload & Smooth Decoded Image Helpers ---- */
const _preloaded = new Set();
function preloadImageHead(url) {
  if (!url || _preloaded.has(url) || !document.head) return;
  _preloaded.add(url);
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.href = url;
  link.setAttribute('fetchpriority', 'high');
  document.head.appendChild(link);
}

function lqipStyleAttr(avgColor, lqip) {
  const parts = [];
  if (avgColor && /^#[0-9a-f]{3,8}$/i.test(avgColor)) parts.push(`--img-bg:${avgColor}`);
  if (lqip && String(lqip).startsWith('data:image/')) parts.push(`--img-lqip:url('${lqip}')`);
  return parts.length ? ` style="${esc(parts.join(';'))}"` : '';
}

function resolveFoodPaths(raw) {
  const rawImg = raw?.image_path ? relUrl(raw.image_path) : (raw?.image ? `${ROOT}uploads/foods/${raw.image}` : '');
  const rawThumb = raw?.thumb_path ? relUrl(raw.thumb_path) : rawImg;
  return {
    imagePath: rawImg,
    thumbPath: rawThumb || rawImg,
    avgColor: raw?.avg_color || raw?.avgColor || '',
    lqip: raw?.lqip || ''
  };
}

function dishTileHtml(f, opts = {}) {
  const fullSrc = f?.imagePath || '';
  const thumbSrc = f?.thumbPath || fullSrc;
  const chosen = opts.full ? fullSrc : thumbSrc;
  if (!chosen) {
    return `<div class="dish-fallback-tile" role="img" aria-label="No photo available for ${esc(f?.name || 'this dish')}"><i class="bi bi-image" aria-hidden="true"></i><span>No photo</span></div>`;
  }
  const w = opts.full ? 960 : 480;
  const h = opts.full ? 720 : 360;
  const srcset = opts.full && thumbSrc && thumbSrc !== fullSrc
    ? ` srcset="${esc(thumbSrc)} 480w, ${esc(fullSrc)} 960w" sizes="${esc(opts.sizes || '(max-width: 991px) 100vw, 640px')}"`
    : '';
  const loadAttrs = opts.priority
    ? 'fetchpriority="high"'
    : (opts.aboveFold ? '' : 'loading="lazy" decoding="async"');
  return `<span class="lqip-frame"${lqipStyleAttr(f.avgColor, f.lqip)}><img class="smooth-img" data-smooth-img src="${esc(chosen)}"${srcset} alt="${esc(opts.alt || f.name || 'Food item')}" width="${w}" height="${h}" ${loadAttrs} data-neutral-fallback="tile"></span>`;
}

function dishThumbHtml(it) {
  const thumb = it?.thumbPath || it?.imagePath || '';
  if (!thumb) {
    return `<div class="dish-fallback-sm" aria-hidden="true"><i class="bi bi-image"></i></div>`;
  }
  return `<img class="item-thumb smooth-img" data-smooth-img src="${esc(thumb)}" alt="${esc(it.name || 'Food item')}" width="56" height="42" loading="lazy" decoding="async" data-neutral-fallback="sm">`;
}

function comboMediaHtml(cb) {
  if (cb?.photo) {
    const p = relUrl(cb.photo);
    return `<span class="lqip-frame"><img class="smooth-img" data-smooth-img src="${esc(p)}" alt="${esc(cb.title)}" width="480" height="360" loading="lazy" decoding="async" data-neutral-fallback="tile"></span>`;
  }
  const withPhotos = (cb?.items || []).filter(i => i.thumbPath || i.imagePath);
  if (withPhotos.length >= 2) {
    const pickItems = withPhotos.slice(0, 3);
    const bg = pickItems[0]?.avgColor || '#ebe2d6';
    return `<div class="combo-collage cols-${pickItems.length}" style="background-color:${esc(bg)}" role="group" aria-label="Photos of ${esc(pickItems.map(i => i.name).join(', '))}">
      ${pickItems.map(i => `<img class="smooth-img" data-smooth-img src="${esc(i.thumbPath || i.imagePath)}" alt="${esc(i.name)}" width="480" height="360" loading="lazy" decoding="async" data-neutral-fallback="tile">`).join('')}
    </div>`;
  }
  if (withPhotos.length === 1) return dishTileHtml(withPhotos[0], { alt: cb.title });
  return `<div class="dish-fallback-tile" role="img" aria-label="No photo available for ${esc(cb?.title || 'combo')}"><i class="bi bi-image" aria-hidden="true"></i><span>No photo</span></div>`;
}

function stallCoverMeta(v, stallFoods = [], full = false) {
  if (v?.coverImage) return { url: v.coverImage, avgColor: '#3a2024', lqip: '' };
  if (v?.banner) return { url: v.banner, avgColor: '#3a2024', lqip: '' };
  const ownDish = stallFoods.find(f => f.imagePath || f.thumbPath);
  if (!ownDish) return { url: '', avgColor: '#3a2024', lqip: '' };
  return {
    url: full ? (ownDish.imagePath || ownDish.thumbPath) : (ownDish.thumbPath || ownDish.imagePath),
    avgColor: ownDish.avgColor || '#3a2024',
    lqip: ownDish.lqip || ''
  };
}

function stallCoverUrl(v, stallFoods = [], full = false) {
  return stallCoverMeta(v, stallFoods, full).url;
}

function predecodeUrls(urls, timeoutMs = 600) {
  const clean = [...new Set((urls || []).filter(Boolean))].slice(0, 6);
  if (!clean.length) return Promise.resolve();
  const jobs = clean.map(u => new Promise(res => {
    const im = new Image();
    im.decoding = 'async';
    im.src = u;
    if (im.complete && im.naturalWidth > 0) return res();
    if (typeof im.decode === 'function') {
      im.decode().then(res).catch(res);
    } else {
      im.onload = res;
      im.onerror = res;
    }
  }));
  return Promise.race([Promise.allSettled(jobs), sleep(timeoutMs)]);
}

function hydrateSmoothImages(root = document) {
  const imgs = root.querySelectorAll('img[data-smooth-img]');
  imgs.forEach(img => {
    if (img.dataset.smoothBound) return;
    img.dataset.smoothBound = '1';
    const markReady = () => {
      img.classList.add('is-loaded');
      const wrap = img.closest('.lqip-frame');
      if (wrap) wrap.classList.add('is-loaded');
      const hero = img.closest('.storefront-banner');
      if (hero) hero.classList.add('hero-img-ready');
    };
    if (img.complete && img.naturalWidth > 0) {
      markReady();
      return;
    }
    const revealAfterDecode = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(markReady).catch(markReady);
      } else {
        markReady();
      }
    };
    img.addEventListener('load', revealAfterDecode, { once: true });
    img.addEventListener('error', markReady, { once: true });
  });
}

/* ---- API layer: Single-request SWR + ETag + Voucher Endpoints ---- */
const STAFF = B.role === 'vendor' || B.role === 'admin';
const ST_IN = { 'Pending Payment': 'pending', 'Confirmed': 'pending', 'Preparing': 'preparing', 'Ready for Pickup': 'ready', 'Completed': 'completed', 'Cancelled': 'rejected' };
const when = t => String(t || '').replace(' ', 'T');
const pick = m => Object.fromEntries(Object.entries(m).filter(([, v]) => v !== undefined));
const SWR_KEY = 'wmsu_kiosk_swr_v4';

function mapVendorRow(x) {
  const rawName = x.name || '';
  const isCust = B.role === 'customer';
  const gAvail = !!(+x.gcash_available || +x.has_gcash);
  return {
    id: +x.id,
    rawName,
    name: isCust ? cleanStallName(rawName) : rawName,
    desc: isCust ? cleanStallDesc(x.description, rawName) : (x.description || ''),
    emoji: catIcon(rawName + ' ' + (x.description || '')),
    status: x.status || 'active',
    open: !!+x.is_open,
    owner: x.owner_name || '',
    phone: isCust ? '' : (x.phone || ''),
    email: x.email || '',
    hasGcash: gAvail,
    gcashEnabled: !!+x.gcash_enabled,
    gcashQrPath: relUrl(x.gcash_qr_path),
    gcashAccountName: x.gcash_account_name || '',
    banner: x.banner ? `${ROOT}uploads/banners/${x.banner}` : '',
    coverImage: x.cover_image ? `${ROOT}uploads/banners/${x.cover_image}` : '',
    logo: x.logo ? `${ROOT}uploads/banners/${x.logo}` : '',
    openTime: x.opening_time || null,
    closeTime: x.closing_time || null,
    ratingAvg: x.rating_avg != null ? +x.rating_avg : null
  };
}

function mapCategoryRow(c) {
  return { id: +c.id, vendorId: c.vendor_id == null ? null : +c.vendor_id, name: c.name, icon: catIcon(c.name, c.icon), imageUrl: catImageUrl(c.name, c.image_path) };
}

function mapFoodRow(f, cs) {
  const cat = cs.find(c => c.id === +f.category_id);
  const stk = f.stock_qty == null ? null : +f.stock_qty;
  const avail = !!+f.is_available && (stk === null || stk > 0);
  const paths = resolveFoodPaths(f);
  return {
    id: +f.id,
    vendorId: +f.vendor_id,
    vendorName: B.role === 'customer' ? cleanStallName(f.vendor_name || '') : (f.vendor_name || ''),
    vendorOpen: f.vendor_open !== undefined ? !!+f.vendor_open : true,
    catId: f.category_id == null ? null : +f.category_id,
    catName: cat?.name || 'Campus Specials',
    name: f.name,
    desc: f.description || '',
    price: +f.price,
    stockQty: stk,
    emoji: cat?.icon || catIcon(f.name),
    imagePath: paths.imagePath,
    thumbPath: paths.thumbPath,
    avgColor: paths.avgColor,
    lqip: paths.lqip,
    img: paths.imagePath,
    available: avail,
    orderCount: +(f.order_count || 0),
    ratingAvg: f.rating_avg != null ? +f.rating_avg : null,
    prepMinutes: f.prep_minutes != null ? +f.prep_minutes : null,
    isFeatured: !!+(f.is_featured || 0),
    allergens: f.allergens || '',
    tags: f.tags || ''
  };
}

const mapOrder = o => ({
  id: +o.id,
  no: o.order_no,
  code: o.track_code || '',
  orderCode: o.order_code || '',
  vendorId: +o.vendor_id,
  vendorName: o.vendor_name || '',
  gcashAccountName: o.gcash_account_name || '',
  proofPath: relUrl(o.proof_path),
  rejectReason: o.reject_reason || '',
  items: (o.items || []).map(i => {
    const p = resolveFoodPaths(i);
    return { id: i.food_id ? +i.food_id : 0, name: i.name, price: +i.unit_price, qty: +i.qty, imagePath: p.imagePath, thumbPath: p.thumbPath, avgColor: p.avgColor, lqip: p.lqip };
  }),
  type: o.order_type,
  customer: o.customer_name,
  pay: o.payment_method,
  subtotal: +(o.subtotal ?? o.total ?? 0),
  discountAmount: +(o.discount_amount || 0),
  discountTotal: +(o.discount_total || 0),
  voucherCode: o.voucher_code || '',
  voucherId: o.voucher_id ? +o.voucher_id : null,
  total: +o.total,
  status: ST_IN[o.order_status] || o.order_status,
  orderStatus: o.order_status,
  payStatus: o.payment_status,
  ref: o.payment_ref || o.reference || '',
  cancelReason: o.cancel_reason || '',
  queueAhead: o.queue_ahead ?? null,
  estMinutes: o.est_minutes ?? null,
  time: when(o.created_at)
});

let _csrf = null, _canteenSettings = null, _memKiosk = null, _kioskInflight = null;

function getCachedKiosk() {
  if (_memKiosk) return _memKiosk;
  const saved = sstore.get(SWR_KEY, null);
  if (saved && Array.isArray(saved.vendors) && Array.isArray(saved.foods)) {
    _memKiosk = saved;
    return saved;
  }
  return null;
}

function getLastKnownMenuCount(vid) {
  const c = getCachedKiosk();
  if (c?.counts && c.counts[vid] > 0) return c.counts[vid];
  const counts = sstore.get('wmsu_menu_counts', {});
  return counts[vid] > 0 ? counts[vid] : 4;
}

function applyFooterHours(s) {
  if (!s) return;
  const el = $('#footerHours');
  if (el && s.open && s.close) {
    const txt = `${fmtTime12(s.open)} – ${fmtTime12(s.close)}`;
    if (el.textContent !== txt) el.textContent = txt;
  }
}

const API = {
  async csrf() { if (!_csrf) _csrf = (await this.f('csrf', { noCsrf: true })).csrf; return _csrf },
  async f(t, o = {}) {
    const { m = 'GET', q, b, raw, noCsrf, headers: extraH } = o, h = { ...(extraH || {}) };
    if (b !== undefined && !raw) h['Content-Type'] = 'application/json';
    if (m !== 'GET' && !noCsrf) h['X-CSRF-Token'] = await this.csrf();
    let r; try { r = await fetch(`${ROOT}api/${t}.php` + (q ? '?' + new URLSearchParams(q) : ''), { method: m, headers: h, credentials: 'same-origin', body: b === undefined ? undefined : raw ? b : JSON.stringify(b) }) } catch { throw new Error('Cannot reach the server. Check your connection.') }
    if (r.status === 304 && o.on304) return o.on304();
    let j = null; try { j = await r.json() } catch { }
    if (r.status === 419 && !o.retried) { _csrf = null; return this.f(t, { ...o, retried: true }) }
    if (!r.ok || !j || j.success === false) {
      if (r.status === 401 && STAFF && B.page !== 'login') { sessionStorage.removeItem('wmsu_session'); location = 'login.html'; throw new Error('Please log in.') }
      const fe = j && j.errors && Object.values(j.errors)[0];
      const err = new Error((j && j.error) || fe || ('Request failed (' + r.status + ').'));
      err.status = r.status;
      err.fields = (j && j.errors) || {};
      throw err;
    }
    if (o.withMeta) return { data: j.data, etag: r.headers.get('ETag') || '' };
    return j.data
  },

  async kioskData(opts = {}) {
    const cached = getCachedKiosk();
    const now = Date.now();
    if (!opts.force && cached && (now - (cached.ts || 0) < 12000)) {
      applyFooterHours(cached.settings);
      return cached;
    }
    if (_kioskInflight) return _kioskInflight;

    _kioskInflight = (async () => {
      try {
        const reqHeaders = cached?.etag ? { 'If-None-Match': cached.etag } : {};
        const res = await this.f('kiosk', {
          headers: reqHeaders,
          withMeta: true,
          on304: () => ({ notModified: true })
        });
        if (res?.notModified && cached) {
          cached.ts = Date.now();
          sstore.set(SWR_KEY, cached);
          applyFooterHours(cached.settings);
          return cached;
        }
        const raw = res.data;
        const categories = (raw.categories || []).map(mapCategoryRow);
        const vendors = (raw.vendors || []).map(mapVendorRow);
        const foods = (raw.foods || []).map(f => mapFoodRow(f, categories));
        const combos = (raw.combos || []).map(c => ({
          id: 'db-combo-' + c.id,
          dbId: +c.id,
          vendorId: +c.vendor_id,
          slug: c.slug || '',
          title: c.name,
          subtitle: c.description || '',
          badge: c.badge || 'Best Value',
          price: +c.price,
          regularPrice: +c.regular_price,
          photo: c.thumb_path || c.image_path || '',
          itemSpecs: (c.items || []).map(ci => ({ foodId: +ci.food_id, qty: +ci.qty }))
        }));
        store.set('wmsu_combos_v1', combos);
        const s = raw.settings || {};
        const settings = {
          id: 1,
          canteen: s.canteen_name || 'WMSU Campus Canteen',
          open: s.open_time || '07:00',
          close: s.close_time || '18:00',
          cash: (s.pay_cash ?? '1') === '1',
          gcash: (s.pay_gcash ?? '1') === '1'
        };
        _canteenSettings = settings;

        const counts = {};
        const vendorCovers = {};
        vendors.forEach(v => {
          const vf = foods.filter(f => f.vendorId === v.id);
          counts[v.id] = vf.length;
          vendorCovers[v.id] = stallCoverMeta(v, vf, true);
        });
        sstore.set('wmsu_menu_counts', counts);

        const sig = res.etag || JSON.stringify({
          v: vendors.map(v => [v.id, v.name, v.desc, v.open, v.hasGcash, v.banner, v.logo]),
          f: foods.map(f => [f.id, f.name, f.price, f.available, f.stockQty, f.imagePath, f.orderCount]),
          c: combos.map(c => [c.dbId, c.price, c.regularPrice, c.photo]),
          s: [settings.open, settings.close, settings.gcash]
        });

        const pack = { vendors, categories, foods, combos, settings, counts, vendorCovers, etag: res.etag || '', sig, ts: Date.now() };
        _memKiosk = pack;
        sstore.set(SWR_KEY, pack);
        applyFooterHours(settings);
        return pack;
      } catch (err) {
        if (cached) return cached;
        throw err;
      } finally {
        _kioskInflight = null;
      }
    })();

    return _kioskInflight;
  },

  invalidateKioskCache() {
    _memKiosk = null;
    try { sessionStorage.removeItem(SWR_KEY) } catch { }
  },

  async applyVoucher(code, items, customerName = '') {
    return this.f('voucher_apply', {
      m: 'POST',
      b: {
        code: String(code || '').replace(/\s+/g, '').toUpperCase(),
        cart: (items || []).map(i => ({
          food_id: +i.id,
          qty: +i.qty,
          addon_cents: Math.max(0, Math.round(((+i.price) - (+(i.basePrice ?? i.price))) * 100)),
          options_text: i.optionsText || ''
        })),
        customer_name: customerName || '',
        device_id: getDeviceId()
      }
    });
  },

  async voucherRedemptions(id) {
    return this.f('vouchers', { q: { redemptions: id } });
  },

  async me() { return (await this.f('auth')).user },
  async list(t) {
    if (B.role === 'customer' && ['vendors', 'categories', 'foods', 'settings'].includes(t)) {
      const k = await this.kioskData();
      if (t === 'settings') return [k.settings];
      return k[t];
    }
    switch (t) {
      case 'vendors': {
        let rows = await this.f('vendors', B.role === 'admin' ? { q: { scope: 'all' } } : {});
        if (B.role === 'vendor') { const me = await this.f('vendors', { q: { me: 1 } }); rows = rows.filter(x => +x.id !== +me.id); rows.push(me) }
        return rows.map(mapVendorRow);
      }
      case 'applications': return (await this.f('vendors', { q: { scope: 'all' } })).map(x => ({ id: +x.id, stall: x.name, owner: x.owner_name, email: x.email, phone: x.phone, status: x.status === 'pending' ? 'pending' : x.status === 'rejected' ? 'rejected' : 'approved' }));
      case 'categories': return (await this.f('categories', B.role === 'vendor' ? { q: { vendor_id: SES()?.vendorId } } : {})).map(mapCategoryRow);
      case 'foods': {
        const [rows, cs] = await Promise.all([this.f('foods', STAFF ? { q: { manage: 1 } } : {}), this.list('categories')]);
        return rows.map(f => mapFoodRow(f, cs));
      }
      case 'vouchers': {
        return (await this.f('vouchers')).map(v => ({
          id: +v.id,
          code: v.code,
          description: v.description || '',
          discountType: v.discount_type,
          discountValue: +v.discount_value,
          maxDiscount: v.max_discount != null ? +v.max_discount : null,
          minSpend: +(v.min_spend || 0),
          scope: v.scope,
          vendorId: v.vendor_id != null ? +v.vendor_id : null,
          vendorName: v.vendor_name ? cleanStallName(v.vendor_name) : '',
          startsAt: v.starts_at ? when(v.starts_at) : '',
          expiresAt: v.expires_at ? when(v.expires_at) : '',
          usageLimit: v.usage_limit != null ? +v.usage_limit : null,
          perCustomerLimit: +(v.per_customer_limit || 1),
          perCustomerWindow: v.per_customer_window || 'ever',
          usedCount: +(v.used_count || 0),
          totalDiscountGiven: +(v.total_discount_given || 0),
          isActive: !!+v.is_active,
          createdAt: when(v.created_at)
        }));
      }
      case 'orders': return B.role === 'customer' ? [] : (await this.f('orders')).map(mapOrder);
      case 'payments': return (await this.f('payments')).map(p => ({
        id: +p.id,
        orderId: +p.order_id,
        no: p.order_no,
        orderCode: p.order_code || '',
        customer: p.customer_name || '',
        vendorId: +p.vendor_id,
        method: p.method,
        subtotal: +(p.subtotal ?? p.amount ?? 0),
        discountAmount: +(p.discount_amount || 0),
        voucherCode: p.voucher_code || '',
        amount: +p.amount,
        status: p.status,
        ref: p.reference || '',
        proofPath: relUrl(p.proof_path),
        rejectReason: p.reject_reason || '',
        orderStatus: p.order_status,
        trackCode: p.track_code || '',
        time: when(p.created_at)
      }));
      case 'users': return this.f('users');
      case 'settings': { const s = await this.f('settings'); _canteenSettings = { id: 1, canteen: s.canteen_name, open: s.open_time, close: s.close_time, cash: s.pay_cash === '1', gcash: s.pay_gcash === '1' }; return [_canteenSettings] }
    }throw new Error('Unknown resource: ' + t)
  },
  async order(no, code) { const d = await this.f('orders', { q: { order_no: no, code } }); const list = Array.isArray(d) ? d : [d]; return list.map(o => mapOrder(o)) },
  async save(t, it) {
    this.invalidateKioskCache();
    const id = it.id;
    switch (t) {
      case 'categories': { const b = pick({ name: it.name, icon: it.icon }); return id ? this.f('categories', { m: 'PATCH', q: { id }, b }) : this.f('categories', { m: 'POST', b }) }
      case 'foods': {
        const b = pick({ name: it.name, description: it.desc, price: it.price, stock_qty: it.stockQty, is_available: it.available, category_id: it.catId });
        return id ? this.f('foods', { m: 'PATCH', q: { id }, b }) : this.f('foods', { m: 'POST', b: { ...b, vendor_id: it.vendorId } })
      }
      case 'vouchers': {
        return id ? this.f('vouchers', { m: 'PATCH', q: { id }, b: it }) : this.f('vouchers', { m: 'POST', b: it });
      }
      case 'vendors': return id ? this.f('vendors', { m: 'PATCH', q: { id }, b: pick({ name: it.name, description: it.desc, phone: it.phone, is_open: it.open, status: it.status, gcash_enabled: it.gcashEnabled, gcash_account_name: it.gcashAccountName }) }) : this.f('vendors', { m: 'POST', b: it });
      case 'applications': return this.f('vendors', { m: 'PATCH', q: { id }, b: { status: it.status === 'approved' ? 'active' : 'rejected' } });
      case 'users': return id ? this.f('users', { m: 'PATCH', q: { id }, b: pick({ status: it.status, ban_reason: it.ban_reason }) }) : this.f('users', { m: 'POST', b: { name: it.name, email: it.email, password: it.password, role: it.role } });
      case 'settings': return this.f('settings', { m: 'PATCH', b: { canteen_name: it.canteen, open_time: it.open, close_time: it.close, pay_cash: !!it.cash, pay_gcash: !!it.gcash } });
      case 'orders': return id ? this.setStatus(id, it.status, it.reason) : this.place(it);
    }throw new Error('Unknown resource: ' + t)
  },
  async remove(t, id) { this.invalidateKioskCache(); if (!['categories', 'foods', 'users', 'vendors', 'vouchers'].includes(t)) throw new Error('Cannot delete ' + t); return this.f(t, { m: 'DELETE', q: { id } }) },
  async place(it) {
    this.invalidateKioskCache();
    const payload = {
      order_type: it.type,
      guest_name: it.customer,
      items: it.items.map(i => ({
        food_id: i.id,
        qty: i.qty,
        addon_cents: Math.max(0, Math.round(((+i.price) - (+(i.basePrice ?? i.price))) * 100)),
        options_text: i.optionsText || ''
      })),
      stall_payments: it.stallPayments || {},
      payment_method: it.pay || 'cash',
      voucher_code: it.voucherCode || '',
      device_id: getDeviceId()
    };
    const proofs = it.proofs || {};
    const hasFiles = Object.values(proofs).some(Boolean);
    let r;
    if (hasFiles) {
      const fd = new FormData();
      fd.append('payload', JSON.stringify(payload));
      for (const [vid, blob] of Object.entries(proofs)) {
        if (blob) fd.append(`proof_${vid}`, blob, blob.name || `proof_${vid}.jpg`);
      }
      r = await this.f('orders', { m: 'POST', b: fd, raw: true });
    } else {
      r = await this.f('orders', { m: 'POST', b: payload });
    }
    return {
      id: r.id,
      no: r.order_no,
      orders: r.orders || [],
      code: r.track_code || null,
      token: r.checkout_token || '',
      voucherCode: r.voucher_code || '',
      discountTotal: +(r.discount_total || 0),
      total: +r.total
    };
  },
  async setStatus(id, s, reason) {
    const o = await this.f('orders', { q: { id } }), patch = b => this.f('orders', { m: 'PATCH', q: { id }, b });
    if (s === 'preparing') { if (o.order_status === 'Pending Payment') await patch({ order_status: 'Confirmed' }); return patch({ order_status: 'Preparing' }) }
    if (s === 'ready') return patch({ order_status: 'Ready for Pickup' });
    if (s === 'completed') return patch({ order_status: 'Completed' });
    if (s === 'rejected') return patch({ order_status: 'Cancelled', cancel_reason: reason || 'Declined by the vendor' });
    throw new Error('Unknown status: ' + s)
  },
  pay(orderId, action, extra = {}) { return this.f('payments', { m: 'PATCH', q: { order_id: orderId }, b: { action, ...extra } }) },
  upload(foodId, file) { this.invalidateKioskCache(); const fd = new FormData(); fd.append('image', file); return this.f('foods', { m: 'POST', q: { action: 'image', id: foodId }, b: fd, raw: true }) },
  uploadBanner(vendorId, file) { this.invalidateKioskCache(); const fd = new FormData(); fd.append('banner', file); return this.f('vendors', { m: 'POST', q: { action: 'banner', id: vendorId }, b: fd, raw: true }) },
  removeBanner(vendorId) { this.invalidateKioskCache(); return this.f('vendors', { m: 'DELETE', q: { action: 'banner', id: vendorId } }) },
  uploadQr(vendorId, file) { this.invalidateKioskCache(); const fd = new FormData(); fd.append('qr', file); return this.f('vendors', { m: 'POST', q: { action: 'qr', id: vendorId }, b: fd, raw: true }) },
  removeQr(vendorId) { this.invalidateKioskCache(); return this.f('vendors', { m: 'DELETE', q: { action: 'qr', id: vendorId } }) },
  report(type, q = {}) { return this.f('reports', { q: { type, from: '2000-01-01', ...q } }) },
  async login(role, email, password) {
    let d; try { d = await this.f('auth', { m: 'POST', q: { action: 'login' }, b: { email, password, role } }) } catch (e) { toast(e.message, 'danger'); return null }
    _csrf = d.csrf;
    if (d.user.role !== role) { await this.f('auth', { m: 'POST', q: { action: 'logout' } }).catch(() => { }); _csrf = null; toast(`This account cannot sign in on the ${role} portal.`, 'danger'); return null }
    const r = { name: d.user.name, email: d.user.email }; if (role === 'vendor') r.vendorId = +(await this.f('vendors', { q: { me: 1 } })).id; return r
  }
};

/* ---- Item Variants & Add-ons (reuses existing pill/checkbox UI, zero DB schema change) ---- */
function getFoodOptions(f) {
  const name = String(f?.name || '').toLowerCase();
  const cat = String(f?.catName || '').toLowerCase();
  const groups = [];

  /* --- Dish-specific Crimson Snack Stop & snack/noodle varieties (checked before broad category fallbacks) --- */
  if (/calamansi/.test(name)) {
    groups.push({
      key: 'size', label: 'Size', type: 'single',
      choices: [
        { label: 'Regular 16oz', delta: 0 },
        { label: 'Large 22oz (+₱10)', delta: 10 }
      ]
    });
    groups.push({
      key: 'sugar', label: 'Sweetness', type: 'single',
      choices: [{ label: '100% Sugar', delta: 0 }, { label: '50% Sugar', delta: 0 }, { label: '25% Sugar', delta: 0 }]
    });
    groups.push({
      key: 'ice', label: 'Ice Level', type: 'single',
      choices: [{ label: 'Regular Ice', delta: 0 }, { label: 'Less Ice', delta: 0 }, { label: 'No Ice', delta: 0 }]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Nata / Chia Seeds (+₱10)', delta: 10 }]
    });
  } else if (/cheese stick/.test(name)) {
    groups.push({
      key: 'powder', label: 'Flavor Powder', type: 'single',
      choices: [
        { label: 'Cheese', delta: 0 },
        { label: 'BBQ', delta: 0 },
        { label: 'Sour Cream', delta: 0 },
        { label: 'Spicy Cheese', delta: 0 }
      ]
    });
    groups.push({
      key: 'dip', label: 'Dip', type: 'single',
      choices: [
        { label: 'Mayo-Ketchup', delta: 0 },
        { label: 'Cheese Dip (+₱5)', delta: 5 },
        { label: 'Sweet Chili', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Extra Cheese Dip (+₱5)', delta: 5 }]
    });
  } else if (/fishball|kwek|calamares/.test(name)) {
    groups.push({
      key: 'sauce', label: 'Sauce', type: 'single',
      choices: [
        { label: 'Sweet', delta: 0 },
        { label: 'Spicy', delta: 0 },
        { label: 'Sweet & Spicy', delta: 0 },
        { label: 'Spiced Vinegar', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Extra Sauce Cup (+₱5)', delta: 5 },
        { label: 'Cucumber / Onion Bits (+₱5)', delta: 5 }
      ]
    });
  } else if (/siomai/.test(name)) {
    groups.push({
      key: 'sauce', label: 'Sauce', type: 'single',
      choices: [
        { label: 'Toyomansi', delta: 0 },
        { label: 'Toyomansi + Chili Garlic', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Extra Chili Garlic (+₱5)', delta: 5 },
        { label: 'Add Rice — Siomai Rice (+₱15)', delta: 15 }
      ]
    });
  } else if (/lumpia|shanghai|nugget/.test(name)) {
    groups.push({
      key: 'dip', label: 'Dip', type: 'single',
      choices: [
        { label: 'Sweet Chili', delta: 0 },
        { label: 'BBQ Sauce', delta: 0 },
        { label: 'Garlic Mayo', delta: 0 },
        { label: 'Ketchup', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Extra Dip (+₱5)', delta: 5 },
        { label: 'Add Steamed Rice (+₱15)', delta: 15 }
      ]
    });
  } else if (/skewer/.test(name)) {
    groups.push({
      key: 'glaze', label: 'Glaze', type: 'single',
      choices: [
        { label: 'Original BBQ', delta: 0 },
        { label: 'Spicy BBQ', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Spiced Vinegar Dip', delta: 0 },
        { label: 'Add Steamed Rice (+₱15)', delta: 15 }
      ]
    });
  } else if (/siopao/.test(name)) {
    groups.push({
      key: 'filling', label: 'Filling', type: 'single',
      choices: [
        { label: 'Asado', delta: 0 },
        { label: 'Bola-Bola (+₱5)', delta: 5 }
      ]
    });
    groups.push({
      key: 'sauce', label: 'Sauce', type: 'single',
      choices: [
        { label: 'With Siopao Sauce', delta: 0 },
        { label: 'Hot Sauce', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Extra Siopao Sauce (+₱5)', delta: 5 }]
    });
  } else if (/empanada/.test(name)) {
    groups.push({
      key: 'dip', label: 'Dip', type: 'single',
      choices: [
        { label: 'Spiced Vinegar', delta: 0 },
        { label: 'Sweet Chili', delta: 0 },
        { label: 'None', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Extra Dip (+₱5)', delta: 5 }]
    });
  } else if (/pancit canton/.test(name)) {
    groups.push({
      key: 'flavor', label: 'Flavor', type: 'single',
      choices: [
        { label: 'Chilimansi', delta: 0 },
        { label: 'Kalamansi', delta: 0 },
        { label: 'Sweet & Spicy', delta: 0 },
        { label: 'Original', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Fried / Boiled Egg (+₱15)', delta: 15 },
        { label: '2 pcs Siomai Topper (+₱15)', delta: 15 }
      ]
    });
  } else if (/instant noodle|spicy.*noodle/.test(name)) {
    groups.push({
      key: 'spice', label: 'Spice Level', type: 'single',
      choices: [
        { label: 'Regular Spicy', delta: 0 },
        { label: 'Extra Hot', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Boiled / Poached Egg (+₱15)', delta: 15 },
        { label: 'Cheese Slice (+₱10)', delta: 10 },
        { label: '2 pcs Siomai Topper (+₱15)', delta: 15 }
      ]
    });
  } else if (/loaded cheese fries/.test(name)) {
    groups.push({
      key: 'cheeseStyle', label: 'Cheese Style', type: 'single',
      choices: [
        { label: 'Classic Cheddar', delta: 0 },
        { label: 'Spicy Cheese', delta: 0 },
        { label: 'Cheese & Garlic Mayo', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Bacon Bits (+₱15)', delta: 15 },
        { label: 'Extra Cheese Sauce (+₱10)', delta: 10 },
        { label: 'Beef Bits (+₱20)', delta: 20 }
      ]
    });
  } else if (/fries/.test(name)) {
    groups.push({
      key: 'size', label: 'Size', type: 'single',
      choices: [{ label: 'Regular', delta: 0 }, { label: 'Large (+₱15)', delta: 15 }]
    });
    groups.push({
      key: 'powder', label: 'Flavor Powder', type: 'single',
      choices: [
        { label: 'Plain Salted', delta: 0 },
        { label: 'Cheese', delta: 0 },
        { label: 'BBQ', delta: 0 },
        { label: 'Sour Cream', delta: 0 }
      ]
    });
    groups.push({
      key: 'dip', label: 'Dip', type: 'single',
      choices: [
        { label: 'Ketchup', delta: 0 },
        { label: 'Garlic Mayo', delta: 0 },
        { label: 'Cheese Dip (+₱10)', delta: 10 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Extra Cheese Dip (+₱10)', delta: 10 }]
    });
  } else if (/^soda$|\bsoda\b/.test(name)) {
    groups.push({
      key: 'flavor', label: 'Flavor', type: 'single',
      choices: [
        { label: 'Coke', delta: 0 },
        { label: 'Coke Zero', delta: 0 },
        { label: 'Sprite', delta: 0 },
        { label: 'Royal', delta: 0 }
      ]
    });
    groups.push({
      key: 'size', label: 'Size', type: 'single',
      choices: [
        { label: 'Regular', delta: 0 },
        { label: 'Medium (+₱10)', delta: 10 },
        { label: 'Large (+₱20)', delta: 20 }
      ]
    });
    groups.push({
      key: 'ice', label: 'Ice Level', type: 'single',
      choices: [{ label: 'Regular Ice', delta: 0 }, { label: 'Less Ice', delta: 0 }, { label: 'No Ice', delta: 0 }]
    });
  } else if (/crispy chicken burger|chicken burger/.test(name)) {
    groups.push({
      key: 'style', label: 'Fillet Style', type: 'single',
      choices: [
        { label: 'Original Crispy', delta: 0 },
        { label: 'Spicy Buffalo (+₱5)', delta: 5 },
        { label: 'Garlic Mayo', delta: 0 },
        { label: 'Honey Mustard', delta: 0 }
      ]
    });
    groups.push({
      key: 'veggies', label: 'Veggies', type: 'single',
      choices: [
        { label: 'With Lettuce', delta: 0 },
        { label: 'Extra Pickles', delta: 0 },
        { label: 'Bun & Fillet Only', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Cheese Slice (+₱10)', delta: 10 },
        { label: 'Fried Egg (+₱15)', delta: 15 },
        { label: 'Coleslaw Topper (+₱10)', delta: 10 }
      ]
    });
  } else if (/double burger/.test(name)) {
    groups.push({
      key: 'sauce', label: 'Sauce', type: 'single',
      choices: [
        { label: 'Classic Burger Sauce', delta: 0 },
        { label: 'Spicy Sauce', delta: 0 },
        { label: 'Smoky BBQ', delta: 0 },
        { label: 'Garlic Mayo', delta: 0 }
      ]
    });
    groups.push({
      key: 'veggies', label: 'Veggies', type: 'single',
      choices: [
        { label: 'With Lettuce & Onion', delta: 0 },
        { label: 'No Onions', delta: 0 },
        { label: 'Plain (Meat & Cheese Only)', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Double Cheese (+₱10)', delta: 10 },
        { label: 'Fried Egg (+₱15)', delta: 15 },
        { label: 'Bacon Strips (+₱20)', delta: 20 }
      ]
    });
  } else if (/cheeseburger|\bburger\b/.test(name)) {
    groups.push({
      key: 'sauce', label: 'Sauce', type: 'single',
      choices: [
        { label: 'Classic Burger Sauce', delta: 0 },
        { label: 'Spicy Sauce', delta: 0 },
        { label: 'BBQ & Mayo', delta: 0 },
        { label: 'Ketchup & Mayo', delta: 0 }
      ]
    });
    groups.push({
      key: 'veggies', label: 'Veggies', type: 'single',
      choices: [
        { label: 'With Lettuce & Onion', delta: 0 },
        { label: 'No Onions', delta: 0 },
        { label: 'Plain (Meat & Cheese Only)', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Extra Cheese Slice (+₱10)', delta: 10 },
        { label: 'Fried Egg (+₱15)', delta: 15 },
        { label: 'Extra Beef Patty (+₱25)', delta: 25 },
        { label: 'Caramelized Onions (+₱8)', delta: 8 }
      ]
    });
  } else if (/iced tea/.test(name)) {
    groups.push({
      key: 'flavor', label: 'Flavor', type: 'single',
      choices: [
        { label: 'Classic Lemon', delta: 0 },
        { label: 'Red Iced Tea', delta: 0 },
        { label: 'Calamansi Iced Tea', delta: 0 }
      ]
    });
    groups.push({
      key: 'size', label: 'Size', type: 'single',
      choices: [
        { label: 'Regular', delta: 0 },
        { label: 'Medium (+₱10)', delta: 10 },
        { label: 'Large (+₱20)', delta: 20 }
      ]
    });
    groups.push({
      key: 'ice', label: 'Ice Level', type: 'single',
      choices: [{ label: 'Regular Ice', delta: 0 }, { label: 'Less Ice', delta: 0 }, { label: 'No Ice', delta: 0 }]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Extra Calamansi / Lemon (+₱5)', delta: 5 }]
    });
  } else if (/water/.test(name)) {
    groups.push({
      key: 'temp', label: 'Temperature', type: 'single',
      choices: [
        { label: 'Chilled (Cold)', delta: 0 },
        { label: 'Room Temperature', delta: 0 }
      ]
    });
  } else if (cat.includes('drink')) {
    groups.push({
      key: 'size', label: 'Size', type: 'single',
      choices: [
        { label: 'Small', delta: 0 },
        { label: 'Medium (+₱10)', delta: 10 },
        { label: 'Large (+₱20)', delta: 20 }
      ]
    });
    groups.push({
      key: 'sugar', label: 'Sugar Level', type: 'single',
      choices: [{ label: '100% Sugar', delta: 0 }, { label: '50% Sugar', delta: 0 }, { label: '25% Sugar', delta: 0 }]
    });
    groups.push({
      key: 'ice', label: 'Ice Level', type: 'single',
      choices: [{ label: 'Regular Ice', delta: 0 }, { label: 'Less Ice', delta: 0 }, { label: 'No Ice', delta: 0 }]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Pearls / Nata (+₱10)', delta: 10 }]
    });
  } else if (/cheesy hotdog/.test(name)) {
    groups.push({
      key: 'sauce', label: 'Cheese & Sauce', type: 'single',
      choices: [
        { label: 'Classic Cheese & Ketchup-Mayo', delta: 0 },
        { label: 'Spicy Cheese', delta: 0 },
        { label: 'Cheese & Mustard', delta: 0 }
      ]
    });
    groups.push({
      key: 'onions', label: 'Onions', type: 'single',
      choices: [
        { label: 'With Diced Onions', delta: 0 },
        { label: 'No Onions', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Extra Cheese Drizzle (+₱10)', delta: 10 },
        { label: 'Chili Meat Topper (+₱15)', delta: 15 },
        { label: 'Bacon Bits (+₱12)', delta: 12 }
      ]
    });
  } else if (/hotdog sandwich/.test(name)) {
    groups.push({
      key: 'dressing', label: 'Dressing', type: 'single',
      choices: [
        { label: 'Ketchup & Mayo', delta: 0 },
        { label: 'Ketchup, Mayo & Mustard', delta: 0 },
        { label: 'BBQ & Mayo', delta: 0 },
        { label: 'Spicy Mayo', delta: 0 }
      ]
    });
    groups.push({
      key: 'bun', label: 'Bun', type: 'single',
      choices: [
        { label: 'Soft Bun', delta: 0 },
        { label: 'Lightly Toasted', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Melted Cheese (+₱10)', delta: 10 },
        { label: 'Diced Onions & Relish (+₱5)', delta: 5 },
        { label: 'Bacon Bits (+₱12)', delta: 12 }
      ]
    });
  } else if (/grilled hotdog|^hotdog$/.test(name)) {
    groups.push({
      key: 'sauce', label: 'Sauce', type: 'single',
      choices: [
        { label: 'Ketchup & Mayo', delta: 0 },
        { label: 'BBQ & Mayo', delta: 0 },
        { label: 'Ketchup & Mustard', delta: 0 },
        { label: 'Plain (No Sauce)', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Cheese Drizzle (+₱8)', delta: 8 },
        { label: 'Marshmallow Topper (+₱5)', delta: 5 },
        { label: 'Toasted Garlic / Onion Bits (+₱5)', delta: 5 }
      ]
    });
  } else if (/egg sandwich/.test(name)) {
    groups.push({
      key: 'egg', label: 'Egg Style', type: 'single',
      choices: [
        { label: 'Sunny-Side Up', delta: 0 },
        { label: 'Well-Done', delta: 0 },
        { label: 'Scrambled', delta: 0 },
        { label: 'Egg Mayo Spread', delta: 0 }
      ]
    });
    groups.push({
      key: 'spread', label: 'Spread', type: 'single',
      choices: [
        { label: 'Classic Mayo', delta: 0 },
        { label: 'Spicy Mayo', delta: 0 },
        { label: 'Ketchup & Mayo', delta: 0 }
      ]
    });
    groups.push({
      key: 'bread', label: 'Bread', type: 'single',
      choices: [
        { label: 'Soft', delta: 0 },
        { label: 'Toasted', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Cheese Slice (+₱10)', delta: 10 },
        { label: 'Sweet Ham Slice (+₱15)', delta: 15 },
        { label: 'Extra Egg (+₱15)', delta: 15 }
      ]
    });
  } else if (/ham.*cheese sandwich|ham & cheese/.test(name)) {
    groups.push({
      key: 'bread', label: 'Bread', type: 'single',
      choices: [
        { label: 'Toasted', delta: 0 },
        { label: 'Soft (Untoasted)', delta: 0 }
      ]
    });
    groups.push({
      key: 'spread', label: 'Spread', type: 'single',
      choices: [
        { label: 'Classic Mayo', delta: 0 },
        { label: 'Honey Mustard', delta: 0 },
        { label: 'Spicy Mayo', delta: 0 }
      ]
    });
    groups.push({
      key: 'veggies', label: 'Veggies', type: 'single',
      choices: [
        { label: 'With Lettuce', delta: 0 },
        { label: 'Lettuce & Tomato', delta: 0 },
        { label: 'No Veggies', delta: 0 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Fried Egg (+₱15)', delta: 15 },
        { label: 'Extra Cheese Slice (+₱10)', delta: 10 },
        { label: 'Extra Sweet Ham (+₱15)', delta: 15 }
      ]
    });
  } else if (cat.includes('burger') || cat.includes('sandwich') || /hotdog/.test(name)) {
    groups.push({
      key: 'spice', label: 'Style', type: 'single',
      choices: [{ label: 'Regular', delta: 0 }, { label: 'Spicy (+₱5)', delta: 5 }]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Extra Cheese (+₱10)', delta: 10 }, { label: 'Fried Egg (+₱15)', delta: 15 }]
    });
  } else if (/garlic parmesan chicken/.test(name)) {
    groups.push({
      key: 'part', label: 'Part', type: 'single',
      choices: [{ label: 'Any Available', delta: 0 }, { label: 'Leg / Thigh', delta: 0 }, { label: 'Breast / Wing', delta: 0 }]
    });
    groups.push({
      key: 'dip', label: 'Dip', type: 'single',
      choices: [{ label: 'Garlic Mayo', delta: 0 }, { label: 'Gravy', delta: 0 }]
    });
    groups.push({
      key: 'rice', label: 'Rice', type: 'single',
      choices: [{ label: 'Plain Rice', delta: 0 }, { label: 'Garlic Rice (+₱10)', delta: 10 }, { label: 'Extra Rice (+₱18)', delta: 18 }]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Extra Garlic Parm Coating (+₱5)', delta: 5 }, { label: 'Fried Egg (+₱15)', delta: 15 }]
    });
  } else if (/spicy fried chicken/.test(name)) {
    groups.push({
      key: 'part', label: 'Part', type: 'single',
      choices: [{ label: 'Any Available', delta: 0 }, { label: 'Leg / Thigh', delta: 0 }, { label: 'Breast / Wing', delta: 0 }]
    });
    groups.push({
      key: 'heat', label: 'Heat Level', type: 'single',
      choices: [{ label: 'Regular Spicy', delta: 0 }, { label: 'Extra Hot', delta: 0 }]
    });
    groups.push({
      key: 'rice', label: 'Rice', type: 'single',
      choices: [{ label: 'Plain Rice', delta: 0 }, { label: 'Garlic Rice (+₱10)', delta: 10 }, { label: 'Extra Rice (+₱18)', delta: 18 }]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Extra Gravy (+₱5)', delta: 5 }, { label: 'Garlic Mayo Dip (+₱5)', delta: 5 }, { label: 'Fried Egg (+₱15)', delta: 15 }]
    });
  } else if (/fried chicken/.test(name)) {
    groups.push({
      key: 'part', label: 'Part', type: 'single',
      choices: [{ label: 'Any Available', delta: 0 }, { label: 'Leg / Thigh', delta: 0 }, { label: 'Breast / Wing', delta: 0 }]
    });
    groups.push({
      key: 'flavor', label: 'Flavor', type: 'single',
      choices: [
        { label: 'Original Classic', delta: 0 },
        { label: 'Spicy (+₱5)', delta: 5 },
        { label: 'Soy Garlic (+₱10)', delta: 10 },
        { label: 'Honey Glazed (+₱10)', delta: 10 }
      ]
    });
    groups.push({
      key: 'rice', label: 'Rice', type: 'single',
      choices: [{ label: 'Plain Rice', delta: 0 }, { label: 'Garlic Rice (+₱10)', delta: 10 }, { label: 'Extra Rice (+₱18)', delta: 18 }]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Extra Gravy (+₱5)', delta: 5 }, { label: 'Fried Egg (+₱15)', delta: 15 }, { label: 'Spiced Vinegar Dip', delta: 0 }]
    });
  } else if (/adobo/.test(name) && (+f?.vendorId === 2 || /^chicken adobo$/.test(name))) {
    groups.push({
      key: 'part', label: 'Part', type: 'single',
      choices: [
        { label: 'Any Available', delta: 0 },
        { label: 'Leg / Thigh', delta: 0 },
        { label: 'Breast / Wing', delta: 0 }
      ]
    });
    groups.push({
      key: 'style', label: 'Adobo Style', type: 'single',
      choices: [
        { label: 'Classic Saucy', delta: 0 },
        { label: 'Reduced / Tuyo', delta: 0 },
        { label: 'Spicy Adobo (+₱5)', delta: 5 }
      ]
    });
    groups.push({
      key: 'rice', label: 'Rice', type: 'single',
      choices: [{ label: 'Plain Rice', delta: 0 }, { label: 'Garlic Rice (+₱10)', delta: 10 }, { label: 'Extra Rice (+₱18)', delta: 18 }]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Hard-Boiled Egg (+₱15)', delta: 15 },
        { label: 'Extra Potatoes (+₱10)', delta: 10 },
        { label: 'Extra Adobo Sauce (+₱5)', delta: 5 }
      ]
    });
  } else if (/adobo/.test(name)) {
    groups.push({
      key: 'style', label: 'Style', type: 'single',
      choices: [{ label: 'Classic Saucy', delta: 0 }, { label: 'Spicy Adobo (+₱5)', delta: 5 }, { label: 'Extra Garlic', delta: 0 }]
    });
    groups.push({
      key: 'rice', label: 'Rice', type: 'single',
      choices: [{ label: 'Plain Rice', delta: 0 }, { label: 'Garlic Rice (+₱10)', delta: 10 }, { label: 'Extra Rice (+₱18)', delta: 18 }]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Boiled / Fried Egg (+₱15)', delta: 15 }, { label: 'Extra Adobo Sauce (+₱5)', delta: 5 }]
    });
  } else if (/teriyaki/.test(name)) {
    groups.push({
      key: 'glaze', label: 'Glaze', type: 'single',
      choices: [{ label: 'Original Teriyaki', delta: 0 }, { label: 'Spicy Teriyaki (+₱5)', delta: 5 }]
    });
    groups.push({
      key: 'rice', label: 'Rice', type: 'single',
      choices: [{ label: 'Plain Rice', delta: 0 }, { label: 'Garlic Rice (+₱10)', delta: 10 }, { label: 'Extra Rice (+₱18)', delta: 18 }]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Sunny-Side Egg (+₱15)', delta: 15 }, { label: 'Extra Teriyaki Glaze (+₱5)', delta: 5 }]
    });
  } else if (/tocino/.test(name)) {
    groups.push({
      key: 'egg', label: 'Egg Style', type: 'single',
      choices: [{ label: 'Sunny-Side Up', delta: 0 }, { label: 'Well-Done', delta: 0 }, { label: 'Scrambled', delta: 0 }]
    });
    groups.push({
      key: 'rice', label: 'Rice', type: 'single',
      choices: [{ label: 'Garlic Rice (Included)', delta: 0 }, { label: 'Plain Rice', delta: 0 }, { label: 'Extra Garlic Rice (+₱18)', delta: 18 }]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Spiced Vinegar Dip', delta: 0 }, { label: 'Sliced Tomato / Atchara (+₱5)', delta: 5 }, { label: 'Extra Egg (+₱15)', delta: 15 }]
    });
  } else if (/sisig/.test(name)) {
    groups.push({
      key: 'spice', label: 'Spice Level', type: 'single',
      choices: [{ label: 'Mild', delta: 0 }, { label: 'Regular Chili', delta: 0 }, { label: 'Extra Spicy', delta: 0 }]
    });
    groups.push({
      key: 'style', label: 'Style', type: 'single',
      choices: [{ label: 'With Mayo & Calamansi', delta: 0 }, { label: 'No Mayo', delta: 0 }]
    });
    groups.push({
      key: 'rice', label: 'Rice', type: 'single',
      choices: [{ label: 'Plain Rice', delta: 0 }, { label: 'Garlic Rice (+₱10)', delta: 10 }, { label: 'Extra Rice (+₱18)', delta: 18 }]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Topped with Egg (+₱15)', delta: 15 }, { label: 'Extra Calamansi & Chili (+₱5)', delta: 5 }]
    });
  } else if (/curry/.test(name)) {
    groups.push({
      key: 'spice', label: 'Spice Level', type: 'single',
      choices: [{ label: 'Mild Creamy', delta: 0 }, { label: 'Medium Spicy', delta: 0 }, { label: 'Extra Spicy (+₱5)', delta: 5 }]
    });
    groups.push({
      key: 'rice', label: 'Rice', type: 'single',
      choices: [{ label: 'Plain Rice', delta: 0 }, { label: 'Garlic Rice (+₱10)', delta: 10 }, { label: 'Extra Rice (+₱18)', delta: 18 }]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Boiled / Fried Egg (+₱15)', delta: 15 }, { label: 'Extra Curry Sauce (+₱5)', delta: 5 }]
    });
  } else if (/tapsilog/.test(name)) {
    groups.push({
      key: 'egg', label: 'Egg Style', type: 'single',
      choices: [
        { label: 'Sunny-Side Up', delta: 0 },
        { label: 'Well-Done', delta: 0 },
        { label: 'Scrambled', delta: 0 }
      ]
    });
    groups.push({
      key: 'tapa', label: 'Tapa Style', type: 'single',
      choices: [
        { label: 'Classic Savory', delta: 0 },
        { label: 'Spicy Tapa', delta: 0 }
      ]
    });
    groups.push({
      key: 'rice', label: 'Rice', type: 'single',
      choices: [
        { label: 'Garlic Rice (Included)', delta: 0 },
        { label: 'Plain Rice', delta: 0 },
        { label: 'Extra Garlic Rice (+₱18)', delta: 18 }
      ]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Spiced Vinegar Dip', delta: 0 },
        { label: 'Atchara / Sliced Tomato (+₱5)', delta: 5 },
        { label: 'Extra Egg (+₱15)', delta: 15 }
      ]
    });
  } else if (/sinigang/.test(name)) {
    groups.push({
      key: 'broth', label: 'Broth', type: 'single',
      choices: [
        { label: 'Classic Asim', delta: 0 },
        { label: 'Extra Sour', delta: 0 },
        { label: 'Mild', delta: 0 }
      ]
    });
    groups.push({
      key: 'dip', label: 'Sawsawan (Dip)', type: 'single',
      choices: [
        { label: 'Patis + Calamansi', delta: 0 },
        { label: 'Patis + Calamansi & Chili', delta: 0 },
        { label: 'None', delta: 0 }
      ]
    });
    groups.push({
      key: 'rice', label: 'Rice', type: 'single',
      choices: [{ label: 'Plain Rice', delta: 0 }, { label: 'Garlic Rice (+₱10)', delta: 10 }, { label: 'Extra Rice (+₱18)', delta: 18 }]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [
        { label: 'Extra Sabaw (Free)', delta: 0 },
        { label: 'Extra Veggies — Kangkong & Labanos (+₱10)', delta: 10 }
      ]
    });
  } else if (/extra.*egg/.test(name)) {
    groups.push({
      key: 'eggStyle', label: 'Egg Style', type: 'single',
      choices: [
        { label: 'Sunny-Side Up', delta: 0 },
        { label: 'Well-Done', delta: 0 },
        { label: 'Scrambled', delta: 0 },
        { label: 'Hard-Boiled', delta: 0 }
      ]
    });
  } else if (/extra.*garlic rice/.test(name)) {
    groups.push({
      key: 'garlic', label: 'Garlic Level', type: 'single',
      choices: [
        { label: 'Regular Toasted Garlic', delta: 0 },
        { label: 'Extra Garlic Bits', delta: 0 },
        { label: 'Light Garlic', delta: 0 }
      ]
    });
  } else if (cat.includes('rice') || /chicken/.test(name)) {
    if (!/extra/.test(name)) {
      groups.push({
        key: 'spice', label: 'Condiment / Spice', type: 'single',
        choices: [
          { label: 'Regular', delta: 0 },
          { label: 'With Chili / Calamansi', delta: 0 }
        ]
      });
      groups.push({
        key: 'rice', label: 'Rice', type: 'single',
        choices: [
          { label: 'Plain Rice', delta: 0 },
          { label: 'Garlic Rice (+₱10)', delta: 10 },
          { label: 'Extra Rice (+₱18)', delta: 18 }
        ]
      });
      groups.push({
        key: 'addons', label: 'Add-ons', type: 'multi',
        choices: [{ label: 'Extra Sauce (+₱5)', delta: 5 }, { label: 'Fried Egg (+₱15)', delta: 15 }]
      });
    }
  } else if (cat.includes('dessert') || /halo|leche flan|mais con yelo|buko pandan|ube halaya|maja blanca|bibingka|turon|banana cue|camote cue/.test(name)) {
    if (/halo|mais|buko|sago/.test(name)) {
      groups.push({
        key: 'size', label: 'Size', type: 'single',
        choices: [{ label: 'Regular', delta: 0 }, { label: 'Large (+₱15)', delta: 15 }]
      });
      groups.push({
        key: 'sweet', label: 'Sweetness', type: 'single',
        choices: [{ label: 'Normal Sweet', delta: 0 }, { label: 'Less Sweet', delta: 0 }]
      });
      groups.push({
        key: 'addons', label: 'Add-ons', type: 'multi',
        choices: [
          { label: 'Extra Leche Flan (+₱15)', delta: 15 },
          { label: 'Extra Ube Halaya (+₱12)', delta: 12 },
          { label: 'Ice Cream Scoop (+₱15)', delta: 15 }
        ]
      });
    } else {
      groups.push({
        key: 'size', label: 'Size', type: 'single',
        choices: [{ label: 'Regular', delta: 0 }, { label: 'Large (+₱15)', delta: 15 }]
      });
      groups.push({
        key: 'addons', label: 'Add-ons', type: 'multi',
        choices: [{ label: 'Extra Caramel / Latik (+₱5)', delta: 5 }, { label: 'Grated Cheese (+₱8)', delta: 8 }]
      });
    }
  } else if (cat.includes('snack') || cat.includes('noodle')) {
    groups.push({
      key: 'dip', label: 'Dip', type: 'single',
      choices: [{ label: 'Sweet Chili', delta: 0 }, { label: 'Mayo-Ketchup', delta: 0 }, { label: 'Spiced Vinegar', delta: 0 }]
    });
    groups.push({
      key: 'addons', label: 'Add-ons', type: 'multi',
      choices: [{ label: 'Extra Dip (+₱5)', delta: 5 }]
    });
  }
  return groups;
}

/* ---- Multi-Stall Cart (localStorage) ---- */
const cart = {
  keyOf: i => `${i.id}::${i.optionsText || ''}`,
  get: () => store.get('cart2', { items: [], notes: {} }),
  save(c, bump = false) { store.set('cart2', c); updateCart(bump) },
  count: () => cart.get().items.reduce((s, i) => s + i.qty, 0),
  comboBreakdown(itemsList = null) {
    const items = itemsList || cart.get().items;
    const combos = (_memKiosk?.combos || store.get('wmsu_combos_v1', [])) || [];
    if (!items.length || !combos.length) return { savings: 0, applied: [] };
    const qtyMap = {}, priceMap = {}, vidSet = new Set();
    items.forEach(i => {
      qtyMap[i.id] = (qtyMap[i.id] || 0) + i.qty;
      priceMap[i.id] = +(i.basePrice ?? i.price);
      vidSet.add(+i.vendorId);
    });
    let totalSaveCents = 0;
    const applied = [];
    vidSet.forEach(vid => {
      const cands = combos
        .filter(c => c.vendorId === vid && Array.isArray(c.itemSpecs) && c.itemSpecs.length >= 2)
        .map(c => {
          let regCents = 0, ok = true;
          for (const sp of c.itemSpecs) {
            if (priceMap[sp.foodId] === undefined) { ok = false; break; }
            regCents += Math.round(priceMap[sp.foodId] * 100) * sp.qty;
          }
          const savePerSet = ok ? (regCents - Math.round(c.price * 100)) : 0;
          return { ...c, _savePerSet: savePerSet };
        })
        .filter(c => c._savePerSet > 0)
        .sort((a, b) => (b._savePerSet - a._savePerSet) || (a.dbId - b.dbId));
      const rem = { ...qtyMap };
      cands.forEach(c => {
        let sets = Infinity;
        c.itemSpecs.forEach(sp => { sets = Math.min(sets, Math.floor((rem[sp.foodId] || 0) / sp.qty)); });
        if (sets < 1 || !Number.isFinite(sets)) return;
        c.itemSpecs.forEach(sp => { rem[sp.foodId] -= sets * sp.qty; });
        const save = sets * c._savePerSet;
        totalSaveCents += save;
        applied.push({ vendorId: vid, title: c.title, sets, savings: save / 100 });
      });
    });
    return { savings: totalSaveCents / 100, applied };
  },
  stallSubtotal(items) {
    const raw = (items || []).reduce((s, i) => s + i.qty * i.price, 0);
    const { savings } = cart.comboBreakdown(items || []);
    return Math.max(0, raw - savings);
  },
  total: () => {
    const items = cart.get().items;
    const raw = items.reduce((s, i) => s + i.qty * i.price, 0);
    const { savings } = cart.comboBreakdown(items);
    return Math.max(0, raw - savings);
  },
  qtyOf: id => cart.get().items.filter(x => x.id === +id).reduce((s, x) => s + x.qty, 0),
  syncMedia(foods) {
    const c = cart.get();
    let changed = false;
    c.items.forEach(i => {
      const f = foods.find(x => x.id === +i.id);
      if (f) {
        if (i.basePrice == null) { i.basePrice = +f.price; changed = true; }
        if (i.imagePath !== f.imagePath || i.thumbPath !== f.thumbPath || i.avgColor !== f.avgColor || i.lqip !== f.lqip) {
          i.imagePath = f.imagePath || '';
          i.thumbPath = f.thumbPath || f.imagePath || '';
          i.avgColor = f.avgColor || '';
          i.lqip = f.lqip || '';
          delete i.img;
          changed = true;
        }
      }
    });
    if (changed) store.set('cart2', c);
    return c;
  },
  async add(f, qty = 1, note = '', optInfo = null) {
    const c = cart.get();
    const maxQ = f.stockQty != null ? Math.min(20, f.stockQty) : 20;
    const optionsText = optInfo?.text || '';
    const unitPrice = optInfo?.unitPrice != null ? +optInfo.unitPrice : +f.price;
    const i = c.items.find(x => x.id === f.id && (x.optionsText || '') === optionsText);
    if (i) {
      i.qty = Math.min(maxQ, i.qty + qty);
      i.basePrice = +f.price;
      i.price = unitPrice;
      i.imagePath = f.imagePath || '';
      i.thumbPath = f.thumbPath || f.imagePath || '';
      i.avgColor = f.avgColor || '';
      i.lqip = f.lqip || '';
      if (note) i.note = note;
    } else {
      c.items.push({ id: f.id, vendorId: f.vendorId, name: f.name, optionsText, basePrice: +f.price, price: unitPrice, emoji: f.emoji, imagePath: f.imagePath || '', thumbPath: f.thumbPath || f.imagePath || '', avgColor: f.avgColor || '', lqip: f.lqip || '', qty: Math.min(maxQ, qty), note });
    }
    cart.save(c, true);
    toast(`${f.name}${optionsText ? ` (${optionsText})` : ''} added to cart`);
    return true;
  },
  addMany(list, label) {
    const c = cart.get();
    list.forEach(f => {
      const maxQ = f.stockQty != null ? Math.min(20, f.stockQty) : 20;
      const i = c.items.find(x => x.id === f.id && !(x.optionsText || ''));
      if (i) {
        i.qty = Math.min(maxQ, i.qty + 1);
        i.basePrice = +f.price;
        i.imagePath = f.imagePath || '';
        i.thumbPath = f.thumbPath || f.imagePath || '';
        i.avgColor = f.avgColor || '';
        i.lqip = f.lqip || '';
      } else {
        c.items.push({ id: f.id, vendorId: f.vendorId, name: f.name, optionsText: '', basePrice: +f.price, price: f.price, emoji: f.emoji, imagePath: f.imagePath || '', thumbPath: f.thumbPath || f.imagePath || '', avgColor: f.avgColor || '', lqip: f.lqip || '', qty: 1, note: '' });
      }
    });
    cart.save(c, true);
    toast(`${label} (${list.length} items) added to cart`);
  },
  setQty(idOrKey, d) {
    const c = cart.get();
    const sKey = String(idOrKey);
    const i = sKey.includes('::')
      ? c.items.find(x => cart.keyOf(x) === sKey)
      : c.items.find(x => x.id == idOrKey);
    if (!i) return;
    i.qty = Math.min(20, i.qty + d);
    if (i.qty < 1) {
      c.items = sKey.includes('::')
        ? c.items.filter(x => cart.keyOf(x) !== sKey)
        : c.items.filter(x => x.id != idOrKey);
    }
    cart.save(c, d > 0);
  },
  clear() { cart.save({ items: [], notes: {} }) }
};

/* Cart badge: hide at 0, pop (scale 0.8 -> 1, 150ms) when an item is added */
function updateCart(bump = false) {
  const n = cart.count(), b = $('#cartCount'), bar = $('#cartbar');
  if (b) {
    if (b.textContent !== String(n)) b.textContent = n;
    b.hidden = n <= 0;
    if (n > 0 && bump && !prefersReducedMotion()) {
      b.classList.remove('bump');
      void b.offsetWidth;
      b.classList.add('bump');
    }
  }
  const hideOn = ['cart', 'checkout', 'payment', 'confirmation', 'gcash-pay', 'receipt'];
  if (bar) {
    bar.innerHTML = n && !hideOn.includes(B.page)
      ? `<a class="btn btn-wmsu btn-lg w-100 justify-content-between" href="cart.html"><span><i class="bi bi-basket2-fill me-2" aria-hidden="true"></i>${n} item${n === 1 ? '' : 's'} · ${peso(cart.total())}</span><span>View Cart <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></span></a>`
      : '';
  }
}

/* ---- Page-Specific Zero-CLS Skeletons ---- */
function menuCardSkeletons(count = 4) {
  return Array.from({ length: count }, () => `
    <div class="col-6 col-lg-4 col-xl-3">
      <div class="card fcard h-100" aria-hidden="true">
        <div class="skel skel-media-4x3"></div>
        <div class="p-3 d-flex flex-column flex-grow-1">
          <div class="skel skel-line" style="width:72%;height:18px"></div>
          <div class="skel skel-line mb-3" style="width:92%;height:14px"></div>
          <div class="d-flex justify-content-between align-items-center mt-auto pt-2 border-top">
            <div class="skel" style="width:68px;height:22px"></div>
            <div class="skel" style="width:78px;height:38px;border-radius:10px"></div>
          </div>
        </div>
      </div>
    </div>`).join('');
}

function pageSkeleton(page) {
  if (page === 'menu') {
    const vid = +(qs.get('vendor') || qs.get('v') || store.get('vendorId') || 0);
    const n = getLastKnownMenuCount(vid);
    return `
      <div aria-busy="true" aria-label="Loading stall menu">
        <div class="mb-3">
          <div class="skel skel-line mb-2" style="width:86px;height:18px"></div>
          <div class="skel skel-hero"></div>
        </div>
        <div class="d-flex gap-2 flex-wrap mb-3">
          <div class="skel" style="height:48px;width:min(420px,100%);border-radius:999px"></div>
          <div class="skel skel-pill"></div>
        </div>
        <div class="d-flex gap-2 mb-3 overflow-hidden">
          <div class="skel skel-pill" style="width:84px"></div>
          <div class="skel skel-pill" style="width:124px"></div>
          <div class="skel skel-pill" style="width:116px"></div>
        </div>
        <div class="skel skel-line mb-3" style="width:140px"></div>
        <div class="row g-4">${menuCardSkeletons(n)}</div>
      </div>`;
  }
  if (page === 'food-details') {
    return `
      <div aria-busy="true" aria-label="Loading dish details">
        <div class="skel skel-line mb-3" style="width:160px;height:18px"></div>
        <div class="row g-4">
          <div class="col-lg-6">
            <div class="skel fimg big" style="border:1px solid var(--line)"></div>
          </div>
          <div class="col-lg-6 d-flex flex-column justify-content-center">
            <div class="skel skel-line mb-2" style="width:45%"></div>
            <div class="skel skel-title mb-3" style="width:70%;height:38px"></div>
            <div class="skel skel-line mb-3" style="width:110px;height:30px"></div>
            <div class="skel skel-line" style="width:92%"></div>
            <div class="skel skel-line mb-4" style="width:76%"></div>
            <div class="d-flex align-items-center gap-3 mb-4">
              <div class="skel" style="width:80px;height:20px"></div>
              <div class="skel" style="width:136px;height:42px;border-radius:12px"></div>
            </div>
            <div class="skel" style="width:180px;height:52px;border-radius:16px"></div>
          </div>
        </div>
      </div>`;
  }
  if (page === 'vendors') {
    return `
      <div aria-busy="true" aria-label="Loading campus stalls">
        <div class="skel skel-home-hero"></div>
        <div class="mb-4">
          <div class="skel skel-title" style="width:240px"></div>
          <div class="cat-tile-grid mt-3">
            ${Array.from({ length: 6 }, () => `<div class="skel" style="height:104px;border-radius:20px"></div>`).join('')}
          </div>
        </div>
        <div class="stall-grid mt-4">
          ${Array.from({ length: 4 }, () => `<div class="card stall-card" aria-hidden="true"><div class="skel skel-media-16x9"></div><div class="p-3"><div class="skel skel-line" style="width:65%;height:20px"></div><div class="skel skel-line" style="width:90%"></div><div class="skel skel-line" style="width:55%"></div></div></div>`).join('')}
        </div>
      </div>`;
  }
  if (['cart', 'checkout', 'payment'].includes(page)) {
    return `
      <div aria-busy="true" aria-label="Loading checkout">
        <div class="skel skel-title" style="width:260px"></div>
        <div class="skel skel-line mb-4" style="width:380px;max-width:90%"></div>
        <div class="row g-4">
          <div class="col-lg-8"><div class="skel" style="height:320px;border-radius:20px"></div></div>
          <div class="col-lg-4"><div class="skel" style="height:280px;border-radius:20px"></div></div>
        </div>
      </div>`;
  }
  return '<div class="skel-wrap" aria-busy="true" aria-label="Loading content"><div class="skel skel-title"></div><div class="skel skel-line" style="width:55%"></div><div class="row g-3 mt-2"><div class="col-md-4"><div class="skel skel-card"></div></div><div class="col-md-4"><div class="skel skel-card"></div></div><div class="col-md-4"><div class="skel skel-card"></div></div></div></div>';
}

const spinner = pageSkeleton(B.page);
const empty = (i, m, a = '') => `<div class="state"><i class="bi bi-${i}" aria-hidden="true"></i><p class="mt-2 mb-2 fw-medium">${m}</p>${a}</div>`;

const SB = {
  pending: 'pending', preparing: 'preparing', ready: 'ready', completed: 'success', rejected: 'danger',
  active: 'success', inactive: 'neutral', expired: 'danger', banned: 'danger', suspended: 'danger', approved: 'success',
  Paid: 'success', Unpaid: 'neutral', Pending: 'pending', submitted: 'pending', 'Pending Verification': 'pending',
  Failed: 'danger', Rejected: 'danger', Refunded: 'neutral', 'Open now': 'success', Closed: 'neutral', unavailable: 'danger',
  'Pending Payment': 'pending', Confirmed: 'preparing', 'Ready for Pickup': 'ready', Completed: 'success', Cancelled: 'danger'
};
const SB_ICON = {
  pending: 'hourglass-split', Pending: 'hourglass-split', 'Pending Payment': 'hourglass-split',
  submitted: 'clock-history', 'Pending Verification': 'clock-history',
  preparing: 'fire', Preparing: 'fire', Confirmed: 'check2-circle',
  ready: 'bag-check-fill', 'Ready for Pickup': 'bag-check-fill',
  completed: 'check-circle-fill', Completed: 'check-circle-fill',
  Paid: 'check-circle-fill', active: 'check-circle-fill', approved: 'check-circle-fill', 'Open now': 'check-circle-fill',
  Unpaid: 'cash-coin', Refunded: 'arrow-counterclockwise',
  Closed: 'dash-circle', inactive: 'dash-circle',
  rejected: 'x-circle-fill', Rejected: 'x-circle-fill', Cancelled: 'x-circle-fill',
  Failed: 'exclamation-circle-fill', expired: 'clock-history', banned: 'slash-circle', suspended: 'pause-circle', unavailable: 'slash-circle'
};
const SLBL = {
  pending: () => 'Pending',
  preparing: () => 'Preparing',
  ready: () => 'Ready for Pickup',
  completed: () => 'Completed',
  rejected: () => 'Cancelled',
  active: () => 'Active',
  inactive: () => 'Inactive',
  expired: () => 'Expired',
  banned: () => 'Banned',
  suspended: () => 'Suspended',
  approved: () => 'Approved',
  submitted: () => B.role === 'customer' ? 'Waiting for stall to confirm' : 'Submitted (Verify QR)',
  Rejected: () => 'Payment Rejected'
};
const badge = s => {
  const ico = SB_ICON[s] || 'info-circle';
  const lbl = SLBL[s] ? SLBL[s]() : s;
  return `<span class="badge-status badge-${SB[s] || 'neutral'}"><i class="bi bi-${ico}" aria-hidden="true"></i><span>${esc(lbl)}</span></span>`;
};

function openImageLightbox(src, alt, caption = '') {
  if (!src) return;
  const dlg = document.createElement('dialog');
  dlg.className = 'kiosk-dialog qr-lightbox';
  dlg.setAttribute('aria-label', alt || 'Image preview');
  dlg.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-2">
      <strong class="small text-truncate pe-2">${esc(caption || alt || 'Preview')}</strong>
      <button type="button" class="btn btn-sm btn-light" data-close aria-label="Close preview"><i class="bi bi-x-lg" aria-hidden="true"></i> Close</button>
    </div>
    <img src="${esc(src)}" alt="${esc(alt || 'Enlarged preview')}">`;
  document.body.append(dlg);
  const close = () => { if (dlg.open) dlg.close(); dlg.remove() };
  dlg.querySelector('[data-close]').onclick = close;
  dlg.addEventListener('click', e => { if (e.target === dlg) close() });
  dlg.addEventListener('cancel', close);
  dlg.showModal();
}
acts.lightbox = d => openImageLightbox(d.src, d.alt, d.cap);

const stat = (i, l, v, hot) => `<div class="col-6 col-lg"><div class="card stat ${hot ? 'hot' : ''}"><i class="bi bi-${i}" aria-hidden="true"></i><div><b>${v}</b><small>${l}</small></div></div></div>`;
const table = (cols, rows, emptyMsg = 'Nothing here yet.') => rows.length ? `<div class="card table-responsive"><table class="table table-hover mb-0"><thead><tr>${cols.map(c => `<th scope="col">${c[0]}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map(c => `<td>${c[1](r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : empty('inbox', emptyMsg);
const bars = d => { const m = Math.max(1, ...d.map(x => x[1])); return d.map(x => `<div class="d-flex align-items-center gap-3 mb-2"><span style="width:130px" class="small text-truncate">${esc(x[0])}</span><div class="flex-grow-1"><div class="bar" style="width:${x[1] / m * 100}%"></div></div><b class="small">${peso(x[1])}</b></div>`).join('') || empty('bar-chart', 'No data yet.') };
const refresh = () => boot(true);

function toast(m, t = 'dark', undoFn = null) {
  const host = $('#toasts'); if (!host) return;
  const e = document.createElement('div');
  e.className = `toast show align-items-center text-bg-${t} border-0 mb-2 shadow`;
  e.innerHTML = `<div class="d-flex align-items-center justify-content-between gap-2 px-3 py-2"><div class="toast-body p-0">${esc(m)}</div>${undoFn ? '<button type="button" class="btn btn-sm btn-light py-1 px-2 ms-2" data-undo>Undo</button>' : ''}</div>`;
  if (undoFn) e.querySelector('[data-undo]').onclick = () => { undoFn(); e.remove() };
  host.append(e);
  setTimeout(() => e.remove(), undoFn ? 5000 : t === 'danger' ? 5000 : 2600);
}

function modal(title, body, ok = 'Confirm', cls = 'btn-wmsu', showCancel = true) {
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'modal fade';
    d.innerHTML = `<div class="modal-dialog modal-dialog-centered"><form class="modal-content" novalidate><div class="modal-header"><h5 class="modal-title fw-bold">${title}</h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div><div class="modal-body">${body}</div><div class="modal-footer">${showCancel ? '<button type="button" class="btn btn-light" data-bs-dismiss="modal">Cancel</button>' : ''}<button type="submit" class="btn ${cls} px-4">${ok}</button></div></form></div>`;
    document.body.append(d); const m = new bootstrap.Modal(d); let out = null;
    d.querySelector('form').onsubmit = e => { e.preventDefault(); if (!e.target.checkValidity()) { e.target.classList.add('was-validated'); return } out = Object.fromEntries(new FormData(e.target)); m.hide() };
    d.addEventListener('hidden.bs.modal', () => { d.remove(); res(out) }); m.show()
  })
}

function confirmBox(msg, ok = 'Confirm', title = 'Please confirm') {
  if (typeof HTMLDialogElement === 'undefined') return modal(title, `<p class="mb-0">${msg}</p>`, ok).then(r => !!r);
  return new Promise(res => {
    const dlg = document.createElement('dialog');
    dlg.className = 'kiosk-dialog';
    dlg.setAttribute('aria-labelledby', 'dlgTitle');
    dlg.innerHTML = `<h2 id="dlgTitle" class="h5 fw-bold mb-2">${esc(title)}</h2><p class="text-muted mb-4">${msg}</p><div class="d-flex justify-content-end gap-2"><button type="button" class="btn btn-light" value="cancel">Cancel</button><button type="button" class="btn btn-wmsu px-4" value="ok">${esc(ok)}</button></div>`;
    document.body.append(dlg);
    let done = false;
    const finish = val => { if (done) return; done = true; if (dlg.open) dlg.close(); dlg.remove(); res(val) };
    dlg.querySelector('[value="cancel"]').onclick = () => finish(false);
    dlg.querySelector('[value="ok"]').onclick = () => finish(true);
    dlg.addEventListener('cancel', () => finish(false));
    dlg.showModal();
  });
}

function onForm(sel, fn) {
  const f = $(sel); f.addEventListener('submit', async e => {
    e.preventDefault(); if (!f.checkValidity()) { f.classList.add('was-validated'); return }
    const b = f.querySelector('button[type="submit"], button:not([type])'); b && (b.disabled = true); try { await fn(Object.fromEntries(new FormData(f))) } catch (x) { toast('Something went wrong: ' + x.message, 'danger') } b && (b.disabled = false)
  })
}
document.addEventListener('click', async e => { const b = e.target.closest('[data-act]'); if (b && acts[b.dataset.act]) { try { await acts[b.dataset.act](b.dataset, b) } catch (x) { if (b.type === 'checkbox') b.checked = !b.checked; toast(x.message, 'danger') } } });

/* Global broken-image handler */
document.addEventListener('error', e => {
  const img = e.target;
  if (!img || img.tagName !== 'IMG') return;
  if (img.dataset.neutralFallback === 'sm') {
    const d = document.createElement('div');
    d.className = 'dish-fallback-sm';
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<i class="bi bi-image"></i>';
    img.replaceWith(d);
  } else if (img.dataset.neutralFallback === 'cover') {
    const hero = img.closest('.storefront-banner');
    if (hero) { img.remove(); hero.classList.add('hero-img-ready'); return; }
    const d = document.createElement('div');
    d.className = 'stall-neutral-cover';
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<i class="bi bi-shop-window"></i>';
    (img.closest('.lqip-frame') || img).replaceWith(d);
  } else if (img.dataset.neutralFallback) {
    const d = document.createElement('div');
    d.className = 'dish-fallback-tile';
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<i class="bi bi-image"></i><span>No photo</span>';
    (img.closest('.lqip-frame') || img).replaceWith(d);
  }
}, true);

acts.copy = async d => { try { await navigator.clipboard.writeText(d.v); toast('Copied: ' + d.v, 'success') } catch { toast('Copy failed, please copy manually.', 'danger') } };
acts.logout = async () => { try { await API.f('auth', { m: 'POST', q: { action: 'logout' } }) } catch { } sessionStorage.removeItem('wmsu_session'); location = 'login.html' };

/* ---- Kiosk Inactivity Watcher ---- */
let _idleT = null, _idleDlg = null, _idleCnt = null;
function initKioskIdle() {
  if (B.role !== 'customer' || ['confirmation', 'gcash-pay', 'tracking'].includes(B.page)) return;
  const waitMs = KC.campus?.idleTimeoutMs || 180000;
  const resetIdle = () => {
    if (_idleDlg) return;
    clearTimeout(_idleT);
    _idleT = setTimeout(() => {
      if (!cart.count() || typeof HTMLDialogElement === 'undefined') return resetIdle();
      let sec = KC.campus?.idleWarnSec || 15;
      const dlg = document.createElement('dialog');
      dlg.className = 'kiosk-dialog';
      dlg.setAttribute('role', 'alertdialog');
      dlg.setAttribute('aria-labelledby', 'idleTitle');
      dlg.innerHTML = `<h2 id="idleTitle" class="h5 fw-bold mb-2">Still ordering?</h2><p class="text-muted mb-4">For the next student's privacy, your cart will clear in <b id="idleSec">${sec}</b> seconds.</p><div class="d-flex justify-content-end gap-2"><button type="button" class="btn btn-light" data-reset>Clear Cart Now</button><button type="button" class="btn btn-wmsu px-4" data-stay>I'm Still Here</button></div>`;
      document.body.append(dlg);
      _idleDlg = dlg;
      const closeIdle = clearIt => {
        clearInterval(_idleCnt);
        if (dlg.open) dlg.close();
        dlg.remove();
        _idleDlg = null;
        if (clearIt) { cart.clear(); voucherStore.clear(); localStorage.removeItem('draft'); toast('Session cleared due to inactivity.'); if (B.page !== 'vendors') location = 'vendors.html'; else refresh() }
        else resetIdle();
      };
      dlg.querySelector('[data-stay]').onclick = () => closeIdle(false);
      dlg.querySelector('[data-reset]').onclick = () => closeIdle(true);
      dlg.addEventListener('cancel', e => { e.preventDefault(); closeIdle(false) });
      dlg.showModal();
      _idleCnt = setInterval(() => {
        sec--;
        const el = $('#idleSec', dlg); if (el) el.textContent = sec;
        if (sec <= 0) closeIdle(true);
      }, 1000);
    }, waitMs);
  };
  ['pointerdown', 'keydown', 'scroll'].forEach(ev => window.addEventListener(ev, resetIdle, { passive: true }));
  resetIdle();
}

/* ---- Shell: reusable header / sidebar / multi-column footer ---- */
const NAV = {
  customer: [['vendors.html', 'shop', 'Stalls & Menu'], ['tracking.html', 'geo-alt', 'Track Order']],
  vendor: [['dashboard', 'speedometer2', 'Dashboard'], ['orders', 'bell', 'Incoming Orders'], ['menu', 'egg-fried', 'Food Menu'], ['categories', 'tags', 'Categories'], ['vouchers', 'ticket-perforated', 'Vouchers'], ['reports', 'graph-up', 'Sales Reports'], ['profile', 'person-badge', 'Profile']],
  admin: [['dashboard', 'speedometer2', 'Dashboard'], ['users', 'people', 'Users'], ['vendors', 'shop', 'Vendors'], ['foods', 'egg-fried', 'Food Items'], ['categories', 'tags', 'Categories'], ['vouchers', 'ticket-perforated', 'Vouchers'], ['orders', 'receipt', 'Orders'], ['payments', 'credit-card', 'Payments'], ['reports', 'graph-up', 'Reports'], ['settings', 'gear', 'Settings']]
};

const brand = (t, href = `${ROOT}index.html`) => `<a class="brand" href="${href}"><img class="logo-img" src="${ROOT}assets/img/wmsu-logo.png" width="42" height="42" alt="WMSU seal"><div class="brand-text"><span class="brand-name">WMSU</span><small class="brand-sub">${t}</small></div></a>`;

function renderFooter(hoursText = '7:00 AM – 6:00 PM') {
  return `<footer class="site-footer no-print">
    <div class="container-xl">
      <div class="footer-grid">
        <div>
          <div class="d-flex align-items-center gap-2 mb-3">
            <img src="${ROOT}assets/img/wmsu-logo.png" width="38" height="38" alt="WMSU seal" loading="lazy" decoding="async">
            <div><strong class="text-white d-block" style="font-family:var(--font-display);font-size:1.1rem">WMSU Campus Canteen</strong><small class="opacity-75">Self-Service Food Kiosk</small></div>
          </div>
          <p class="small mb-2 opacity-85">Order fresh Filipino rice meals, burgers, snacks, and cold drinks across multiple campus stalls in a single checkout.</p>
          <span class="badge-accent">Dine-In · Take-Out · Cash &amp; GCash QR</span>
        </div>
        <div>
          <h3>Hours &amp; Location</h3>
          <ul class="footer-links small" role="list">
            <li><i class="bi bi-clock me-2" aria-hidden="true"></i>Mon – Sat: <span id="footerHours">${esc(hoursText)}</span></li>
            <li><i class="bi bi-geo-alt me-2" aria-hidden="true"></i>Normal Road, Baliwasan, Zamboanga City</li>
            <li><i class="bi bi-bag-check me-2" aria-hidden="true"></i>Counter pickup per stall</li>
          </ul>
        </div>
        <nav aria-label="Customer help">
          <h3>Quick Links</h3>
          <ul class="footer-links" role="list">
            <li><a href="vendors.html">Browse Campus Stalls</a></li>
            <li><a href="vendors.html#how-it-works">How Kiosk Ordering Works</a></li>
            <li><a href="tracking.html">Track My Order</a></li>
          </ul>
        </nav>
        <nav aria-label="Staff portals">
          <h3>For Stalls &amp; Staff</h3>
          <ul class="footer-links" role="list">
            <li><a href="${ROOT}vendor/login.html"><i class="bi bi-shop-window me-2" aria-hidden="true"></i>Vendor Stall Portal</a></li>
            <li><a href="${ROOT}admin/login.html"><i class="bi bi-shield-lock me-2" aria-hidden="true"></i>Canteen Admin Portal</a></li>
          </ul>
        </nav>
      </div>
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-3 small opacity-75">
        <span>© ${new Date().getFullYear()} Western Mindanao State University · Campus Canteen Kiosk</span>
        <span>Multi-stall checkout · Per-stall GCash QR &amp; Counter Cash</span>
      </div>
    </div>
  </footer>`;
}

let _shellMounted = false;
function shell() {
  if (_shellMounted) return;
  const host = $('#shell');
  if (!host) return;
  _shellMounted = true;
  const { role, page } = B, title = document.title.split(' |')[0];
  const th = $('#toasts'); if (th) { th.setAttribute('role', 'status'); th.setAttribute('aria-live', 'polite') }
  if (page === 'login') { host.innerHTML = '<main id="view" class="container"></main>'; return }
  if (role === 'customer') {
    const p = B.page;
    const activeHref = ['vendors', 'menu', 'food-details'].includes(p)
      ? 'vendors.html'
      : p === 'tracking'
        ? 'tracking.html'
        : '';
    const onCart = ['cart', 'checkout', 'payment'].includes(p);
    const cachedS = getCachedKiosk()?.settings;
    const initHours = cachedS ? `${fmtTime12(cachedS.open)} – ${fmtTime12(cachedS.close)}` : '7:00 AM – 6:00 PM';
    host.innerHTML = `
      <header class="topbar no-print">
        <a href="#page-title" class="skip-link visually-hidden">Skip to main content</a>
        <div class="container-xl d-flex flex-wrap align-items-center justify-content-between gap-2 gap-md-3">
          ${brand('Campus Canteen', 'vendors.html')}
          <nav aria-label="Primary" class="ms-md-auto">
            <ul class="topbar-nav" role="list">
              ${NAV.customer.map(n => `<li><a href="${n[0]}" ${n[0] === activeHref ? 'aria-current="page"' : ''}><i class="bi bi-${n[1]}" aria-hidden="true"></i><span>${n[2]}</span></a></li>`).join('')}
            </ul>
          </nav>
          <div class="d-flex align-items-center gap-2">
            <a class="btn ${onCart ? 'btn-wmsu' : 'btn-outline-wmsu'} cart-pill-btn" href="cart.html" aria-label="View shopping cart">
              <i class="bi bi-basket2-fill" aria-hidden="true"></i>
              <span>Cart</span>
              <span class="cart-count-badge" id="cartCount" aria-live="polite" hidden>0</span>
            </a>
          </div>
        </div>
      </header>
      <main id="view" class="container-xl py-4" aria-busy="true">${pageSkeleton(p)}</main>
      <div id="cartbar" class="cartbar no-print"></div>
      ${renderFooter(initHours)}`;
    updateCart();
    initKioskIdle();
    return;
  }
  const s = SES(); if (!s || s.role !== role) { location = 'login.html'; return }
  host.innerHTML = `<aside class="side no-print"><div class="side-header">${brand(role === 'admin' ? 'Admin Portal' : 'Vendor Portal')}</div><hr class="side-divider d-none d-lg-block"><nav class="side-nav" aria-label="Portal">${NAV[role].map(n => `<a class="${n[0] === page || (page.includes('food') && n[0] === 'menu') ? 'active' : ''}" href="${n[0]}.html"><i class="bi bi-${n[1]}" aria-hidden="true"></i> <span>${n[2]}</span></a>`).join('')}</nav></aside><div class="content"><div class="top2 no-print"><h5 class="mb-0 fw-bold">${title}</h5><div class="d-flex align-items-center gap-3"><span class="text-muted small d-none d-sm-inline"><i class="bi bi-person-circle text-wmsu me-1" aria-hidden="true"></i> ${esc(s.name)}</span><button class="btn btn-outline-wmsu btn-sm" data-act="logout"><i class="bi bi-box-arrow-right me-1" aria-hidden="true"></i> Logout</button></div></div><main id="view" class="p-4" aria-busy="true">${pageSkeleton(page)}</main></div>`
}

/* ---- Manual Scroll Restoration (prevents jump on refresh) ---- */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const SCROLL_KEY = 'wmsu_scroll_' + location.pathname + location.search;
const saveScrollPos = () => {
  try { sessionStorage.setItem(SCROLL_KEY, String(window.scrollY || 0)); } catch { }
};
window.addEventListener('pagehide', saveScrollPos);
window.addEventListener('beforeunload', saveScrollPos);

if (B.role) {
  shell();
}

async function boot(again) {
  if (!again) {
    shell();
    if (!$('#view')) return;
    if (STAFF && B.page !== 'login') { let u = null; try { u = await API.me() } catch { } if (!u || u.role !== B.role) { sessionStorage.removeItem('wmsu_session'); location = 'login.html'; return } }
  }
  const v = $('#view');
  v.classList.toggle('no-anim', !!again);
  if (!again) v.setAttribute('aria-busy', 'true');
  try {
    await PAGES[B.role][B.page](v);
    v.setAttribute('aria-busy', 'false');
    hydrateSmoothImages(v);
    if (!again && !location.hash) {
      let savedY = 0;
      try { savedY = parseInt(sessionStorage.getItem(SCROLL_KEY) || '0', 10) || 0; } catch { }
      requestAnimationFrame(() => {
        if (savedY > 0) window.scrollTo({ top: savedY, left: 0, behavior: 'instant' });
        if (!prefersReducedMotion()) document.documentElement.classList.add('smooth-scroll');
      });
    } else if (!prefersReducedMotion()) {
      requestAnimationFrame(() => document.documentElement.classList.add('smooth-scroll'));
    }
    if (!again && location.hash === '#page-title') {
      $('#page-title')?.focus({ preventScroll: true });
    }
  } catch (e) {
    v.setAttribute('aria-busy', 'false');
    v.innerHTML = empty('exclamation-triangle', `Couldn't load this page (${esc(e.message)}). Check your connection and try again.`, '<button type="button" class="btn btn-wmsu mt-2" onclick="refresh()"><i class="bi bi-arrow-clockwise" aria-hidden="true"></i> Retry</button>');
  }
}

if (typeof PAGES[B.role]?.[B.page] === 'function') {
  boot();
} else if (document.readyState !== 'complete') {
  window.addEventListener('DOMContentLoaded', () => boot(), { once: true });
} else {
  setTimeout(() => boot(), 0);
}

/* ---- Shared Staff Pages (Login, Categories, Food Form, Vouchers Manager) ---- */
function loginPage(role, v) {
  if (SES()?.role === role) { location = 'dashboard.html'; return }
  v.innerHTML = `<div class="login-card card p-4"><div class="text-center mb-3"><img class="logo-img lg" src="${ROOT}assets/img/wmsu-logo.png" alt="WMSU seal"><h1 class="h4 mt-3 fw-bold">${role === 'admin' ? 'Admin' : 'Vendor'} Login</h1></div><form id="lf" novalidate><div class="mb-3"><label class="form-label" for="loginEmail">Email</label><input id="loginEmail" type="email" name="u" class="form-control" autocomplete="username" required><div class="invalid-feedback">Enter your email address.</div></div><div class="mb-3"><label class="form-label" for="pwInput">Password</label><div class="pw-wrap"><input type="password" name="p" id="pwInput" class="form-control" minlength="8" autocomplete="current-password" required><button type="button" class="pw-toggle" id="pwToggle" aria-label="Show password" aria-pressed="false"><i class="bi bi-eye" aria-hidden="true"></i></button></div><div class="invalid-feedback">Password must be at least 8 characters.</div></div><button class="btn btn-wmsu btn-lg w-100">Sign in</button></form><p class="small text-muted text-center mt-3 mb-1">Use the account issued by the canteen administrator.</p><div class="text-center mt-2"><a class="small text-wmsu" href="${ROOT}index.html">&larr; Back to home</a></div></div>`;
  const pwI = $('#pwInput'), pwT = $('#pwToggle');
  pwT.onclick = () => { const show = pwI.type === 'password'; pwI.type = show ? 'text' : 'password'; pwT.setAttribute('aria-pressed', show); pwT.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); pwT.firstElementChild.className = 'bi bi-eye' + (show ? '-slash' : ''); pwI.focus() };
  onForm('#lf', async d => { const r = await API.login(role, d.u, d.p); if (!r) return; sessionStorage.setItem('wmsu_session', JSON.stringify({ role, ...r })); location = 'dashboard.html' })
}

async function catPage(v) {
  let cs = await API.list('categories'); if (B.role === 'vendor') cs = cs.filter(c => c.vendorId !== null);
  v.innerHTML = `<div class="d-flex justify-content-between align-items-center mb-4"><div><h4 class="fw-bold mb-1">Categories</h4><p class="text-muted small mb-0">Organize menu items by food classification.</p></div><button class="btn btn-wmsu" data-act="catEdit"><i class="bi bi-plus-lg" aria-hidden="true"></i> Add category</button></div>` + table([['Icon', c => c.icon], ['Name', c => esc(c.name)], ['', c => `<div class="d-flex gap-1 justify-content-end"><button class="btn btn-sm btn-light" data-act="catEdit" data-id="${c.id}" data-n="${esc(c.name)}" data-i="${c.icon}"><i class="bi bi-pencil" aria-hidden="true"></i> Edit</button> <button class="btn btn-sm btn-light text-danger" data-act="catDel" data-id="${c.id}"><i class="bi bi-trash" aria-hidden="true"></i> Delete</button></div>`]], cs);
}

acts.catEdit = async d => { const r = await modal(d.id ? 'Edit category' : 'Add category', `<label class="form-label">Name</label><input name="name" class="form-control mb-3" value="${d.n || ''}" required><label class="form-label">Emoji icon</label><input name="icon" class="form-control" value="${d.i || '🍽️'}" maxlength="4" required>`, 'Save'); if (r) { await API.save('categories', { id: d.id ? +d.id : undefined, ...r }); toast('Category saved'); refresh() } };
acts.catDel = async d => { if (await confirmBox('Delete this category?', 'Delete')) { await API.remove('categories', +d.id); toast('Category deleted'); refresh() } };

function foodForm(v, vendorId) {
  const id = +qs.get('id'); return Promise.all([API.list('categories'), API.list('foods')]).then(([cs, fs]) => {
    const f = id ? fs.find(x => x.id === id) : { emoji: '🍽️', available: true }; if (!f) return v.innerHTML = empty('search', 'Food item not found.');
    v.innerHTML = `<div class="mb-4"><h4 class="fw-bold mb-1">${id ? 'Edit' : 'Add'} Food Item</h4><p class="text-muted small mb-0">Configure food item details, price, stock, and photo.</p></div><form id="ff" class="card p-4" style="max-width:640px" novalidate><div class="mb-3"><label class="form-label">Name</label><input name="name" class="form-control" value="${esc(f.name)}" required><div class="invalid-feedback">Name is required.</div></div><div class="row"><div class="col-md-4 mb-3"><label class="form-label">Category</label><select name="catId" class="form-select" required>${cs.map(c => `<option value="${c.id}" ${c.id === f.catId ? 'selected' : ''}>${c.icon} ${esc(c.name)}</option>`).join('')}</select></div><div class="col-md-4 mb-3"><label class="form-label">Price (₱)</label><input type="number" name="price" min="1" step="0.5" class="form-control" value="${f.price || ''}" required><div class="invalid-feedback">Enter a price of ₱1 or more.</div></div><div class="col-md-4 mb-3"><label class="form-label">Daily Stock <span class="text-muted fw-normal">(opt.)</span></label><input type="number" name="stockQty" min="0" max="99999" class="form-control" placeholder="Unlimited" value="${f.stockQty == null ? '' : f.stockQty}"></div></div><div class="mb-3"><label class="form-label">Photo (JPG, PNG or WebP, max 2 MB, auto-converted to 4:3 WebP)</label>${f.imagePath ? `<div class="mb-2">${dishThumbHtml(f)}</div>` : ''}<input type="file" name="image" accept="image/jpeg,image/png,image/webp" class="form-control"></div><div class="mb-3"><label class="form-label">Description</label><textarea name="desc" class="form-control" rows="2" required>${esc(f.desc)}</textarea><div class="invalid-feedback">Add a short description.</div></div><div class="form-check form-switch mb-4"><input class="form-check-input" type="checkbox" name="available" id="fAvail" ${f.available ? 'checked' : ''}><label class="form-check-label fw-semibold" for="fAvail">Available for ordering</label></div><div class="d-flex gap-2"><button class="btn btn-wmsu px-4">Save item</button> <a href="${B.role === 'admin' ? 'foods' : 'menu'}.html" class="btn btn-light">Cancel</a></div></form>`;
    onForm('#ff', async d => { if (d.image && d.image.size > 2 * 1024 * 1024) return toast('Photo must be 2 MB or smaller.', 'danger'); const stk = d.stockQty === '' ? null : +d.stockQty; const r = await API.save('foods', { id: id || undefined, vendorId: id ? f.vendorId : vendorId, name: d.name, desc: d.desc, catId: +d.catId, price: +d.price, stockQty: stk, available: !!d.available }); if (d.image && d.image.size) await API.upload(id || r.id, d.image); toast('Food item saved', 'success'); setTimeout(() => location = (B.role === 'admin' ? 'foods' : 'menu') + '.html', 500) })
  })
}

/* ---- Shared Admin & Vendor Voucher Management Page ---- */
let _staffVouchersCache = [], _staffVendorsCache = [];

function randomVoucherCode(len = 8) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const b = new Uint8Array(len);
  crypto.getRandomValues(b);
  return Array.from(b, x => chars[x % chars.length]).join('');
}

function isVoucherExpired(v) {
  return !!(v.expiresAt && new Date(v.expiresAt).getTime() < Date.now());
}

function expiryChipHtml(v) {
  if (!v.expiresAt) return `<span class="vch-meta-chip"><i class="bi bi-infinity" aria-hidden="true"></i> No expiry</span>`;
  const diffMs = new Date(v.expiresAt).getTime() - Date.now();
  if (diffMs < 0) return `<span class="badge-status badge-danger">Expired</span>`;
  const days = Math.ceil(diffMs / 86400000);
  if (days <= 3) return `<span class="badge-status badge-pending"><i class="bi bi-clock" aria-hidden="true"></i> Expires in ${days}d</span>`;
  return `<span class="vch-meta-chip"><i class="bi bi-calendar-event" aria-hidden="true"></i> Expires in ${days} day${days === 1 ? '' : 's'}</span>`;
}

function toDatetimeLocal(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

async function openVoucherEditor(seed = null, isDuplicate = false) {
  const isVendor = B.role === 'vendor';
  const ownVid = isVendor ? SES()?.vendorId : null;
  const ownVendorName = isVendor ? (_staffVendorsCache.find(x => x.id === ownVid)?.name || 'My Stall') : '';

  const init = seed ? {
    id: isDuplicate ? null : seed.id,
    code: isDuplicate ? (seed.code.slice(0, 15) + 'COPY').slice(0, 20) : seed.code,
    description: seed.description || '',
    discountType: seed.discountType || 'percent',
    discountValue: seed.discountValue ?? 10,
    maxDiscount: seed.maxDiscount ?? '',
    minSpend: seed.minSpend ?? 0,
    scope: isVendor ? 'vendor' : (seed.scope || 'all'),
    vendorId: isVendor ? ownVid : (seed.vendorId || (_staffVendorsCache[0]?.id || '')),
    startsAt: toDatetimeLocal(seed.startsAt),
    expiresAt: toDatetimeLocal(seed.expiresAt),
    usageLimit: seed.usageLimit ?? '',
    perCustomerLimit: seed.perCustomerLimit ?? 1,
    perCustomerWindow: seed.perCustomerWindow || 'ever',
    isActive: isDuplicate ? true : !!seed.isActive
  } : {
    id: null,
    code: '',
    description: '',
    discountType: 'percent',
    discountValue: 10,
    maxDiscount: 30,
    minSpend: 50,
    scope: isVendor ? 'vendor' : 'all',
    vendorId: isVendor ? ownVid : (_staffVendorsCache[0]?.id || ''),
    startsAt: toDatetimeLocal(new Date().toISOString()),
    expiresAt: toDatetimeLocal(new Date(Date.now() + 30 * 86400000).toISOString()),
    usageLimit: '',
    perCustomerLimit: 1,
    perCustomerWindow: 'ever',
    isActive: true
  };

  const el = document.createElement('div');
  el.className = 'modal fade';
  el.innerHTML = `
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <form class="modal-content" novalidate>
        <div class="modal-header">
          <h5 class="modal-title fw-bold"><i class="bi bi-ticket-perforated text-wmsu me-1" aria-hidden="true"></i> ${init.id ? 'Edit Voucher' : isDuplicate ? 'Duplicate Voucher' : 'Create Voucher'}</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label" for="vfCode">Voucher Code (4–20 A–Z, 0–9) <span class="text-danger" aria-hidden="true">*</span></label>
              <div class="d-flex gap-2">
                <input id="vfCode" name="code" class="form-control voucher-input" value="${esc(init.code)}" minlength="4" maxlength="20" pattern="[A-Z0-9]{4,20}" autocorrect="off" autocapitalize="characters" spellcheck="false" placeholder="e.g. WELCOME10" required>
                <button type="button" class="btn btn-light flex-shrink-0" id="vfGenBtn"><i class="bi bi-shuffle" aria-hidden="true"></i> Random</button>
              </div>
              <div class="form-text">Uppercase letters and digits only, 4–20 characters.</div>
            </div>
            <div class="col-md-6">
              <label class="form-label" for="vfDesc">Description</label>
              <input id="vfDesc" name="description" class="form-control" maxlength="255" value="${esc(init.description)}" placeholder="e.g. 10% off campus meals">
            </div>

            <div class="col-sm-4">
              <label class="form-label" for="vfType">Discount Type</label>
              <select id="vfType" name="discount_type" class="form-select">
                <option value="percent" ${init.discountType === 'percent' ? 'selected' : ''}>Percentage (%)</option>
                <option value="fixed" ${init.discountType === 'fixed' ? 'selected' : ''}>Fixed Peso (₱)</option>
              </select>
            </div>
            <div class="col-sm-4">
              <label class="form-label" for="vfVal">Discount Value <span class="text-danger" aria-hidden="true">*</span></label>
              <input id="vfVal" type="number" name="discount_value" class="form-control" min="0.01" max="${init.discountType === 'percent' ? '100' : '50000'}" step="0.01" value="${esc(init.discountValue)}" required>
            </div>
            <div class="col-sm-4" id="vfCapWrap">
              <label class="form-label" for="vfCap">Max Cap (₱) <span class="text-muted fw-normal">(opt.)</span></label>
              <input id="vfCap" type="number" name="max_discount" class="form-control" min="1" step="0.01" value="${esc(init.maxDiscount)}" placeholder="No cap" ${init.discountType === 'fixed' ? 'disabled' : ''}>
            </div>

            <div class="col-sm-4">
              <label class="form-label" for="vfMin">Minimum Spend (₱)</label>
              <input id="vfMin" type="number" name="min_spend" class="form-control" min="0" step="0.01" value="${esc(init.minSpend)}">
            </div>
            ${isVendor ? `
              <div class="col-sm-8">
                <label class="form-label">Voucher Scope</label>
                <input class="form-control bg-light" value="Stall only — ${esc(cleanStallName(ownVendorName))}" disabled>
              </div>
            ` : `
              <div class="col-sm-4">
                <label class="form-label" for="vfScope">Scope</label>
                <select id="vfScope" name="scope" class="form-select">
                  <option value="all" ${init.scope === 'all' ? 'selected' : ''}>All Campus Stalls</option>
                  <option value="vendor" ${init.scope === 'vendor' ? 'selected' : ''}>Single Stall Only</option>
                </select>
              </div>
              <div class="col-sm-4" id="vfVendorWrap">
                <label class="form-label" for="vfVendor">Target Stall</label>
                <select id="vfVendor" name="vendor_id" class="form-select" ${init.scope === 'all' ? 'disabled' : ''}>
                  ${_staffVendorsCache.map(vd => `<option value="${vd.id}" ${+init.vendorId === vd.id ? 'selected' : ''}>${esc(cleanStallName(vd.name))}</option>`).join('')}
                </select>
              </div>
            `}

            <div class="col-sm-6">
              <label class="form-label" for="vfStart">Starts At <span class="text-muted fw-normal">(optional)</span></label>
              <input id="vfStart" type="datetime-local" name="starts_at" class="form-control" value="${esc(init.startsAt)}">
            </div>
            <div class="col-sm-6">
              <label class="form-label" for="vfExp">Expires At <span class="text-muted fw-normal">(optional)</span></label>
              <input id="vfExp" type="datetime-local" name="expires_at" class="form-control" value="${esc(init.expiresAt)}">
            </div>

            <div class="col-sm-4">
              <label class="form-label" for="vfLimit">Total Usage Limit <span class="text-muted fw-normal">(opt.)</span></label>
              <input id="vfLimit" type="number" name="usage_limit" class="form-control" min="1" step="1" value="${esc(init.usageLimit)}" placeholder="Unlimited">
            </div>
            <div class="col-sm-4">
              <label class="form-label" for="vfPerCust">Per-Customer Limit</label>
              <input id="vfPerCust" type="number" name="per_customer_limit" class="form-control" min="1" max="100" step="1" value="${esc(init.perCustomerLimit)}" required>
            </div>
            <div class="col-sm-4">
              <label class="form-label" for="vfWindow">Customer Window</label>
              <select id="vfWindow" name="per_customer_window" class="form-select">
                <option value="ever" ${init.perCustomerWindow === 'ever' ? 'selected' : ''}>Total per customer</option>
                <option value="daily" ${init.perCustomerWindow === 'daily' ? 'selected' : ''}>Per customer per day</option>
              </select>
            </div>
          </div>
          <div class="form-check form-switch mt-3">
            <input class="form-check-input" type="checkbox" id="vfActive" name="is_active" ${init.isActive ? 'checked' : ''}>
            <label class="form-check-label fw-semibold" for="vfActive">Voucher is active and redeemable</label>
          </div>
          <div id="vfErr" class="alert alert-danger small mt-3 mb-0 d-none" role="alert"></div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-light" data-bs-dismiss="modal">Cancel</button>
          <button type="submit" class="btn btn-wmsu px-4" id="vfSaveBtn">${init.id ? 'Save Changes' : 'Create Voucher'}</button>
        </div>
      </form>
    </div>`;

  document.body.append(el);
  const m = new bootstrap.Modal(el);
  const codeInp = $('#vfCode', el), typeSel = $('#vfType', el), valInp = $('#vfVal', el), capInp = $('#vfCap', el), scopeSel = $('#vfScope', el), venSel = $('#vfVendor', el), errBox = $('#vfErr', el);

  codeInp.oninput = () => {
    const c = codeInp.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 20);
    if (codeInp.value !== c) codeInp.value = c;
  };
  $('#vfGenBtn', el).onclick = () => { codeInp.value = randomVoucherCode(8); codeInp.focus() };
  typeSel.onchange = () => {
    const isPct = typeSel.value === 'percent';
    valInp.max = isPct ? '100' : '50000';
    capInp.disabled = !isPct;
    if (!isPct) capInp.value = '';
  };
  if (scopeSel && venSel) {
    scopeSel.onchange = () => { venSel.disabled = scopeSel.value !== 'vendor' };
  }

  el.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    errBox.classList.add('d-none');
    const code = codeInp.value.trim().toUpperCase();
    if (!/^[A-Z0-9]{4,20}$/.test(code)) {
      errBox.textContent = 'Voucher code must be 4–20 uppercase letters or numbers (A–Z, 0–9).';
      errBox.classList.remove('d-none');
      codeInp.focus();
      return;
    }
    const dtype = typeSel.value;
    const dval = parseFloat(valInp.value);
    if (!Number.isFinite(dval) || dval <= 0 || (dtype === 'percent' && dval > 100)) {
      errBox.textContent = dtype === 'percent' ? 'Percent discount must be between 0.01% and 100%.' : 'Fixed discount must be greater than ₱0.';
      errBox.classList.remove('d-none');
      valInp.focus();
      return;
    }
    const sAt = $('#vfStart', el).value;
    const eAt = $('#vfExp', el).value;
    if (sAt && eAt && new Date(eAt) <= new Date(sAt)) {
      errBox.textContent = 'Expiry date must be later than the start date.';
      errBox.classList.remove('d-none');
      $('#vfExp', el).focus();
      return;
    }

    const payload = {
      id: init.id || undefined,
      code,
      description: $('#vfDesc', el).value.trim(),
      discount_type: dtype,
      discount_value: dval,
      max_discount: dtype === 'percent' && capInp.value !== '' ? parseFloat(capInp.value) : null,
      min_spend: $('#vfMin', el).value !== '' ? parseFloat($('#vfMin', el).value) : 0,
      scope: isVendor ? 'vendor' : scopeSel.value,
      vendor_id: isVendor ? ownVid : (scopeSel.value === 'vendor' ? +venSel.value : null),
      starts_at: sAt || null,
      expires_at: eAt || null,
      usage_limit: $('#vfLimit', el).value !== '' ? parseInt($('#vfLimit', el).value, 10) : null,
      per_customer_limit: parseInt($('#vfPerCust', el).value || '1', 10),
      per_customer_window: $('#vfWindow', el).value,
      is_active: $('#vfActive', el).checked ? 1 : 0
    };

    const btn = $('#vfSaveBtn', el);
    btn.disabled = true;
    try {
      await API.save('vouchers', payload);
      m.hide();
      toast(init.id ? 'Voucher updated' : 'Voucher created', 'success');
      refresh();
    } catch (err) {
      errBox.textContent = err.message;
      errBox.classList.remove('d-none');
      btn.disabled = false;
    }
  };

  el.addEventListener('hidden.bs.modal', () => el.remove());
  m.show();
}

async function openRedemptionsModal(id) {
  const data = await API.voucherRedemptions(id);
  const v = data.voucher;
  const list = data.redemptions || [];
  const el = document.createElement('div');
  el.className = 'modal fade';
  el.innerHTML = `
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title fw-bold"><i class="bi bi-journal-check text-wmsu me-1" aria-hidden="true"></i> Redemptions · <code>${esc(v.code)}</code></h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <div class="row g-3 mb-3">
            <div class="col-sm-6">
              <div class="card bg-light p-3 border">
                <small class="text-muted">Redemptions Used</small>
                <strong class="fs-4">${v.used_count}${v.usage_limit != null ? ` / ${v.usage_limit}` : ' (Unlimited)'}</strong>
              </div>
            </div>
            <div class="col-sm-6">
              <div class="card bg-light p-3 border">
                <small class="text-muted">Total Discount Given</small>
                <strong class="fs-4 text-discount">${peso(data.total_discount_given)}</strong>
              </div>
            </div>
          </div>
          ${list.length ? `
            <div class="table-responsive border rounded">
              <table class="table table-sm table-hover mb-0">
                <thead><tr><th scope="col">Order</th><th scope="col">Customer</th><th scope="col">Date</th><th scope="col" class="text-end">Discount Given</th></tr></thead>
                <tbody>
                  ${list.map(r => `
                    <tr>
                      <td><b>#${esc(r.order_no || r.order_id)}</b>${r.order_code ? ` <small class="text-muted">(${esc(r.order_code)})</small>` : ''}</td>
                      <td>${esc(r.customer_name || '-')}</td>
                      <td><small class="text-muted">${fmt(when(r.created_at))}</small></td>
                      <td class="text-end text-discount">-${peso(r.discount_amount)}</td>
                    </tr>`).join('')}
                </tbody>
              </table>
            </div>
          ` : empty('ticket-perforated', 'No redemptions recorded for this voucher yet.')}
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-wmsu px-4" data-bs-dismiss="modal">Close</button>
        </div>
      </div>
    </div>`;
  document.body.append(el);
  const m = new bootstrap.Modal(el);
  el.addEventListener('hidden.bs.modal', () => el.remove());
  m.show();
}

async function staffVouchersPage(v) {
  const isVendor = B.role === 'vendor';
  const [vouchers, vendors] = await Promise.all([API.list('vouchers'), API.list('vendors')]);
  _staffVouchersCache = vouchers;
  _staffVendorsCache = vendors.filter(x => x.status === 'active');

  let tab = 'active', qStr = '';

  v.innerHTML = `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h4 class="fw-bold mb-1">${isVendor ? 'Stall Vouchers' : 'Campus Vouchers'}</h4>
        <p class="text-muted small mb-0">${isVendor ? 'Create and manage discount codes exclusively for your stall.' : 'Create campus-wide or stall-specific promo codes and monitor redemptions.'}</p>
      </div>
      <button type="button" class="btn btn-wmsu" data-act="vchCreate"><i class="bi bi-plus-lg" aria-hidden="true"></i> Create Voucher</button>
    </div>

    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
      <div class="pills" id="vchTabs"></div>
      <div class="search-box" style="max-width:340px">
        <label for="vchSearch" class="visually-hidden">Search vouchers</label>
        <i class="bi bi-search search-ico" aria-hidden="true"></i>
        <input id="vchSearch" type="search" class="search-input" placeholder="Search code or description…" autocomplete="off">
      </div>
    </div>
    <div id="vchTableHost"></div>`;

  const renderList = () => {
    const activeValid = x => x.isActive && !isVoucherExpired(x);
    const counts = {
      active: vouchers.filter(activeValid).length,
      archived: vouchers.filter(x => !activeValid(x)).length,
      all: vouchers.length
    };
    $('#vchTabs').innerHTML = [
      ['active', `Active (${counts.active})`],
      ['archived', `Inactive / Expired (${counts.archived})`],
      ['all', `All (${counts.all})`]
    ].map(([k, lbl]) => `<button type="button" class="pill ${tab === k ? 'active' : ''}" aria-pressed="${tab === k}" data-vtab="${k}">${lbl}</button>`).join('');

    $('#vchTabs').querySelectorAll('[data-vtab]').forEach(btn => {
      btn.onclick = () => { tab = btn.dataset.vtab; renderList() };
    });

    const filtered = vouchers.filter(x => {
      if (tab === 'active' && !activeValid(x)) return false;
      if (tab === 'archived' && activeValid(x)) return false;
      if (qStr && !x.code.toLowerCase().includes(qStr) && !x.description.toLowerCase().includes(qStr) && !x.vendorName.toLowerCase().includes(qStr)) return false;
      return true;
    });

    $('#vchTableHost').innerHTML = table([
      ['Code & Description', x => `
        <div class="d-flex align-items-center gap-1">
          <code class="fs-6 fw-bold text-wmsu">${esc(x.code)}</code>
          <button type="button" class="btn btn-sm btn-light py-0 px-2" data-act="copy" data-v="${esc(x.code)}" aria-label="Copy code ${esc(x.code)}"><i class="bi bi-clipboard" aria-hidden="true"></i></button>
        </div>
        <small class="text-muted d-block">${esc(x.description || 'No description')}</small>`],
      ['Discount', x => `
        <div class="fw-bold">${x.discountType === 'percent' ? `${x.discountValue}% off${x.maxDiscount != null ? ` (max ${peso(x.maxDiscount)})` : ''}` : `${peso(x.discountValue)} off`}</div>
        <small class="text-muted">${x.minSpend > 0 ? `Min ${peso(x.minSpend)}` : 'No min spend'} · ${x.perCustomerLimit}/${x.perCustomerWindow === 'daily' ? 'cust/day' : 'cust'}</small>`],
      ['Scope', x => x.scope === 'all'
        ? `<span class="badge-status badge-wmsu">All stalls</span>`
        : `<span class="vch-meta-chip"><i class="bi bi-shop text-wmsu" aria-hidden="true"></i> ${esc(x.vendorName || 'Stall #' + x.vendorId)}</span>`],
      ['Uses', x => `
        <div><span class="vch-meta-chip"><i class="bi bi-people" aria-hidden="true"></i> ${x.usedCount} / ${x.usageLimit != null ? x.usageLimit : '∞'}</span></div>
        ${x.totalDiscountGiven > 0 ? `<small class="text-discount d-block mt-1">Given: ${peso(x.totalDiscountGiven)}</small>` : ''}`],
      ['Expiry', x => expiryChipHtml(x)],
      ['Status', x => {
        const exp = isVoucherExpired(x);
        return `<div class="d-flex align-items-center gap-2">
          <div class="form-check form-switch m-0">
            <input class="form-check-input" type="checkbox" data-act="vchToggle" data-id="${x.id}" aria-label="Toggle active state for ${esc(x.code)}" ${x.isActive ? 'checked' : ''}>
          </div>
          ${exp ? badge('expired') : badge(x.isActive ? 'active' : 'inactive')}
        </div>`;
      }],
      ['Actions', x => `<div class="d-flex flex-wrap gap-1 justify-content-end">
        <button type="button" class="btn btn-sm btn-light" data-act="vchRedeem" data-id="${x.id}"><i class="bi bi-list-check" aria-hidden="true"></i> Uses (${x.usedCount})</button>
        <button type="button" class="btn btn-sm btn-light" data-act="vchEdit" data-id="${x.id}" aria-label="Edit ${esc(x.code)}"><i class="bi bi-pencil" aria-hidden="true"></i></button>
        <button type="button" class="btn btn-sm btn-light" data-act="vchDup" data-id="${x.id}" aria-label="Duplicate ${esc(x.code)}"><i class="bi bi-files" aria-hidden="true"></i></button>
        <button type="button" class="btn btn-sm btn-light text-danger" data-act="vchDel" data-id="${x.id}" data-code="${esc(x.code)}" aria-label="Delete ${esc(x.code)}"><i class="bi bi-trash" aria-hidden="true"></i></button>
      </div>`]
    ], filtered, tab === 'active' ? 'No active non-expired vouchers match your filter.' : 'No vouchers found.');
  };

  $('#vchSearch').oninput = e => { qStr = e.target.value.trim().toLowerCase(); renderList() };
  renderList();
}

acts.vchCreate = () => openVoucherEditor(null, false);
acts.vchEdit = d => { const f = _staffVouchersCache.find(x => x.id === +d.id); if (f) openVoucherEditor(f, false) };
acts.vchDup = d => { const f = _staffVouchersCache.find(x => x.id === +d.id); if (f) openVoucherEditor(f, true) };
acts.vchRedeem = d => openRedemptionsModal(+d.id);
acts.vchToggle = async (d, el) => {
  await API.save('vouchers', { id: +d.id, is_active: el.checked ? 1 : 0 });
  toast(el.checked ? 'Voucher activated' : 'Voucher deactivated', 'success');
  refresh();
};
acts.vchDel = async d => {
  if (await confirmBox(`Delete voucher <b>${esc(d.code)}</b>? Any past orders will keep their recorded discount amounts.`, 'Delete Voucher')) {
    await API.remove('vouchers', +d.id);
    toast('Voucher deleted');
    refresh();
  }
};
