import { t } from "@/lib/i18n";
import { NotFoundView } from "./_components/not-found-view";

export default function PublicNotFound() {
  return <NotFoundView title={t.common.common.notFoundTitle} text={t.common.common.notFoundText} />;
}
