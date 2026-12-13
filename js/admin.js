let db = Store.db(), tab = 'orders', editing = null;
const TABS = { orders: 'Orders', products: 'Samaan', kits: 'Kits', cats: 'Category', parchi: 'Parchi', settings: 'Settings' };
const STATUS = ['Naya', 'Confirm', 'Taiyaar', 'Raaste mein', 'Poora', 'Cancel'];
const newId = p => p + Date.now().toString(36);

/* Har badlaav se pehle taaza data padhte hain, taaki naya order na mite */
function change(fn) { db = Store.db(); fn(db); const ok = Store.save(db); draw(); return ok; }

const field = (label, name, val, attrs = '') => `<label>${label}<input name="${name}" value="${esc(val)}" ${attrs}></label>`;
const check = (label, name, on, value = '') => `<label class="check"><input type="checkbox" name="${name}" value="${esc(value)}" ${on ? 'checked' : ''}> ${esc(label)}</label>`;
const actions = (id, stock) => `<div class="row">
  <button class="btn line" data-stock="${esc(id)}">${stock ? 'Khatam mark karein' : 'Stock mein laayein'}</button>
  <button class="btn line" data-edit="${esc(id)}">Badlein</button>
  <button class="btn line danger" data-del="${esc(id)}">Hatayein</button></div>`;
const row = it => `<div class="admin-item"><div class="pic">${picture(it)}</div><div>
  <b>${esc(it.hi)}</b><small>${esc(it.en)}, ${rs(it.price)}${it.unit ? ' / ' + esc(it.unit) : ''}${it.stock ? '' : ', khatam'}</small></div>${actions(it.id, it.stock)}</div>`;

function itemForm(kind, it) {
  const isKit = kind === 'kits';
  return `<form id="itemForm" class="box" novalidate>
    <h2>${it.id ? 'Badlein' : isKit ? 'Nayi kit' : 'Naya samaan'}</h2>
    ${field('Naam (Hindi)', 'hi', it.hi, 'required')}${field('Naam (Hinglish)', 'en', it.en, 'required')}
    ${field('Rate (₹)', 'price', it.price, 'required type="number" min="1" inputmode="numeric"')}
    ${isKit ? `<fieldset><legend>Kit mein kya hai</legend><div class="checks">${db.products.map(p => check(p.hi, 'items', it.items?.includes(p.id), p.id)).join('')}</div></fieldset>`
      : `${field('Matra (jaise 100 g)', 'unit', it.unit)}
         <label>Category<select name="cat">${db.categories.map(c => `<option value="${esc(c.id)}" ${c.id === it.cat ? 'selected' : ''}>${esc(c.hi)}</option>`).join('')}</select></label>
         <fieldset><legend>Kis tyohar mein dikhana hai</legend><div class="checks">${SPB.festivals.slice(1).map(f => check(f.name, 'tags', it.tags?.includes(f.id), f.id)).join('')}</div></fieldset>`}
    <label>Photo (chhod sakte hain)<input type="file" name="photo" accept="image/*"></label>
    ${safeImg(it.img) ? check('Purani photo hatayein', 'nophoto', false) : ''}
    <p class="err" id="err" role="alert"></p>
    <div class="row"><button class="btn blue">Save karein</button><button type="button" class="btn line" data-cancel>Rehne dein</button></div>
  </form>`;
}

const VIEWS = {
  orders() {
    const list = [...db.orders].reverse();
    return list.map(o => `<div class="order">
      <b>${esc(o.id)}, ${rs(o.total)}, ${o.pay === 'online' ? 'Online paid' : 'Cash'}</b>
      <small>${esc(new Date(o.at).toLocaleString('en-IN'))}</small>
      <p>${o.lines.map(l => `${+l.qty} × ${esc(l.hi)}`).join(', ')}</p>
      <p>${esc(o.name)}, ${o.mode === 'pickup' ? 'dukaan se lenge' : esc(o.address) + ', ' + esc(o.pincode)}${o.note ? '<br>Note: ' + esc(o.note) : ''}</p>
      <label>Status<select data-status="${esc(o.id)}">${STATUS.map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      <div class="row">${/^-?[\d.]+,-?[\d.]+$/.test(o.geo || '') ? `<a class="btn blue" target="_blank" rel="noopener" href="https://maps.google.com/?q=${o.geo}">Location</a>` : ''}<a class="btn line" href="tel:+91${esc(o.phone)}">Call</a>
      <a class="btn line" target="_blank" rel="noopener" href="${esc(wa(o.phone, `Namaste ${o.name}, aapka order ${o.id} (${rs(o.total)}): ${o.status}. सरस्वती पूजन भंडार`))}">WhatsApp</a></div>
    </div>`).join('') || '<p class="empty">Abhi koi order nahi. Store se ek test order karke dekhein.</p>';
  },
  products() {
    if (editing !== null) return itemForm('products', db.products.find(p => p.id === editing) || { stock: true });
    return `<button class="btn blue big" data-edit="">Naya samaan jodein</button>` +
      db.categories.map(c => `<h2>${esc(c.hi)}</h2>` + (db.products.filter(p => p.cat === c.id).map(row).join('') || '<p class="hint">Is category mein samaan nahi.</p>')).join('');
  },
  kits() {
    if (editing !== null) return itemForm('kits', db.kits.find(p => p.id === editing) || { stock: true });
    return `<button class="btn blue big" data-edit="">Nayi kit banayein</button>` + db.kits.map(row).join('');
  },
  cats() {
    return `<form id="catForm" class="box" novalidate>${field('Naam (Hindi)', 'hi', '')}${field('Naam (Hinglish)', 'en', '')}
      <p class="err" id="err" role="alert"></p><button class="btn blue">Category jodein</button></form>` +
      db.categories.map(c => `<div class="admin-item"><div class="pic">${art(c.icon, c.color)}</div><div><b>${esc(c.hi)}</b>
        <small>${db.products.filter(p => p.cat === c.id).length} samaan</small></div>
        <div class="row"><button class="btn line" data-rename="${esc(c.id)}">Naam badlein</button><button class="btn line danger" data-delcat="${esc(c.id)}">Hatayein</button></div></div>`).join('');
  },
  parchi() {
    return [...db.parchis].reverse().map(p => `<div class="order"><b>${esc(p.name)}, ${esc(p.phone)}</b>
      <small>${esc(new Date(p.at).toLocaleString('en-IN'))}${p.done ? ', ho gaya' : ''}</small>
      ${safeImg(p.img) ? `<img class="parchi" src="${esc(p.img)}" alt="Parchi">` : ''}
      <div class="row"><a class="btn line" target="_blank" rel="noopener" href="${esc(wa(p.phone, `Namaste ${p.name}, aapki parchi mil gayi. Total: ₹`))}">Rate bhejein</a>
      <button class="btn line" data-done="${esc(p.id)}">${p.done ? 'Wapas kholein' : 'Ho gaya'}</button>
      <button class="btn line danger" data-delparchi="${esc(p.id)}">Hatayein</button></div></div>`).join('') || '<p class="empty">Koi parchi nahi.</p>';
  },
  settings() {
    const s = db.settings;
    return `<form id="setForm" class="box" novalidate>
      ${field('WhatsApp / phone', 'phone', s.phone, 'inputmode="numeric" maxlength="10"')}${field('Pata', 'address', s.address)}
      ${field('Khulne ka time', 'open', s.open, 'type="time"')}${field('Band hone ka time', 'close', s.close, 'type="time"')}
      ${field('Delivery charge (₹)', 'deliveryFee', s.deliveryFee, 'type="number" min="0"')}${field('Free delivery kitne se upar (₹)', 'freeAbove', s.freeAbove, 'type="number" min="0"')}
      ${field('Delivery pincode (comma se alag)', 'pincodes', s.pincodes.join(', '))}
      <label>Chal raha tyohar<select name="festival">${SPB.festivals.map(f => `<option value="${f.id}" ${f.id === s.festival ? 'selected' : ''}>${f.name}</option>`).join('')}</select></label>
      ${field('Store ke upar sandesh', 'notice', s.notice, 'placeholder="Jaise: aaj dukaan 6 baje band hogi"')}
      ${field('Naya admin PIN', 'pin', s.pin, 'inputmode="numeric" minlength="4"')}
      <p class="err" id="err" role="alert"></p><button class="btn blue">Save karein</button></form>
      <div class="box"><h2>Backup</h2><p class="hint">Samaan aur rate ki file save kar lein.</p>
      <button class="btn line" id="export">Backup download</button>
      <label class="file">Backup wapas laayein<input type="file" id="import" accept="application/json"></label>
      <button class="btn line danger" id="reset">Demo data reset karein</button></div>`;
  },
};

function draw() {
  const fresh = db.orders.filter(o => o.status === 'Naya').length;
  $('#tabs').innerHTML = Object.entries(TABS).map(([k, v]) => `<button data-tab="${k}" aria-pressed="${k === tab}">${v}${k === 'orders' && fresh ? ` (${fresh})` : ''}</button>`).join('');
  $('#body').innerHTML = VIEWS[tab]();
}

function enter() { $('#login').hidden = true; $('#panel').hidden = false; draw(); }
const loggedIn = () => { try { return sessionStorage.getItem('spb_admin') === '1'; } catch { return false; } };

document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, fd = new FormData(f), d = Object.fromEntries(fd);
  const err = m => { $('#err').textContent = m; };
  if (f.id === 'login') {
    if ($('#pin').value !== Store.db().settings.pin) { $('#loginErr').textContent = 'PIN galat hai.'; return; }
    try { sessionStorage.setItem('spb_admin', '1'); } catch {}
    return enter();
  }
  if (f.id === 'catForm') {
    if (!d.hi.trim()) return err('Category ka naam likhein.');
    return void change(x => x.categories.push({ id: newId('c'), hi: d.hi.trim(), en: d.en.trim(), icon: 'packet', color: '#2b2a86' }));
  }
  if (f.id === 'setForm') {
    const pins = d.pincodes.split(',').map(v => v.trim()).filter(Boolean);
    if (!/^\d{10}$/.test(d.phone)) return err('Phone 10 ank ka hona chahiye.');
    if (!pins.length || !pins.every(p => /^\d{6}$/.test(p))) return err('Har pincode 6 ank ka likhein.');
    if (d.pin.length < 4) return err('PIN kam se kam 4 ank ka rakhein.');
    change(x => Object.assign(x.settings, d, { pincodes: pins, deliveryFee: Math.max(0, +d.deliveryFee || 0), freeAbove: Math.max(0, +d.freeAbove || 0) }));
    return toast('Settings save ho gayi');
  }
  if (f.id === 'itemForm') {
    const kind = tab, price = Math.round(+d.price);
    if (!d.hi.trim() || !d.en.trim() || !(price > 0)) return err('Dono naam aur rate bharein.');
    if (kind === 'kits' && !fd.getAll('items').length) return err('Kit mein kam se kam ek cheez chunein.');
    const up = { hi: d.hi.trim(), en: d.en.trim(), price };
    if (kind === 'kits') up.items = fd.getAll('items');
    else Object.assign(up, { unit: d.unit.trim(), cat: d.cat, tags: fd.getAll('tags') });
    if (d.nophoto !== undefined) up.img = '';
    const file = f.photo.files[0];
    if (file) { try { up.img = await shrink(file); } catch { return err('Yeh photo nahi khuli. Doosri chunein.'); } }
    const id = editing;
    editing = null;
    const ok = change(x => {
      const old = x[kind].find(p => p.id === id);
      if (old) Object.assign(old, up);
      else x[kind].push({ id: newId(kind === 'kits' ? 'k' : 'p'), stock: true, icon: 'packet', color: '#2b2a86', tags: [], ...up });
    });
    if (ok) toast('Save ho gaya');
  }
});

document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  const d = t.dataset, listKey = tab === 'kits' ? 'kits' : 'products';
  if (d.tab) { tab = d.tab; editing = null; db = Store.db(); return draw(); }
  if ('cancel' in d) { editing = null; return draw(); }
  if ('edit' in d) { editing = d.edit; draw(); return scrollTo(0, 0); }
  if (d.stock) return void change(x => { const it = x[listKey].find(p => p.id === d.stock); it.stock = !it.stock; });
  if (d.del && confirm('Pakka hatana hai?')) return void change(x => {
    x[listKey] = x[listKey].filter(p => p.id !== d.del);
    x.kits.forEach(k => { k.items = k.items.filter(i => i !== d.del); });
    x.kits = x.kits.filter(k => k.items.length);
  });
  if (d.rename) {
    const c = db.categories.find(c => c.id === d.rename), name = prompt('Naya naam', c.hi)?.trim();
    if (name) change(x => { x.categories.find(c => c.id === d.rename).hi = name; });
    return;
  }
  if (d.delcat) {
    if (db.products.some(p => p.cat === d.delcat)) return toast('Pehle is category ka samaan hatayein ya doosri mein daalein');
    if (confirm('Category hatani hai?')) change(x => { x.categories = x.categories.filter(c => c.id !== d.delcat); });
    return;
  }
  if (d.done) return void change(x => { const p = x.parchis.find(p => p.id === d.done); p.done = !p.done; });
  if (d.delparchi && confirm('Parchi hatani hai?')) return void change(x => { x.parchis = x.parchis.filter(p => p.id !== d.delparchi); });
  if (t.id === 'export') {
    const { categories, products, kits, settings } = Store.db();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ categories, products, kits, settings }, null, 1)], { type: 'application/json' }));
    a.download = 'saraswati-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  if (t.id === 'reset' && confirm('Saare badlaav, order aur parchi mit jayenge. Pakka?')) {
    try { localStorage.removeItem('spb_db'); } catch {}
    db = Store.db(); draw();
  }
});

document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.status) return void change(x => { x.orders.find(o => o.id === t.dataset.status).status = t.value; });
  if (t.id === 'import' && t.files[0]) {
    try {
      const j = JSON.parse(await t.files[0].text());
      if (![j.categories, j.products, j.kits].every(Array.isArray) || !Array.isArray(j.settings?.pincodes)) throw 0;
      change(x => Object.assign(x, { categories: j.categories, products: j.products, kits: j.kits, settings: j.settings }));
      toast('Backup aa gaya');
    } catch { toast('Yeh backup file sahi nahi hai'); }
  }
});
addEventListener('storage', () => { db = Store.db(); if (!$('#panel').hidden && editing === null) draw(); });
if (loggedIn()) enter();
