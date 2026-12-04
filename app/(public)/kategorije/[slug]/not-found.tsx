import { publicText } from "@/lib/i18n/sr/public";
import { NotFoundView } from "../../_components/not-found-view";

export default function CategoryNotFound() {
  return <NotFoundView title={publicText.notFound.taxonomyTitle} text={publicText.notFound.taxonomyText} />;
}
