import type { Metadata } from "next";
import { Container } from "@/components/layout";
import { publicText } from "@/lib/i18n/sr/public";
import { PageHeader } from "../_components/page-header";

const t = publicText.privacy;

export const metadata: Metadata = {
  title: t.title,
  description: t.metaDescription,
  alternates: { canonical: "/privatnost" },
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        title={t.title}
        description={
          <>
            <p>{t.intro}</p>
            <p className="mt-3 text-sm">
              {t.updated} <span className="font-medium text-foreground">{t.updatedPlaceholder}</span>
            </p>
          </>
        }
      />
      <Container className="grid gap-12 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16">
        <nav aria-labelledby="privatnost-sadrzaj" className="lg:sticky lg:top-24 lg:self-start">
          <p
            id="privatnost-sadrzaj"
            className="mb-3 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase"
          >
            {t.tocTitle}
          </p>
          <ol className="space-y-1 border-l border-border text-sm">
            {t.sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="block py-1.5 pl-3.5 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="prose-nordic -mt-8">
          {t.sections.map((s) => (
            <section key={s.id} aria-labelledby={s.id} className="space-y-4">
              <h2 id={s.id}>{s.title}</h2>
              {s.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {s.items ? (
                <ul>
                  {s.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}
