"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createKundeAction, updateKundeAction } from "@/app/kunden/actions";
import { Card, ErrorNotice, SubmitButton } from "@/components/ui";
import { Field, TextArea, TextInput } from "@/components/form-fields";
import type { ActionResult, FieldErrors } from "@/lib/kunden-service";

type Kunde = {
  id: string;
  name: string;
  strasse: string | null;
  plz: string | null;
  ort: string | null;
  telefon: string | null;
  email: string | null;
  notiz: string | null;
};

export function KundeForm({ kunde }: { kunde?: Kunde }) {
  const isEdit = Boolean(kunde);
  const [errors, setErrors] = useState<FieldErrors>();
  const [formError, setFormError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const ergebnis: ActionResult<{ id: string }> = isEdit
        ? await updateKundeAction(kunde!.id, formData)
        : await createKundeAction(formData);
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
        <h2 className="mb-5 font-serif text-lg font-semibold text-ink">Stammdaten</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Name" name="name" required errors={errors}>
              <TextInput
                name="name"
                required
                defaultValue={kunde?.name}
                placeholder="z. B. Stadtwerke Musterstadt"
                invalid={Boolean(errors?.name)}
              />
            </Field>
          </div>
          <Field label="Straße und Hausnummer" name="strasse" errors={errors}>
            <TextInput name="strasse" defaultValue={kunde?.strasse} placeholder="Musterweg 12" />
          </Field>
          <div className="grid grid-cols-3 gap-5">
            <Field label="PLZ" name="plz" errors={errors}>
              <TextInput name="plz" defaultValue={kunde?.plz} placeholder="53111" />
            </Field>
            <div className="col-span-2">
              <Field label="Ort" name="ort" errors={errors}>
                <TextInput name="ort" defaultValue={kunde?.ort} placeholder="Bonn" />
              </Field>
            </div>
          </div>
          <Field label="Telefon" name="telefon" errors={errors}>
            <TextInput name="telefon" type="tel" defaultValue={kunde?.telefon} placeholder="0228 123456" />
          </Field>
          <Field label="E-Mail" name="email" errors={errors}>
            <TextInput name="email" type="email" defaultValue={kunde?.email} placeholder="kontakt@example.de" />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Notiz" name="notiz" errors={errors}>
              <TextArea name="notiz" defaultValue={kunde?.notiz} placeholder="Ansprechpartner, Besonderheiten …" />
            </Field>
          </div>
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <Link
          href={isEdit ? `/kunden/${kunde!.id}` : "/kunden"}
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Abbrechen
        </Link>
        <SubmitButton pending={pending}>
          {isEdit ? "Änderungen speichern" : "Kunde anlegen"}
        </SubmitButton>
      </div>
    </form>
  );
}