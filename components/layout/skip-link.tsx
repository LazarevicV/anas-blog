import { t } from "@/lib/i18n";

export function SkipLink() {
  return (
    <a
      href="#sadrzaj"
      className="sr-only z-100 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >
      {t.common.skipToContent}
    </a>
  );
}
