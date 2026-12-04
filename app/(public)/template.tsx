import { PageTransition } from "@/components/motion";

/** Prelaz između javnih strana (ZAJEDNIČKI, Faza 1). */
export default function PublicTemplate({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
