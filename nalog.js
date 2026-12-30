/* Obim Kupatila — prijava i profil
   PROBNA VERZIJA: nalog se čuva samo u ovom pregledaču (localStorage). Lozinka se nikad ne čuva.
   Prava prijava i provera lozinke traže server. */
(() => {
  const { $, cfg, esc, money, firstName, ICON } = APP;
  const KEY = 'obim-nalog-v1', ORD = 'obim-porudzbine-v1', CART = 'obim-korpa-v1', PKEY = 'obim-nalog-pending';
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const write = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch {} };
  const readOrders = () => { try { return JSON.parse(localStorage.getItem(ORD)) || []; } catch { return []; } };
  const readPending = () => { try { return JSON.parse(sessionStorage.getItem(PKEY)); } catch { return null; } };
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const err = (id, msg) => { const e = $(id); e.textContent = msg; e.hidden = !msg; };
  const go = () => location.replace('nalog.html');

  /* ---------- Jezik: na telefonu se bira ovde (nema ga u gornjem zaglavlju) ---------- */
  document.querySelectorAll('.p-lang').forEach(el => {
    const cur = JEZIK.lang;
    el.innerHTML = `<span>${L('Jezik sajta', 'Site language')}</span>
      <div class="lang lang-lg" role="group" aria-label="${L('Jezik', 'Language')}">${[['sr', 'Srpski'], ['en', 'English']].map(([k, n]) =>
        `<a href="${JEZIK.href(k)}" data-lang="${k}" hreflang="${k}" lang="${k}"${cur === k ? ' aria-current="true"' : ''}>${n}</a>`).join('')}</div>`;
  });

  const authWrap = $('#authWrap'), viewAuth = $('#viewAuth'), viewVerify = $('#viewVerify'), viewProfile = $('#viewProfile');
  const loginForm = $('#loginForm'), regForm = $('#regForm'), verifyForm = $('#verifyForm');

  /* ---------- Zaglavlje: ime i slika odmah posle izmene ---------- */
  const refreshHeader = () => {
    const a = read(), me = $('.hdr .me'); if (!me || !a) return;
    me.setAttribute('aria-label', 'Moj nalog: ' + (a.ime || a.email));
    me.innerHTML = `<span class="av">${a.slika ? `<img src="${a.slika}" alt="">` : ICON.user}</span><span class="nm">${esc(firstName(a))}</span>`;
  };

  /* ---------- Prijava / registracija ---------- */
  const showTab = which => {
    const login = which === 'login';
    $('#tabLogin').setAttribute('aria-selected', login); $('#tabReg').setAttribute('aria-selected', !login);
    loginForm.hidden = !login; regForm.hidden = login;
    err('#loginErr', ''); err('#regErr', '');
  };
  $('#tabLogin').addEventListener('click', () => showTab('login'));
  $('#tabReg').addEventListener('click', () => showTab('reg'));
  viewAuth.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) showTab(b.dataset.go); });
  if (location.hash === '#registracija') showTab('reg');

  loginForm.addEventListener('submit', e => {
    e.preventDefault();
    const f = loginForm.elements, email = f.email.value.trim().toLowerCase();
    if (!emailOk(email)) return err('#loginErr', L('Unesite ispravnu adresu e-pošte.', 'Please enter a valid email address.'));
    if (!f.lozinka.value) return err('#loginErr', L('Unesite lozinku.', 'Please enter your password.'));
    const p = read();
    if (!p || p.email !== email) return err('#loginErr', L('Nalog sa ovom adresom ne postoji na ovom uređaju. Registrujte se.', 'There is no account with this address on this device. Please register.'));
    write({ ...p, in: true }); go();
  });

  regForm.addEventListener('submit', e => {
    e.preventDefault();
    const f = regForm.elements;
    const ime = f.ime.value.trim(), email = f.email.value.trim().toLowerCase(), tel = f.tel.value.trim();
    if (ime.length < 2) return err('#regErr', L('Unesite ime i prezime.', 'Please enter your full name.'));
    if (!emailOk(email)) return err('#regErr', L('Unesite ispravnu adresu e-pošte.', 'Please enter a valid email address.'));
    if (f.lozinka.value.length < 8) return err('#regErr', L('Lozinka mora imati najmanje 8 znakova.', 'The password must be at least 8 characters long.'));
    if (!f.pristanak.checked) return err('#regErr', L('Potvrdite saglasnost da nastavite.', 'Please tick the consent box to continue.'));
    err('#regErr', '');
    startVerify({ ime, email, tel });           // lozinka se namerno ne čuva
  });

  /* ---------- Potvrda e-pošte kodom ----------
     Kod stiže mejlom preko EmailJS (config.js → emailjs). Bez toga radi probni režim i kod se prikazuje na ekranu. */
  const ej = cfg.emailjs || {};
  const mailReady = !!(ej.serviceId && ej.templateId && ej.publicKey);
  const newCode = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
  const sendCode = async p => {
    if (!mailReady) return false;
    const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service_id: ej.serviceId, template_id: ej.templateId, user_id: ej.publicKey,
        template_params: { to_email: p.email, to_name: p.ime, code: p.code } }),
    });
    if (!r.ok) throw new Error('mail');
    return true;
  };
  const showVerify = (p, mailed) => {
    viewAuth.hidden = true; viewVerify.hidden = false;
    $('#vInfo').textContent = mailed
      ? L(`Poslali smo kod na ${p.email}. Unesite ga ispod — važi 10 minuta. Proverite i neželjenu poštu.`, `We sent a code to ${p.email}. Enter it below — it is valid for 10 minutes. Check your spam folder too.`)
      : L(`Unesite kod za adresu ${p.email}.`, `Enter the code for ${p.email}.`);
    const demo = $('#vDemo'); demo.hidden = mailed;
    if (!mailed) { demo.innerHTML = L('<b>Probni režim.</b> Slanje mejla još nije povezano, pa se kod prikazuje ovde: ', '<b>Test mode.</b> Email sending is not connected yet, so the code is shown here: ') + '<b class="c"></b>'; $('.c', demo).textContent = p.code; }
    verifyForm.kod.value = ''; err('#vErr', ''); verifyForm.kod.focus({ preventScroll: true });
  };
  async function startVerify(data) {
    const p = { ...data, code: newCode(), exp: Date.now() + 10 * 60 * 1000, tries: 0 };
    let mailed = false;
    try { mailed = await sendCode(p); }
    catch { return err('#regErr', L('Slanje e-pošte nije uspelo. Proverite adresu i pokušajte ponovo.', 'Sending the email failed. Check the address and try again.')); }
    p.mailed = mailed; sessionStorage.setItem(PKEY, JSON.stringify(p));
    showVerify(p, mailed);
  }
  verifyForm.addEventListener('submit', e => {
    e.preventDefault();
    const p = readPending(); if (!p) return err('#vErr', L('Sesija je istekla. Registrujte se ponovo.', 'The session has expired. Please register again.'));
    if (Date.now() > p.exp) return err('#vErr', L('Kod je istekao. Pošaljite novi.', 'The code has expired. Send a new one.'));
    if (p.tries >= 5) return err('#vErr', L('Previše pokušaja. Pošaljite novi kod.', 'Too many attempts. Send a new code.'));
    if (verifyForm.kod.value.trim() !== p.code) { p.tries++; sessionStorage.setItem(PKEY, JSON.stringify(p)); return err('#vErr', L('Kod nije tačan.', 'The code is incorrect.')); }
    sessionStorage.removeItem(PKEY);
    write({ ime: p.ime, email: p.email, tel: p.tel, in: true, verified: true, via: 'email' }); go();
  });
  let cool = 0;
  $('#vResend').addEventListener('click', async () => {
    const p = readPending(); if (!p) return;
    if (Date.now() < cool) return err('#vErr', L('Sačekajte nekoliko sekundi pre novog koda.', 'Please wait a few seconds before requesting a new code.'));
    cool = Date.now() + 30000;
    Object.assign(p, { code: newCode(), exp: Date.now() + 10 * 60 * 1000, tries: 0 });
    sessionStorage.setItem(PKEY, JSON.stringify(p));
    try { showVerify(p, await sendCode(p)); } catch { err('#vErr', L('Slanje nije uspelo. Pokušajte kasnije.', 'Sending failed. Please try again later.')); }
  });
  $('#vBack').addEventListener('click', () => { sessionStorage.removeItem(PKEY); viewVerify.hidden = true; viewAuth.hidden = false; showTab('reg'); });

  /* ---------- Probna prijava jednim klikom (config.js → probnaPrijava: true) ---------- */
  if (cfg.probnaPrijava) {
    const quick = $('#quickLogin'); quick.hidden = false;
    quick.addEventListener('click', () => {
      sessionStorage.removeItem(PKEY);
      const old = read(), same = old && old.email === 'jovan.savic@primer.test' ? old : {};
      write({ tel: '', ...same, ime: 'Jovan Savić', email: 'jovan.savic@primer.test', in: true, via: 'proba' });
      // primeri ranijih porudžbina, jasno označeni kao primer
      if (!readOrders().length) {
        const mk = (id, daysAgo, items, pay) => {
          const stavke = items.map(([pid, q]) => { const p = PROIZVODI.find(x => x.id === pid); return p && { id: p.id, naziv: p.naziv, q, jedinica: p.jedinica || 'kom', cena: p.cena || 0 }; }).filter(Boolean);
          return { id, t: Date.now() - daysAgo * 864e5, placanje: pay, primer: true, naUpit: false, stavke, ukupno: stavke.reduce((s, x) => s + x.cena * x.q, 0) };
        };
        const demo = [mk('P-PRIMER1', 12, [['p-002', 20], ['b-001', 1]], L('Pouzećem', 'Cash on delivery')), mk('P-PRIMER2', 41, [['s-001', 1], ['n-001', 1]], L('Lično u radnji', 'In store'))];
        try { localStorage.setItem(ORD, JSON.stringify(demo)); } catch {}
      }
      go();
    });
  }

  /* ---------- Google, Apple, Facebook ----------
     Svaka radi tek kad se u config.js upiše njen ključ; do tada dugme javlja da nije povezano. */
  const val = k => String(cfg[k] || '').trim();
  const NOTE = '#socialErr';
  const fromJwt = t => {
    const b = t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(atob(b).split('').map(c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join('')));
  };
  const finish = (provider, ime, email) => {
    const old = read() || {};
    write({ ...old, ime: ime || old.ime || '', email: (email || old.email || '').toLowerCase(), in: true, via: provider }); go();
  };
  const loadScript = src => new Promise((ok, fail) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = ok; s.onerror = fail; document.head.appendChild(s); });
  const notConnected = (btn, name) => btn.addEventListener('click', () => err(NOTE, L(`Prijava preko ${name} još nije povezana. Za sada se prijavite e-poštom.`, `Sign-in with ${name} is not connected yet. For now, please sign in with email.`)));
  const failed = name => err(NOTE, L(`Prijava preko ${name} nije uspela. Pokušajte ponovo ili se prijavite e-poštom.`, `Sign-in with ${name} failed. Try again or sign in with email.`));

  const gBtn = $('#googleBtn'), gHolder = $('#googleHolder'), gId = val('googleClientId');
  if (!gId) notConnected(gBtn, L('Google-a', 'Google'));
  else loadScript('https://accounts.google.com/gsi/client').then(() => {
    google.accounts.id.initialize({ client_id: gId, callback: r => { try { const u = fromJwt(r.credential); finish('google', u.name, u.email); } catch { failed(L('Google-a', 'Google')); } } });
    google.accounts.id.renderButton(gHolder, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: 'sr', width: Math.min(360, gHolder.parentElement.clientWidth || 360) });
    gHolder.hidden = false; gBtn.hidden = true;
  }).catch(() => err(NOTE, L('Google trenutno nije dostupan. Prijavite se e-poštom.', 'Google is not available right now. Please sign in with email.')));

  const aBtn = $('#appleBtn'), aId = val('appleClientId'), aUri = val('appleRedirectUri');
  if (!aId || !aUri) notConnected(aBtn, L('Apple-a', 'Apple'));
  else aBtn.addEventListener('click', async () => {
    try {
      if (!window.AppleID) await loadScript('https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js');
      AppleID.auth.init({ clientId: aId, scope: 'name email', redirectURI: aUri, usePopup: true });
      const r = await AppleID.auth.signIn(), u = fromJwt(r.authorization.id_token);
      finish('apple', r.user && r.user.name ? [r.user.name.firstName, r.user.name.lastName].filter(Boolean).join(' ') : '', u.email);
    } catch (e) { if (!e || e.error !== 'popup_closed_by_user') failed(L('Apple-a', 'Apple')); }
  });

  const fBtn = $('#fbBtn'), fId = val('facebookAppId');
  if (!fId) notConnected(fBtn, L('Facebook-a', 'Facebook'));
  else fBtn.addEventListener('click', async () => {
    try {
      if (!window.FB) { await loadScript('https://connect.facebook.net/sr_RS/sdk.js'); FB.init({ appId: fId, version: 'v19.0', cookie: true, xfbml: false }); }
      FB.login(r => { if (r.authResponse) FB.api('/me', { fields: 'name,email' }, u => (u && !u.error) ? finish('facebook', u.name, u.email) : failed('Facebook-a')); }, { scope: 'public_profile,email' });
    } catch { failed('Facebook-a'); }
  });

  /* ---------- Profil ---------- */
  const paintAvatar = p => {
    const av = $('#avatar'); let ini = $('.ini', av);
    if (!ini) { ini = document.createElement('span'); ini.className = 'ini'; av.prepend(ini); }
    av.style.backgroundImage = p.slika ? `url(${p.slika})` : '';
    ini.textContent = p.slika ? '' : (p.ime || p.email || '?').trim().charAt(0).toUpperCase();
    $('#avatarDel').hidden = !p.slika;
  };
  const renderOrders = () => {
    const list = readOrders().sort((a, b) => b.t - a.t);
    $('#ordCount').textContent = list.length; $('#ordCount').hidden = !list.length;
    $('#ordersEmpty').hidden = list.length > 0;
    $('#orderList').innerHTML = list.map(o => `
      <li class="ord">
        <div class="ord-h"><b>${L('Porudžbina', 'Order')} ${esc(o.id)}</b>
          <span>${new Date(o.t).toLocaleDateString(APP.locale, { day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
        <ul>${(o.stavke || []).map(s => `<li><span>${esc((APP.byId(s.id) || s).naziv)} × ${s.q} ${esc(APP.unitName(s.jedinica))}</span><span>${s.cena ? money(s.cena * s.q) : L('na upit', 'on request')}</span></li>`).join('')}</ul>
        <div class="ord-f"><div><b>${money(o.ukupno || 0)}${o.naUpit ? L(' + na upit', ' + on request') : ''}</b><br><small>${L('Plaćanje', 'Payment')}: ${esc(o.placanje || L('Pouzećem', 'Cash on delivery'))}</small></div>
          <button type="button" class="btn btn-line btn-sm" data-again="${esc(o.id)}"><span>${L('Ponovi porudžbinu', 'Order again')}</span></button></div>
      </li>`).join('');
  };
  const PANELS = { Data: 'panelData', Orders: 'panelOrders', Pay: 'panelPay' };
  const showPanel = which => Object.entries(PANELS).forEach(([k, id]) => { const on = k === which; $('#' + id).hidden = !on; $('#pt' + k).setAttribute('aria-selected', on); });
  Object.keys(PANELS).forEach(k => $('#pt' + k).addEventListener('click', () => showPanel(k)));

  const showProfile = () => {
    const p = read();
    authWrap.hidden = true; viewProfile.hidden = false;
    $('#pName').textContent = p.ime || L('Moj nalog', 'My account');
    $('#pMail').textContent = p.email || '';
    paintAvatar(p);
    const f = $('#profileForm').elements;
    f.ime.value = p.ime || ''; f.tel.value = p.tel || ''; f.email.value = p.email || ''; f.adresa.value = p.adresa || ''; f.grad.value = p.grad || '';
    renderOrders();
    showPanel(location.hash === '#porudzbine' ? 'Orders' : location.hash === '#placanje' ? 'Pay' : 'Data');
  };

  $('#profileForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target.elements;
    if (f.ime.value.trim().length < 2) return err('#pErr', L('Unesite ime i prezime.', 'Please enter your full name.'));
    err('#pErr', '');
    write({ ...read(), ime: f.ime.value.trim(), tel: f.tel.value.trim(), adresa: f.adresa.value.trim(), grad: f.grad.value.trim() });
    $('#pName').textContent = f.ime.value.trim();
    paintAvatar(read()); refreshHeader();
    const ok = $('#pOk'); ok.hidden = false; setTimeout(() => (ok.hidden = true), 2500);
  });

  // profilna slika: isečena na kvadrat 256 px i sačuvana u pregledaču
  $('#avatarFile').addEventListener('change', e => {
    const file = e.target.files && e.target.files[0]; e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
      const m = Math.min(img.width, img.height);
      c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, S, S);
      URL.revokeObjectURL(url);
      write({ ...read(), slika: c.toDataURL('image/jpeg', .85) });
      paintAvatar(read()); refreshHeader();
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  });
  $('#avatarDel').addEventListener('click', () => { const p = read(); delete p.slika; write(p); paintAvatar(p); refreshHeader(); });

  // ponovi porudžbinu: stavke idu u korpu
  $('#orderList').addEventListener('click', e => {
    const b = e.target.closest('[data-again]'); if (!b) return;
    const o = readOrders().find(x => x.id === b.dataset.again); if (!o) return;
    o.stavke.forEach(s => { if (APP.byId(s.id)) APP.add(s.id, s.q); });
    APP.openCart();
  });

  $('#logoutBtn').addEventListener('click', () => { const p = read(); if (p) write({ ...p, in: false }); go(); });

  const me = read();
  if (me && me.in) showProfile();
  else { const pp = readPending(); if (pp && Date.now() < pp.exp) showVerify(pp, !!pp.mailed); }
})();
