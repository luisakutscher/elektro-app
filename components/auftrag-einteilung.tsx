"use client";

import { useState, useTransition } from "react";
import { Plus, UserMinus } from "lucide-react";
import {
  addMitarbeiterAction,
  removeMitarbeiterAction,
} from "@/app/auftraege/actions";
import { Badge, ErrorNotice } from "@/components/ui";
import { Select } from "@/components/form-fields";
import { qualifikationTone } from "@/components/labels";
import type { ActionResult } from "@/lib/service-types";

type Eingeteilt = { id: string; name: string; qualifikation: string };
type Verfuegbar = { id: string; name: string; qualifikation: string };

export function AuftragEinteilung({
  auftragId,
  eingeteilt,
  verfuegbar,
}: {
  auftragId: string;
  eingeteilt: Eingeteilt[];
  verfuegbar: Verfuegbar[];
}) {
  const [fehler, setFehler] = useState<string>();
  const [pending, startTransition] = useTransition();

  const eingeteilteIds = new Set(eingeteilt.map((m) => m.id));
  const offen = verfuegbar.filter((m) => !eingeteilteIds.has(m.id));

  function hinzufuegen(mitarbeiterId: string) {
    if (!mitarbeiterId) return;
    setFehler(undefined);
    startTransition(async () => {
      const ergebnis: ActionResult<{ id: string }> = await addMitarbeiterAction(
        auftragId,
        mitarbeiterId,
      );
      if (!ergebnis.ok) {
        setFehler(ergebnis.fieldErrors.mitarbeiter?.[0] ?? ergebnis.formError);
      }
    });
  }

  function entfernen(mitarbeiterId: string) {
    setFehler(undefined);
    startTransition(async () => {
      const ergebnis: ActionResult<{ id: string }> = await removeMitarbeiterAction(
        auftragId,
        mitarbeiterId,
      );
      if (!ergebnis.ok) {
        setFehler(ergebnis.fieldErrors.mitarbeiter?.[0] ?? ergebnis.formError);
      }
    });
  }

  return (
    <div className="space-y-4">
      {fehler ? <ErrorNotice>{fehler}</ErrorNotice> : null}

      {eingeteilt.length === 0 ? (
        <p className="rounded-card border border-dashed border-line-strong bg-surface/60 px-4 py-6 text-center text-sm text-muted">
          Noch niemand eingeteilt.
        </p>
      ) : (
        <ul className="space-y-2">
          {eingeteilt.map((person) => (
            <li
              key={person.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-2.5"
            >
              <span className="flex items-center gap-3">
                <span className="font-medium text-ink">{person.name}</span>
                <Badge tone={qualifikationTone(person.qualifikation)}>
                  {person.qualifikation}
                </Badge>
              </span>
              <button
                type="button"
                disabled={pending}
                onClick={() => entfernen(person.id)}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-clay-700 transition-colors hover:bg-clay-50 disabled:opacity-50"
              >
                <UserMinus className="size-3.5" aria-hidden />
                Entfernen
              </button>
            </li>
          ))}
        </ul>
      )}

      {offen.length > 0 ? (
        <div className="flex items-center gap-2">
          <Plus className="size-4 text-muted" aria-hidden />
          <div className="flex-1">
            <Select
              key={eingeteilt.length}
              name="mitarbeiterAuswahl"
              placeholder="Mitarbeiter einteilen …"
              disabled={pending}
              options={offen.map((m) => ({
                value: m.id,
                label: `${m.name} (${m.qualifikation})`,
              }))}
              onChange={(event) => hinzufuegen(event.target.value)}
            />
          </div>
        </div>
      ) : (
        <p className="text-xs text-muted">Alle Mitarbeiter sind bereits eingeteilt.</p>
      )}
    </div>
  );
}
