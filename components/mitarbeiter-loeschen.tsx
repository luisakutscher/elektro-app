"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteMitarbeiterAction } from "@/app/mitarbeiter/actions";

export function MitarbeiterLoeschen({ id, name }: { id: string; name: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (window.confirm(`Mitarbeiter „${name}“ löschen?`)) {
          startTransition(() => deleteMitarbeiterAction(id));
        }
      }}
      className="inline-flex items-center justify-center gap-2 rounded-lg border border-clay-600/30 bg-surface px-4 py-2 text-sm font-semibold text-clay-700 shadow-sm transition-colors hover:bg-clay-50 disabled:opacity-50"
    >
      <Trash2 className="size-4" aria-hidden />
      Löschen
    </button>
  );
}
