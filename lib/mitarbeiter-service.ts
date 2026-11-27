import type { PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/lib/prisma";
import { mitarbeiterSchema, type MitarbeiterInput } from "@/lib/auftrag-schema";
import { invalid, toFieldErrors, type ActionResult } from "@/lib/service-types";

type Db = PrismaClient;

export async function listMitarbeiter(db: Db = defaultPrisma, suche?: string) {
  const query = suche?.trim();
  return db.mitarbeiter.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query } },
            { qualifikation: { contains: query } },
          ],
        }
      : undefined,
    orderBy: [{ qualifikation: "asc" }, { name: "asc" }],
    include: { _count: { select: { auftraege: true } } },
  });
}

export async function getMitarbeiter(db: Db = defaultPrisma, id: string) {
  return db.mitarbeiter.findUnique({ where: { id } });
}

export async function createMitarbeiter(
  db: Db = defaultPrisma,
  input: MitarbeiterInput,
): Promise<ActionResult<{ id: string }>> {
  const parsed = mitarbeiterSchema.safeParse(input);
  if (!parsed.success) {
    return invalid(toFieldErrors(parsed.error));
  }

  const mitarbeiter = await db.mitarbeiter.create({
    data: parsed.data,
    select: { id: true },
  });
  return { ok: true, data: mitarbeiter };
}

export async function updateMitarbeiter(
  db: Db = defaultPrisma,
  id: string,
  input: MitarbeiterInput,
): Promise<ActionResult<{ id: string }>> {
  const parsed = mitarbeiterSchema.safeParse(input);
  if (!parsed.success) {
    return invalid(toFieldErrors(parsed.error));
  }

  const vorhanden = await db.mitarbeiter.findUnique({ where: { id }, select: { id: true } });
  if (!vorhanden) {
    return invalid({}, "Der Mitarbeiter wurde nicht gefunden.");
  }

  const mitarbeiter = await db.mitarbeiter.update({
    where: { id },
    data: parsed.data,
    select: { id: true },
  });
  return { ok: true, data: mitarbeiter };
}

export async function deleteMitarbeiter(
  db: Db = defaultPrisma,
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const vorhanden = await db.mitarbeiter.findUnique({ where: { id }, select: { id: true } });
  if (!vorhanden) {
    return invalid({}, "Der Mitarbeiter wurde nicht gefunden.");
  }
  await db.mitarbeiter.delete({ where: { id } });
  return { ok: true, data: { id } };
}
