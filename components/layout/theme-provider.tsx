"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * next-themes ubacuje inline <script> koji pre iscrtavanja postavlja temu (bez treptanja).
 * Taj skript treba da se izvrši samo iz HTML-a sa servera. React 19 u browseru upozorava na
 * <script> u komponentama, pa ga na klijentu označavamo kao neizvršni (type="application/json").
 */
const scriptProps =
  typeof window === "undefined"
    ? undefined
    : ({ type: "application/json", suppressHydrationWarning: true } as const);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      scriptProps={scriptProps}
    >
      {children}
    </NextThemesProvider>
  );
}
