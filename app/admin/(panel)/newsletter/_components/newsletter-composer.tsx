"use client";

import { Eye, Loader2, Send, TestTube2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { firstError, FormField } from "@/components/admin/form-field";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { communityText } from "@/lib/i18n/sr/community";
import { formatDate } from "@/lib/time";
import { previewNewsletterAction, sendNewsletterAction, sendTestNewsletterAction } from "../actions";

interface PostOption {
  id: string;
  title: string;
  publishedAt: string | null;
}

interface Values {
  subject: string;
  intro: string;
  postId: string;
  includeWords: boolean;
}

const selectClass =
  "h-10 w-full rounded-md border border-input bg-transparent px-3 text-base shadow-xs outline-none md:text-sm focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30";

const PREVIEW_DEBOUNCE_MS = 450;
const mailText = communityText.email;

export function NewsletterComposer({
  posts,
  defaults,
  recipientCount,
  weekWordCount,
  canSend,
  blockedReason,
}: {
  posts: PostOption[];
  defaults: Values;
  recipientCount: number;
  weekWordCount: number;
  canSend: boolean;
  blockedReason: string | null;
}) {
  const uid = useId();
  const fid = (k: string) => `${uid}-${k}`;
  const router = useRouter();
  const [v, setV] = useState<Values>(defaults);
  const [subjectTouched, setSubjectTouched] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>();
  const [preview, setPreview] = useState<{ html: string; error: string | null } | null>(null);
  const [previewLoading, setPreviewLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [testing, startTest] = useTransition();
  const [sending, startSend] = useTransition();
  const seq = useRef(0);

  // Pregled se osvežava posle kratke pauze u kucanju; stariji odgovori se odbacuju.
  useEffect(() => {
    const id = ++seq.current;
    const timer = setTimeout(async () => {
      const res = await previewNewsletterAction(v);
      if (id !== seq.current) return;
      setPreview(res.ok ? { html: res.data.html, error: null } : { html: "", error: res.error });
      setPreviewLoading(false);
    }, PREVIEW_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [v]);

  function update<K extends keyof Values>(key: K, value: Values[K]) {
    setPreviewLoading(true);
    setErrors(undefined);
    setV((prev) => {
      const next = { ...prev, [key]: value };
      // Dok autorka ne promeni naslov ručno, on prati izabrani tekst.
      if (key === "postId" && !subjectTouched) {
        const post = posts.find((p) => p.id === value);
        next.subject = post ? mailText.newsletterDefaultSubject(post.title) : mailText.newsletterWeeklySubject;
      }
      return next;
    });
  }

  function sendTest() {
    startTest(async () => {
      const res = await sendTestNewsletterAction(v);
      if (!res.ok) {
        setErrors(res.fieldErrors);
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "Probno pismo je poslato.");
    });
  }

  function sendAll() {
    startSend(async () => {
      const res = await sendNewsletterAction(v);
      setConfirmOpen(false);
      if (!res.ok) {
        setErrors(res.fieldErrors);
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "Pismo je poslato.");
      router.refresh();
    });
  }

  const busy = testing || sending;
  const selectedPost = posts.find((p) => p.id === v.postId);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setConfirmOpen(true);
        }}
        className="space-y-5"
      >
        <FormField id={fid("subject")} label="Naslov pisma" error={firstError(errors, "subject")}>
          {(describedBy, invalid) => (
            <Input
              id={fid("subject")}
              value={v.subject}
              maxLength={150}
              required
              aria-describedby={describedBy}
              aria-invalid={invalid}
              className="h-10"
              onChange={(e) => {
                setSubjectTouched(true);
                update("subject", e.target.value);
              }}
            />
          )}
        </FormField>

        <FormField
          id={fid("postId")}
          label="Tekst"
          hint={selectedPost?.publishedAt ? `Objavljen ${formatDate(selectedPost.publishedAt)}.` : "Pismo bez teksta."}
          error={firstError(errors, "postId")}
        >
          {(describedBy, invalid) => (
            <select
              id={fid("postId")}
              value={v.postId}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              className={selectClass}
              onChange={(e) => update("postId", e.target.value)}
            >
              <option value="">— Bez teksta —</option>
              {posts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <div className="flex items-start gap-3 rounded-lg border border-border p-3">
          <Checkbox
            id={fid("words")}
            checked={v.includeWords}
            onCheckedChange={(c) => update("includeWords", c === true)}
            className="mt-0.5"
          />
          <div className="space-y-0.5">
            <Label htmlFor={fid("words")}>Reči nedelje</Label>
            <p className="text-xs text-muted-foreground">
              {weekWordCount > 0
                ? `${weekWordCount} ${weekWordCount === 1 ? "reč" : "reči"} iz Reči dana u poslednjih 7 dana.`
                : "U poslednjih 7 dana nije bilo Reči dana."}
            </p>
          </div>
        </div>

        <FormField
          id={fid("intro")}
          label="Uvod (opciono)"
          hint="Kratka lična poruka na vrhu pisma. Prazan red pravi novi pasus."
          error={firstError(errors, "intro")}
        >
          {(describedBy, invalid) => (
            <Textarea
              id={fid("intro")}
              value={v.intro}
              rows={5}
              maxLength={3000}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              onChange={(e) => update("intro", e.target.value)}
            />
          )}
        </FormField>

        {blockedReason ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"
          >
            {blockedReason}
          </p>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
          <Button
            type="button"
            variant="outline"
            className="h-11 flex-1"
            disabled={!canSend || busy}
            onClick={sendTest}
          >
            {testing ? <Loader2 className="animate-spin" /> : <TestTube2 />}
            Pošalji probu meni
          </Button>
          <Button type="submit" className="h-11 flex-1" disabled={!canSend || busy || recipientCount === 0}>
            <Send />
            Pošalji pretplatnicima ({recipientCount})
          </Button>
        </div>
      </form>

      <section aria-label="Pregled pisma" className="min-w-0">
        <div className="mb-2 flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <Eye className="size-4" aria-hidden="true" /> Pregled
          </span>
          {previewLoading ? (
            <span className="inline-flex items-center gap-1.5" role="status">
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> Osvežavam…
            </span>
          ) : null}
        </div>
        <div className="overflow-hidden rounded-xl border border-border bg-[#faf8f4] shadow-soft">
          {preview?.error ? (
            <p className="p-8 text-center text-sm text-[#556273]">{preview.error}</p>
          ) : preview ? (
            <iframe
              title="Pregled newslettera"
              srcDoc={preview.html}
              sandbox=""
              className="block h-[72dvh] min-h-[28rem] w-full"
            />
          ) : (
            <div className="h-[72dvh] min-h-[28rem]" />
          )}
        </div>
      </section>

      <AlertDialog open={confirmOpen} onOpenChange={(o) => !sending && setConfirmOpen(o)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Poslati pismo pretplatnicima?</AlertDialogTitle>
            <AlertDialogDescription>
              „{v.subject}“ ide na {recipientCount} {recipientCount === 1 ? "aktivnu adresu" : "aktivnih adresa"}.
              Slanje ne može da se poništi, pa je dobro da prvo pošaljete probu sebi.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={sending}>Otkaži</AlertDialogCancel>
            <Button type="button" onClick={sendAll} disabled={sending}>
              {sending ? <Loader2 className="animate-spin" /> : <Send />}
              {sending ? "Slanje…" : "Pošalji"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
