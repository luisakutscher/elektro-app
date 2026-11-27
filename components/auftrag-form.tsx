"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createAuftragAction, updateAuftragAction } from "@/app/auftraege/actions";
import { Card, ErrorNotice, SubmitButton } from "@/components/ui";
import { Field, Select, TextArea, TextInput } from "@/components/form-fields";
import type { ActionResult, FieldErrors } from "@/lib/service-types";

type KundeOption = {
  id: string;
  name: string;
  einsatzorte: { id: string; bezeichnung: string }[];
};

type Auftrag = {
  id: string;
  kundeId: string;
  einsatzortId: string | null;
  datum: string;
  auftragswert: string;
  beschreibung: string | null;
  notiz: string | null;
};

export function AuftragForm({
  kunden,
  auftrag,
}: {
  kunden: KundeOption[];
  auftrag?: Auftrag;
}) {
  const isEdit = Boolean(auftrag);
  const [kundeId, setKundeId] = useState(auftrag?.kundeId ?? "");
  const [errors, setErrors] = useState<FieldErrors>();
  const [formError, setFormError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const einsatzorte = useMemo(
    () => kunden.find((k) => k.id === kundeId)?.einsatzorte ?? [],
    [kunden, kundeId],
  );

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const ergebnis: ActionResult<{ id: string }> = isEdit
        ? await updateAuftragAction(auftrag!.id, formData)
        : await createAuftragAction(formData);
      if (!ergebnis.ok) {
        setErrors(ergebnis.fieldErrors);
        setFormError(ergebnis.formError);
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      {formError ? <ErrorNotice>{formError}</ErrorNotice> : null}

      <Card className="p-6">
        <h2 className="mb-5 font-serif text-lg font-semibold text-ink">Auftragsdaten</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Kunde" name="kundeId" required errors={errors}>
            <Select
              name="kundeId"
              required
              placeholder="Bitte wählen"
              defaultValue={auftrag?.kundeId}
              options={kunden.map((k) => ({ value: k.id, label: k.name }))}
              invalid={Boolean(errors?.kundeId)}
              onChange={(event) => setKundeId(event.target.value)}
            />
          </Field>
          <Field
            label="Einsatzort"
            name="einsatzortId"
            errors={errors}
            hint={kundeId ? "Optional – nur Orte des gewählten Kunden." : "Zuerst einen Kunden wählen."}
          >
            <Select
              key={kundeId}
              name="einsatzortId"
              placeholder={einsatzorte.length > 0 ? "Kein Ort" : "Keine Einsatzorte"}
              defaultValue={auftrag?.einsatzortId}
              options={einsatzorte.map((o) => ({ value: o.id, label: o.bezeichnung }))}
              invalid={Boolean(errors?.einsatzortId)}
            />
          </Field>
          <Field label="Datum" name="datum" errors={errors}>
            <TextInput name="datum" type="date" defaultValue={auftrag?.datum} />
          </Field>
          <Field
            label="Auftragswert"
            name="auftragswert"
            errors={errors}
            hint="In Euro, z. B. 1.500,00. Ab über 1.500 € ist ein schriftlicher Vertrag nötig."
          >
            <TextInput
              name="auftragswert"
              defaultValue={auftrag?.auftragswert}
              placeholder="0,00"
              invalid={Boolean(errors?.auftragswert)}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Beschreibung" name="beschreibung" errors={errors}>
              <TextArea
                name="beschreibung"
                defaultValue={auftrag?.beschreibung}
                placeholder="Was ist zu tun?"
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Notiz" name="notiz" errors={errors}>
              <TextArea name="notiz" defaultValue={auftrag?.notiz} placeholder="Interna, Absprachen …" />
            </Field>
          </div>
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <Link
          href={isEdit ? `/auftraege/${auftrag!.id}` : "/auftraege"}
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Abbrechen
        </Link>
        <SubmitButton pending={pending}>
          {isEdit ? "Änderungen speichern" : "Auftrag anlegen"}
        </SubmitButton>
      </div>
    </form>
  );
}
