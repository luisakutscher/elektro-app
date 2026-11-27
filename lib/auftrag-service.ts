import type { PrismaClient } from "@/generated/prisma/client";
import { prisma as defaultPrisma } from "@/lib/prisma";
import {
  auftragSchema,
  type AuftragInput,
  type AuftragStatus,
  type Qualifikation,
} from "@/lib/auftrag-schema";
import { invalid, toFieldErrors, type ActionResult } from "@/lib/service-types";

type Db = PrismaClient;

/// Schwellwert aus BR1: Auftraege ueber 1.500 Euro brauchen einen schriftlichen Vertrag.
export const VERTRAGSGRENZE_CENT = 150000;

export function vertragErforderlich(auftragswertCent: number): boolean {
  return auftragswertCent > VERTRAGSGRENZE_CENT;
}

/// BR4: Ein Lehrling darf nicht alleine zu einem Auftrag.
/// Sind Lehrlinge eingeplant, muss mindestens ein Meister oder Geselle dabei sein.
export function pruefeEinteilung(qualifikationen: string[]): ActionResult<null> {
  const hatLehrling = qualifikationen.includes("Lehrling");
  const hatAufsicht = qualifikationen.includes("Meister") || qualifikationen.includes("Geselle");
  if (hatLehrling && !hatAufsicht) {
    return invalid({
      mitarbeiter: [
        "Ein Lehrling darf nicht alleine zu einem Auftrag. Bitte mindestens einen Meister oder Gesellen einteilen.",
      ],
    });
  }
  return { ok: true, data: null };
}

/// BR1: Ein Auftrag ueber der Vertragsgrenze darf erst beendet werden,
/// wenn der schriftliche Vertrag unterschrieben vorliegt.
export function pruefeBeenden(
  auftragswertCent: number,
  vertragUnterschriebenAm: Date | null,
): ActionResult<null> {
  if (vertragErforderlich(auftragswertCent) && !vertragUnterschriebenAm) {
    return invalid(
      {},
      "Dieser Auftrag liegt ueber 1.500 Euro. Vor dem Beenden muss der schriftliche Vertrag unterschrieben vorliegen.",
    );
  }
  return { ok: true, data: null };
}

const detailInclude = {
  kunde: true,
  einsatzort: true,
  mitarbeiter: {
    include: { mitarbeiter: true },
    orderBy: { erstelltAm: "asc" as const },
  },
};

export async function listAuftraege(db: Db = defaultPrisma, filter?: { status?: string }) {
  const status = filter?.status?.trim();
  return db.auftrag.findMany({
    where: status ? { status } : undefined,
    orderBy: { auftragsnummer: "desc" },
    include: {
      kunde: { select: { id: true, name: true } },
      einsatzort: { select: { id: true, bezeichnung: true } },
      _count: { select: { mitarbeiter: true } },
    },
  });
}

export async function getAuftrag(db: Db = defaultPrisma, id: string) {
  return db.auftrag.findUnique({ where: { id }, include: detailInclude });
}

async function pruefeKundeUndOrt(
  db: Db,
  kundeId: string,
  einsatzortId: string | null,
): Promise<ActionResult<null>> {
  const kunde = await db.kunde.findUnique({ where: { id: kundeId }, select: { id: true } });
  if (!kunde) {
    return invalid({ kundeId: ["Der Kunde wurde nicht gefunden."] });
  }
  if (einsatzortId) {
    const ort = await db.einsatzort.findUnique({
      where: { id: einsatzortId },
      select: { kundeId: true },
    });
    if (!ort || ort.kundeId !== kundeId) {
      return invalid({ einsatzortId: ["Der Einsatzort gehoert nicht zu diesem Kunden."] });
    }
  }
  return { ok: true, data: null };
}

export async function createAuftrag(
  db: Db = defaultPrisma,
  input: AuftragInput,
): Promise<ActionResult<{ id: string }>> {
  const parsed = auftragSchema.safeParse(input);
  if (!parsed.success) {
    return invalid(toFieldErrors(parsed.error));
  }

  const { kundeId, einsatzortId, datum, auftragswert, beschreibung, notiz } = parsed.data;
  const geprueft = await pruefeKundeUndOrt(db, kundeId, einsatzortId);
  if (!geprueft.ok) {
    return geprueft;
  }

  const letzte = await db.auftrag.findFirst({ orderBy: { auftragsnummer: "desc" } });
  const auftragsnummer = (letzte?.auftragsnummer ?? 0) + 1;

  const auftrag = await db.auftrag.create({
    data: {
      auftragsnummer,
      kundeId,
      einsatzortId,
      datum,
      auftragswert,
      beschreibung,
      notiz,
    },
    select: { id: true },
  });
  return { ok: true, data: auftrag };
}

export async function updateAuftrag(
  db: Db = defaultPrisma,
  id: string,
  input: AuftragInput,
): Promise<ActionResult<{ id: string }>> {
  const parsed = auftragSchema.safeParse(input);
  if (!parsed.success) {
    return invalid(toFieldErrors(parsed.error));
  }

  const vorhanden = await db.auftrag.findUnique({
    where: { id },
    select: { id: true, status: true, vertragUnterschriebenAm: true },
  });
  if (!vorhanden) {
    return invalid({}, "Der Auftrag wurde nicht gefunden.");
  }

  const { kundeId, einsatzortId, datum, auftragswert, beschreibung, notiz } = parsed.data;
  const geprueft = await pruefeKundeUndOrt(db, kundeId, einsatzortId);
  if (!geprueft.ok) {
    return geprueft;
  }

  // BR1: Ein bereits beendeter Auftrag bleibt nur beendet, wenn der Vertrag weiterhin passt.
  if (vorhanden.status === "beendet") {
    const beendenOk = pruefeBeenden(auftragswert, vorhanden.vertragUnterschriebenAm);
    if (!beendenOk.ok) {
      return invalid({ auftragswert: [beendenOk.formError ?? "Auftrag kann nicht beendet werden."] });
    }
  }

  const auftrag = await db.auftrag.update({
    where: { id },
    data: { kundeId, einsatzortId, datum, auftragswert, beschreibung, notiz },
    select: { id: true },
  });
  return { ok: true, data: auftrag };
}

export async function deleteAuftrag(
  db: Db = defaultPrisma,
  id: string,
): Promise<ActionResult<{ id: string }>> {
  const vorhanden = await db.auftrag.findUnique({ where: { id }, select: { id: true } });
  if (!vorhanden) {
    return invalid({}, "Der Auftrag wurde nicht gefunden.");
  }
  await db.auftrag.delete({ where: { id } });
  return { ok: true, data: { id } };
}

export async function addMitarbeiter(
  db: Db = defaultPrisma,
  auftragId: string,
  mitarbeiterId: string,
): Promise<ActionResult<{ id: string }>> {
  const auftrag = await db.auftrag.findUnique({
    where: { id: auftragId },
    select: { id: true, mitarbeiter: { select: { mitarbeiterId: true } } },
  });
  if (!auftrag) {
    return invalid({}, "Der Auftrag wurde nicht gefunden.");
  }

  const person = await db.mitarbeiter.findUnique({
    where: { id: mitarbeiterId },
    select: { id: true, qualifikation: true },
  });
  if (!person) {
    return invalid({}, "Der Mitarbeiter wurde nicht gefunden.");
  }

  if (auftrag.mitarbeiter.some((m) => m.mitarbeiterId === mitarbeiterId)) {
    return invalid({}, "Dieser Mitarbeiter ist bereits eingeteilt.");
  }

  const ids = auftrag.mitarbeiter.map((m) => m.mitarbeiterId);
  const qualifikationen = await db.mitarbeiter.findMany({
    where: { id: { in: [...ids, mitarbeiterId] } },
    select: { qualifikation: true },
  });
  const geprueft = pruefeEinteilung(qualifikationen.map((q) => q.qualifikation));
  if (!geprueft.ok) {
    return geprueft;
  }

  await db.auftragMitarbeiter.create({ data: { auftragId, mitarbeiterId } });
  return { ok: true, data: { id: mitarbeiterId } };
}

export async function removeMitarbeiter(
  db: Db = defaultPrisma,
  auftragId: string,
  mitarbeiterId: string,
): Promise<ActionResult<{ id: string }>> {
  const auftrag = await db.auftrag.findUnique({
    where: { id: auftragId },
    select: {
      id: true,
      mitarbeiter: { select: { mitarbeiterId: true, mitarbeiter: { select: { qualifikation: true } } } },
    },
  });
  if (!auftrag) {
    return invalid({}, "Der Auftrag wurde nicht gefunden.");
  }

  const verbleibend = auftrag.mitarbeiter.filter((m) => m.mitarbeiterId !== mitarbeiterId);
  const geprueft = pruefeEinteilung(verbleibend.map((m) => m.mitarbeiter.qualifikation));
  if (!geprueft.ok) {
    return geprueft;
  }

  await db.auftragMitarbeiter.delete({
    where: { auftragId_mitarbeiterId: { auftragId, mitarbeiterId } },
  });
  return { ok: true, data: { id: mitarbeiterId } };
}

export async function setStatus(
  db: Db = defaultPrisma,
  id: string,
  status: AuftragStatus,
): Promise<ActionResult<{ id: string }>> {
  const vorhanden = await db.auftrag.findUnique({
    where: { id },
    select: { id: true, auftragswert: true, vertragUnterschriebenAm: true },
  });
  if (!vorhanden) {
    return invalid({}, "Der Auftrag wurde nicht gefunden.");
  }

  if (status === "beendet") {
    const geprueft = pruefeBeenden(vorhanden.auftragswert, vorhanden.vertragUnterschriebenAm);
    if (!geprueft.ok) {
      return geprueft;
    }
  }

  const auftrag = await db.auftrag.update({
    where: { id },
    data: { status },
    select: { id: true },
  });
  return { ok: true, data: auftrag };
}

/// Markiert (oder loescht) die Unterschrift des schriftlichen Vertrags (BR1).
export async function setVertragUnterschrieben(
  db: Db = defaultPrisma,
  id: string,
  unterschrieben: boolean,
): Promise<ActionResult<{ id: string }>> {
  const vorhanden = await db.auftrag.findUnique({ where: { id }, select: { id: true } });
  if (!vorhanden) {
    return invalid({}, "Der Auftrag wurde nicht gefunden.");
  }
  const auftrag = await db.auftrag.update({
    where: { id },
    data: { vertragUnterschriebenAm: unterschrieben ? new Date() : null },
    select: { id: true },
  });
  return { ok: true, data: auftrag };
}

export type { AuftragStatus, Qualifikation };
