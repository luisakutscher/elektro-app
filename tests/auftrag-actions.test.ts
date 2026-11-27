import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDb, type TestDb } from "./setup/test-db";

const holder = vi.hoisted(() => ({ prisma: undefined as unknown }));

vi.mock("@/lib/prisma", () => ({
  get prisma() {
    return holder.prisma;
  },
}));

const revalidatePath = vi.hoisted(() => vi.fn());
const redirect = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("next/navigation", () => ({ redirect }));

import { createKundeAction, createEinsatzortAction } from "@/app/kunden/actions";
import { createMitarbeiterAction } from "@/app/mitarbeiter/actions";
import {
  addMitarbeiterAction,
  createAuftragAction,
  removeMitarbeiterAction,
  setStatusAction,
  setVertragUnterschriebenAction,
} from "@/app/auftraege/actions";

function kundeForm(overrides: Record<string, string> = {}): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries({ name: "Stadtwerke Musterstadt", ...overrides })) {
    formData.set(key, value);
  }
  return formData;
}

function ortForm(overrides: Record<string, string> = {}): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries({ bezeichnung: "Baustelle Nord", ...overrides })) {
    formData.set(key, value);
  }
  return formData;
}

function auftragForm(overrides: Record<string, string> = {}): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries({ auftragswert: "0", ...overrides })) {
    formData.set(key, value);
  }
  return formData;
}

function mitarbeiterForm(overrides: Record<string, string> = {}): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(
    { name: "Maria Meister", qualifikation: "Meister", ...overrides },
  )) {
    formData.set(key, value);
  }
  return formData;
}

let db: TestDb;

beforeEach(async () => {
  if (db) await db.dispose();
  db = await createTestDb();
  holder.prisma = db.prisma;
  revalidatePath.mockClear();
  redirect.mockClear();
});

afterAll(async () => {
  if (db) await db.dispose();
});

async function kundeUndOrt() {
  const kunde = await createKundeAction(kundeForm());
  const kundeId = kunde.ok ? kunde.data.id : "";
  await createEinsatzortAction(kundeId, ortForm());
  return kundeId;
}

describe("createAuftragAction", () => {
  it("legt einen Auftrag an, revalidiert die Liste und leitet zum Auftrag um", async () => {
    const kundeId = await kundeUndOrt();
    revalidatePath.mockClear();
    redirect.mockClear();

    const ergebnis = await createAuftragAction(auftragForm({ kundeId, auftragswert: "1200,00" }));

    expect(ergebnis.ok).toBe(true);
    expect(revalidatePath).toHaveBeenCalledWith("/auftraege");
    expect(redirect).toHaveBeenCalledTimes(1);
    expect(redirect.mock.calls[0][0] as string).toMatch(/^\/auftraege\/.+/);
    expect(await db.prisma.auftrag.count()).toBe(1);
  });

  it("gibt einen Feldfehler zurück, wenn kein Kunde gewählt wurde", async () => {
    const ergebnis = await createAuftragAction(auftragForm({ kundeId: "" }));

    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.fieldErrors.kundeId?.[0]).toBe("Bitte einen Kunden wählen.");
    }
    expect(redirect).not.toHaveBeenCalled();
  });
});

describe("addMitarbeiterAction", () => {
  it("teilt einen Mitarbeiter ein und revalidiert die Auftragsseite", async () => {
    const kundeId = await kundeUndOrt();
    const auftrag = await createAuftragAction(auftragForm({ kundeId }));
    const auftragId = auftrag.ok ? auftrag.data.id : "";
    const person = await createMitarbeiterAction(mitarbeiterForm());
    const mitarbeiterId = person.ok ? person.data.id : "";
    revalidatePath.mockClear();

    const ergebnis = await addMitarbeiterAction(auftragId, mitarbeiterId);

    expect(ergebnis.ok).toBe(true);
    expect(revalidatePath).toHaveBeenCalledWith(`/auftraege/${auftragId}`);
    expect(await db.prisma.auftragMitarbeiter.count()).toBe(1);
  });

  it("verhindert BR4: Lehrling nicht alleine", async () => {
    const kundeId = await kundeUndOrt();
    const auftrag = await createAuftragAction(auftragForm({ kundeId }));
    const auftragId = auftrag.ok ? auftrag.data.id : "";
    const person = await createMitarbeiterAction(
      mitarbeiterForm({ name: "Lena Lehrling", qualifikation: "Lehrling" }),
    );
    const mitarbeiterId = person.ok ? person.data.id : "";

    const ergebnis = await addMitarbeiterAction(auftragId, mitarbeiterId);

    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.fieldErrors.mitarbeiter?.[0]).toContain("Lehrling");
    }
    expect(await db.prisma.auftragMitarbeiter.count()).toBe(0);
  });
});

describe("removeMitarbeiterAction", () => {
  it("verhindert das Entfernen des letzten Aufsichtsführenden", async () => {
    const kundeId = await kundeUndOrt();
    const auftrag = await createAuftragAction(auftragForm({ kundeId }));
    const auftragId = auftrag.ok ? auftrag.data.id : "";
    const meister = await createMitarbeiterAction(mitarbeiterForm());
    const meisterId = meister.ok ? meister.data.id : "";
    const lehrling = await createMitarbeiterAction(
      mitarbeiterForm({ name: "Lena Lehrling", qualifikation: "Lehrling" }),
    );
    const lehrlingId = lehrling.ok ? lehrling.data.id : "";
    await addMitarbeiterAction(auftragId, meisterId);
    await addMitarbeiterAction(auftragId, lehrlingId);

    const ergebnis = await removeMitarbeiterAction(auftragId, meisterId);

    expect(ergebnis.ok).toBe(false);
    expect(await db.prisma.auftragMitarbeiter.count()).toBe(2);
  });
});

describe("setStatusAction", () => {
  it("blockiert BR1: Beenden über 1.500 € ohne Vertrag", async () => {
    const kundeId = await kundeUndOrt();
    const auftrag = await createAuftragAction(auftragForm({ kundeId, auftragswert: "2000,00" }));
    const auftragId = auftrag.ok ? auftrag.data.id : "";

    const ergebnis = await setStatusAction(auftragId, "beendet");

    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.formError).toContain("1.500 Euro");
    }
  });

  it("erlaubt das Beenden nach unterschriebenem Vertrag", async () => {
    const kundeId = await kundeUndOrt();
    const auftrag = await createAuftragAction(auftragForm({ kundeId, auftragswert: "2000,00" }));
    const auftragId = auftrag.ok ? auftrag.data.id : "";
    await setVertragUnterschriebenAction(auftragId, true);
    revalidatePath.mockClear();

    const ergebnis = await setStatusAction(auftragId, "beendet");

    expect(ergebnis.ok).toBe(true);
    expect(revalidatePath).toHaveBeenCalledWith(`/auftraege/${auftragId}`);
    const gespeichert = await db.prisma.auftrag.findUnique({ where: { id: auftragId } });
    expect(gespeichert?.status).toBe("beendet");
  });
});
