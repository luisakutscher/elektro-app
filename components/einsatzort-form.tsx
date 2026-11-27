"use client";

import { useRef, useState, useTransition } from "react";
import { Pencil, Plus, X } from "lucide-react";
import {
  createEinsatzortAction,
  deleteEinsatzortAction,
  updateEinsatzortAction,
} from "@/app/kunden/actions";
import { ErrorNotice, SubmitButton } from "@/components/ui";
import { Field, TextArea, TextInput } from "@/components/form-fields";
import type { ActionResult, FieldErrors } from "@/lib/kunden-service";

type Einsatzort = {
  id: string;
  bezeichnung: string;
  strasse: string | null;
  plz: string | null;
  ort: string | null;
  notiz: string | null;
};

function EinsatzortFields({
  ort,
  errors,
}: {
  ort?: Einsatzort;
  errors?: FieldErrors;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Field label="Bezeichnung" name="bezeichnung" required errors={errors}>
          <TextInput
            name="bezeichnung"
            required
            defaultValue={ort?.bezeichnung}
            placeholder="z. B. Baustelle Nord"
            invalid={Boolean(errors?.bezeichnung)}
          />
        </Field>
      </div>
      <Field label="Straße und Hausnummer" name="strasse" errors={errors}>
        <TextInput name="strasse" defaultValue={ort?.strasse} placeholder="Werkstraße 1" />
      </Field>
      <div className="grid grid-cols-3 gap-4">
        <Field label="PLZ" name="plz" errors={errors}>
          <TextInput name="plz" defaultValue={ort?.plz} placeholder="53111" />
        </Field>
        <div className="col-span-2">
          <Field label="Ort" name="ort" errors={errors}>
            <TextInput name="ort" defaultValue={ort?.ort} placeholder="Bonn" />
          </Field>
        </div>
      </div>
      <div className="sm:col-span-2">
        <Field label="Notiz" name="notiz" errors={errors}>
          <TextArea name="notiz" rows={2} defaultValue={ort?.notiz} placeholder="Zugang, Ansprechpartner vor Ort …" />
        </Field>
      </div>
    </div>
  );
}

export function NeuerEinsatzort({ kundeId }: { kundeId: string }) {
  const [offen, setOffen] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>();
  const [formError, setFormError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const ergebnis: ActionResult<{ id: string }> = await createEinsatzortAction(
        kundeId,
        formData,
      );
      if (ergebnis.ok) {
        formRef.current?.reset();
        setErrors(undefined);
        setFormError(undefined);
        setOffen(false);
      } else {
        setErrors(ergebnis.fieldErrors);
        setFormError(ergebnis.formError);
      }
    });
  }

  if (!offen) {
    return (
      <button
        type="button"
        onClick={() => setOffen(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-dashed border-line-strong px-4 py-2 text-sm font-medium text-ink-soft transition-colors hover:border-copper-500 hover:text-copper-600"
      >
        <Plus className="size-4" aria-hidden />
        Einsatzort hinzufügen
      </button>
    );
  }

  return (
    <form ref={formRef} action={handleSubmit} className="space-y-4 rounded-card border border-line bg-surface-sunken/60 p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-base font-semibold text-ink">Neuer Einsatzort</h3>
        <button
          type="button"
          onClick={() => setOffen(false)}
          className="rounded-md p-1 text-muted hover:bg-surface hover:text-ink"
          aria-label="Abbrechen"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
      {formError ? <ErrorNotice>{formError}</ErrorNotice> : null}
      <EinsatzortFields errors={errors} />
      <div className="flex justify-end">
        <SubmitButton pending={pending}>Einsatzort speichern</SubmitButton>
      </div>
    </form>
  );
}

export function BearbeitenEinsatzort({
  ort,
  kundeId,
}: {
  ort: Einsatzort;
  kundeId: string;
}) {
  const [offen, setOffen] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>();
  const [formError, setFormError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const ergebnis: ActionResult<{ id: string }> = await updateEinsatzortAction(
        ort.id,
        kundeId,
        formData,
      );
      if (ergebnis.ok) {
        setErrors(undefined);
        setFormError(undefined);
        setOffen(false);
      } else {
        setErrors(ergebnis.fieldErrors);
        setFormError(ergebnis.formError);
      }
    });
  }

  if (!offen) {
    return (
      <button
        type="button"
        onClick={() => setOffen(true)}
        className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-ink-soft transition-colors hover:bg-surface-sunken hover:text-ink"
      >
        <Pencil className="size-3.5" aria-hidden />
        Bearbeiten
      </button>
    );
  }

  return (
    <form action={handleSubmit} className="space-y-4 rounded-card border border-line bg-surface-sunken/60 p-5">
      <h3 className="font-serif text-base font-semibold text-ink">
        {ort.bezeichnung} bearbeiten
      </h3>
      {formError ? <ErrorNotice>{formError}</ErrorNotice> : null}
      <EinsatzortFields ort={ort} errors={errors} />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setOffen(false)}
          className="rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink-soft hover:bg-surface-sunken"
        >
          Abbrechen
        </button>
        <SubmitButton pending={pending}>Speichern</SubmitButton>
      </div>
    </form>
  );
}

export function LoeschenEinsatzort({
  ortId,
  kundeId,
}: {
  ortId: string;
  kundeId: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => deleteEinsatzortAction(ortId, kundeId))}
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-clay-700 transition-colors hover:bg-clay-50 disabled:opacity-50"
    >
      <X className="size-3.5" aria-hidden />
      Entfernen
    </button>
  );
}
