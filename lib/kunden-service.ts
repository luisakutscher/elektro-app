import type { PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/lib/prisma";
import {
  einsatzortSchema,
  kundeSchema,
  type EinsatzortInput,
  type KundeInput,
} from "@/lib/kunden-schema";

export type FieldErrors = Record<string, string[]>;

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; fieldErrors: FieldErrors; formError?: string };

type Db = PrismaClient;

function invalid<T>(fieldErrors: FieldErrors, formError?: string): ActionResult<T> {
  return { ok: false, fieldErrors, formError };
}

function toFieldErrors(error: { issues: { path: PropertyKey[]; message: string }[] }): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
  }
  return fieldErrors;
}

export async function listKunden(db: Db = defaultPrisma, suche?: string) {
  const query = suche?.trim();
  return db.kunde.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query } },
            { ort: { contains: query } },
            { strasse: { contains: query } },
          ],
        }
      : undefined,
    orderBy: { kundennummer: "asc" },
    include: { _count: { select: { einsatzorte: true } } },
  });
}

export async function getKunde(db: Db = defaultPrisma, id: string) {
  return db.kunde.findUnique({
    where: { id },
    include: { einsatzorte: { orderBy: { erstelltAm: "asc" } } },
  });
}

export async function createKunde(
  db: Db = defaultPrisma,
  input: KundeInput,
): Promise<ActionResult<{ id: string }>> {
  const parsed = kundeSchema.safeParse(input);
  if (!parsed.success) {
    return invalid(toFieldErrors(parsed.error));
  }

  const letzte = await db.kunde.findFirst({ orderBy: { kundennummer: "desc" } });
  const kundennummer = (letzte?.kundennummer ?? 0) + 1;

  const kunde = await db.kunde.create({
    data: { ...parsed.data, kundennummer },
    select: { id: true },
  });
  return { ok: true, data: kunde };
}

export async function updateKunde(
  db: Db = defaultPrisma,
  id: string,
  input: KundeInput,
): Promise<ActionResult<{ id: string }>> {
  const parsed = kundeSchema.safeParse(input);
  if (!parsed.success) {
    return invalid(toFieldErrors(parsed.error));
  }

  const vorhanden = await db.kunde.findUnique({ where: { id }, select: { id: true } });
  if (!vorhanden) {
    return invalid({}, "Der Kunde wurde nicht gefunden.");
  }

  const kunde = await db.kunde.update({
    where: { id },
    data: parsed.data,
    select: { id: true },
  });
  return { ok: true, data: kunde };
}

export async function deleteKunde(
  db: Db = defaultPrisma,
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const vorhanden = await db.kunde.findUnique({ where: { id }, select: { id: true } });
  if (!vorhanden) {
    return invalid({}, "Der Kunde wurde nicht gefunden.");
  }
  await db.kunde.delete({ where: { id } });
  return { ok: true, data: { id } };
}

export async function createEinsatzort(
  db: Db = defaultPrisma,
  kundeId: string,
  input: EinsatzortInput,
): Promise<ActionResult<{ id: string }>> {
  const parsed = einsatzortSchema.safeParse(input);
  if (!parsed.success) {
    return invalid(toFieldErrors(parsed.error));
  }

  const kunde = await db.kunde.findUnique({ where: { id: kundeId }, select: { id: true } });
  if (!kunde) {
    return invalid({}, "Der Kunde wurde nicht gefunden.");
  }

  const einsatzort = await db.einsatzort.create({
    data: { ...parsed.data, kundeId },
    select: { id: true },
  });
  return { ok: true, data: einsatzort };
}

export async function updateEinsatzort(
  db: Db = defaultPrisma,
  id: string,
  input: EinsatzortInput,
): Promise<ActionResult<{ id: string }>> {
  const parsed = einsatzortSchema.safeParse(input);
  if (!parsed.success) {
    return invalid(toFieldErrors(parsed.error));
  }

  const vorhanden = await db.einsatzort.findUnique({ where: { id }, select: { id: true } });
  if (!vorhanden) {
    return invalid({}, "Der Einsatzort wurde nicht gefunden.");
  }

  const einsatzort = await db.einsatzort.update({
    where: { id },
    data: parsed.data,
    select: { id: true },
  });
  return { ok: true, data: einsatzort };
}

export async function deleteEinsatzort(
  db: Db = defaultPrisma,
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const vorhanden = await db.einsatzort.findUnique({ where: { id }, select: { id: true } });
  if (!vorhanden) {
    return invalid({}, "Der Einsatzort wurde nicht gefunden.");
  }
  await db.einsatzort.delete({ where: { id } });
  return { ok: true, data: { id } };
}