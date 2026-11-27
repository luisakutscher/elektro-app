import { z } from "zod";

export const QUALIFIKATIONEN = ["Meister", "Geselle", "Lehrling"] as const;
export type Qualifikation = (typeof QUALIFIKATIONEN)[number];

export const AUFTRAG_STATUS = ["ausstehend", "beendet"] as const;
export type AuftragStatus = (typeof AUFTRAG_STATUS)[number];

const optionalNotiz = z
  .string()
  .trim()
  .max(2000, "Bitte höchstens 2000 Zeichen verwenden.")
  .optional()
  .transform((value) => (value && value.length > 0 ? value : null));

const optionalInt = z
  .union([z.literal(""), z.coerce.number().int("Bitte eine ganze Zahl angeben.")])
  .optional()
  .transform((value) => (value === "" || value === undefined ? null : value));

export const mitarbeiterSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Bitte einen Namen angeben.")
    .max(200, "Bitte höchstens 200 Zeichen verwenden."),
  qualifikation: z.enum(QUALIFIKATIONEN, { message: "Bitte eine Qualifikation wählen." }),
  stunden: optionalInt,
  notiz: optionalNotiz,
});

/// Wandelt eine Euro-Eingabe (z. B. "1.500,00", "1500.50", "1500") in Cent um.
/// Gibt null zurueck, wenn die Eingabe kein gueltiger Betrag ist.
export function parseEuroToCent(input: unknown): number | null {
  if (input == null) return null;
  const s = String(input).trim().replace(/\s/g, "").replace(/€/g, "");
  if (s === "") return null;
  if (!/^[+-]?[\d.,]+$/.test(s)) return null;
  const hasComma = s.includes(",");
  const hasDot = s.includes(".");
  let n = s;
  if (hasComma && hasDot) n = s.replace(/\./g, "").replace(",", ".");
  else if (hasComma) n = s.replace(",", ".");
  else if (hasDot) {
    const teile = s.split(".");
    const letzter = teile[teile.length - 1];
    if (teile.length > 2 || letzter.length === 3) n = s.replace(/\./g, "");
  }
  const wert = Number(n);
  if (!Number.isFinite(wert)) return null;
  return Math.round(wert * 100);
}

export function formatCentToEuro(cent: number): string {
  return (cent / 100).toLocaleString("de-DE", {
    style: "currency",
    currency: "EUR",
  });
}

const auftragswertField = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : "0"))
  .refine((value) => parseEuroToCent(value) !== null, {
    message: "Bitte einen gültigen Betrag angeben.",
  })
  .transform((value) => parseEuroToCent(value) as number);

const datumField = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined))
  .transform((value) => (value ? new Date(`${value}T00:00:00`) : new Date()))
  .refine((date) => !Number.isNaN(date.getTime()), {
    message: "Bitte ein gültiges Datum angeben.",
  });

export const auftragSchema = z.object({
  kundeId: z.string().trim().min(1, "Bitte einen Kunden wählen."),
  einsatzortId: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null)),
  datum: datumField,
  auftragswert: auftragswertField,
  beschreibung: optionalNotiz,
  notiz: optionalNotiz,
});

export type MitarbeiterInput = z.input<typeof mitarbeiterSchema>;
export type MitarbeiterValues = z.output<typeof mitarbeiterSchema>;
export type AuftragInput = z.input<typeof auftragSchema>;
export type AuftragValues = z.output<typeof auftragSchema>;
