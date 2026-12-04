"use client";

import { useEffect, useState } from "react";
import { PostForm } from "./post-form";
import type { CategoryOption, PostFormInitial } from "@/lib/admin/post-form-types";
import type { TagRef } from "@/lib/types";

/**
 * Forma za nov tekst. Uz Cache Components strana ostaje sačuvana (Activity) posle navigacije;
 * ako se korisnica vrati na /admin/tekstovi/novi, a forma je već napravila nacrt, počinje se iz početka.
 */
export function NewPostForm(props: { initial: PostFormInitial; categories: CategoryOption[]; tags: TagRef[] }) {
  const [key, setKey] = useState(0);
  useEffect(() => {
    // Efekat se ponovo pokreće kad skrivena (Activity) strana ponovo postane vidljiva.
    if (window.location.pathname === "/admin/tekstovi/novi" && document.body.dataset.newPostCreated === "1") {
      delete document.body.dataset.newPostCreated;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- namerni reset forme posle povratka
      setKey((k) => k + 1);
    }
  }, []);
  return <PostForm key={key} {...props} />;
}
