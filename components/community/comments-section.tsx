/**
 * STUB (Faza 1) — implementira podagent 4. Props su FIKSNI.
 * Server komponenta: prikazuje odobrene komentare + formu. Ugrađuje je podagent 1 na strani teksta.
 */
export interface CommentsSectionProps {
  postId: string;
  postSlug: string;
}

export function CommentsSection({ postId }: CommentsSectionProps) {
  return (
    <section aria-labelledby={`komentari-${postId}`} className="border-t pt-10">
      <h2 id={`komentari-${postId}`} className="text-2xl">
        Komentari
      </h2>
      <p className="mt-2 text-muted-foreground">Komentari uskoro.</p>
    </section>
  );
}
