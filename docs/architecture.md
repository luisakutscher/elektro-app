# Architektur – Elektrobetrieb Brandt & Söhne

Diese Datei hält die technischen Grundentscheidungen des Projekts fest. Sie ergänzt die fachliche `SPEC.md` (Business Rules, Entitäten) und den Ablaufplan in `docs/backlog.md`.

## Überblick

Eine Web-App zur Verwaltung des Elektrobetriebs. Sie läuft lokal auf dem Rechner des Betriebs, es gibt keinen Server und keine Cloud-Anbindung. Daten liegen in einer einzigen SQLite-Datei.

## Entscheidungen

| Bereich | Entscheidung | Begründung |
|---------|--------------|------------|
| Framework | Next.js 16 (App Router, Turbopack) | Vorgabe aus `AGENTS.md`. React-Server-Komponenten und Routing in einem Paket. |
| Sprache | TypeScript (strict) | Fehler früh finden, Datenmodell aus Prisma wird typisiert. |
| Datenbank | SQLite als lokale Datei (`dev.db`) | Kein Datenbank-Server nötig, ideal für einen einzelnen Betrieb. Vorgabe aus `AGENTS.md`. |
| Datenzugriff | Prisma ORM 7 mit `@prisma/adapter-better-sqlite3` | Prisma 7 verlangt für alle Datenbanken einen Treiber-Adapter. Schema und Migrationen sind versioniert. |
| Prisma-Generator | `prisma-client` mit Ausgabe nach `generated/prisma` | Neuer Standard-Generator in Prisma 7; der `output`-Pfad ist Pflicht. |
| Prisma-Konfiguration | `prisma7.config.ts` (Dateiname ab Prisma 7.10) | Verbindungs-URL und Migrationspfad liegen in der Konfigurationsdatei, nicht im Schema. |
| Styling | Tailwind CSS 4 über `@tailwindcss/postcss` | Vorgabe aus `AGENTS.md`; v4 nutzt den PostCSS-Adapter und `@import "tailwindcss"`. |
| Design-Tokens | `@theme` in `app/globals.css` | Farben, Schriften und Radien zentral, damit die Richtung über alle Features konsistent bleibt. Siehe `docs/decisions.md`. |
| Schriften | Fraunces (Überschriften) + IBM Plex Sans (Fließtext) über `next/font` | Vorgabe aus `AGENTS.md`: Schrift mit Charakter statt Systemschrift. |
| Icons | lucide-react | Vorgabe aus `AGENTS.md` (Icon-Bibliothek, keine Emojis). |
| Validierung | Zod | Eingaben zentral prüfen, Fehlermeldungen direkt am Feld. |
| Tests | Vitest gegen temporäre SQLite-Datei | Business- und Regellogik ohne laufende App testen. |

## Ordnerstruktur

```
app/                     Seiten und Layouts (Next.js App Router)
  layout.tsx             Grundgerüst, lädt Schriften und globals.css
  page.tsx               Startseite
  globals.css            Tailwind-Einstieg und Design-Tokens (@theme)
  error.tsx              Freundliche Fehlerseite
  not-found.tsx          Freundliche 404-Seite
  kunden/                Kundenliste, Detail, Formulare
    actions.ts           Server Actions (anlegen, ändern, löschen)
  auftraege/             Auftragsliste, Detail, Formulare
    actions.ts           Server Actions (anlegen, ändern, löschen, einteilen, Status)
  mitarbeiter/           Mitarbeiterliste, Formulare
    actions.ts           Server Actions (anlegen, ändern, löschen)
components/              UI-Bausteine (AppShell, Karten, Formularfelder, Formulare, Badges)
lib/
  prisma.ts              Zentraler Prisma-Client (mit SQLite-Adapter)
  service-types.ts       Geteilte Typen (ActionResult, FieldErrors) und Helfer
  kunden-schema.ts       Zod-Schemas für Kunde und Einsatzort
  kunden-service.ts      Regellogik (Validierung + Datenbank), Prisma injizierbar
  auftrag-schema.ts      Zod-Schemas für Auftrag und Mitarbeiter, Euro/Cent-Helfer
  auftrag-service.ts     Regellogik Aufträge (BR1, BR4), Prisma injizierbar
  mitarbeiter-service.ts Regellogik Mitarbeiter, Prisma injizierbar
prisma/
  schema.prisma          Datenmodell
  migrations/            Versionierte Migrationen
generated/prisma/        Von Prisma generierter Client (nicht einchecken)
tests/                   Vitest-Tests und Testdatenbank-Helfer
docs/                    Backlog, Architektur, Entscheidungen
```

## Datenmodell

- `Kunde`: `id`, `kundennummer` (automatisch fortlaufend, eindeutig), `name` (Pflicht), Adresse, Kontakt, `notiz`, Zeitstempel. Ein Kunde hat mehrere `Einsatzorte`.
- `Einsatzort`: `id`, `kundeId` (FK → Kunde, Löschen kaskadiert), `bezeichnung` (Pflicht), Adresse, `notiz`, Zeitstempel.
- `Mitarbeiter`: `id`, `name` (Pflicht), `qualifikation` (Meister/Geselle/Lehrling), `stunden` (optional), `notiz`, Zeitstempel.
- `Auftrag`: `id`, `auftragsnummer` (automatisch fortlaufend, eindeutig), `kundeId` (FK → Kunde, Löschen kaskadiert), optionaler `einsatzortId` (FK → Einsatzort, Löschen setzt `NULL`), `datum`, `status` (`ausstehend`/`beendet`), `auftragswert` (ganze Cent), optionales `vertragUnterschriebenAm`, `beschreibung`, `notiz`, Zeitstempel.
- `AuftragMitarbeiter`: n:m-Verknüpfung Auftrag ↔ Mitarbeiter (zusammengesetzter Primärschlüssel), Löschen kaskadiert.

`Leistung`/`Rechnung` folgen in F-003/F-005. Status- und Qualifikationswerte werden als Text gespeichert, weil SQLite keine Prisma-`enum`s unterstützt.

## Konfigurationsdateien

- `prisma7.config.ts`: Schema-Pfad, Migrationspfad und `DATABASE_URL`.
- `.env`: lokale `DATABASE_URL="file:./dev.db"` (nicht im Git).
- `.env.example`: Vorlage für die lokale `.env`.
- `next.config.ts`: setzt `agentRules: false`, damit `next dev` die `AGENTS.md` nicht automatisch verändert.
- `vitest.config.mts`: Testumgebung und Alias `@`.

## Datenbank-Workflow

- Schema ändern → `npx prisma migrate dev --name <name>` (erstellt Migration und wendet sie an).
- Client neu erzeugen → `npx prisma generate`.
- Die Datenbankdatei `dev.db` wird nie von Hand bearbeitet.

## Tests

- `npm test` startet Vitest einmalig, `npm run test:watch` im Watch-Modus.
- Jeder Test legt eine frische temporäre SQLite-Datei an und wendet die Migrationen an (`tests/setup/test-db.ts`), damit Tests isoliert und wiederholbar laufen.
- Der Prisma-Client wird in die Service-Funktionen injiziert, sodass Tests ohne die laufende App auskommen.

## Bewusst noch offen

- **Weitere Features:** F-003 bis F-010 aus `docs/backlog.md` bauen auf diesem Fundament auf.
