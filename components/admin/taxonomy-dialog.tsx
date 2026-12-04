"use client";

import { Loader2, Pencil, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { firstError, FormField } from "./form-field";

export interface TaxonomyValues {
  id?: string;
  name: string;
  slug: string;
  description?: string | null;
  sortOrder?: number;
}

/**
 * Dijalog za novu ili postojeću kategoriju / tag. Slug se automatski pravi iz naziva
 * dok ga korisnica ručno ne izmeni. Kategorija ima i opis i redosled.
 */
export function TaxonomyDialog({
  kind,
  initial,
  save,
}: {
  kind: "category" | "tag";
  initial?: TaxonomyValues;
  save: (input: TaxonomyValues) => Promise<ActionResult<{ id: string }>>;
}) {
  const isCategory = kind === "category";
  const isEdit = Boolean(initial?.id);
  const noun = isCategory ? "kategoriju" : "tag";
  const uid = useId();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>();
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0));

  function reset() {
    setErrors(undefined);
    setName(initial?.name ?? "");
    setSlug(initial?.slug ?? "");
    setSlugTouched(isEdit);
    setDescription(initial?.description ?? "");
    setSortOrder(String(initial?.sortOrder ?? 0));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await save({
        id: initial?.id,
        name,
        slug,
        ...(isCategory ? { description, sortOrder: Number(sortOrder) } : {}),
      });
      if (!res.ok) {
        setErrors(res.fieldErrors);
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "Sačuvano.");
      setOpen(false);
      if (!isEdit) reset();
      router.refresh();
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) reset();
      }}
    >
      <DialogTrigger asChild>
        {isEdit ? (
          <Button type="button" variant="ghost" size="icon" className="size-10" aria-label={`Izmeni ${noun} „${initial?.name}“`}>
            <Pencil />
          </Button>
        ) : (
          <Button type="button" className="h-11">
            <Plus /> {isCategory ? "Nova kategorija" : "Novi tag"}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} className="space-y-5" noValidate>
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              {isEdit ? `Izmeni ${noun}` : isCategory ? "Nova kategorija" : "Novi tag"}
            </DialogTitle>
            <DialogDescription>
              Slug je deo adrese: /{isCategory ? "kategorije" : "tagovi"}/{slug || "…"}
            </DialogDescription>
          </DialogHeader>

          <FormField id={`${uid}-name`} label="Naziv" error={firstError(errors, "name")}>
            {(describedBy, invalid) => (
              <Input
                id={`${uid}-name`}
                value={name}
                autoFocus
                required
                maxLength={isCategory ? 80 : 60}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                className="h-10"
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value, 100));
                }}
              />
            )}
          </FormField>

          <FormField
            id={`${uid}-slug`}
            label="Slug"
            hint="Mala slova, brojevi i crtice. Promena slug-a menja adresu strane."
            error={firstError(errors, "slug")}
          >
            {(describedBy, invalid) => (
              <Input
                id={`${uid}-slug`}
                value={slug}
                required
                maxLength={100}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                className="h-10 font-mono text-base md:text-sm"
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value.toLowerCase());
                }}
                onBlur={() => setSlug((s) => slugify(s, 100))}
              />
            )}
          </FormField>

          {isCategory ? (
            <>
              <FormField
                id={`${uid}-description`}
                label="Opis (opciono)"
                hint="Prikazuje se na strani kategorije."
                error={firstError(errors, "description")}
              >
                {(describedBy, invalid) => (
                  <Textarea
                    id={`${uid}-description`}
                    value={description ?? ""}
                    rows={3}
                    maxLength={500}
                    aria-describedby={describedBy}
                    aria-invalid={invalid}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                )}
              </FormField>
              <FormField
                id={`${uid}-order`}
                label="Redosled"
                hint="Manji broj ide ranije u listi kategorija."
                error={firstError(errors, "sortOrder")}
              >
                {(describedBy, invalid) => (
                  <Input
                    id={`${uid}-order`}
                    type="number"
                    inputMode="numeric"
                    step={1}
                    min={-1000}
                    max={1000}
                    value={sortOrder}
                    aria-describedby={describedBy}
                    aria-invalid={invalid}
                    className="h-10 w-32"
                    onChange={(e) => setSortOrder(e.target.value)}
                  />
                )}
              </FormField>
            </>
          ) : null}

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" className="h-10" onClick={() => setOpen(false)} disabled={pending}>
              Otkaži
            </Button>
            <Button type="submit" className="h-10" disabled={pending}>
              {pending ? <Loader2 className="animate-spin" /> : null}
              {pending ? "Čuvanje…" : "Sačuvaj"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
