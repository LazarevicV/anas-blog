# CONVENTIONS

Pravila za sve koji rade na projektu, ljude i podagente. Kratko i obavezno.

## 1. Stack i važne razlike u verzijama

| Paket       | Verzija                      | Na šta paziti                                                                                                                                                                                  |
| ----------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js     | 16.5 (App Router, Turbopack) | `proxy.ts` umesto `middleware.ts`. **Cache Components je uključen** (vidi §5). Dokumentacija za tačno ovu verziju je u `node_modules/next/dist/docs/`, čitaj je pre nego što pretpostaviš API. |
| React       | 19.3                         | `useActionState`, `useOptimistic`, server akcije                                                                                                                                               |
| Tailwind    | 4.3                          | Nema `tailwind.config`. Tokeni su u `app/globals.css` (`@theme`).                                                                                                                              |
| shadcn/ui   | radix-nova                   | Komponente su u `components/ui`. `cn` dolazi iz `@/lib/utils`.                                                                                                                                 |
| Prisma      | 7.10                         | Klijent se uvozi iz `@/lib/db` (`db`, `Prisma`, enum tipovi). Generisan kod je u `lib/generated/prisma` (ne commit-uje se, ne menja se).                                                       |
| Auth.js     | next-auth 5 beta             | Samo podagent 3                                                                                                                                                                                |
| Tiptap      | 3.35                         | Samo podagent 2. Na serveru se koristi `@tiptap/html/server`.                                                                                                                                  |
| motion      | 14 (`motion/react`)          | Uvek `m.div`, nikad `motion.div` (LazyMotion strict)                                                                                                                                           |
| zod         | 4                            |                                                                                                                                                                                                |
| UploadThing | 7                            | Samo podagent 3                                                                                                                                                                                |
| Resend      | 6                            | Samo podagent 4. Mora da radi i bez `RESEND_API_KEY`.                                                                                                                                          |

Package manager je **pnpm**. **Ne dodaji i ne menjaj zavisnosti** (`package.json`, `pnpm-lock.yaml`). Ako ti nešto treba, navedi to u izveštaju.

## 2. Imenovanje i struktura

- Fajlovi i folderi su u `kebab-case` (`post-card.tsx`). Komponente i tipovi su `PascalCase`, funkcije i promenljive `camelCase`.
- **Javne rute i UI tekstovi su na srpskom (latinica). Identifikatori u kodu su na engleskom.** Primer: ruta `/rec-dana`, funkcija `getWordOfToday`.
- Komponente koje koristi samo jedna ruta idu u privatni folder `_components/` pored nje. Server akcije idu u `actions.ts` sa `"use server"` na vrhu.
- Podrazumevano se pišu server komponente. `"use client"` stavljaj samo na najmanji interaktivni list.
- Uvozi su uvek preko aliasa `@/…`.
- Tekstovi interfejsa idu kroz i18n (§7), ne direktno u JSX. Izuzetak je admin panel, gde je direktan srpski tekst dozvoljen.

## 3. Vlasništvo nad fajlovima

**Zajednički fajlovi (Faza 1).** Podagenti ih samo čitaju i ne menjaju. Ako nešto fali, navedi to u izveštaju.

```
app/layout.tsx  app/globals.css  app/not-found.tsx  app/error.tsx
app/(public)/layout.tsx  app/(public)/template.tsx
components/ui/**  components/layout/**  components/motion/**  components/nordic/**
lib/db.ts  lib/utils.ts  lib/time.ts  lib/site-config.ts  lib/request.ts  lib/rate-limit.ts
lib/types/**  lib/data/**  lib/motion/**  lib/validation/common.ts
lib/i18n/index.ts  lib/i18n/sr/common.ts
prisma/**  prisma.config.ts  next.config.ts  package.json  tsconfig.json  eslint.config.mjs
.env.example  CONVENTIONS.md  README.md
```

**Podagenti** (smeju da prave i menjaju samo ovo):

| Podagent           | Fajlovi i folderi                                                                                                                                                                                                                                                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A1 Javni sajt      | `app/(public)/**` osim `app/(public)/newsletter/**`, `app/(public)/blog/[slug]/opengraph-image.tsx` i fajlova iz zajedničke liste. U to spadaju `/privatnost` i server akcija ili route handler za `viewCount` (`app/(public)/**` ili `app/api/views/**`). Takođe `lib/i18n/sr/public.ts`.                                                       |
| A2 Editor          | `components/editor/**`, `lib/editor/**`, `app/(dev)/**`, `lib/i18n/sr/editor.ts`                                                                                                                                                                                                                                                                 |
| A3 Admin i auth    | `app/admin/**` osim `app/admin/(panel)/{komentari,pretplatnici,poruke}/**`; `app/api/auth/**`, `app/api/uploadthing/**`, `app/api/cron/**`, `app/api/admin/**` osim `app/api/admin/subscribers/**`; `lib/auth/**`, `lib/admin/**`, `lib/storage.ts`, `components/admin/**`, `proxy.ts`, `vercel.json`, `scripts/create-admin.ts`, `lib/i18n/sr/admin.ts`        |
| A4 Zajednica i SEO | `components/community/**`, `lib/community/**`, `lib/email/**`, `app/admin/(panel)/{komentari,pretplatnici,poruke}/**`, `app/api/admin/subscribers/**`, `app/(public)/newsletter/**`, `app/sitemap.ts`, `app/robots.ts`, `app/feed.xml/**`, `app/opengraph-image.tsx`, `app/(public)/blog/[slug]/opengraph-image.tsx`, `lib/og/**`, `lib/i18n/sr/community.ts` |

Testovi (`*.test.ts`) idu u folder koji podagent poseduje.

## 4. Ugovori između delova (potpisi su fiksni)

- **Editor ↔ Admin ↔ Javni deo.** Ugovor je u `lib/types/editor.ts`.
  - `PostEditor` iz `@/components/editor` je klijentska komponenta i prima `PostEditorProps`.
  - `renderPostContent(doc): RenderedContent` iz `@/components/editor/server` (implementacija je u `lib/editor/serialize.ts` i mora da radi i van Next-a, bez `server-only`).
  - `<PostContent html />` iz `@/components/editor/post-content` služi za javni prikaz.
  - U `Post.content` se čuva Tiptap JSON. `contentHtml`, `contentText`, `toc`, `wordCount` i `readingTimeMin` se **uvek** računaju na serveru preko `renderPostContent` pri čuvanju. HTML koji šalje klijent se nikad ne prihvata.
- **Auth.** Iz `@/lib/auth` dolaze `getAdminSession()` i `requireAdmin()`. Stub iz Faze 1 odbija svaki pristup.
- **Zajednica.** Iz `@/components/community` dolaze `CommentsSection({ postId, postSlug })`, `NewsletterForm({ variant, source })` i `ContactForm()`. Forme sadrže link „Politika privatnosti" ka `/privatnost`.
- **Podaci.** `@/lib/data` sadrži javne upite za čitanje. **Jedini filter za javno vidljive tekstove je `publishedPostWhere()`.** Koriste ga i sitemap, RSS i OG slike, preko `listPublishedPostsForFeed()`, `getPostBySlug()` i sličnih funkcija, a ne svojim upitima.
- **Rezultat server akcije** je tip `ActionResult<T>` iz `@/lib/types`.

## 5. Next 16: Cache Components (obavezno pročitati)

- Javni upiti u `lib/data` su `"use cache"` sa `cacheLife("minutes")` i tagovima iz `CACHE_TAGS`.
- **Runtime podaci** (`cookies()`, `headers()`, `searchParams`, `getAdminSession()`, nekeširani DB upiti, `new Date()`) moraju biti unutar `<Suspense>`. Inače build javlja _blocking-route_. Admin strane: pozovi `requireAdmin()` i čitaj podatke u komponenti koja je omotana u `<Suspense>`.
- `export const dynamic`, `revalidate` i slično **ne postoje** uz Cache Components. Koriste se `"use cache"`, `cacheLife`, `cacheTag` i `connection()`.
- Posle mutacije:
  - u server akciji: `updateTag(CACHE_TAGS.posts)` i ostali pogođeni tagovi;
  - u route handleru: `revalidateTag(tag, "max")`.
- `searchParams` i `params` su Promise (`await props.searchParams`).

## 6. Bezbednost

- **Svaka** admin server akcija i strana počinje sa `await requireAdmin()`. Admin route handleri proveravaju `getAdminSession()` i vraćaju 401. `proxy.ts` je samo dodatni sloj zaštite, nije dovoljan sam.
- Svaki unos se validira zod-om na serveru. Zajednički primitivi su u `lib/validation/common.ts`.
- Javne forme (komentari, kontakt, newsletter) imaju honeypot polje i `rateLimit()` iz `lib/rate-limit.ts`, sa ključem `ipHash` iz `lib/request.ts`. IP adresa se nikad ne čuva u čistom obliku.
- `dangerouslySetInnerHTML` je dozvoljen **samo** u `PostContent` i za JSON-LD (`JSON.stringify`).
- Email adrese komentatora i pretplatnika se nikad ne šalju javnom delu.

## 7. i18n i tekst

- Pristup tekstovima je `import { t } from "@/lib/i18n"`, na primer `t.common.nav.blog`.
- Svaki podagent ima svoj fajl `lib/i18n/sr/<oblast>.ts` i izvozi objekat istog imena (`export const publicText = {…} as const`). U izveštaju navede šta treba dodati u `lib/i18n/index.ts`, a orkestrator ga uključuje u Fazi 3. Dok se to ne uradi, podagent svoj fajl uvozi direktno.
- `<html lang="sr-Latn">`. Norveški tekst (reči, primeri) se obeležava sa `lang="nb"`.
- **æ ø å Æ Ø Å** moraju raditi svuda: fontovi (subset latin-ext je uključen), slugovi (`slugify`), pretraga (unaccent), OG slike (učitaj font koji ih sadrži), RSS (UTF-8), CSV (UTF-8 sa BOM-om zbog Excela).

## 8. Vreme (Europe/Belgrade)

- U bazi se čuva UTC. Prikaz, „danas" i unos vremena za zakazivanje idu kroz `lib/time.ts`: `formatDate`, `todayInBelgrade`, `fromBelgradeLocalInput`, `toBelgradeLocalInput`, `dateKeyToDbDate`.
- Ne koristi `toLocaleDateString()` bez `timeZone`, niti `new Date().getDate()` za kalendarske dane.

## 9. Dizajn

- Koriste se isključivo tokeni iz `globals.css`. Bez proizvoljnih hex vrednosti u komponentama.
  - boje: `bg-background`, `text-fjord`, `text-muted-foreground`, `text-link`, `bg-aurora`, `text-aurora`, `aurora-rule`, `bg-mist`
  - širine: `max-w-page`, `max-w-prose`
  - senke: `shadow-soft`, `shadow-lift`
- Svaka komponenta mora izgledati dobro i u **tamnoj temi** (`dark:` varijante postoje kroz tokene).
- Naslovi: `font-heading` (Fraunces). Telo teksta: Inter, 18px (`text-body`), red do ~68ch.
- Mobile-first: prvo bazni stilovi, pa `sm:` / `md:` / `lg:`. Ciljevi za dodir su najmanje 44px.
- Nordijski motivi su u `components/nordic`. Koriste se umereno: jedan motiv po sekciji, nikad dekoracija preko teksta.

## 10. Animacije

- Komponente: `Reveal`, `Stagger` i `StaggerItem`, `HoverLift` iz `@/components/motion`. Varijante su u `@/lib/motion`.
- Trajanje je 150–450 ms, easing `EASE_NORDIC`, bez bounce-a. Animiraju se samo `transform` i `opacity`.
- `prefers-reduced-motion` se poštuje globalno (MotionConfig i CSS). Ne zaobilazi to.

## 11. Slike

- Uvek `next/image` sa `width`/`height` ili `fill` i `sizes`. Kada postoji `blurDataUrl`, koristi `placeholder="blur"`.
- Dozvoljeni udaljeni domeni su UploadThing (`*.ufs.sh`, `utfs.io`), vidi `next.config.ts`.
- `alt` je obavezan. Dekorativne slike imaju `alt=""`.

## 12. Pristupačnost

- Semantički HTML: `header`, `nav`, `main#sadrzaj`, `article`, `aside`, `footer`. Naslovi idu po redu, jedan `h1` po strani.
- Sve mora raditi tastaturom, sa vidljivim fokusom (globalni `:focus-visible`). Ikonice-dugmad imaju `aria-label`.
- Kontrast mora zadovoljiti WCAG AA i u obe teme.

## 13. Rad, provera i izveštaj (podagenti)

- Svaki podagent radi u **svom git worktree-u**. Prvi koraci: `cp /Users/vlazarevic/anas-blog/.env .env`, zatim `pnpm install` (postinstall pokreće `prisma generate`).
- Pre završetka moraju proći `pnpm typecheck`, `pnpm lint`, `pnpm test` i **`pnpm build`**, bez grešaka. U svom worktree-u build smeš da pokrećeš.
- Dev server pokreći samo na svom portu (A1: 3001, A2: 3002, A3: 3003, A4: 3004) i ugasi ga pre kraja.
- Svi rade nad lokalnom bazom `anas_blog` (seed je već pokrenut). **Ne pokreći migracije, ne resetuj bazu i ne briši seed podatke.** Test podatke koje napraviš obeleži sa „[TEST]" i obriši ih na kraju.
- Na kraju napravi **commit u svom worktree-u**, na engleskom, bez ikakve atribucije ili pominjanja AI-ja. Ne push-uj i ne merge-uj, to radi orkestrator.
- Izveštaj na kraju sadrži:
  1. ime grane i commit SHA;
  2. listu napravljenih i izmenjenih fajlova;
  3. šta ti treba u zajedničkim fajlovima (tačan predlog izmene);
  4. otvorena pitanja i poznata ograničenja;
  5. kako ručno proveriti rad.
