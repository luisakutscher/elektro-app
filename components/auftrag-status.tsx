"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, FileSignature, RotateCcw } from "lucide-react";
import {
  setStatusAction,
  setVertragUnterschriebenAction,
} from "@/app/auftraege/actions";
import { ErrorNotice } from "@/components/ui";
import type { ActionResult } from "@/lib/service-types";

export function AuftragBeenden({ id, status }: { id: string; status: string }) {
  const [fehler, setFehler] = useState<string>();
  const [pending, startTransition] = useTransition();
  const beendet = status === "beendet";

  function wechseln() {
    setFehler(undefined);
    startTransition(async () => {
      const ergebnis: ActionResult<{ id: string }> = await setStatusAction(
        id,
        beendet ? "ausstehend" : "beendet",
      );
      if (!ergebnis.ok) {
        setFehler(ergebnis.formError ?? "Der Status konnte nicht geändert werden.");
      }
    });
  }

  return (
    <div className="space-y-3">
      {fehler ? <ErrorNotice>{fehler}</ErrorNotice> : null}
      <button
        type="button"
        disabled={pending}
        onClick={wechseln}
        className={
          beendet
            ? "inline-flex items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink-soft shadow-sm transition-colors hover:bg-surface-sunken disabled:opacity-50"
            : "inline-flex items-center gap-2 rounded-lg bg-copper-500 px-4 py-2 text-sm font-semibold text-paper shadow-sm transition-colors hover:bg-copper-600 disabled:opacity-50"
        }
      >
        {beendet ? (
          <>
            <RotateCcw className="size-4" aria-hidden />
            Wieder öffnen
          </>
        ) : (
          <>
            <CheckCircle2 className="size-4" aria-hidden />
            Auftrag beenden
          </>
        )}
      </button>
    </div>
  );
}

export function VertragSteuerung({
  id,
  unterschrieben,
}: {
  id: string;
  unterschrieben: boolean;
}) {
  const [fehler, setFehler] = useState<string>();
  const [pending, startTransition] = useTransition();

  function wechseln() {
    setFehler(undefined);
    startTransition(async () => {
      const ergebnis: ActionResult<{ id: string }> = await setVertragUnterschriebenAction(
        id,
        !unterschrieben,
      );
      if (!ergebnis.ok) {
        setFehler(ergebnis.formError ?? "Der Vertragsstatus konnte nicht geändert werden.");
      }
    });
  }

  return (
    <div className="space-y-3">
      {fehler ? <ErrorNotice>{fehler}</ErrorNotice> : null}
      <button
        type="button"
        disabled={pending}
        onClick={wechseln}
        className={
          unterschrieben
            ? "inline-flex items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-semibold text-ink-soft shadow-sm transition-colors hover:bg-surface-sunken disabled:opacity-50"
            : "inline-flex items-center gap-2 rounded-lg border border-copper-500 bg-copper-50 px-4 py-2 text-sm font-semibold text-copper-700 shadow-sm transition-colors hover:bg-copper-100 disabled:opacity-50"
        }
      >
        <FileSignature className="size-4" aria-hidden />
        {unterschrieben ? "Unterschrift zurücknehmen" : "Vertrag unterschrieben"}
      </button>
    </div>
  );
}
