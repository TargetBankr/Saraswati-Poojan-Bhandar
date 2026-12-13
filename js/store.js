let db = Store.db();
let cart = Store.get('spb_cart', {});
let buyNow = null;               // "Abhi khareedein" wala alag cart
let filter = { cat: 'all', q: '', fest: false };
let geo = '';                    // "lat,lng", sirf is order ke liye
const DUKAAN_SHEHAR = [29.1492, 75.7217];   // Hisar shehar ka beech
const mapLink = g => `https://maps.google.com/?q=${g}`;
const kmFromHisar = (lat, lng) => Math.hypot(lat - DUKAAN_SHEHAR[0], (lng - DUKAAN_SHEHAR[1]) * 0.874) * 111.2;

function locate(btn) {
  const say = m => { const el = $('#geoMsg'); if (el) el.textContent = m; };
  if (!navigator.geolocation) return say('Is phone mein location nahi mil sakti. Pata likh dein.');
  btn.disabled = true; say('Location dhoondh rahe hain…');
  navigator.geolocation.getCurrentPosition(p => {
    btn.disabled = false;
    const { latitude: lat, longitude: lng, accuracy } = p.coords;
    geo = `${lat.toFixed(6)},${lng.toFixed(6)}`;
    btn.textContent = 'Location dobara lein';
    const far = kmFromHisar(lat, lng) > 15;
    const rough = accuracy > 100 ? ` Andaaza lagbhag ${Math.round(accuracy)} meter ka hai, pata poora likhein.` : '';
    $('#geoMsg').innerHTML = (far ? 'Yeh jagah Hisar se door lag rahi hai. Delivery sirf Hisar mein hai.' : 'Location jud gayi.' + esc(rough)) +
      ` <a href="${esc(mapLink(geo))}" target="_blank" rel="noopener">Map par dekhein</a>`;
  }, x => {
    btn.disabled = false;
    say(x.code === 1 ? 'Location ki permission band hai. Phone settings se chalu karein, ya sirf pata likh dein.' : 'Location nahi mili. GPS chalu karke dobara try karein.');
  }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
}

const activeCart = () => buyNow || cart;
const saveCart = () => { if (!buyNow) Store.set('spb_cart', cart); badge(); };

function badge() {
  const n = SPB.quote(db, cart, 'pickup').lines.reduce((s, l) => s + l.qty, 0);
  $('#count').textContent = n; $('#count').hidden = !n;
}

function card(p) {
  const ok = SPB.inStock(db, p), q = cart[p.id] || 0;
  const inside = p.items ? p.items.map(id => db.products.find(x => x.id === id)?.hi).filter(Boolean) : null;
  return `<article class="item${ok ? '' : ' out'}">
    <div class="pic">${picture(p)}</div>
    <h3>${esc(p.hi)}</h3>
    <p class="en">${esc(p.en)}</p>
    ${inside ? `<details><summary>${inside.length} cheezein</summary><p>${esc(inside.join(', '))}</p></details>` : `<p class="unit">${esc(p.unit)}</p>`}
    <p class="price">${rs(p.price)}</p>
    ${!ok ? '<p class="gone">Abhi khatam hai</p>' : `
    ${q ? `<div class="qty"><button data-dec="${esc(p.id)}" aria-label="Kam karein">−</button><span>${q} cart mein</span><button data-inc="${esc(p.id)}" aria-label="Badhayein">+</button></div>`
        : `<button class="btn line" data-inc="${esc(p.id)}">Cart mein jodein</button>`}
    <button class="btn red" data-buy="${esc(p.id)}">Abhi khareedein</button>`}
  </article>`;
}

function render() {
  const s = db.settings;
  const fest = SPB.festivals.find(f => f.id === s.festival && f.id !== 'none');
  const festItems = fest ? db.products.filter(p => p.tags?.includes(fest.id)) : [];
  if (!festItems.length) filter.fest = false;
  $('#fest').hidden = !festItems.length || !!filter.q;
  if (festItems.length) $('#fest').innerHTML = `<div><h2>${esc(fest.name)}</h2><p>${esc(fest.line)}</p></div>
    <button class="btn blue" data-fest>${filter.fest ? 'Sab dikhayein' : 'Samaan dekhein'}</button>`;

  $('#cats').innerHTML = [{ id: 'all', hi: 'सब', icon: 'thali', color: '#c99a2e' }, ...db.categories]
    .map(c => `<button data-cat="${esc(c.id)}" aria-pressed="${filter.cat === c.id && !filter.fest}">${art(c.icon, c.color)}<span>${esc(c.hi)}</span></button>`).join('');

  const q = filter.q.trim().toLowerCase();
  const match = p => !q || `${p.hi} ${p.en}`.toLowerCase().includes(q);
  const kits = db.kits.filter(match);
  $('#kitsec').hidden = !kits.length || filter.cat !== 'all' || filter.fest;
  $('#kits').innerHTML = kits.map(card).join('');
  $('#hero').hidden = !!q;

  const list = db.products.filter(p => match(p) && (filter.fest ? festItems.includes(p) : q || filter.cat === 'all' || p.cat === filter.cat));
  const cat = db.categories.find(c => c.id === filter.cat);
  $('#listTitle').textContent = q ? `"${filter.q.trim()}" ke nateeje` : filter.fest ? fest.name : cat ? cat.hi : 'सारा सामान';
  $('#grid').innerHTML = list.map(card).join('') || `<p class="empty">Yahan kuch nahi mila. <a href="${esc(wa(s.phone, `Namaste, kya aapke paas yeh milega: ${filter.q || ''}`))}" target="_blank" rel="noopener">WhatsApp par poochhein</a></p>`;
  badge();
}

function renderShop() {
  const s = db.settings;
  const hm = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Kolkata' }).format(new Date());
  const open = hm >= s.open && hm < s.close;
  const t = v => { const [h, m] = v.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`; };
  $('#status').textContent = open ? 'Dukaan khuli hai' : `Band hai, ${t(s.open)} par khulegi`;
  $('#status').classList.toggle('shut', !open);
  $('#delivLine').textContent = `Sirf Hisar mein delivery. ${rs(s.freeAbove)} se upar free, warna ${rs(s.deliveryFee)}. Dukaan se bhi le sakte hain.`;
  $('#addr').textContent = s.address;
  $('#hours').textContent = `Roz ${t(s.open)} se ${t(s.close)} tak. Phone: ${s.phone}`;
  $('#call').href = `tel:+91${s.phone}`;
  $('#map').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('सरस्वती पूजन भंडार ' + s.address)}`;
  $('#waDock').href = wa(s.phone, 'Namaste, mujhe pooja samaan ke baare mein poochhna hai.');
  $('#notice').textContent = s.notice; $('#notice').hidden = !s.notice;
}

/* ---------- Sheet (phone ke back button se band hota hai) ---------- */
let view = null;
function openSheet(name) {
  if (!view) history.pushState({ sheet: 1 }, '');
  view = name; $('#sheet').hidden = false; document.body.classList.add('locked');
  VIEWS[name](); $('.panel').scrollTop = 0; $('#close').focus();
}
function hideSheet() {
  view = null; buyNow = null; $('#sheet').hidden = true; document.body.classList.remove('locked'); render();
}
addEventListener('popstate', () => { if (view) hideSheet(); });
const closeSheet = () => history.back();
const fill = (title, html) => { $('#sheetTitle').textContent = title; $('#sheetBody').innerHTML = html; };

const orderText = o => [
  `*Naya order ${o.id}*`, ...o.lines.map(l => `${l.qty} × ${l.hi} (${l.en}) = ${rs(l.qty * l.price)}`),
  o.fee ? `Delivery: ${rs(o.fee)}` : '', `*Total: ${rs(o.total)}*`,
  `Payment: ${o.pay === 'online' ? 'Online ho gaya, ID ' + o.paymentId : 'Cash'}`,
  o.mode === 'pickup' ? 'Dukaan se le jaunga/jaungi' : `Delivery: ${o.address}, Hisar ${o.pincode}`,
  o.geo ? `Location: ${mapLink(o.geo)}` : '',
  `Naam: ${o.name}`, `Phone: ${o.phone}`, o.note ? `Note: ${o.note}` : '',
].filter(Boolean).join('\n');

const VIEWS = {
  cart() {
    const q = SPB.quote(db, cart, 'delivery');
    if (!q.lines.length) return fill('Aapka cart', '<p class="empty">Cart khaali hai. Samaan jodein, ya pandit ji ki parchi bhejein.</p><button class="btn blue" data-close>Samaan dekhein</button>');
    const left = db.settings.freeAbove - q.subtotal;
    fill('Aapka cart', q.lines.map(l => `<div class="line-item"><div><b>${esc(l.hi)}</b><small>${rs(l.price)} × ${l.qty}</small></div>
      <div class="qty"><button data-dec="${esc(l.id)}" aria-label="Kam karein">−</button><span>${l.qty}</span><button data-inc="${esc(l.id)}" aria-label="Badhayein">+</button></div>
      <b>${rs(l.price * l.qty)}</b></div>`).join('') +
      `<p class="hint">${left > 0 ? `${rs(left)} ka aur samaan jodein, delivery free ho jayegi.` : 'Delivery free hai.'}</p>
      <button class="btn red big" data-open="checkout">Order karein, ${rs(q.total)}</button>`);
  },

  checkout() {
    const me = Store.get('spb_me', {});
    const online = SPB_CONFIG.razorpayKeyId;
    geo = '';
    fill('Order poora karein', `<form id="order" novalidate>
      <fieldset class="seg"><legend>Samaan kaise lenge?</legend>
        <label><input type="radio" name="mode" value="delivery" checked><span>Ghar par delivery</span></label>
        <label><input type="radio" name="mode" value="pickup"><span>Dukaan se lunga</span></label>
      </fieldset>
      <label>Naam<input name="name" required autocomplete="name" value="${esc(me.name)}"></label>
      <label>Mobile number<input name="phone" required inputmode="numeric" maxlength="10" autocomplete="tel-national" value="${esc(me.phone)}"></label>
      <div id="addrBox">
        <button type="button" class="btn line big" data-gps>Meri location jodein (GPS)</button>
        <p class="hint" id="geoMsg" role="status">Zaroori nahi, par ghar dhoondhne mein aasani hogi.</p>
        <label>Pata (ghar, gali, mohalla)<textarea name="address" rows="2" autocomplete="street-address">${esc(me.address)}</textarea></label>
        <label>Hisar pincode<input name="pincode" inputmode="numeric" maxlength="6" autocomplete="postal-code" value="${esc(me.pincode || '125001')}"></label>
      </div>
      <label>Note (zaroorat ho to)<input name="note" placeholder="Jaise: shaam 5 baje ke baad"></label>
      <fieldset class="seg"><legend>Payment</legend>
        <label><input type="radio" name="pay" value="cod" checked><span>Cash on delivery</span></label>
        <label><input type="radio" name="pay" value="online"${online ? '' : ' disabled'}><span>Online${online ? '' : ' (jald aa raha hai)'}</span></label>
      </fieldset>
      <div id="bill"></div>
      <p class="err" id="err" role="alert"></p>
      <button class="btn red big" id="place">Order pakka karein</button>
    </form>`);
    bill();
  },

  parchi() {
    fill('Parchi bhejein', `<p>Pandit ji ki list ki photo bhejein. Dukaan se rate aur total WhatsApp par aayega.</p>
      <label class="file">Parchi ki photo chunein<input type="file" id="parchiFile" accept="image/*"></label>
      <img id="parchiPrev" alt="" hidden>
      <form id="parchiForm" novalidate>
        <label>Naam<input name="name" required></label>
        <label>Mobile number<input name="phone" required inputmode="numeric" maxlength="10"></label>
        <p class="err" id="err" role="alert"></p>
        <button class="btn blue big">WhatsApp par bhejein</button>
      </form>`);
  },

  myorders() {
    const ids = Store.get('spb_mine', []);
    const mine = db.orders.filter(o => ids.includes(o.id)).reverse();
    fill('Mere order', mine.map(o => `<div class="order"><b>${esc(o.id)}, ${rs(o.total)}</b>
      <small>${esc(new Date(o.at).toLocaleString('en-IN'))}, ${esc(o.status)}</small>
      <p>${o.lines.map(l => `${l.qty} × ${esc(l.hi)}`).join(', ')}</p>
      <button class="btn line" data-again="${esc(o.id)}">Phir se mangwayein</button></div>`).join('') || '<p class="empty">Abhi tak koi order nahi.</p>');
  },
};

function bill() {
  const f = $('#order'); if (!f) return;
  const mode = f.mode.value;
  $('#addrBox').hidden = mode === 'pickup';
  const q = SPB.quote(db, activeCart(), mode);
  $('#bill').innerHTML = q.lines.map(l => `<p><span>${l.qty} × ${esc(l.hi)}</span><span>${rs(l.qty * l.price)}</span></p>`).join('') +
    `<p><span>Delivery</span><span>${q.fee ? rs(q.fee) : 'Free'}</span></p><p class="total"><span>Total</span><span>${rs(q.total)}</span></p>`;
}

function finish(order) {
  db = Store.db();
  db.orders.push(order);
  if (!Store.save(db)) return;
  Store.set('spb_mine', [...Store.get('spb_mine', []), order.id]);
  Store.set('spb_me', { name: order.name, phone: order.phone, address: order.address, pincode: order.pincode });
  if (!buyNow) { cart = {}; Store.set('spb_cart', cart); }
  buyNow = null; badge(); view = 'done';
  fill('Order taiyaar hai', `<p class="ok">Order number <b>${esc(order.id)}</b>, total ${rs(order.total)}</p>
    <p><b>Aakhri kaam:</b> neeche wala button dabayein, tabhi order dukaan tak pahunchega.</p>
    <a class="btn green big" target="_blank" rel="noopener" href="${esc(wa(db.settings.phone, orderText(order)))}">WhatsApp par order bhejein</a>
    <button class="btn line big" data-close>Aur samaan dekhein</button>`);
  $('.panel').scrollTop = 0;
}

async function payOnline(order, cartNow) {
  const post = (fn, body) => fetch('/.netlify/functions/' + fn, { method: 'POST', body: JSON.stringify(body) }).then(async r => {
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Payment fail'); return j;
  });
  const made = await post('create-order', { cart: cartNow, mode: order.mode, total: order.total });
  if (!window.Razorpay) await new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = ok; s.onerror = no; document.head.append(s);
  });
  return new Promise((ok, no) => new Razorpay({
    key: SPB_CONFIG.razorpayKeyId, order_id: made.orderId, amount: made.amount, currency: 'INR',
    name: 'सरस्वती पूजन भंडार', prefill: { name: order.name, contact: order.phone },
    handler: res => post('verify-payment', res).then(() => ok(res.razorpay_payment_id), no),
    modal: { ondismiss: () => no(new Error('Payment band kar diya')) },
  }).open());
}

const validPhone = v => /^[6-9]\d{9}$/.test(v);

document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f));
  for (const k in d) if (typeof d[k] === 'string') d[k] = d[k].trim();
  const err = m => { $('#err').textContent = m; };

  if (f.id === 'parchiForm') {
    const file = $('#parchiFile').files[0];
    if (!file) return err('Pehle parchi ki photo chunein.');
    if (!d.name || !validPhone(d.phone)) return err('Naam aur 10 ank ka mobile number likhein.');
    const text = `Namaste, meri pooja list bhej raha hoon. Rate bata dijiye.\nNaam: ${d.name}\nPhone: ${d.phone}`;
    const record = async () => {
      let img; try { img = await shrink(file, 900); } catch { return; }
      db = Store.db(); db.parchis.push({ id: 'P' + Date.now().toString(36).toUpperCase(), at: Date.now(), name: d.name, phone: d.phone, img, done: false }); Store.save(db);
    };
    // share() ko click ke turant baad bulana zaroori hai, isliye pehle share, phir save
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], text: `${text}\nDukaan: ${db.settings.phone}` }); await record(); toast('Parchi bhej di'); }
      catch (x) { if (x.name !== 'AbortError') err('Share nahi hua. WhatsApp khol kar photo lagayein.'); }
    } else {
      window.open(wa(db.settings.phone, text + '\n(Photo saath mein laga raha hoon)'), '_blank', 'noopener');
      await record(); err('WhatsApp khul gaya hai. Wahan parchi ki photo zaroor lagayein.');
    }
    return;
  }

  if (f.id === 'order') {
    db = Store.db();
    const cartNow = { ...activeCart() };
    const q = SPB.quote(db, cartNow, d.mode);
    if (!q.lines.length) return err('Cart khaali hai.');
    if (!d.name) return err('Apna naam likhein.');
    if (!validPhone(d.phone)) return err('10 ank ka sahi mobile number likhein.');
    if (d.mode === 'delivery') {
      if (!d.address) return err('Delivery ke liye poora pata likhein.');
      if (!db.settings.pincodes.includes(d.pincode)) return err(`Delivery sirf Hisar mein hai (${db.settings.pincodes.join(', ')}). "Dukaan se lunga" bhi chun sakte hain.`);
    }
    const order = { id: 'SPB-' + Date.now().toString(36).slice(-5).toUpperCase(), at: Date.now(), status: 'Naya', ...d,
      lines: q.lines, subtotal: q.subtotal, fee: q.fee, total: q.total };
    if (d.mode === 'delivery' && geo) order.geo = geo;
    err(''); $('#place').disabled = true;
    try {
      if (d.pay === 'online') order.paymentId = await payOnline(order, cartNow);
      finish(order);
    } catch (x) { err(`${x.message}. Cash on delivery chun sakte hain.`); }
    const b = $('#place'); if (b) b.disabled = false;
  }
});

document.addEventListener('click', e => {
  const t = e.target.closest('button, a, .sheet'); if (!t) return;
  const d = t.dataset;
  if (t.id === 'close' || 'close' in d || (e.target.id === 'sheet')) return closeSheet();
  if (t.matches('a[href^="#"]')) { e.preventDefault(); return $(t.getAttribute('href')).scrollIntoView(); }
  if ('gps' in d) return locate(t);
  if (d.open) { if (d.open !== 'checkout') buyNow = null; return openSheet(d.open); }
  if (d.cat) { filter = { cat: d.cat, q: '', fest: false }; $('#search').value = ''; render(); return $('#samaan').scrollIntoView(); }
  if ('fest' in d) { filter = { cat: 'all', q: '', fest: !filter.fest }; render(); return $('#samaan').scrollIntoView(); }
  if (d.inc || d.dec) {
    const id = d.inc || d.dec, n = Math.min(99, (cart[id] || 0) + (d.inc ? 1 : -1));
    if (n > 0) cart[id] = n; else delete cart[id];
    saveCart(); if (d.inc && n === 1 && !view) toast('Cart mein jud gaya');
    return view === 'cart' ? VIEWS.cart() : render();
  }
  if (d.buy) { buyNow = { [d.buy]: 1 }; return openSheet('checkout'); }
  if (d.again) {
    const o = db.orders.find(x => x.id === d.again);
    o?.lines.forEach(l => { if (SPB.inStock(db, SPB.findItem(db, l.id))) cart[l.id] = l.qty; });
    saveCart(); return openSheet('cart');
  }
});

document.addEventListener('change', e => {
  if (e.target.name === 'mode') bill();
  if (e.target.id === 'parchiFile' && e.target.files[0]) {
    const img = $('#parchiPrev'); img.src = URL.createObjectURL(e.target.files[0]); img.hidden = false;
  }
});
$('#search').addEventListener('input', e => { filter = { cat: 'all', q: e.target.value, fest: false }; render(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && view) closeSheet(); });
addEventListener('storage', () => { db = Store.db(); cart = Store.get('spb_cart', {}); renderShop(); render(); });

$('#credits').insertAdjacentHTML('beforeend', Object.values(window.SPB_PHOTOS || {}).map(f =>
  `<p><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f)}" target="_blank" rel="noopener">${esc(f.replace(/_/g, ' '))}</a></p>`).join(''));
renderShop(); render();
