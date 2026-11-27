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

import {
  createEinsatzortAction,
  createKundeAction,
  deleteEinsatzortAction,
  deleteKundeAction,
  updateEinsatzortAction,
  updateKundeAction,
} from "@/app/kunden/actions";

function kundeForm(overrides: Record<string, string> = {}): FormData {
  const formData = new FormData();
  const werte = { name: "Stadtwerke Musterstadt", ort: "Bonn", ...overrides };
  for (const [key, value] of Object.entries(werte)) {
    formData.set(key, value);
  }
  return formData;
}

function ortForm(overrides: Record<string, string> = {}): FormData {
  const formData = new FormData();
  const werte = { bezeichnung: "Baustelle Nord", strasse: "Werkstraße 1", ...overrides };
  for (const [key, value] of Object.entries(werte)) {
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

describe("createKundeAction", () => {
  it("legt einen Kunden an, revalidiert die Liste und leitet zum Kunden um", async () => {
    const ergebnis = await createKundeAction(kundeForm());

    expect(ergebnis.ok).toBe(true);
    expect(revalidatePath).toHaveBeenCalledWith("/kunden");
    expect(redirect).toHaveBeenCalledTimes(1);
    const ziel = redirect.mock.calls[0][0] as string;
    expect(ziel).toMatch(/^\/kunden\/.+/);
    expect(await db.prisma.kunde.count()).toBe(1);
  });

  it("gibt Feldfehler zurück und leitet bei fehlendem Namen nicht um", async () => {
    const ergebnis = await createKundeAction(kundeForm({ name: "   " }));

    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.fieldErrors.name?.[0]).toBe("Bitte einen Namen angeben.");
    }
    expect(redirect).not.toHaveBeenCalled();
    expect(await db.prisma.kunde.count()).toBe(0);
  });
});

describe("updateKundeAction", () => {
  it("speichert Änderungen und leitet zur Kundenseite um", async () => {
    const angelegt = await createKundeAction(kundeForm());
    const id = angelegt.ok ? angelegt.data.id : "";
    redirect.mockClear();

    const ergebnis = await updateKundeAction(id, kundeForm({ name: "Neu", ort: "Köln" }));

    expect(ergebnis.ok).toBe(true);
    expect(redirect).toHaveBeenCalledWith(`/kunden/${id}`);
    const kunde = await db.prisma.kunde.findUnique({ where: { id } });
    expect(kunde?.name).toBe("Neu");
    expect(kunde?.ort).toBe("Köln");
  });

  it("meldet einen unbekannten Kunden ohne Umleitung", async () => {
    const ergebnis = await updateKundeAction("gibt-es-nicht", kundeForm());

    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.formError).toBe("Der Kunde wurde nicht gefunden.");
    }
    expect(redirect).not.toHaveBeenCalled();
  });
});

describe("deleteKundeAction", () => {
  it("löscht den Kunden und leitet zur Liste um", async () => {
    const angelegt = await createKundeAction(kundeForm());
    const id = angelegt.ok ? angelegt.data.id : "";
    redirect.mockClear();

    await deleteKundeAction(id);

    expect(redirect).toHaveBeenCalledWith("/kunden");
    expect(await db.prisma.kunde.count()).toBe(0);
  });
});

describe("createEinsatzortAction", () => {
  it("legt einen Einsatzort an und revalidiert die Kundenseite", async () => {
    const kunde = await createKundeAction(kundeForm());
    const kundeId = kunde.ok ? kunde.data.id : "";
    revalidatePath.mockClear();

    const ergebnis = await createEinsatzortAction(kundeId, ortForm());

    expect(ergebnis.ok).toBe(true);
    expect(revalidatePath).toHaveBeenCalledWith(`/kunden/${kundeId}`);
    expect(await db.prisma.einsatzort.count()).toBe(1);
  });

  it("gibt einen Feldfehler bei fehlender Bezeichnung zurück", async () => {
    const kunde = await createKundeAction(kundeForm());
    const kundeId = kunde.ok ? kunde.data.id : "";

    const ergebnis = await createEinsatzortAction(kundeId, ortForm({ bezeichnung: "" }));

    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.fieldErrors.bezeichnung?.[0]).toBe("Bitte eine Bezeichnung angeben.");
    }
  });

  it("meldet einen unbekannten Kunden", async () => {
    const ergebnis = await createEinsatzortAction("gibt-es-nicht", ortForm());

    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.formError).toBe("Der Kunde wurde nicht gefunden.");
    }
  });
});

describe("updateEinsatzortAction", () => {
  it("speichert Änderungen und revalidiert die Kundenseite", async () => {
    const kunde = await createKundeAction(kundeForm());
    const kundeId = kunde.ok ? kunde.data.id : "";
    const ort = await createEinsatzortAction(kundeId, ortForm());
    const ortId = ort.ok ? ort.data.id : "";
    revalidatePath.mockClear();

    const ergebnis = await updateEinsatzortAction(ortId, kundeId, ortForm({ bezeichnung: "Neu" }));

    expect(ergebnis.ok).toBe(true);
    expect(revalidatePath).toHaveBeenCalledWith(`/kunden/${kundeId}`);
    const gespeichert = await db.prisma.einsatzort.findUnique({ where: { id: ortId } });
    expect(gespeichert?.bezeichnung).toBe("Neu");
  });
});

describe("deleteEinsatzortAction", () => {
  it("löscht den Einsatzort und revalidiert die Kundenseite", async () => {
    const kunde = await createKundeAction(kundeForm());
    const kundeId = kunde.ok ? kunde.data.id : "";
    const ort = await createEinsatzortAction(kundeId, ortForm());
    const ortId = ort.ok ? ort.data.id : "";
    revalidatePath.mockClear();

    await deleteEinsatzortAction(ortId, kundeId);

    expect(revalidatePath).toHaveBeenCalledWith(`/kunden/${kundeId}`);
    expect(await db.prisma.einsatzort.count()).toBe(0);
  });
});