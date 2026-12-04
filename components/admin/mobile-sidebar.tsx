"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { adminText } from "@/lib/i18n/sr/admin";
import { AdminNav } from "./admin-nav";

export function MobileSidebar({ footer }: { footer: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="size-11" aria-label={adminText.nav.openMenu}>
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 gap-0 bg-sidebar p-0">
        <SheetHeader className="border-b px-4 py-4">
          <SheetTitle className="font-heading text-lg text-fjord">{adminText.brand}</SheetTitle>
          <SheetDescription className="sr-only">{adminText.nav.label}</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-3">
          <AdminNav onNavigate={() => setOpen(false)} />
        </div>
        <div className="border-t p-3">{footer}</div>
      </SheetContent>
    </Sheet>
  );
}
