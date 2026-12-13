/* Store aur admin dono ke helpers */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rs = n => '₹' + Number(n || 0).toLocaleString('en-IN');

const Store = {
  get(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; }
  },
  set(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch { toast('Phone mein save nahi hua. Storage bhar gayi ho sakti hai.'); return false; }
  },
  db() {
    const base = SPB.seed(), d = this.get('spb_db', null);
    return d ? { ...base, ...d, settings: { ...base.settings, ...d.settings } } : base;
  },
  save(db) { return this.set('spb_db', db); },
};

function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2200);
}

/* Apne banaye hue item chitra */
function art(icon, c = '#c4231e') {
  const s = 'stroke="#1c1b3a" stroke-opacity=".22" stroke-width="2"';
  const g = {
    bowl: `<path d="M22 52q28-34 56 0z" fill="${c}" ${s}/><path d="M14 52h72q-4 28-36 28T14 52z" fill="#c99a2e" ${s}/>`,
    moli: `<ellipse cx="50" cy="32" rx="24" ry="9" fill="#e8a100"/><rect x="26" y="32" width="48" height="36" fill="${c}"/><path d="M27 40l46 8M27 50l46 8M27 60l40 7" stroke="#f2a900" stroke-width="3"/><ellipse cx="50" cy="68" rx="24" ry="9" fill="${c}" ${s}/><path d="M73 60q16 6 8 24" fill="none" stroke="${c}" stroke-width="3"/>`,
    nuts: [[36,62],[62,64],[50,46],[70,45],[30,42]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${c}" ${s}/>`).join(''),
    loop: `<g fill="none" stroke="${c}" stroke-width="4"><ellipse cx="46" cy="50" rx="24" ry="32" transform="rotate(-18 46 50)"/><ellipse cx="56" cy="52" rx="24" ry="32" transform="rotate(16 56 52)"/></g>`,
    bottle: `<rect x="42" y="12" width="16" height="12" rx="2" fill="#e8a100"/><path d="M42 24h16v10q14 6 14 18v32a5 5 0 01-5 5H33a5 5 0 01-5-5V52q0-12 14-18z" fill="${c}" ${s}/><rect x="28" y="56" width="44" height="18" fill="#fff" opacity=".85"/>`,
    coconut: `<circle cx="50" cy="58" r="28" fill="${c}" ${s}/><path d="M50 30q-8-18-22-18 12 8 14 20zM50 30q4-20 20-22-8 10-10 24z" fill="#3f7d3a"/><path d="M32 52q18 8 36 0" stroke="#c4231e" stroke-width="5" fill="none"/>`,
    incense: `<g stroke="#8a5a33" stroke-width="3"><path d="M50 88L28 26M50 88V18M50 88l22-62"/></g><g stroke="${c}" stroke-width="7" stroke-linecap="round"><path d="M41 63L28 26M50 60V18M59 63l13-37"/></g><rect x="34" y="74" width="32" height="12" rx="3" fill="#c99a2e"/>`,
    cone: [[30,82],[70,82],[50,74]].map(([x,y]) => `<path d="M${x-15} ${y}L${x} ${y-42}l15 42z" fill="${c}" ${s}/><circle cx="${x}" cy="${y-42}" r="4" fill="#e8a100"/>`).join(''),
    tablets: [[34,64],[64,66],[50,44]].map(([x,y]) => `<ellipse cx="${x}" cy="${y+5}" rx="17" ry="11" fill="#9fb0c9"/><ellipse cx="${x}" cy="${y}" rx="17" ry="11" fill="${c}" ${s}/>`).join(''),
    diya: `<path d="M50 14q17 22 0 36-17-14 0-36z" fill="#f2a900"/><path d="M50 30q7 10 0 18-7-8 0-18z" fill="#c4231e"/><path d="M14 54h72q-6 30-36 30T14 54z" fill="${c}" ${s}/>`,
    wicks: [24,37,50,63,76].map(x => `<path d="M${x} 20q7 14 3 36v24h-6V56q-4-22 3-36z" fill="${c}" ${s}/>`).join(''),
    matchbox: `<rect x="18" y="34" width="64" height="40" rx="4" fill="${c}"/><rect x="28" y="42" width="44" height="24" fill="#f2a900"/><path d="M40 24l24 8" stroke="#8a5a33" stroke-width="4"/><circle cx="66" cy="33" r="5" fill="#c4231e"/>`,
    packet: `<path d="M26 18h48l-4 8 6 60H24l6-60z" fill="${c}" ${s}/><circle cx="50" cy="54" r="15" fill="#fff" opacity=".85"/><path d="M50 44q8 10 0 18-8-8 0-18z" fill="#e8a100"/>`,
    wood: [[18,62],[30,46],[24,76]].map(([x,y]) => `<rect x="${x}" y="${y-12}" width="56" height="13" rx="6" fill="${c}" ${s}/><circle cx="${x+54}" cy="${y-5}" r="5" fill="#dcb98a"/>`).join(''),
    fire: `<path d="M50 14q26 26 4 40-4-10-8-10 2 10-8 10-12-14 12-40z" fill="#f2a900"/><path d="M16 56h68L70 86H30z" fill="${c}" ${s}/><path d="M24 66h52M29 76h42" stroke="#f2a900" stroke-width="3"/>`,
    kalash: `<path d="M50 34q-24-6-26-22 18 0 26 22 8-22 26-22-2 16-26 22z" fill="#3f7d3a"/><circle cx="50" cy="28" r="11" fill="#8a5a33"/><path d="M34 38h32v8h-6q22 10 18 24t-28 16Q26 84 22 70t18-24h-6z" fill="${c}" ${s}/><path d="M26 64h48" stroke="#c4231e" stroke-width="4"/>`,
    thali: `<ellipse cx="50" cy="60" rx="40" ry="24" fill="${c}" ${s}/><ellipse cx="50" cy="58" rx="30" ry="16" fill="#f4dc8c"/><circle cx="36" cy="56" r="6" fill="#c4231e"/><circle cx="64" cy="56" r="6" fill="#e8a100"/><path d="M50 36q8 10 0 18-8-8 0-18z" fill="#f2a900"/>`,
    bell: `<circle cx="50" cy="16" r="7" fill="${c}"/><rect x="46" y="20" width="8" height="18" fill="${c}"/><path d="M50 34c22 0 18 30 30 40H20c12-10 8-40 30-40z" fill="${c}" ${s}/><circle cx="50" cy="81" r="7" fill="#8a5a33"/>`,
    cloth: `<path d="M18 24l64-6-6 62-60 4z" fill="${c}" ${s}/><path d="M23 32l52-5-4 46-49 3z" fill="none" stroke="#f2a900" stroke-width="3" stroke-dasharray="3 5"/>`,
    bangles: [34,50,66].map((x,i) => `<ellipse cx="${x}" cy="50" rx="16" ry="30" fill="none" stroke="${i===1?'#e8a100':c}" stroke-width="7"/>`).join(''),
    frame: `<rect x="20" y="14" width="60" height="72" rx="3" fill="#c99a2e"/><rect x="28" y="22" width="44" height="56" fill="${c}"/><circle cx="50" cy="42" r="10" fill="#f4dc8c"/><path d="M32 78q4-24 18-24t18 24z" fill="#c4231e"/>`,
    book: `<path d="M24 16h54v68H24q-6 0-6-6V22q0-6 6-6z" fill="${c}" ${s}/><path d="M22 76h56v8H24z" fill="#fff"/><text x="51" y="56" font-size="30" text-anchor="middle" fill="#f2a900">ॐ</text>`,
  };
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${g[icon] || g.packet}</svg>`;
}

const safeImg = u => typeof u === 'string' && u.startsWith('data:image/') ? u : '';
const itemImg = id => window.SPB_PHOTOS?.includes(id)
  ? `<img src="assets/items/${id}.jpg?v=7" alt="" loading="lazy" onerror="this.remove()">` : '';
const CAT_PHOTO = { all: 'thali', samagri: 'roli', dhoop: 'agarbatti', diya: 'diya', havan: 'havankund', bartan: 'kalash', vastra: 'chunri', murti: 'lgphoto', kitab: 'katha' };
const catPicture = c => itemImg(CAT_PHOTO[c.id]) || art(c.icon, c.color);
function picture(it) {
  if (safeImg(it.img)) return `<img src="${esc(it.img)}" alt="" loading="lazy">`;
  const drawing = art(it.items ? 'thali' : it.icon, it.items ? '#c99a2e' : it.color);
  // Photo drawing ke upar; load na ho to hat jaati hai
  return drawing + itemImg(it.id);
}

/* Photo ko chhota karke data URL banata hai */
function shrink(file, max = 500) {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height));
      const c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .75));
    };
    im.onerror = () => { URL.revokeObjectURL(url); no(new Error('bad image')); };
    im.src = url;
  });
}
const wa = (phone, text) => `https://wa.me/91${String(phone).replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(text)}`;
