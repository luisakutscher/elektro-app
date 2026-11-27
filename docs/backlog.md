# Backlog – Elektrobetrieb Brandt & Söhne

Grundlage ist `SPEC.md`. Ein Feature ist ein Ablauf, den eine Person in der App von Anfang bis Ende durchspielen kann (z. B. „Auftrag anlegen und Mitarbeiter einteilen“). Datenmodell, Oberfläche, Regeln und Tests gehören jeweils in dieses Feature.

Regeln: insgesamt 8–15 Features, Phase 1 höchstens 5. Jedes Feature nennt die abgedeckten Business Rules (BR) und Entitäten aus der `SPEC.md`.

## Phase 1 (v1)

| ID | Name | Phase | Status | BR/Entitäten |
|----|------|-------|--------|--------------|
| F-001 | Kunde und Einsatzort erfassen und pflegen | 1 | fertig | Entitäten: Kunde, Einsatzort |
| F-002 | Auftrag anlegen und Mitarbeiter einteilen | 1 | fertig | BR1, BR4; Entitäten: Auftrag, Mitarbeiter, Kunde, Einsatzort |
| F-003 | Leistungen erfassen und Kundenpreis berechnen | 1 | offen | BR3; Entitäten: Leistung, Material, Auftrag, Mitarbeiter |
| F-004 | Materialbestand pflegen und Werkzeug ausgeben | 1 | offen | Entitäten: Material, Werkzeug, Mitarbeiter |
| F-005 | Rechnung erstellen und Zahlungseingang verfolgen | 1 | offen | BR2, BR5; Entitäten: Rechnung, Auftrag |

## Phase 2 (v2)

| ID | Name | Phase | Status | BR/Entitäten |
|----|------|-------|--------|--------------|
| F-006 | Notdiensteinsatz abwickeln | 2 | offen | BR3; Entitäten: Auftrag, Leistung, Einsatzort |
| F-007 | Wartungsvertrag anlegen und Leistungen planen | 2 | offen | Entitäten: Wartungsvertrag, Kunde |
| F-008 | Fällige Wartungen und Zahlungen überwachen | 2 | offen | BR5; Entitäten: Wartungsvertrag, Rechnung |
| F-009 | Fuhrpark: Fahrzeuge Mitarbeitern zuordnen | 2 | offen | W1; Entitäten: Fahrzeug, Mitarbeiter |
| F-010 | Einnahmen und Auftragsstatus auswerten | 2 | offen | Entitäten: Auftrag, Rechnung, Leistung |

## Hinweise

- Aus den Prioritäten der `SPEC.md` abgeleitet: v1 = Mitarbeiter, Zeiten und Orte sowie Material, Werkzeuge & Rechnungen; v2 = Tracking Wartungsverträge (Kunden, Einnahmen, Termine).
- `W1` (Busse/Fuhrpark) ist in F-009 berücksichtigt; `W2` (Vertrag vs. Angebot) betrifft `BR1` und wurde in F-002 zugunsten des schriftlichen Vertrags entschieden (siehe `docs/decisions.md`).
- Status-Werte: offen, in Arbeit, fertig.

## Erledigt

- **F-001** (2026-11-27): Kunden anlegen/bearbeiten/löschen, Einsatzorte je Kunde verwalten. Prisma-Modelle `Kunde`/`Einsatzort`, Zod-Validierung, Service-Logik, Oberfläche (Liste, Detail, Formulare), 22 Tests (Vitest: Regellogik und Server Actions). Siehe `docs/decisions.md`.
- **F-002** (2026-11-27): Aufträge anlegen/bearbeiten/löschen, Status `ausstehend`/`beendet`, Mitarbeiter einteilen und entfernen, Mitarbeiterstamm pflegen. Prisma-Modelle `Mitarbeiter`, `Auftrag`, `AuftragMitarbeiter`. BR4 (Lehrling nie alleine) und BR1 (Vertrag über 1.500 €) als Service-Regeln, Oberfläche (Auftrags- und Mitarbeiterliste, Detailseiten, Formulare), 20 Tests (BR-Regeln und Server Actions). Siehe `docs/decisions.md`.
