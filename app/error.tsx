"use client";

import { TriangleAlert } from "lucide-react";
import { LinkButton } from "@/components/ui";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-clay-600/30 bg-clay-50 px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-clay-50 text-clay-700">
        <TriangleAlert className="size-6" aria-hidden />
      </span>
      <h1 className="font-serif text-xl font-semibold text-ink">
        Da ist etwas schiefgelaufen
      </h1>
      <p className="max-w-md text-sm text-ink-soft">
        Die Daten konnten nicht geladen werden. Bitte erneut versuchen.
      </p>
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-copper-500 px-4 py-2 text-sm font-semibold text-paper hover:bg-copper-600"
        >
          Erneut versuchen
        </button>
        <LinkButton href="/kunden" variant="ghost">
          Zur Kundenliste
        </LinkButton>
      </div>
    </div>
  );
}