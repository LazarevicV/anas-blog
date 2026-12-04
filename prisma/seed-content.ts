/**
 * Primer sadržaja za razvoj. Tekstovi su opšti (o norveškom jeziku), NE govore ništa o autorki.
 * Tiptap JSON se pravi malim pomoćnim funkcijama ispod.
 */
import type { JSONContent } from "@tiptap/core";
import type { TiptapDoc } from "@/lib/types/editor";

type Mark = "bold" | "italic" | "underline" | "strike" | "code";
type Inline = string | { text: string; marks?: Mark[]; href?: string };

const txt = (i: Inline): JSONContent => {
  if (typeof i === "string") return { type: "text", text: i };
  const marks: JSONContent["marks"] = (i.marks ?? []).map((m) => ({ type: m }));
  if (i.href) marks.push({ type: "link", attrs: { href: i.href } });
  return { type: "text", text: i.text, ...(marks.length ? { marks } : {}) };
};
const p = (...parts: Inline[]): JSONContent => ({ type: "paragraph", content: parts.map(txt) });
const h = (level: 2 | 3 | 4, text: string): JSONContent => ({
  type: "heading",
  attrs: { level },
  content: [txt(text)],
});
const ul = (...items: Inline[][]): JSONContent => ({
  type: "bulletList",
  content: items.map((parts) => ({ type: "listItem", content: [p(...parts)] })),
});
const ol = (...items: Inline[][]): JSONContent => ({
  type: "orderedList",
  content: items.map((parts) => ({ type: "listItem", content: [p(...parts)] })),
});
const quote = (...parts: Inline[]): JSONContent => ({ type: "blockquote", content: [p(...parts)] });
const hr = (): JSONContent => ({ type: "horizontalRule" });
const doc = (...content: JSONContent[]): TiptapDoc => ({ type: "doc", content });
const b = (text: string): Inline => ({ text, marks: ["bold"] });
const i = (text: string): Inline => ({ text, marks: ["italic"] });

export const categories = [
  {
    slug: "jezik-i-gramatika",
    name: "Jezik i gramatika",
    description: "Kako norveški funkcioniše: gramatika, izgovor, reči.",
    sortOrder: 1,
  },
  {
    slug: "knjizevnost",
    name: "Književnost",
    description: "Norveški pisci, knjige i čitanje u originalu.",
    sortOrder: 2,
  },
  {
    slug: "kultura",
    name: "Kultura",
    description: "Svakodnevica, običaji i reči koje opisuju Norvešku.",
    sortOrder: 3,
  },
  {
    slug: "ucenje-i-studiranje",
    name: "Učenje i studiranje",
    description: "Saveti za učenje norveškog i studiranje skandinavistike.",
    sortOrder: 4,
  },
];

export const tags = [
  { slug: "bokmal", name: "bokmål" },
  { slug: "nynorsk", name: "nynorsk" },
  { slug: "dijalekti", name: "dijalekti" },
  { slug: "vokabular", name: "vokabular" },
  { slug: "izgovor", name: "izgovor" },
  { slug: "red-reci", name: "red reči" },
  { slug: "ibsen", name: "Ibsen" },
  { slug: "pocetnici", name: "za početnike" },
];

export interface SeedPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  status: "PUBLISHED" | "SCHEDULED" | "DRAFT";
  /** Pomeraj od „sada" u danima (negativno = prošlost). */
  publishedOffsetDays: number | null;
  featured: boolean;
  content: TiptapDoc;
}

export const posts: SeedPost[] = [
  {
    slug: "bokmal-i-nynorsk",
    title: "Bokmål i nynorsk: dva pisana standarda jednog jezika",
    excerpt:
      "Norveška ima dva zvanična pisana oblika norveškog jezika. Odakle potiču, po čemu se razlikuju i koji da učite?",
    category: "jezik-i-gramatika",
    tags: ["bokmal", "nynorsk", "dijalekti"],
    status: "PUBLISHED",
    publishedOffsetDays: -21,
    featured: true,
    content: doc(
      p(
        "Kada neko počne da uči norveški, brzo naiđe na iznenađenje: postoje ",
        b("dva zvanična pisana standarda"),
        ", ",
        i("bokmål"),
        " i ",
        i("nynorsk"),
        ". Oba su ravnopravna, oba se uče u školi, a država je dužna da koristi oba.",
      ),
      h(2, "Kratka istorija"),
      p(
        'Posle više vekova unije sa Danskom, pisani jezik u Norveškoj bio je danski. U 19. veku, u vreme nacionalnog buđenja, javila su se dva puta. Jedan je postepeno „norvežanio" danski pisani jezik — iz toga se razvio današnji bokmål. Drugi je predložio lingvista ',
        b("Ivar Aasen"),
        ", koji je proučavao seoske dijalekte i na osnovu njih napravio novi pisani standard, landsmål, današnji nynorsk.",
      ),
      h(2, "Koliko se razlikuju?"),
      p(
        "Razlike su uglavnom u pravopisu i nekim oblicima reči. Govornik jednog standarda bez problema čita drugi. Nekoliko primera:",
      ),
      ul(
        [b("ja"), ": jeg (bokmål) — eg (nynorsk)"],
        [b("ne"), ": ikke — ikkje"],
        [b("šta"), ": hva — kva"],
        [b("kako"), ": hvordan — korleis"],
      ),
      h(3, "A kako se govori?"),
      p(
        "Ne postoji zvanični govorni standard. Norvežani uglavnom govore svoj dijalekt, i na poslu i na televiziji. Zato je slušanje različitih dijalekata važan deo učenja.",
      ),
      h(2, "Koji standard da učim?"),
      p(
        "Većina udžbenika i kurseva za strance koristi bokmål, jer ga piše velika većina Norvežana. Ipak, vredi naučiti da prepoznate i nynorsk: sreće se u književnosti, na zapadu zemlje i u državnim tekstovima.",
      ),
      quote("Dva standarda nisu prepreka nego prozor u istoriju jezika i zemlje."),
    ),
  },
  {
    slug: "koselig-rec-koju-je-tesko-prevesti",
    title: "Koselig: reč koju je teško prevesti",
    excerpt:
      "Ugodno, toplo, prijatno — nijedan prevod ne pogađa sasvim. Šta Norvežani zapravo misle kada kažu koselig?",
    category: "kultura",
    tags: ["vokabular", "pocetnici"],
    status: "PUBLISHED",
    publishedOffsetDays: -12,
    featured: true,
    content: doc(
      p(
        "Ako provedete samo nekoliko dana u Norveškoj, sigurno ćete čuti reč ",
        b("koselig"),
        ". Kaže se za sveće u zimsko popodne, za kafu sa prijateljima, za malu kolibu u planini, pa čak i za razgovor.",
      ),
      h(2, "Šta znači?"),
      p(
        'Rečnik će ponuditi „ugodan", „prijatan" ili „udoban". Ali koselig nije samo opis prostora — to je osećaj topline, bliskosti i opuštenosti. Nešto je koselig kada se u tome ',
        i("dobro osećate sa drugima"),
        ".",
      ),
      h(2, "Srodne reči"),
      ul(
        [b("å kose seg"), " — uživati, opustiti se (često uz nešto prijatno)"],
        [b("kos"), " — u nekim krajevima: zagrljaj, maženje"],
        [b("Så koselig!"), ' — „Baš lepo!", uobičajena reakcija na poziv ili poklon'],
      ),
      h(2, "Zašto je toliko važna?"),
      p(
        "Zime su duge i mračne, pa stvaranje topline u zatvorenom prostoru ima posebno mesto u svakodnevici. Ipak, koselig nije vezan samo za zimu: letnje veče na terasi takođe može biti veoma koselig.",
      ),
      p(
        "Probajte da je upotrebite: ",
        i("Takk for i kveld, det var veldig koselig!"),
        " — Hvala za večeras, bilo je baš prijatno!",
      ),
    ),
  },
  {
    slug: "red-reci-pravilo-v2",
    title: "Red reči u norveškom: pravilo V2",
    excerpt:
      'Zašto se kaže „I dag spiser jeg fisk", a ne „I dag jeg spiser fisk"? Objašnjenje jednog od najvažnijih pravila.',
    category: "jezik-i-gramatika",
    tags: ["red-reci", "pocetnici"],
    status: "PUBLISHED",
    publishedOffsetDays: -6,
    featured: false,
    content: doc(
      p(
        "Srpski ima prilično slobodan red reči. Norveški nema. Najvažnije pravilo koje treba usvojiti zove se ",
        b("V2"),
        " (verb second): u izjavnoj glavnoj rečenici lični glagol je uvek na ",
        b("drugom mestu"),
        ".",
      ),
      h(2, "Osnovni primer"),
      ul([i("Jeg spiser fisk i dag."), " — Jedem ribu danas."], [i("I dag spiser jeg fisk."), " — Danas jedem ribu."]),
      p(
        "Kada rečenica počne nečim drugim osim subjekta (vremenom, mestom, objektom), glagol ostaje na drugom mestu, a subjekat ide ",
        b("posle"),
        ' glagola. Greška „I dag jeg spiser fisk" je jedna od najčešćih kod početnika.',
      ),
      h(2, "Pitanja"),
      p(
        "U pitanjima bez upitne reči glagol dolazi prvi: ",
        i("Spiser du fisk?"),
        " Sa upitnom rečju glagol je opet drugi: ",
        i("Hva spiser du?"),
      ),
      h(2, "Zavisne rečenice"),
      p("U zavisnoj rečenici V2 ne važi, a odrične i slične rečce idu ", b("ispred"), " glagola:"),
      ul(
        [i("Jeg har ikke tid."), " — Nemam vremena."],
        [i("… fordi jeg ikke har tid."), " — … zato što nemam vremena."],
      ),
      h(3, "Kako vežbati"),
      ol(
        ['Napišite deset rečenica koje počinju sa „I dag", „I morgen" ili „Nå".'],
        ["Pročitajte ih naglas i proverite gde je glagol."],
        ['Iste rečenice prebacite u zavisne, sa „fordi" ili „at".'],
      ),
    ),
  },
  {
    slug: "ibsen-i-lutkina-kuca",
    title: 'Ibsen i „Lutkina kuća": zašto se i danas čita',
    excerpt:
      "Drama iz 1879. koja se i dalje igra širom sveta. Kratak uvod u Ibsena za one koji žele da ga čitaju na norveškom.",
    category: "knjizevnost",
    tags: ["ibsen"],
    status: "PUBLISHED",
    publishedOffsetDays: -2,
    featured: true,
    content: doc(
      p(
        b("Henrik Ibsen"),
        " (1828–1906) najpoznatiji je norveški pisac i jedan od najizvođenijih dramatičara na svetu. Drama ",
        i("Et dukkehjem"),
        ' („Lutkina kuća", kod nas poznata i kao „Nora"), premijerno izvedena 1879, i danas izaziva rasprave.',
      ),
      h(2, "O čemu je drama?"),
      p(
        "Nora Helmer živi naizgled srećan građanski život. Kada izađe na videlo tajna koju je godinama krila, menja se način na koji vidi svoj brak i sebe. Kraj drame — zalupljena vrata — postao je jedna od najpoznatijih scena u istoriji pozorišta.",
      ),
      h(2, "Druga važna dela"),
      ul(
        [i("Peer Gynt"), " (1867) — dramska pesma o čoveku koji beži od sebe"],
        [i("Gengangere"), ' (1881) — „Aveti"'],
        [i("Vildanden"), ' (1884) — „Divlja patka"'],
        [i("Hedda Gabler"), " (1890)"],
      ),
      h(2, "Čitanje u originalu"),
      p(
        "Ibsen je pisao jezikom svog vremena, koji je bliži danskom nego današnji bokmål. Zato je za prvo čitanje dobro izabrati moderno izdanje sa osavremenjenim pravopisom i držati prevod pri ruci.",
      ),
      hr(),
      p(
        "Za savremenu norvešku književnost vredi pomenuti i ",
        b("Juna Fosea"),
        " (Jon Fosse), dobitnika Nobelove nagrade za književnost 2023, koji piše na nynorsku.",
      ),
    ),
  },
  {
    slug: "kako-poceti-sa-norveskim",
    title: "Kako početi sa norveškim: praktični saveti",
    excerpt: "Izgovor, slušanje, prve reči i navike koje pomažu. Kratak vodič za prve mesece učenja.",
    category: "ucenje-i-studiranje",
    tags: ["pocetnici", "izgovor", "vokabular"],
    status: "SCHEDULED",
    publishedOffsetDays: 3,
    featured: false,
    content: doc(
      p(
        "Norveški je za govornike srpskog pristupačan jezik: gramatika je jednostavnija nego što deluje, a mnogo reči liči na engleske. Evo nekoliko saveta za početak.",
      ),
      h(2, "Savladajte slova æ, ø i å"),
      ul(
        [b("æ"), ' — otvoreno e, slično glasu u engleskom „bad" (', i("være"), ")"],
        [b("ø"), " — e izgovoreno sa zaobljenim usnama (", i("øl"), ", ", i("søt"), ")"],
        [b("å"), " — dugo o (", i("på"), ", ", i("år"), ")"],
      ),
      h(2, "Slušajte od prvog dana"),
      p(
        "Norveški ima ",
        b("tonski naglasak"),
        ": neke reči se razlikuju samo melodijom, na primer ",
        i("bønder"),
        " (seljaci) i ",
        i("bønner"),
        " (pasulj; molitve). Zato je slušanje jednako važno kao čitanje. Dobar izvor su programi javnog servisa NRK i lako čitljive vesti na norveškom.",
      ),
      h(2, "Učite reči u rečenicama"),
      p(
        "Umesto izolovanih reči, zapisujte kratke rečenice: ",
        i("Jeg heter …"),
        ", ",
        i("Hvor bor du?"),
        ", ",
        i("Det er koselig her."),
      ),
      h(2, "Napravite rutinu"),
      ol(
        ["Petnaest minuta dnevno je bolje od dva sata vikendom."],
        ["Jedan kratak tekst nedeljno pročitajte naglas."],
        ["Vodite svesku sa novim rečima i rodom (en/ei/et)."],
      ),
    ),
  },
];

export const words = [
  {
    word: "koselig",
    pronunciation: "[ˈkuːsəli]",
    partOfSpeech: "pridev",
    gender: null,
    translation: "prijatan, ugodan, topao (o atmosferi)",
    exampleNo: "Det var en veldig koselig kveld.",
    exampleSr: "Bilo je to baš prijatno veče.",
    note: "Jedna od najkarakterističnijih norveških reči.",
  },
  {
    word: "friluftsliv",
    pronunciation: "[ˈfriːlʉftsˌliːv]",
    partOfSpeech: "imenica",
    gender: "et",
    translation: "život na otvorenom, boravak u prirodi",
    exampleNo: "Friluftsliv er viktig for mange nordmenn.",
    exampleSr: "Boravak u prirodi je važan mnogim Norvežanima.",
    note: null,
  },
  {
    word: "utepils",
    pronunciation: "[ˈʉːtəˌpɪls]",
    partOfSpeech: "imenica",
    gender: "en",
    translation: "pivo na otvorenom (naročito prvo u sezoni)",
    exampleNo: "Endelig sol! Skal vi ta en utepils?",
    exampleSr: "Konačno sunce! Hoćemo li na pivo napolju?",
    note: null,
  },
  {
    word: "pålegg",
    pronunciation: "[ˈpoːlɛɡ]",
    partOfSpeech: "imenica",
    gender: "et",
    translation: "sve što se stavlja na hleb (sir, salama, namaz…)",
    exampleNo: "Hva slags pålegg liker du best?",
    exampleSr: "Šta najviše voliš na hlebu?",
    note: null,
  },
  {
    word: "takk for sist",
    pronunciation: "[ˈtɑkː fɔr ˈsɪst]",
    partOfSpeech: "izraz",
    gender: null,
    translation: "hvala za prošli put (pozdrav pri ponovnom susretu)",
    exampleNo: "Hei, og takk for sist!",
    exampleSr: "Zdravo, i hvala za prošli put!",
    note: "Kaže se kad ponovo sretnete nekoga s kim ste se lepo družili.",
  },
  {
    word: "dugnad",
    pronunciation: "[ˈdʉɡnɑd]",
    partOfSpeech: "imenica",
    gender: "en",
    translation: "zajednički dobrovoljni rad (komšija, kluba, škole)",
    exampleNo: "Borettslaget har dugnad på lørdag.",
    exampleSr: "Stambena zajednica ima zajedničku akciju u subotu.",
    note: null,
  },
  {
    word: "kjæreste",
    pronunciation: "[ˈçæːrəstə]",
    partOfSpeech: "imenica",
    gender: "en",
    translation: "dečko / devojka, partner",
    exampleNo: "Hun bor sammen med kjæresten sin.",
    exampleSr: "Ona živi sa svojim dečkom.",
    note: "Ista reč za muški i ženski rod.",
  },
  {
    word: "matpakke",
    pronunciation: "[ˈmɑːtˌpɑkə]",
    partOfSpeech: "imenica",
    gender: "en/ei",
    translation: "spakovan obrok (najčešće sendviči za posao ili školu)",
    exampleNo: "Jeg glemte matpakken hjemme.",
    exampleSr: "Zaboravio sam užinu kod kuće.",
    note: null,
  },
  {
    word: "hytte",
    pronunciation: "[ˈhʏtə]",
    partOfSpeech: "imenica",
    gender: "ei/en",
    translation: "vikendica, planinska kuća",
    exampleNo: "Vi skal på hytta i påsken.",
    exampleSr: "Idemo na vikendicu za Uskrs.",
    note: null,
  },
  {
    word: "søt",
    pronunciation: "[søːt]",
    partOfSpeech: "pridev",
    gender: null,
    translation: 'sladak (ukus; i „sladak" za osobu ili životinju)',
    exampleNo: "For en søt hund!",
    exampleSr: "Kakav sladak pas!",
    note: null,
  },
];

export interface SeedOrdlePuzzle {
  word: string;
  pronunciation: string | null;
  partOfSpeech: string | null;
  gender: string | null;
  translation: string;
  hint: string | null;
  exampleNo: string | null;
  exampleSr: string | null;
  note: string | null;
}

export const ordlePuzzles: SeedOrdlePuzzle[] = [
  {
    word: "fjord",
    pronunciation: "[fjuːr]",
    partOfSpeech: "imenica",
    gender: "en",
    translation: "fjord (duboki morski zaliv među planinama)",
    hint: "Jedan od najpoznatijih simbola norveške prirode",
    exampleNo: "Vi tok fergen over fjorden i morges.",
    exampleSr: "Jutros smo išli trajektom preko fjorda.",
    note: "Reč je ušla iz staronordijskog u gotovo sve svetske jezike.",
  },
  {
    word: "hytte",
    pronunciation: "[ˈhʏtːə]",
    partOfSpeech: "imenica",
    gender: "ei",
    translation: "vikendica (planinska ili primorska koliba)",
    hint: "Omiljeno mesto Norvežana za vikend i praznike",
    exampleNo: "I påsken drar mange nordmenn på hytta.",
    exampleSr: "Za Uskrs mnogi Norvežani idu na vikendicu.",
    note: "U svakodnevnom govoru se najčešće koristi ženski rod u određenom obliku: hytta.",
  },
  {
    word: "kaffe",
    pronunciation: "[ˈkɑfːə]",
    partOfSpeech: "imenica",
    gender: "en",
    translation: "kafa",
    hint: "Topli napitak bez kog retko počinje jutro u Norveškoj",
    exampleNo: "Vil du ha en kopp kaffe til?",
    exampleSr: "Hoćeš li još jednu šolju kafe?",
    note: "Norveška je godinama među prvih pet zemalja na svetu po potrošnji kafe po stanovniku.",
  },
  {
    word: "drøm",
    pronunciation: "[drøm]",
    partOfSpeech: "imenica",
    gender: "en",
    translation: "san, maštarija",
    hint: "Kratka reč sa norveškim slovom ø",
    exampleNo: "Det har alltid vært en drøm å se nordlyset.",
    exampleSr: "Oduvek je bio san videti polarnu svetlost.",
    note: "U množini dobija dvostruko m: drømmer.",
  },
  {
    word: "vinter",
    pronunciation: "[ˈʋɪntər]",
    partOfSpeech: "imenica",
    gender: "en",
    translation: "zima",
    hint: "Godišnje doba sa najviše snega i kratkim danima",
    exampleNo: "Vinteren i Tromsø er lang og vakker.",
    exampleSr: "Zima u Tromsu je duga i prelepa.",
    note: null,
  },
  {
    word: "bøker",
    pronunciation: "[ˈbøːkər]",
    partOfSpeech: "imenica (množina)",
    gender: null,
    translation: "knjige",
    hint: "Nepravilna množina reči „bok“ — sadrži slovo ø",
    exampleNo: "Hun leser alltid to bøker samtidig.",
    exampleSr: "Ona uvek čita dve knjige istovremeno.",
    note: "Primer promene samoglasnika (omlyd): en bok → bøker.",
  },
  {
    word: "lærer",
    pronunciation: "[ˈlæːrər]",
    partOfSpeech: "imenica",
    gender: "en",
    translation: "nastavnik, učitelj, profesor",
    hint: "Zanimanje u školi — sadrži slovo æ",
    exampleNo: "Vår lærer i norsk kommer fra Bergen.",
    exampleSr: "Naš profesor norveškog dolazi iz Bergena.",
    note: "Isti oblik „lærer“ je i prezent glagola å lære (učiti / podučavati).",
  },
  {
    word: "norsk",
    pronunciation: "[nɔʂk]",
    partOfSpeech: "pridev / imenica",
    gender: null,
    translation: "norveški (jezik ili pridev)",
    hint: "Jezik o kome je ovaj blog",
    exampleNo: "Jeg lærer norsk på universitetet i Beograd.",
    exampleSr: "Učim norveški na univerzitetu u Beogradu.",
    note: "Grupa „rs“ se u istočnonorveškom izgovara kao retrofleksno „š“ [ʂ].",
  },
  {
    word: "fjell",
    pronunciation: "[fjɛlː]",
    partOfSpeech: "imenica",
    gender: "et",
    translation: "planina",
    hint: "Prirodni reljef kuda Norvežani rado idu „på tur“",
    exampleNo: "Vi gikk på tur i fjellet hele helgen.",
    exampleSr: "Ceo vikend smo planinarili.",
    note: "Jednina i neodređena množina su iste: et fjell — flere fjell.",
  },
  {
    word: "lykke",
    pronunciation: "[ˈlʏkːə]",
    partOfSpeech: "imenica",
    gender: "en",
    translation: "sreća",
    hint: "Pozitivno osećanje — deo poznatog izraza za željenje sreće",
    exampleNo: "Lykke til på eksamen i morgen!",
    exampleSr: "Srećno na ispitu sutra!",
    note: "„Lykke til!“ je standardni način da nekome poželite sreću.",
  },
  {
    word: "høst",
    pronunciation: "[høst]",
    partOfSpeech: "imenica",
    gender: "en",
    translation: "jesen",
    hint: "Godišnje doba kad lišće žuti — sadrži ø",
    exampleNo: "Høsten i Oslo har fantastiske farger.",
    exampleSr: "Jesen u Oslu ima fantastične boje.",
    note: "Znači i „žetva“ (od glagola å høste).",
  },
  {
    word: "påske",
    pronunciation: "[ˈpoːskə]",
    partOfSpeech: "imenica",
    gender: "en",
    translation: "Uskrs",
    hint: "Prolećni praznik poznat po krimi romanima („påskekrim“)",
    exampleNo: "I Norge leser folk krimbøker i påsken.",
    exampleSr: "U Norveškoj ljudi čitaju krimi romane za Uskrs.",
    note: "Norveški „påskekrim“ je jedinstvena tradicija čitanja i gledanja krimića za uskršnje praznike.",
  },
];
