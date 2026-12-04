import { truncate } from "@/lib/utils";
import { OG_AURORA_GRADIENT, OG_COLORS } from "./theme";

/** Veličina naslova prema dužini (da stane u najviše ~4 reda). */
function titleSize(title: string): number {
  const n = title.length;
  if (n <= 36) return 84;
  if (n <= 64) return 70;
  if (n <= 100) return 58;
  return 48;
}

/**
 * Zajednički izgled OG kartice (nordijski minimalizam): svetla podloga, mekana aurora u uglu,
 * tanka aurora linija, naslov u Fraunces-u i ime bloga u Inter-u. Koristi samo flex (satori).
 */
export function OgCard({
  title,
  eyebrow,
  subtitle,
  siteName,
  footerLabel,
}: {
  title: string;
  eyebrow?: string | null;
  subtitle?: string;
  siteName: string;
  /** Tekst u podnožju levo (podrazumevano ime bloga). */
  footerLabel?: string;
}) {
  const shown = truncate(title, 140);
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: OG_COLORS.background,
        fontFamily: "Inter",
        color: OG_COLORS.fjord,
      }}
    >
      {/* aurora: tri mekana radijalna prelaza u gornjem desnom uglu */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 1200,
          height: 630,
          display: "flex",
          backgroundImage:
            "radial-gradient(circle at 88% 6%, rgba(124,92,255,0.40) 0%, rgba(124,92,255,0) 36%), radial-gradient(circle at 64% 0%, rgba(43,179,192,0.45) 0%, rgba(43,179,192,0) 34%), radial-gradient(circle at 100% 62%, rgba(61,220,151,0.35) 0%, rgba(61,220,151,0) 30%)",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 80px",
          width: "100%",
          height: "100%",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{ display: "flex", width: 96, height: 5, borderRadius: 3, backgroundImage: OG_AURORA_GRADIENT }}
          />
          {eyebrow ? (
            <div
              style={{
                display: "flex",
                marginTop: 28,
                fontSize: 26,
                fontWeight: 600,
                letterSpacing: 4,
                textTransform: "uppercase",
                color: OG_COLORS.muted,
              }}
            >
              {eyebrow}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 980 }}>
          <div
            style={{
              display: "flex",
              fontFamily: "Fraunces",
              fontWeight: 600,
              fontSize: titleSize(shown),
              lineHeight: 1.08,
              letterSpacing: -1.5,
              color: OG_COLORS.fjord,
            }}
          >
            {shown}
          </div>
          {subtitle ? (
            <div style={{ display: "flex", marginTop: 24, fontSize: 30, lineHeight: 1.4, color: OG_COLORS.muted }}>
              {truncate(subtitle, 140)}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 600, color: OG_COLORS.fjord }}>
            {footerLabel ?? siteName}
          </div>
          <div
            style={{ display: "flex", fontFamily: "Fraunces", fontSize: 34, color: OG_COLORS.muted, letterSpacing: 6 }}
          >
            æ ø å
          </div>
        </div>
      </div>
    </div>
  );
}
