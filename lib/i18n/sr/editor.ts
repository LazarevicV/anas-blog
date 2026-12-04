/** Tekstovi editora sadržaja (toolbar, dijalozi, poruke). Vlasnik: podagent 2 (Editor). */
export const editorText = {
  editorLabel: "Sadržaj teksta",
  placeholder: "Počni da pišeš… (æ ø å su u traci iznad)",
  toolbarLabel: "Alati za uređivanje",
  loading: "Učitavanje editora…",

  groups: {
    history: "Istorija",
    block: "Vrsta bloka",
    marks: "Oblikovanje teksta",
    colors: "Boje",
    align: "Poravnanje",
    lists: "Liste",
    insert: "Ubacivanje",
    special: "Norveška slova",
  },

  history: {
    undo: "Poništi",
    redo: "Ponovi",
  },

  block: {
    trigger: "Vrsta bloka",
    paragraph: "Paragraf",
    heading: (level: number) => `Naslov ${level}`,
  },

  marks: {
    bold: "Podebljano",
    italic: "Kurziv",
    underline: "Podvučeno",
    strike: "Precrtano",
    superscript: "Eksponent",
    subscript: "Indeks",
    code: "Kod u tekstu",
  },

  colors: {
    text: "Boja teksta",
    highlight: "Isticanje",
    textHeading: "Boja teksta",
    highlightHeading: "Boja isticanja",
    remove: "Ukloni boju",
    removeHighlight: "Ukloni isticanje",
    names: {
      fjord: "Fjord plava",
      teal: "Tirkizna",
      green: "Zelena",
      violet: "Ljubičasta",
      red: "Crvena",
      amber: "Ćilibar",
      slate: "Siva",
      yellow: "Žuta",
      mint: "Menta",
      sky: "Nebo",
      lilac: "Lila",
      rose: "Ruža",
    },
  },

  align: {
    left: "Poravnaj levo",
    center: "Centriraj",
    right: "Poravnaj desno",
    justify: "Obostrano poravnanje",
  },

  lists: {
    bullet: "Nabrajanje",
    ordered: "Numerisana lista",
    task: "Lista zadataka",
  },

  insert: {
    link: "Link",
    blockquote: "Citat",
    codeBlock: "Blok koda",
    horizontalRule: "Horizontalna linija",
    image: "Slika",
    uploadImage: "Otpremi sliku…",
    pickImage: "Iz biblioteke…",
    youtube: "YouTube video",
    glossary: "Rečnik",
    table: "Tabela",
  },

  special: {
    insert: (ch: string) => `Ubaci „${ch}"`,
  },

  link: {
    heading: "Link",
    urlLabel: "Adresa (URL)",
    urlPlaceholder: "https://… ili mailto:…",
    save: "Primeni",
    remove: "Ukloni link",
    open: "Otvori u novom tabu",
    invalid: "Unesi ispravnu adresu koja počinje sa http://, https:// ili mailto:",
    selectTextFirst: "Označi tekst ili unesi adresu i biće ubačena kao tekst.",
  },

  taskItem: {
    checkboxLabel: (text: string, checked: boolean) =>
      `${checked ? "Označi kao neurađeno" : "Označi kao urađeno"}: ${text || "prazna stavka"}`,
  },

  table: {
    menu: "Tabela",
    insert: "Ubaci tabelu 3 × 3",
    addRowBefore: "Dodaj red iznad",
    addRowAfter: "Dodaj red ispod",
    deleteRow: "Obriši red",
    addColumnBefore: "Dodaj kolonu levo",
    addColumnAfter: "Dodaj kolonu desno",
    deleteColumn: "Obriši kolonu",
    toggleHeaderRow: "Zaglavlje (prvi red)",
    toggleHeaderColumn: "Zaglavlje (prva kolona)",
    mergeCells: "Spoji ćelije",
    splitCell: "Razdvoji ćeliju",
    deleteTable: "Obriši tabelu",
    regionLabel: "Tabela",
  },

  image: {
    uploading: "Otpremanje slike…",
    uploadFailed: "Otpremanje slike nije uspelo.",
    notAnImage: "Izabrani fajl nije slika.",
    altLabel: "Alternativni tekst (obavezno)",
    altPlaceholder: "Opiši šta je na slici",
    altMissing: "Nedostaje alternativni tekst",
    captionLabel: "Potpis (opciono)",
    captionPlaceholder: "Potpis ispod slike",
    alignLeft: "Slika levo",
    alignCenter: "Slika u sredini",
    alignRight: "Slika desno",
    alignFull: "Puna širina",
    resize: "Promeni širinu slike (strelice levo i desno)",
    resetSize: "Prirodna veličina",
    remove: "Ukloni sliku",
    edit: "Uredi sliku",
    done: "Gotovo",
  },

  youtube: {
    heading: "YouTube video",
    urlLabel: "Adresa videa",
    urlPlaceholder: "https://www.youtube.com/watch?v=…",
    hint: "Prihvata youtube.com/watch, youtu.be i shorts linkove. Video se ugrađuje preko youtube-nocookie.com.",
    invalid: "Ovo nije ispravan YouTube link.",
    insert: "Ubaci video",
    iframeTitle: "YouTube video",
  },

  glossary: {
    label: "Rečnik",
    heading: "Rečnik",
    description: "Norveška reč sa prevodom i napomenom.",
    wordLabel: "Norveška reč",
    wordPlaceholder: "f.eks. koselig",
    translationLabel: "Prevod",
    translationPlaceholder: "prijatno, ušuškano",
    noteLabel: "Napomena (opciono)",
    notePlaceholder: "pridev; izgovor, rod, upotreba…",
    save: "Sačuvaj",
    insert: "Ubaci",
    edit: "Uredi rečnik",
    remove: "Ukloni blok",
    required: "Reč i prevod su obavezni.",
  },

  dialog: {
    cancel: "Otkaži",
    close: "Zatvori",
  },

  status: {
    words: (n: number) => `${n} ${pluralWords(n)}`,
    characters: (n: number) => `${n} ${pluralCharacters(n)}`,
    readingTime: (n: number) => `~${n} min čitanja`,
    label: "Statistika teksta",
  },
} as const;

/** Srpska množina: 1 reč, 2–4 reči, 5+ reči (11–14 su uvek „reči"). */
function pluralWords(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "reč";
  return "reči";
}

function pluralCharacters(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  return mod10 === 1 && mod100 !== 11 ? "karakter" : "karaktera";
}

/** Tekstovi razvojnog playground-a (/editor-playground, samo u razvoju). */
export const editorPlaygroundText = {
  title: "Editor playground",
  intro:
    "Razvojna strana za proveru editora. Slike se otpremaju lažno (data URL), pa se u pregledu ne prikazuju: serializer namerno propušta samo https slike. Za sliku u pregledu izaberi „Iz biblioteke…”.",
  simulateError: "Simuliraj grešku pri otpremanju",
  readOnly: "Samo čitanje",
  tabs: { preview: "Pregled", html: "HTML", json: "JSON", toc: "Sadržaj (TOC)" },
  rendering: "Renderovanje…",
  stats: (words: number, minutes: number) => `${words} reči · ${minutes} min`,
  emptyToc: "Nema naslova H2–H4.",
  mockUploadError: "Simulirana greška servera.",
} as const;
