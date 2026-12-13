/* Shared data + rules. Browser mein window.SPB, Netlify function mein require(). */
(function (root) {
  const P = (id, hi, en, cat, unit, price, icon, color, extra) =>
    Object.assign({ id, hi, en, cat, unit, price, icon, color, stock: true, tags: [] }, extra || {});

  const categories = [
    { id: 'samagri', hi: 'पूजा सामग्री', en: 'Pooja Samagri', icon: 'bowl', color: '#c4231e' },
    { id: 'dhoop', hi: 'अगरबत्ती-धूप', en: 'Agarbatti Dhoop', icon: 'incense', color: '#7a4b9e' },
    { id: 'diya', hi: 'दीया-बत्ती-घी', en: 'Diya Batti Ghee', icon: 'diya', color: '#d97a00' },
    { id: 'havan', hi: 'हवन सामान', en: 'Havan', icon: 'fire', color: '#b0431a' },
    { id: 'bartan', hi: 'कलश-थाली', en: 'Kalash Thali', icon: 'kalash', color: '#a86f12' },
    { id: 'vastra', hi: 'वस्त्र-श्रृंगार', en: 'Chunri Shringar', icon: 'cloth', color: '#c2185b' },
    { id: 'murti', hi: 'मूर्ति-फोटो', en: 'Murti Photo', icon: 'frame', color: '#2b2a86' },
    { id: 'kitab', hi: 'आरती-कथा किताब', en: 'Kitab', icon: 'book', color: '#1f6f5c' },
  ];

  // Rate demo ke liye andaaze se hain. Asli rate admin panel se badlein.
  const products = [
    P('moli', 'मौली (कलावा)', 'Moli Kalava', 'samagri', '1 goli', 10, 'moli', '#c4231e'),
    P('roli', 'रोली (कुमकुम)', 'Roli Kumkum', 'samagri', '50 g', 15, 'bowl', '#c4231e'),
    P('haldi', 'हल्दी', 'Haldi', 'samagri', '100 g', 30, 'bowl', '#e8a100'),
    P('chawal', 'अक्षत (चावल)', 'Akshat Chawal', 'samagri', '250 g', 25, 'bowl', '#e9e2cf'),
    P('chandan', 'चंदन टीका', 'Chandan Tika', 'samagri', '1 dibbi', 30, 'bowl', '#c99458'),
    P('sindoor', 'सिंदूर', 'Sindoor', 'samagri', '1 dibbi', 20, 'bowl', '#e0461f'),
    P('supari', 'सुपारी', 'Supari', 'samagri', '11 nag', 30, 'nuts', '#8a5a33'),
    P('laung', 'लौंग-इलायची', 'Laung Elaichi', 'samagri', '1 packet', 25, 'nuts', '#5f7a3a'),
    P('janeu', 'जनेऊ', 'Janeu', 'samagri', '2 nag', 10, 'loop', '#d9b44a'),
    P('gangajal', 'गंगाजल', 'Gangajal', 'samagri', '200 ml', 30, 'bottle', '#3a86c8'),
    P('gulabjal', 'गुलाब जल', 'Gulab Jal', 'samagri', '200 ml', 35, 'bottle', '#d9698f'),
    P('nariyal', 'पानी वाला नारियल', 'Nariyal', 'samagri', '1 nag', 40, 'coconut', '#8a5a33'),
    P('batasha', 'बताशे', 'Batashe Prasad', 'samagri', '250 g', 30, 'nuts', '#d8d2c4', { tags: ['lohri'] }),
    P('agarbatti', 'अगरबत्ती', 'Agarbatti', 'dhoop', '1 packet', 20, 'incense', '#7a4b9e'),
    P('dhoopbatti', 'धूप बत्ती', 'Dhoop Batti', 'dhoop', '1 packet', 25, 'cone', '#6b3d2e'),
    P('kapoor', 'कपूर', 'Kapoor Camphor', 'dhoop', '50 g', 60, 'tablets', '#cfd8e6'),
    P('diya', 'मिट्टी के दीये', 'Mitti Diya', 'diya', '12 nag', 30, 'diya', '#b5562b'),
    P('batti', 'रुई बत्ती', 'Rui Batti', 'diya', '1 packet', 15, 'wicks', '#e9e2cf'),
    P('ghee', 'पूजा घी', 'Pooja Ghee', 'diya', '200 ml', 90, 'bottle', '#e8a100'),
    P('tel', 'पूजा तेल', 'Pooja Tel', 'diya', '500 ml', 80, 'bottle', '#a7902c'),
    P('machis', 'माचिस', 'Machis', 'diya', '10 dibbi', 10, 'matchbox', '#2b2a86'),
    P('havansam', 'हवन सामग्री', 'Havan Samagri', 'havan', '500 g', 80, 'packet', '#6f7f35', { tags: ['lohri'] }),
    P('lakdi', 'आम की लकड़ी', 'Aam Lakdi', 'havan', '1 kg', 70, 'wood', '#9a6a3c', { tags: ['lohri'] }),
    P('havankund', 'हवन कुंड', 'Havan Kund', 'havan', '1 nag', 180, 'fire', '#b0431a'),
    P('tiljau', 'काले तिल और जौ', 'Til Jau', 'havan', '250 g', 40, 'packet', '#3d3a36', { tags: ['lohri'] }),
    P('kalash', 'तांबे का कलश', 'Tambe ka Kalash', 'bartan', '1 nag', 220, 'kalash', '#b8692f'),
    P('thali', 'पूजा थाली', 'Pooja Thali', 'bartan', '1 nag', 150, 'thali', '#c99a2e'),
    P('ghanti', 'पूजा घंटी', 'Ghanti', 'bartan', '1 nag', 120, 'bell', '#c99a2e'),
    P('lalkapda', 'लाल कपड़ा', 'Lal Kapda', 'vastra', '1 meter', 50, 'cloth', '#c4231e'),
    P('chunri', 'माता की चुनरी', 'Mata Chunri', 'vastra', '1 nag', 60, 'cloth', '#d6336c'),
    P('shringar', 'सुहाग श्रृंगार', 'Suhag Shringar', 'vastra', '1 set', 120, 'bangles', '#c2185b'),
    P('lgphoto', 'लक्ष्मी-गणेश फोटो', 'Lakshmi Ganesh Photo', 'murti', '1 frame', 180, 'frame', '#2b2a86'),
    P('spphoto', 'सरस्वती माता फोटो', 'Saraswati Mata Photo', 'murti', '1 frame', 180, 'frame', '#c99a2e'),
    P('aarti', 'आरती संग्रह', 'Aarti Sangrah', 'kitab', '1 kitab', 25, 'book', '#1f6f5c'),
    P('katha', 'सत्यनारायण व्रत कथा', 'Satyanarayan Katha', 'kitab', '1 kitab', 30, 'book', '#b0431a'),
  ];

  const K = (id, hi, en, price, color, items) => ({ id, hi, en, price, color, items, stock: true });
  const kits = [
    K('k-roz', 'रोज़ पूजा किट', 'Rozana Pooja Kit', 110, '#d97a00', ['roli', 'chawal', 'moli', 'agarbatti', 'batti', 'kapoor']),
    K('k-satya', 'सत्यनारायण कथा किट', 'Satyanarayan Katha Kit', 399, '#c4231e', ['roli', 'haldi', 'chawal', 'moli', 'supari', 'janeu', 'kapoor', 'agarbatti', 'batti', 'ghee', 'lalkapda', 'gangajal', 'katha']),
    K('k-havan', 'हवन किट', 'Havan Kit', 449, '#b0431a', ['havankund', 'havansam', 'lakdi', 'tiljau', 'ghee', 'kapoor', 'machis']),
    K('k-griha', 'गृह प्रवेश किट', 'Griha Pravesh Kit', 749, '#2b2a86', ['kalash', 'nariyal', 'roli', 'haldi', 'chawal', 'moli', 'supari', 'laung', 'lalkapda', 'gangajal', 'havansam', 'lakdi', 'ghee', 'diya', 'batti', 'agarbatti']),
  ];

  const festivals = [
    { id: 'none', name: 'Koi tyohar nahi', line: '' },
    { id: 'lohri', name: 'Lohri aur Makar Sankranti', line: 'Havan samagri, til aur batashe' },
    { id: 'basant', name: 'Basant Panchami', line: 'Saraswati pooja ka samaan' },
    { id: 'shivratri', name: 'Maha Shivratri', line: 'Shiv pooja ka samaan' },
    { id: 'navratri', name: 'Navratri', line: 'Mata ki chunri aur pooja samaan' },
    { id: 'karva', name: 'Karva Chauth', line: 'Suhag ka samaan' },
    { id: 'diwali', name: 'Diwali', line: 'Diye, Lakshmi Ganesh aur pooja samaan' },
  ];

  const settings = {
    phone: '8950425804',
    address: 'Barwali Dhani, Hisar, Haryana 125001',
    open: '09:00', close: '21:00',
    deliveryFee: 30, freeAbove: 299,
    pincodes: ['125001', '125004', '125005'],
    festival: 'lohri', notice: '', pin: '1234',
  };

  const seed = () => JSON.parse(JSON.stringify({ categories, products, kits, settings, orders: [], parchis: [] }));

  const findItem = (db, id) => db.products.find(p => p.id === id) || db.kits.find(k => k.id === id);
  const inStock = (db, it) => !!it && it.stock !== false &&
    (!it.items || it.items.every(id => { const p = db.products.find(x => x.id === id); return p && p.stock; }));

  /* cart = {id: qty}. Jo item hat gaya ya khatam hai, woh ginti mein nahi aata. */
  function quote(db, cart, mode) {
    const lines = Object.entries(cart)
      .map(([id, q]) => ({ it: findItem(db, id), qty: Math.min(99, Math.max(0, Math.floor(+q) || 0)) }))
      .filter(l => l.qty && inStock(db, l.it))
      .map(l => ({ id: l.it.id, hi: l.it.hi, en: l.it.en, price: +l.it.price, qty: l.qty }));
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const s = db.settings;
    const fee = mode === 'pickup' || !subtotal || subtotal >= s.freeAbove ? 0 : +s.deliveryFee;
    return { lines, subtotal, fee, total: subtotal + fee };
  }

  const api = { seed, festivals, findItem, inStock, quote };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SPB = api;
})(typeof window !== 'undefined' ? window : globalThis);
