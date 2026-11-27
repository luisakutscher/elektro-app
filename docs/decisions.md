# Entscheidungen – Elektrobetrieb Brandt & Söhne

Kurzprotokoll der Entscheidungen. Neueste Einträge oben.

## 2026-11-27 – F-002: Server Actions getestet

**Was:** Die Server Actions in `app/auftraege/actions.ts` und `app/mitarbeiter/actions.ts` sind in `tests/auftrag-actions.test.ts` getestet. Wie in F-001 werden `next/cache` und `next/navigation` gemockt und der Prisma-Client läuft gegen die temporäre Testdatenbank. Geprüft werden Anlegen, Einteilen/Entfernen, Statuswechsel, `revalidatePath`-Aufrufe, Umleitungen sowie die Regeln BR1 und BR4 an der Action-Grenze. Gesamtstand: 42 Tests (F-001: 22, F-002: 20), alle grün.

**Warum:** Die Actions sind der UI-nahe Einstiegspunkt; ohne Tests wären Umleitungen, Revalidierung und Fehlerweitergabe ungeprüft. Damit ist F-002 genauso abgesichert wie F-001.

## 2026-11-27 – F-002: W2 geklärt – schriftlicher Vertrag über 1.500 €

**Was:** Der Widerspruch `W2` aus der `SPEC.md` („kein Vertrag, sondern ein schriftliches Angebot“ vs. „Vertrag“) wird zugunsten eines **schriftlichen Vertrags** entschieden, wie es `BR1` verlangt. Ein Auftrag über 1.500 € kann erst auf `beendet` gesetzt werden, wenn ein Unterschriftsdatum (`vertragUnterschriebenAm`) gesetzt ist. Darunter ist der Vertrag freiwillig.

**Warum:** `BR1` ist die konkretere und für die Rechnungsstellung (F-005) verbindliche Regel. Ein Angebot ohne Unterschrift schützt den Betrieb nicht, ein unterschriebener Vertrag schon.

## 2026-11-27 – F-002: BR1 und BR4 als Service-Regeln

**Was:** `lib/auftrag-service.ts` kapselt zwei Business Rules:

- **BR4:** `pruefeEinteilung` verbietet, dass ein Lehrling alleine auf einem Auftrag steht. Beim Hinzufügen *und* beim Entfernen eines Mitarbeiters wird die gesamte Einteilung neu geprüft – auch der letzte Meister/Geselle lässt sich nicht entfernen, solange ein Lehrling eingeteilt ist.
- **BR1:** `pruefeBeenden` blockiert das Beenden eines Auftrags über 1.500 € ohne unterschriebenen Vertrag. Zusätzlich prüft `updateAuftrag`, dass ein bereits beendeter Auftrag nicht über die Grenze angehoben wird, ohne dass der Vertrag vorliegt.

**Warum:** Die Regeln gelten unabhängig von der Oberfläche und werden direkt getestet (13 Service-Tests). Fehlermeldungen landen am jeweiligen Feld bzw. als Formularfehler.

## 2026-11-27 – F-002: Datenmodell Auftrag, Mitarbeiter, AuftragMitarbeiter

**Was:** Neue Prisma-Modelle `Mitarbeiter` (`name` Pflicht, `qualifikation` als Text: Meister/Geselle/Lehrling, `stunden` optional) und `Auftrag` (`auftragsnummer` fortlaufend/eindeutig, `kundeId`, optionaler `einsatzortId`, `datum`, `status` mit Default `ausstehend`, `auftragswert` in Cent, optionales `vertragUnterschriebenAm`). Die n:m-Beziehung Auftrag ↔ Mitarbeiter läuft über `AuftragMitarbeiter`. Migration `20261127152123_auftrag_mitarbeiter`.

**Warum:** F-002 deckt laut `docs/backlog.md` die Entitäten `Auftrag`, `Mitarbeiter`, `Kunde`, `Einsatzort` ab. Der Mitarbeiterstamm entsteht hier, weil `AGENTS.md` kein eigenes Feature für einzelne Entitäten erlaubt. Geldbeträge liegen als ganze Cent in der Datenbank, um Rundungsfehler zu vermeiden. Der Einsatzort wird beim Löschen auf `NULL` gesetzt (`SetNull`), damit ein Auftrag seinen Kundenbezug behält.

## 2026-11-27 – F-002: Euro-Eingaben und geteilte Service-Typen

**Was:** `lib/auftrag-schema.ts` wandelt Euro-Eingaben (z. B. „1.500,00“, „1500.50“) in Cent um. Die gemeinsamen Typen `ActionResult`/`FieldErrors` und die Hilfsfunktionen `invalid`/`toFieldErrors` liegen jetzt in `lib/service-types.ts` und werden von `kunden-service.ts` und den neuen Services genutzt.

**Warum:** Beträge werden an einer Stelle geparst und geprüft, damit Anzeige, Berechnung und Speicherung zusammenpassen. Die geteilten Typen verhindern doppelte Definitionen, wenn weitere Features dazukommen.

## 2026-11-27 – F-001: Server Actions getestet, Testabdeckung erweitert

**Was:** Zusätzlich zur Regellogik sind die Server Actions in `app/kunden/actions.ts` getestet (`tests/actions.test.ts`). `next/cache` und `next/navigation` werden gemockt, der Prisma-Client läuft gegen die temporäre Testdatenbank. Geprüft werden Validierungsfehler, `revalidatePath`-Aufrufe, Umleitungen und die tatsächliche Speicherung. Stand nach F-001: 22 Tests, alle grün.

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
