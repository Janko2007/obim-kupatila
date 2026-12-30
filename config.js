/* =====================================================
   OBIM KUPATILA — podešavanja (menjajte samo ovde)
   Važi za ceo sajt: početnu stranu i prodavnicu.
   ===================================================== */
const OBIM = {
  // Broj telefona, npr. "+381 61 234 5678".
  // Dok je prazan, dugmad "Pozovite" se ne prikazuju.
  telefon: "064 123 4567",

  // Viber / WhatsApp broj u međunarodnom obliku, npr. "+381612345678" (nije obavezno).
  viber: "",
  whatsapp: "",

  // E-pošta na koju stižu porudžbine (nije obavezno).
  email: "",

  // Radno vreme, npr. [["Pon – Pet", "08:00 – 19:00"], ["Subota", "08:00 – 15:00"]]
  // Dok je prazno, radno vreme se ne prikazuje.
  radnoVreme: [],
  // Isto na engleskom, npr. [["Mon – Fri", "08:00 – 19:00"], ["Saturday", "08:00 – 15:00"]]
  radnoVreme_en: [],

  // Fotografije za galeriju na početnoj strani.
  // Nova slika: ubacite fajl u folder "slike" i dodajte red ispod — to je sve.
  // Bilo koja veličina i oblik (uspravna, vodoravna, kvadratna) se sama lepo prilagodi,
  // i na izlogu i kada se otvori preko celog ekrana. Opis (alt) je nepotreban ali koristan; alt_en je opis na engleskom.
  slike: [
    { src: "kupatilo-led-ogledalo.webp", alt: "Kupatilo sa ovalnim LED ogledalom, crnim ormarićem i staklenim lavaboom", alt_en: "Bathroom with an oval LED mirror, black vanity unit and glass basin" },
    { src: "dva-ogledala.webp", alt: "Dva ovalna ogledala sa zlatnim ramom i stakleni lavaboi", alt_en: "Two oval gold-framed mirrors and glass basins" },
    { src: "lavabo-cvece.webp", alt: "Beli lavabo, zlatna baterija i ogledalo", alt_en: "White basin, gold tap and mirror" },
    { src: "zlatna-baterija.webp", alt: "Zlatna visoka baterija uz LED ogledalo", alt_en: "Tall gold tap beside an LED mirror" },
    { src: "onix-zid.webp", alt: "Zid od oniks pločica sa nišom i konzolnom šoljom", alt_en: "Onyx tile wall with a niche and a wall-hung toilet" },
    { src: "travertin-detalji.webp", alt: "Travertin pločica sa crnim detaljima, zlatnim cvetom i drvetom", alt_en: "Travertine tile with black details, a gold flower and wood" },
  ],

  // Valuta u prodavnici
  // Prijava preko Google-a: nalepite OAuth Client ID iz Google Cloud Console (Web application).
  // Dok je prazno, dugme "Nastavi sa Google-om" samo javlja da prijava nije povezana.
  googleClientId: "",
  // Apple: Services ID iz Apple Developer naloga + adresa za povratak (https, tvoj domen).
  appleClientId: "",
  appleRedirectUri: "",
  // Facebook: App ID iz Meta for Developers.
  facebookAppId: "",
  // Slanje koda za potvrdu e-pošte preko EmailJS (emailjs.com). Šablon treba da koristi: {{to_email}}, {{to_name}}, {{code}}.
  emailjs: { serviceId: "", templateId: "", publicKey: "" },
  // Dok traje probni period: dugme za prijavu jednim klikom kao "Jovan Savić". Pre objavljivanja sajta stavite false.
  probnaPrijava: true,
  valuta: "RSD",
};
