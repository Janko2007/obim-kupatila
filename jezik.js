/* =========================================================
   OBIM KUPATILA — jezik sajta (srpski / engleski)

   Kako radi:
   • Tekst u HTML-u je na srpskom. Engleski prevod stoji odmah pored, u atributu:
       <h2 data-en="English text">Srpski tekst</h2>
       <input placeholder="Pretraga" data-en-placeholder="Search">
     (isto za data-en-alt, data-en-aria-label, data-en-content, data-en-title)
   • Tekst koji pravi JavaScript koristi  L('srpski', 'english').
   • Proizvodi i kategorije: polje  en: { naziv, opis, karakteristike }  u products.js.
   • Izabrani jezik se pamti u pregledaču. Link sa ?lang=en otvara sajt na engleskom.
   ========================================================= */
const JEZIK = (() => {
  const KEY = 'obim-jezik';
  let lang = 'sr';
  try {
    const u = new URL(location.href), q = u.searchParams.get('lang');
    if (q === 'sr' || q === 'en') {
      localStorage.setItem(KEY, q); lang = q;
      u.searchParams.delete('lang'); history.replaceState(null, '', u.pathname + u.search + u.hash);
    } else if (localStorage.getItem(KEY) === 'en') lang = 'en';
  } catch {}
  const en = lang === 'en';
  const L = (sr, eng) => (en && eng != null ? eng : sr);
  const locale = en ? 'en-GB' : 'sr-Latn-RS';

  // jedinice mere
  const UNIT_EN = { kom: 'pc', set: 'set', 'm²': 'm²', m: 'm' };
  const unitName = j => L(j || 'kom', UNIT_EN[j || 'kom'] || j);

  // proizvodi i kategorije: engleska polja zamenjuju srpska
  if (en) {
    if (typeof KATEGORIJE !== 'undefined') KATEGORIJE.forEach(k => { if (k.en) { k.naziv = k.en.naziv || k.naziv; k.opis = k.en.opis || k.opis; } });
    if (typeof PROIZVODI !== 'undefined') PROIZVODI.forEach(p => { if (p.en) Object.assign(p, p.en); });
    if (typeof OBIM !== 'undefined') {
      (OBIM.slike || []).forEach(s => { if (s && s.alt_en) s.alt = s.alt_en; });
      if (OBIM.radnoVreme_en && OBIM.radnoVreme_en.length) OBIM.radnoVreme = OBIM.radnoVreme_en;
    }
  }

  // statički tekst iz HTML-a
  const ATTRS = ['placeholder', 'alt', 'aria-label', 'content', 'title'];
  const apply = (root = document) => {
    if (!en) return;
    root.querySelectorAll('[data-en]').forEach(el => { el.innerHTML = el.dataset.en; });
    ATTRS.forEach(a => root.querySelectorAll(`[data-en-${a}]`).forEach(el => el.setAttribute(a, el.getAttribute('data-en-' + a))));
  };
  document.documentElement.lang = en ? 'en' : 'sr-Latn';
  apply();
  document.documentElement.classList.remove('en-wait');

  // link za promenu jezika (ista strana, drugi jezik)
  const href = l => { const u = new URL(location.href); u.searchParams.set('lang', l); return u.pathname.split('/').pop() + u.search + u.hash; };
  const set = l => { try { localStorage.setItem(KEY, l); } catch {} location.reload(); };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-lang]'); if (!a) return;
    e.preventDefault();
    if (a.dataset.lang !== lang) set(a.dataset.lang);
  });

  return { lang, en, L, locale, unitName, apply, href, set };
})();
const L = JEZIK.L;
