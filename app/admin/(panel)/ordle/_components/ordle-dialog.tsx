"use client";

import { Loader2, Pencil, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { firstError, FormField } from "@/components/admin/form-field";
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
import {
  isValidNorwegianWord,
  normalizeNorwegianWord,
  NORWEGIAN_SPECIAL_LETTERS,
  ORDLE_MAX_LENGTH,
  ORDLE_MIN_LENGTH,
} from "@/lib/ordle/game";
import type { OrdleAdminItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { saveOrdleAction } from "../actions";

type Values = Omit<OrdleAdminItem, "id">;

const EMPTY: Values = {
  word: "",
  pronunciation: "",
  partOfSpeech: "",
  gender: "",
  translation: "",
  hint: "",
  exampleNo: "",
  exampleSr: "",
  note: "",
  audioUrl: "",
  featuredOn: "",
};

const GENDER_OPTIONS = [
  { value: "", label: "—" },
  { value: "en", label: "en (muški)" },
  { value: "ei", label: "ei (ženski)" },
  { value: "et", label: "et (srednji)" },
];

const selectClass =
  "h-10 w-full rounded-md border border-input bg-transparent px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm dark:bg-input/30";

/** Dijalog za novu Ordle zagonetku ili izmenu postojeće. */
export function OrdleDialog({ initial, today }: { initial?: OrdleAdminItem; today: string }) {
  const isEdit = Boolean(initial);
  const uid = useId();
  const router = useRouter();
  const wordInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[] | undefined>>();
  const [v, setV] = useState<Values>(EMPTY);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => setV((prev) => ({ ...prev, [key]: value }));
  const fid = (key: string) => `${uid}-${key}`;

  function load() {
    setErrors(undefined);
    if (!initial) return setV(EMPTY);
    const { id: _id, ...rest } = initial;
    void _id;
    setV({
      ...rest,
      pronunciation: rest.pronunciation ?? "",
      partOfSpeech: rest.partOfSpeech ?? "",
      gender: rest.gender ?? "",
      hint: rest.hint ?? "",
      exampleNo: rest.exampleNo ?? "",
      exampleSr: rest.exampleSr ?? "",
      note: rest.note ?? "",
      audioUrl: rest.audioUrl ?? "",
      featuredOn: rest.featuredOn ?? "",
    });
  }

  function insertSpecialLetter(letter: string) {
    const input = wordInputRef.current;
    const current = v.word;
    if (input && typeof input.selectionStart === "number" && typeof input.selectionEnd === "number") {
      const start = input.selectionStart;
      const end = input.selectionEnd;
      const next = (current.slice(0, start) + letter + current.slice(end)).slice(0, ORDLE_MAX_LENGTH);
      set("word", next);
      requestAnimationFrame(() => {
        input.focus();
        const pos = Math.min(start + letter.length, next.length);
        input.setSelectionRange(pos, pos);
      });
    } else {
      set("word", (current + letter).slice(0, ORDLE_MAX_LENGTH));
      input?.focus();
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveOrdleAction({ ...v, id: initial?.id });
      if (!res.ok) {
        setErrors(res.fieldErrors);
        toast.error(res.error);
        return;
      }
      toast.success(res.message ?? "Sačuvano.");
      setOpen(false);
      router.refresh();
    });
  }

  const normalizedWord = normalizeNorwegianWord(v.word);
  const wordLen = [...normalizedWord].length;
  const wordValid = isValidNorwegianWord(normalizedWord, ORDLE_MIN_LENGTH, ORDLE_MAX_LENGTH);

  const text = (
    key: keyof Values,
    label: string,
    opts: {
      required?: boolean;
      max?: number;
      nb?: boolean;
      hint?: string;
      placeholder?: string;
      multiline?: boolean;
    } = {},
  ) => (
    <FormField id={fid(key)} label={label} hint={opts.hint} error={firstError(errors, key)}>
      {(describedBy, invalid) =>
        opts.multiline ? (
          <Textarea
            id={fid(key)}
            value={v[key] ?? ""}
            rows={2}
            maxLength={opts.max}
            required={opts.required}
            lang={opts.nb ? "nb" : undefined}
            placeholder={opts.placeholder}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            onChange={(e) => set(key, e.target.value)}
          />
        ) : (
          <Input
            id={fid(key)}
            value={v[key] ?? ""}
            maxLength={opts.max}
            required={opts.required}
            lang={opts.nb ? "nb" : undefined}
            placeholder={opts.placeholder}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            className="h-10"
            onChange={(e) => set(key, e.target.value)}
          />
        )
      }
    </FormField>
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) load();
      }}
    >
      <DialogTrigger asChild>
        {isEdit ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-10"
            aria-label={`Izmeni zagonetku „${initial?.word}“`}
          >
            <Pencil />
          </Button>
        ) : (
          <Button type="button" className="h-11">
            <Plus /> Nova zagonetka
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="flex max-h-[92dvh] flex-col gap-0 p-0 sm:max-w-[min(72rem,calc(100%-4rem))]">
        <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
          <DialogHeader className="border-b px-6 pt-6 pb-4">
            <DialogTitle className="font-heading text-xl">
              {isEdit ? "Izmeni Ordle zagonetku" : "Nova Ordle zagonetka"}
            </DialogTitle>
            <DialogDescription>
              Norveška reč ({ORDLE_MIN_LENGTH}–{ORDLE_MAX_LENGTH} slova, idealno 5) koju čitaoci pogađaju. Po završetku
              igre otkrivaju se prevod, primer i napomena.
            </DialogDescription>
          </DialogHeader>

          <div className="grid min-h-0 flex-1 gap-x-5 gap-y-4 overflow-y-auto px-6 py-5 sm:grid-cols-2 lg:grid-cols-4">
            <FormField
              id={fid("word")}
              label="Norveška reč"
              hint="4–8 slova (a–z, æ, ø, å), bez razmaka."
              error={firstError(errors, "word")}
            >
              {(describedBy, invalid) => (
                <div className="space-y-2">
                  <div className="relative">
                    <Input
                      ref={wordInputRef}
                      id={fid("word")}
                      value={v.word}
                      maxLength={ORDLE_MAX_LENGTH}
                      required
                      lang="nb"
                      autoCapitalize="off"
                      autoCorrect="off"
                      spellCheck={false}
                      placeholder="fjord"
                      aria-describedby={describedBy}
                      aria-invalid={invalid}
                      className="h-10 pr-16 font-mono tracking-wider lowercase"
                      onChange={(e) => set("word", e.target.value)}
                    />
                    <span
                      className={cn(
                        "pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
                        wordLen === 0
                          ? "bg-muted text-muted-foreground"
                          : wordValid
                            ? "bg-success/15 text-success"
                            : "bg-warning/15 text-warning",
                      )}
                    >
                      {wordLen} {wordLen === 1 ? "slovo" : "slova"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">Ubaci:</span>
                    {NORWEGIAN_SPECIAL_LETTERS.map((ch) => (
                      <Button
                        key={ch}
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 min-w-8 px-2 font-mono text-sm"
                        onClick={() => insertSpecialLetter(ch)}
                      >
                        {ch}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </FormField>

            {text("pronunciation", "Izgovor (opciono)", { max: 120, placeholder: "[fjuːr]" })}
            {text("partOfSpeech", "Vrsta reči (opciono)", { max: 40, placeholder: "imenica" })}

            <FormField id={fid("gender")} label="Rod (opciono)" error={firstError(errors, "gender")}>
              {(describedBy, invalid) => (
                <select
                  id={fid("gender")}
                  value={v.gender ?? ""}
                  aria-describedby={describedBy}
                  aria-invalid={invalid}
                  className={selectClass}
                  onChange={(e) => set("gender", e.target.value)}
                >
                  {GENDER_OPTIONS.map((g) => (
                    <option key={g.value} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </select>
              )}
            </FormField>

            <div className="sm:col-span-2">{text("translation", "Prevod na srpski", { required: true, max: 200 })}</div>
            <div className="sm:col-span-2">
              {text("hint", "Nagoveštaj / pomoć (opciono)", {
                max: 240,
                placeholder: "Npr. Jedan od simbola norveške prirode",
                hint: "Prikazuje se igraču ako zatraži pomoć tokom igre.",
              })}
            </div>

            <div className="sm:col-span-2">
              {text("audioUrl", "Audio URL (opciono)", { max: 2000, placeholder: "https://…" })}
            </div>

            <div className="sm:col-span-2">
              <FormField
                id={fid("featuredOn")}
                label="Dan prikaza (opciono)"
                hint="Prazno = zagonetka ulazi u dnevnu rotaciju."
                error={firstError(errors, "featuredOn")}
              >
                {(describedBy, invalid) => (
                  <div className="flex gap-2">
                    <Input
                      id={fid("featuredOn")}
                      type="date"
                      value={v.featuredOn ?? ""}
                      aria-describedby={describedBy}
                      aria-invalid={invalid}
                      className="h-10 flex-1"
                      onChange={(e) => set("featuredOn", e.target.value)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className={cn("h-10", !v.featuredOn && "hidden")}
                      onClick={() => set("featuredOn", "")}
                    >
                      Očisti
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className={cn("h-10", v.featuredOn && "hidden")}
                      onClick={() => set("featuredOn", today)}
                    >
                      Danas
                    </Button>
                  </div>
                )}
              </FormField>
            </div>

            <div className="sm:col-span-1 lg:col-span-2">
              {text("exampleNo", "Primer na norveškom (opciono)", { max: 500, nb: true, multiline: true })}
            </div>
            <div className="sm:col-span-1 lg:col-span-2">
              {text("exampleSr", "Prevod primera (opciono)", { max: 500, multiline: true })}
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              {text("note", "Napomena po završetku igre (opciono)", { max: 1000, multiline: true })}
            </div>
          </div>

          <DialogFooter className="gap-2 border-t px-6 py-4">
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
