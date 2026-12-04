# OG fontovi

Fontovi za generisanje OG slika (`next/og` / satori, koji ne podržava woff2 ni variable fontove).

| Fajl                    | Izvor                                                                                         | Licenca                          |
| ----------------------- | --------------------------------------------------------------------------------------------- | -------------------------------- |
| `Fraunces-SemiBold.ttf` | github.com/google/fonts, `ofl/fraunces` (static instanca: wght 600, opsz 72, SOFT 50, WONK 0) | SIL OFL 1.1 (`OFL-Fraunces.txt`) |
| `Inter-Regular.ttf`     | github.com/google/fonts, `ofl/inter` (static instanca: wght 400, opsz 14)                     | SIL OFL 1.1 (`OFL-Inter.txt`)    |
| `Inter-SemiBold.ttf`    | github.com/google/fonts, `ofl/inter` (static instanca: wght 600, opsz 14)                     | SIL OFL 1.1 (`OFL-Inter.txt`)    |

Statične instance su napravljene iz variable fontova (`fonttools varLib.instancer`) i smanjene na
subset: Basic Latin, Latin-1 (æ ø å), Latin Extended-A (č ć š ž đ), rumunski zarezi i interpunkcija
(`pyftsubset`). Time se postiže ispravan prikaz svih slova koja blog koristi.
