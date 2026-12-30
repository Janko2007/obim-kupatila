/* Obim Kupatila — strana jednog proizvoda (proizvod.html?p=ID) */
(() => {
  const { $, esc, fmt, byId, catName, picture, tags, card, unit, cfg } = APP;
  const CUR = cfg.valuta || 'RSD';
  const id = new URLSearchParams(location.search).get('p');
  const p = id && byId(id);
  const crumbs = $('#crumbs');
  const HOME = `<a href="index.html">${L('Početna', 'Home')}</a><span>/</span><a href="ponuda.html">${L('Ponuda', 'Shop')}</a>`;
  if (!p) {
    $('#p404').hidden = false;
    crumbs.innerHTML = HOME;
    return;
  }

  const cat = catName(p.kategorija), sale = p.staraCena > p.cena, out = p.naStanju === false;
  document.title = p.naziv + ' — Obim Kupatila Lazarevac';
  $('#metaDesc').content = (p.opis || p.naziv).slice(0, 155);
  crumbs.innerHTML = `${HOME}<span>/</span><a href="ponuda.html#${esc(p.kategorija)}">${esc(cat)}</a><span>/</span><b>${esc(p.naziv)}</b>`;

  $('#ppMedia').innerHTML = picture(p, false) + tags(p);
  $('#ppCat').textContent = cat;
  $('#ppName').textContent = p.naziv;
  $('#ppPrice').innerHTML = p.cena
    ? `<b>${fmt.format(p.cena)}</b><span>${CUR}${unit(p)}</span>${sale ? `<s>${fmt.format(p.staraCena)} ${CUR}</s><em>${L('Ušteda', 'You save')} ${fmt.format(p.staraCena - p.cena)} ${CUR}</em>` : ''}`
    : `<b style="font-size:1.6rem">${APP.ON_REQUEST}</b>`;
  const st = $('#ppStock');
  st.textContent = out ? L('Trenutno nema na stanju', 'Currently out of stock') : L('Na stanju', 'In stock');
  st.className = 'stock ' + (out ? 'no' : 'yes');
  $('#ppDesc').textContent = p.opis || ''; $('#ppDesc').hidden = !p.opis;

  const specs = Object.entries(p.karakteristike || {});
  if (specs.length) {
    $('#ppSpecList').innerHTML = specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
    $('#ppSpecs').hidden = false;
  }

  let qty = 1;
  $('#ppQty').addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    qty = Math.max(1, Math.min(99, qty + +b.dataset.q)); $('#ppQtyVal').textContent = qty;
  });
  const add = $('#ppAdd'), label = $('span', add);
  add.disabled = out;
  label.textContent = out ? L('Nema na stanju', 'Out of stock') : (p.cena ? L('Dodaj u korpu', 'Add to cart') : L('Dodaj u korpu (upit)', 'Add to cart (request)'));
  add.addEventListener('click', () => {
    APP.add(p.id, qty);
    label.textContent = L('Dodato ✓', 'Added ✓');
    setTimeout(() => { label.textContent = L('Dodaj još', 'Add more'); }, 1500);
    if (!$('#ppOpenCart')) add.insertAdjacentHTML('afterend', `<button class="btn btn-line" id="ppOpenCart" type="button" data-cart><span>${L('Otvori korpu', 'Open cart')}</span></button>`);
  });
  $('#ppMain').hidden = false;

  const same = PROIZVODI.filter(x => x.id !== p.id && x.kategorija === p.kategorija);
  const rest = PROIZVODI.filter(x => x.id !== p.id && x.kategorija !== p.kategorija);
  const rel = [...same, ...rest].slice(0, 4);
  if (rel.length) { $('#ppRelGrid').innerHTML = rel.map(card).join(''); $('#ppRel').hidden = false; }
  if (!same.length) $('#ppRel h2').innerHTML = L('Možda vam zatreba', 'You might also need');

  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.naziv, description: p.opis || p.naziv, category: cat, brand: { '@type': 'Brand', name: 'Obim Kupatila' } };
  if (p.cena && !p.primer) ld.offers = { '@type': 'Offer', priceCurrency: CUR, price: String(p.cena), availability: out ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock' };
  const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); document.head.appendChild(s);
})();
