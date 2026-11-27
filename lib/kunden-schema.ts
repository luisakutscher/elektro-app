import { z } from "zod";

const optionalText = z
  .string()
  .trim()
  .max(200, "Bitte höchstens 200 Zeichen verwenden.")
  .optional()
  .transform((value) => (value && value.length > 0 ? value : null));

export const kundeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Bitte einen Namen angeben.")
    .max(200, "Bitte höchstens 200 Zeichen verwenden."),
  strasse: optionalText,
  plz: optionalText,
  ort: optionalText,
  telefon: optionalText,
  email: z
    .union([z.literal(""), z.email("Bitte eine gültige E-Mail-Adresse angeben.")])
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null)),
  notiz: optionalText,
});

export const einsatzortSchema = z.object({
  bezeichnung: z
    .string()
    .trim()
    .min(1, "Bitte eine Bezeichnung angeben.")
    .max(200, "Bitte höchstens 200 Zeichen verwenden."),
  strasse: optionalText,
  plz: optionalText,
  ort: optionalText,
  notiz: optionalText,
});

export type KundeInput = z.input<typeof kundeSchema>;
export type KundeValues = z.output<typeof kundeSchema>;
export type EinsatzortInput = z.input<typeof einsatzortSchema>;
export type EinsatzortValues = z.output<typeof einsatzortSchema>;