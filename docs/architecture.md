# Architektur – Elektrobetrieb Brandt & Söhne

Diese Datei hält die technischen Grundentscheidungen des Projekts fest. Sie ergänzt die fachliche `SPEC.md` (Business Rules, Entitäten) und den Ablaufplan in `docs/backlog.md`.

## Überblick

Eine Web-App zur Verwaltung des Elektrobetriebs. Sie läuft lokal auf dem Rechner des Betriebs, es gibt keinen Server und keine Cloud-Anbindung. Daten liegen in einer einzigen SQLite-Datei.

## Entscheidungen

| Bereich | Entscheidung | Begründung |
|---------|--------------|------------|
| Framework | Next.js 16 (App Router, Turbopack) | Vorgabe aus `AGENTS.md`. React-Server-Komponenten und Routing in einem Paket. |
| Sprache | TypeScript (strict) | Fehler früh finden, Datenmodell aus Prisma wird typisiert. |
| Datenbank | SQLite als lokale Datei (`prisma/dev.db`) | Kein Datenbank-Server nötig, ideal für einen einzelnen Betrieb. Vorgabe aus `AGENTS.md`. |
| Datenzugriff | Prisma ORM 7 mit `@prisma/adapter-better-sqlite3` | Prisma 7 verlangt für alle Datenbanken einen Treiber-Adapter. Schema und Migrationen sind versioniert. |
| Prisma-Generator | `prisma-client` mit Ausgabe nach `generated/prisma` | Neuer Standard-Generator in Prisma 7; der `output`-Pfad ist Pflicht. |
| Prisma-Konfiguration | `prisma7.config.ts` (Dateiname ab Prisma 7.10) | Verbindungs-URL und Migrationspfad liegen in der Konfigurationsdatei, nicht im Schema. |
| Styling | Tailwind CSS 4 über `@tailwindcss/postcss` | Vorgabe aus `AGENTS.md`; v4 nutzt den PostCSS-Adapter und `@import "tailwindcss"`. |
| Icons | lucide-react | Vorgabe aus `AGENTS.md` (Icon-Bibliothek, keine Emojis). Wird mit dem ersten Feature installiert. |

## Ordnerstruktur

```
app/                 Seiten und Layouts (Next.js App Router)
  layout.tsx         Grundgerüst, lädt globals.css
  page.tsx           Startseite (Platzhalter bis F-001)
  globals.css        Tailwind-Einstieg
lib/prisma.ts        Zentraler Prisma-Client (mit SQLite-Adapter)
prisma/schema.prisma Datenmodell (aktuell nur datasource + generator)
prisma/migrations/   Versionierte Migrationen (entstehen mit dem ersten Modell)
generated/prisma/    Von Prisma generierter Client (nicht einchecken)
docs/                Backlog, Architektur, Entscheidungen
```

## Konfigurationsdateien

- `prisma7.config.ts`: Schema-Pfad, Migrationspfad und `DATABASE_URL`.
- `.env`: lokale `DATABASE_URL="file:./dev.db"` (nicht im Git).
- `.env.example`: Vorlage für die lokale `.env`.
- `next.config.ts`: setzt `agentRules: false`, damit `next dev` die `AGENTS.md` nicht automatisch verändert.

## Datenbank-Workflow

- Schema ändern → `npx prisma migrate dev --name <name>` (erstellt Migration und wendet sie an).
- Client neu erzeugen → `npx prisma generate`.
- Die Datenbankdatei `prisma/dev.db` wird nie von Hand bearbeitet.

## Bewusst noch offen

- **Datenmodell:** Es gibt noch keine Tabellen. Die Modelle entstehen mit dem ersten Feature (F-001), passend zu den Entitäten aus der `SPEC.md`.
- **Design-Richtung:** Farben, Schrift und Layout werden beim ersten Feature festgelegt und in `docs/decisions.md` dokumentiert.
- **Tests:** Test-Setup folgt mit dem ersten Feature, das Business Rules abdeckt.
