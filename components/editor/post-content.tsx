/**
 * Javni prikaz sadržaja teksta (ugovor). Vlasnik: podagent 2.
 * `html` MORA biti izlaz renderPostContent (već sanitizovan pri čuvanju).
 */
import { cn } from "@/lib/utils";

export interface PostContentProps {
  html: string;
  className?: string;
}

export function PostContent({ html, className }: PostContentProps) {
  return <div className={cn("prose-nordic", className)} dangerouslySetInnerHTML={{ __html: html }} />;
}
