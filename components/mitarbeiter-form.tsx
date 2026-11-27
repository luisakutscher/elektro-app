"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  createMitarbeiterAction,
  updateMitarbeiterAction,
} from "@/app/mitarbeiter/actions";
import { Card, ErrorNotice, SubmitButton } from "@/components/ui";
import { Field, Select, TextArea, TextInput } from "@/components/form-fields";
import { QUALIFIKATIONS_OPTIONS } from "@/components/labels";
import type { ActionResult, FieldErrors } from "@/lib/service-types";

type Mitarbeiter = {
  id: string;
  name: string;
  qualifikation: string;
  stunden: number | null;
  notiz: string | null;
};

export function MitarbeiterForm({ mitarbeiter }: { mitarbeiter?: Mitarbeiter }) {
  const isEdit = Boolean(mitarbeiter);
  const [errors, setErrors] = useState<FieldErrors>();
  const [formError, setFormError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      const ergebnis: ActionResult<{ id: string }> = isEdit
        ? await updateMitarbeiterAction(mitarbeiter!.id, formData)
        : await createMitarbeiterAction(formData);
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
                defaultValue={mitarbeiter?.name}
                placeholder="z. B. Maria Meister"
                invalid={Boolean(errors?.name)}
              />
            </Field>
          </div>
          <Field label="Qualifikation" name="qualifikation" required errors={errors}>
            <Select
              name="qualifikation"
              required
              placeholder="Bitte wählen"
              defaultValue={mitarbeiter?.qualifikation}
              options={QUALIFIKATIONS_OPTIONS}
              invalid={Boolean(errors?.qualifikation)}
            />
          </Field>
          <Field
            label="Wochenstunden"
            name="stunden"
            errors={errors}
            hint="Optional, z. B. 40"
          >
            <TextInput
              name="stunden"
              type="number"
              defaultValue={mitarbeiter?.stunden?.toString()}
              placeholder="40"
              invalid={Boolean(errors?.stunden)}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Notiz" name="notiz" errors={errors}>
              <TextArea
                name="notiz"
                defaultValue={mitarbeiter?.notiz}
                placeholder="Besonderheiten, Führerschein, Werkzeug …"
              />
            </Field>
          </div>
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <Link
          href="/mitarbeiter"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Abbrechen
        </Link>
        <SubmitButton pending={pending}>
          {isEdit ? "Änderungen speichern" : "Mitarbeiter anlegen"}
        </SubmitButton>
      </div>
    </form>
  );
}
