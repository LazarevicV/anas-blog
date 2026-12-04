import { publicText } from "@/lib/i18n/sr/public";
import { NotFoundView } from "../../_components/not-found-view";

export default function PostNotFound() {
  return <NotFoundView title={publicText.notFound.postTitle} text={publicText.notFound.postText} />;
}
