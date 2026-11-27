# Entscheidungen – Elektrobetrieb Brandt & Söhne

Kurzprotokoll der Entscheidungen. Neueste Einträge oben.

## 2026-11-27 – F-001: Server Actions getestet, Testabdeckung erweitert

**Was:** Zusätzlich zur Regellogik sind die Server Actions in `app/kunden/actions.ts` getestet (`tests/actions.test.ts`). `next/cache` und `next/navigation` werden gemockt, der Prisma-Client läuft gegen die temporäre Testdatenbank. Geprüft werden Validierungsfehler, `revalidatePath`-Aufrufe, Umleitungen und die tatsächliche Speicherung. Gesamtstand: 22 Tests, alle grün.

**Warum:** Die Actions enthalten die UI-nahe Logik (Formulardaten lesen, revalidieren, umleiten). Ohne Tests wären genau diese Pfade ungeprüft.

## 2026-11-27 – F-001: Schriften mit Ersatzdarstellung

**Was:** Fraunces (Überschriften) und IBM Plex Sans (Fließtext) werden über `next/font` von Google Fonts geladen. Ist das Gerät offline, kann Next die Schriften nicht herunterladen und nutzt automatisch eine Ersatzschrift (Warnung im Terminal, kein Fehler).

**Warum:** Die Design-Richtung bleibt auch ohne Netzzugang sichtbar, nur die Schrift weicht ab. Sollen die Schriften exakt offline verfügbar sein, können sie später über `next/font/local` selbst gehostet werden. Bewusst noch nicht umgesetzt.

## 2026-11-27 – F-001: Design-Richtung festgelegt

**Was:** Für die App gilt die Richtung *ruhig und editorial*.

- Grundfläche: warmes Off-White/Stein (`paper #fbf8f3`, Karten `surface #fffdf9`, abgesenkte Flächen `surface-sunken #f3ede3`) statt reinem Weiß/Grau.
- Akzent: kräftiges Kupfer-/Bernstein-Orange (`copper-500 #b4531f`) für Hauptaktionen und aktive Elemente, sparsam eingesetzt. Kein Indigo, keine Lila-Blau-Verläufe.
- Status-/Zusatzfarben: gedecktes Salbei (`sage`) für positiv, Ton-/Ziegelrot (`clay`) für Warnung/Fehler.
- Schrift: Überschriften in **Fraunces** (Serifenschrift mit Charakter), Fließtext in **IBM Plex Sans**; beide über `next/font`.
- Hierarchie über Größe, Gewicht und Abstand; Zahlen und Datumswerte mit `tabular-nums`; großzügige Abstände, einheitliche Radien (`radius-card`), dezente Schatten.

**Warum:** `AGENTS.md` verlangt eine feste Richtung, eine getönte Grundfläche, einen kräftigen Akzent und eine Schrift mit Charakter. Die Werte liegen als Design-Tokens in `app/globals.css` (`@theme`), damit die Richtung über alle Features konsistent bleibt.

## 2026-11-27 – F-001: Datenmodell Kunde & Einsatzort

**Was:** Prisma-Modelle `Kunde` (u. a. `kundennummer` automatisch fortlaufend, `name` Pflicht) und `Einsatzort` (1:n am Kunden, `bezeichnung` Pflicht). Migration `20261127114002_kunde_einsatzort`.

**Warum:** F-001 deckt laut `docs/backlog.md` die Entitäten `Kunde` und `Einsatzort` ab. Der Bezug `Einsatzort → Auftrag` aus der `SPEC.md` kommt bewusst erst in F-002, damit F-001 in sich abgeschlossen bleibt.

## 2026-11-27 – F-001: Validierung, Tests und Testdatenbank

**Was:** Zod-Schemas in `lib/kunden-schema.ts`, Service-/Regellogik in `lib/kunden-service.ts` (Prisma-Client injizierbar). Tests mit Vitest gegen eine temporäre SQLite-Datei, die die Migrationen anwendet (`tests/setup/test-db.ts`).

**Warum:** F-001 hat keine Business Rule aus der `SPEC.md`; getestet wird daher die eigene Regellogik (Pflichtfeld Name, fortlaufende Kundennummer, Einsatzort gehört zum Kunden, Kaskadenlöschung). Das Test-Setup steht damit für die BR-Tests ab F-002 bereit.