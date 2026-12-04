/**
 * Boje za OG slike. ImageResponse (satori) ne razume CSS promenljive, pa su ovde vrednosti
 * ISTE kao tokeni u app/globals.css (svetla tema): --snow/--background, --fjord, --muted-foreground, aurora.
 */
export const OG_COLORS = {
  background: "#faf8f4",
  fjord: "#0f2a44",
  muted: "#556273",
  border: "#e2e5e9",
  auroraGreen: "#3ddc97",
  auroraTeal: "#2bb3c0",
  auroraViolet: "#7c5cff",
} as const;

export const OG_SIZE = { width: 1200, height: 630 } as const;

export const OG_AURORA_GRADIENT = `linear-gradient(100deg, ${OG_COLORS.auroraGreen} 0%, ${OG_COLORS.auroraTeal} 45%, ${OG_COLORS.auroraViolet} 100%)`;
