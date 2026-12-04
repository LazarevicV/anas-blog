/**
 * Tekstovi javnog dela sajta (početna, blog, tekst, reč dana, o meni, kontakt, privatnost).
 * Vlasnik: podagent 1 (Javni sajt). Uvozi se direktno dok se ne doda u lib/i18n/index.ts.
 */
export const publicText = {
  home: {
    metaTitle: "Norveški jezik, književnost i kultura",
    heroEyebrow: "Hei og velkommen",
    heroCta: "Čitaj tekstove",
    heroSecondaryCta: "Reč dana",
    featuredTitle: "Izdvojeno",
    featuredText: "Tekstovi od kojih je dobro početi.",
    latestTitle: "Najnovije",
    latestText: "Sveže sa fjorda.",
    allPosts: "Svi tekstovi",
    categoriesTitle: "Teme",
    categoriesText: "Jezik, knjige, kultura i studiranje: izaberite stazu.",
    newsletterTitle: "Pismo sa fjorda",
    newsletterText: "Novi tekstovi i reči stižu povremeno u vaš inbox. Bez spama, odjava jednim klikom.",
  },
  post: {
    readingTime: (n: number) => `${n} min čitanja`,
    publishedOn: "Objavljeno",
    updatedOn: "Ažurirano",
    category: "Kategorija",
    tags: "Oznake",
    toc: "Sadržaj",
    related: "Možda vas zanima i",
    newsletterTitle: "Sviđa vam se tekst?",
    newsletterText: "Prijavite se na pismo sa fjorda i novi tekstovi stižu direktno vama.",
    readingProgress: "Napredak čitanja",
    backToBlog: "Svi tekstovi",
  },
  share: {
    title: "Podelite tekst",
    native: "Podeli",
    copy: "Kopiraj link",
    copied: "Link je kopiran.",
    copyFailed: "Kopiranje nije uspelo.",
    facebook: "Podeli na Facebook-u",
    linkedin: "Podeli na LinkedIn-u",
    x: "Podeli na X-u",
    email: "Pošalji link email-om",
    emailLabel: "Email",
    newTabHint: "(otvara se u novom prozoru)",
    newTab: (label: string) => `${label} (otvara se u novom prozoru)`,
    emailSubject: (title: string) => `Preporuka za čitanje: ${title}`,
  },
  blog: {
    title: "Tekstovi",
    description:
      "Svi tekstovi o norveškom jeziku, književnosti, kulturi i studiranju. Pretražite ih ili filtrirajte po temi i oznaci.",
    searchLabel: "Pretraga tekstova",
    searchPlaceholder: "Pretraži, npr. „koselig” ili „Ibsen”",
    searchSubmit: "Traži",
    searchHint: "Pretraga ne pravi razliku između velikih i malih slova ni dijakritika (å = a, ø = o).",
    filterCategory: "Tema",
    filterTag: "Oznaka",
    allCategories: "Sve teme",
    activeFilters: "Aktivni filteri",
    removeFilter: (label: string) => `Ukloni filter: ${label}`,
    clearAll: "Ukloni sve filtere",
    queryLabel: (q: string) => `„${q}”`,
    results: (n: number) => {
      const m10 = n % 10;
      const m100 = n % 100;
      const word = m10 === 1 && m100 !== 11 ? "tekst" : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? "teksta" : "tekstova";
      return `${n} ${word}`;
    },
    emptyTitle: "Nema tekstova za ovaj izbor",
    emptyText: "Pokušajte sa drugom rečju ili uklonite neki od filtera.",
    emptyNoPosts: "Još nema objavljenih tekstova. Uskoro!",
    tagsTitle: "Oznake",
  },
  pagination: {
    label: "Stranice",
    previous: "Prethodna",
    next: "Sledeća",
    previousAria: "Prethodna stranica",
    nextAria: "Sledeća stranica",
    page: (n: number) => `Stranica ${n}`,
    pageOf: (n: number, total: number) => `Stranica ${n} od ${total}`,
  },
  category: {
    eyebrow: "Tema",
    metaDescription: (name: string) => `Tekstovi u kategoriji „${name}”: norveški jezik, književnost i kultura.`,
    allCategories: "Sve teme",
    empty: "U ovoj temi još nema tekstova.",
  },
  tag: {
    eyebrow: "Oznaka",
    title: (name: string) => `#${name}`,
    metaTitle: (name: string) => `Oznaka: ${name}`,
    metaDescription: (name: string) => `Svi tekstovi sa oznakom „${name}”.`,
    empty: "Sa ovom oznakom još nema tekstova.",
  },
  word: {
    title: "Reč dana",
    eyebrow: "Dagens ord",
    metaDescription:
      "Svakog dana jedna norveška reč: izgovor, rod, prevod na srpski i primer upotrebe. Plus arhiva prethodnih reči.",
    intro: "Svakog dana jedna norveška reč, sa izgovorom, prevodom i primerom iz svakodnevnog govora.",
    today: "Današnja reč",
    pronunciation: "Izgovor",
    partOfSpeech: "Vrsta reči",
    gender: "Rod",
    translation: "Prevod",
    example: "Primer",
    note: "Napomena",
    listen: "Poslušaj izgovor",
    stop: "Zaustavi",
    more: "Sve reči",
    archive: "Arhiva",
    archiveText: "Reči prethodnih dana.",
    archiveEmpty: "Arhiva je još prazna.",
    none: "Reč dana se upravo bira. Navratite uskoro.",
  },
  about: {
    title: "O meni",
    metaDescription: "Ko piše ovaj blog o norveškom jeziku, književnosti i kulturi.",
    eyebrow: "Hei, jeg heter",
    avatarAlt: "Ilustrovani avatar: planine i aurora",
    readPosts: "Pročitajte tekstove",
    contact: "Pišite mi",
    topicsTitle: "O čemu pišem",
    social: "Na mrežama",
  },
  contact: {
    title: "Kontakt",
    metaDescription: "Pitanja o norveškom, studijama, saradnji ili predlog za tekst? Pošaljite poruku.",
    intro:
      "Imate pitanje o norveškom jeziku, studijama ili knjigama, predlog za tekst ili ideju za saradnju? Pišite. Odgovaram čim stignem.",
    elsewhere: "Drugi načini",
    email: "Email",
  },
  privacy: {
    title: "Politika privatnosti",
    metaDescription: "Koje podatke ovaj blog prikuplja, zašto i kako se njima rukuje.",
    updated: "Poslednje ažuriranje:",
    updatedPlaceholder: "[PLACEHOLDER: datum ažuriranja]",
    intro:
      "Ovaj blog prikuplja što manje podataka. Ovde je opisano koje podatke sajt obrađuje, zašto, ko im ima pristup i kako možete da tražite njihovu izmenu ili brisanje.",
    tocTitle: "Na ovoj strani",
    sections: [
      {
        id: "rukovalac",
        title: "Ko je rukovalac podacima",
        paragraphs: [
          "Rukovalac podacima je autorka ovog bloga: [PLACEHOLDER: ime i prezime rukovaoca].",
          "Za sva pitanja o podacima o ličnosti pišite na [PLACEHOLDER: email adresa za pitanja o privatnosti] ili preko kontakt forme na sajtu.",
        ],
      },
      {
        id: "komentari",
        title: "Komentari",
        paragraphs: [
          "Kada ostavite komentar, čuvaju se ime koje ste uneli, email adresa i tekst komentara, kao i vreme slanja.",
          "Ime i tekst komentara se javno prikazuju ispod teksta, i to tek kada administratorka odobri komentar. Email adresa se nikada ne objavljuje i ne prikazuje se drugim posetiocima; vidi je samo administratorka.",
        ],
      },
      {
        id: "newsletter",
        title: "Newsletter („Pismo sa fjorda”)",
        paragraphs: [
          "Za prijavu na newsletter čuva se vaša email adresa, datum prijave i mesto na sajtu sa kog ste se prijavili (npr. početna strana ili tekst), radi jednostavne statistike.",
          "Kada je podešen servis za slanje emailova, prijava postaje aktivna tek kada je potvrdite klikom na link iz poruke koju dobijete. U svakom pismu postoji link za odjavu; posle odjave vam više ne stižu pisma.",
        ],
      },
      {
        id: "kontakt",
        title: "Kontakt forma",
        paragraphs: [
          "Kada pošaljete poruku preko kontakt forme, čuvaju se ime, email adresa, tema (ako je unesete) i tekst poruke. Ovi podaci služe samo da bi vam se odgovorilo i ne objavljuju se.",
        ],
      },
      {
        id: "zastita",
        title: "Zaštita od zloupotrebe i brojanje pregleda",
        paragraphs: [
          "Da bi se sprečili spam i zloupotreba formi (komentari, newsletter, kontakt), sajt ograničava broj pokušaja sa jedne adrese. Za to se koristi heširana IP adresa: IP adresa se jednosmerno pretvara u niz znakova uz tajni dodatak, pa se iz zapisa ne može pročitati prava adresa. IP adresa se nikada ne čuva u izvornom obliku. Zapisi za ograničavanje pokušaja važe kratko i zatim se brišu.",
          "Uz komentar i kontakt poruku čuva se i heširana IP adresa, radi prepoznavanja ponovljene zloupotrebe.",
          "Sajt broji koliko puta je svaki tekst pročitan. Broj je zbirni: ne beleži se ko je pročitao tekst. Da se isto čitanje ne bi brojalo više puta, heširana IP adresa se privremeno pamti zajedno sa tekstom (najviše 6 sati). Pregledi koje generišu pretraživači i drugi automatski programi se ne broje.",
        ],
      },
      {
        id: "kolacici",
        title: "Kolačići i skladište u browseru",
        paragraphs: [
          "Sajt ne koristi kolačiće za praćenje, analitiku ni reklame i ne uključuje skripte trećih strana za praćenje posetilaca.",
          "Jedini kolačić je kolačić sesije za prijavu administratorke u administratorski deo sajta. Posetioci ga ne dobijaju.",
          "Vaš izbor svetle ili tamne teme pamti se samo u vašem browseru (lokalno skladište) i ne šalje se serveru.",
          "Fontovi se učitavaju sa ovog sajta, ne sa servera trećih strana. Ako tekst sadrži ugrađen YouTube video, koristi se YouTube režim pojačane privatnosti (youtube-nocookie.com); kada pokrenete video, YouTube (Google) obrađuje podatke prema svojim pravilima.",
        ],
      },
      {
        id: "obradjivaci",
        title: "Ko obrađuje podatke za nas",
        paragraphs: ["Sajt koristi sledeće servise (obrađivače), koji podatke obrađuju samo radi pružanja svoje usluge:"],
        items: [
          "Vercel — hosting sajta (isporuka strana, tehnički logovi zahteva).",
          "Neon — baza podataka (PostgreSQL) u kojoj se čuvaju tekstovi, komentari, prijave na newsletter i poruke.",
          "UploadThing — skladište slika objavljenih na blogu.",
          "Resend — slanje emailova (potvrda prijave na newsletter, pisma, obaveštenja o porukama), kada je ovaj servis uključen.",
        ],
      },
      {
        id: "cuvanje",
        title: "Koliko dugo se podaci čuvaju",
        paragraphs: [
          "Komentari se čuvaju dok je tekst objavljen ili dok ne zatražite brisanje. Email adresa pretplatnika čuva se dok ste prijavljeni na newsletter. Poruke iz kontakt forme čuvaju se dok je potrebno za odgovor. Zapisi za ograničavanje pokušaja i brojanje pregleda brišu se automatski kada isteknu.",
          "[PLACEHOLDER: tačni rokovi čuvanja, ako se razlikuju od navedenih]",
        ],
      },
      {
        id: "prava",
        title: "Vaša prava",
        paragraphs: [
          "Možete tražiti uvid u podatke koji se o vama čuvaju, njihovu ispravku ili brisanje (npr. brisanje komentara ili email adrese), kao i da se usprotivite obradi. Saglasnost za newsletter možete povući u svakom trenutku linkom za odjavu.",
          "Zahtev pošaljite na kontakt naveden u odeljku „Ko je rukovalac podacima”. Ako smatrate da su vaši podaci obrađeni suprotno propisima, imate pravo da se obratite nadležnom organu za zaštitu podataka o ličnosti.",
        ],
      },
      {
        id: "izmene",
        title: "Izmene ove politike",
        paragraphs: [
          "Ako se način obrade podataka promeni (npr. uvede se novi servis), ova strana će biti ažurirana, a datum ažuriranja na vrhu strane promenjen.",
        ],
      },
    ] as { id: string; title: string; paragraphs: string[]; items?: string[] }[],
  },
  notFound: {
    postTitle: "Tekst nije pronađen",
    postText: "Možda je tekst premešten, još nije objavljen ili adresa nije tačna.",
    taxonomyTitle: "Ova tema ne postoji",
    taxonomyText: "Pogledajte sve tekstove ili izaberite drugu temu.",
    toBlog: "Svi tekstovi",
  },
} as const;
