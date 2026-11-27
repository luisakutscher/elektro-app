import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./setup/test-db";
import { createKunde, createEinsatzort } from "@/lib/kunden-service";
import { createMitarbeiter } from "@/lib/mitarbeiter-service";
import {
  addMitarbeiter,
  createAuftrag,
  getAuftrag,
  listAuftraege,
  removeMitarbeiter,
  setStatus,
  setVertragUnterschrieben,
  updateAuftrag,
} from "@/lib/auftrag-service";

let db: TestDb;

beforeEach(async () => {
  if (db) await db.dispose();
  db = await createTestDb();
});

afterAll(async () => {
  if (db) await db.dispose();
});

async function kundeMitOrt() {
  const kunde = await createKunde(db.prisma, { name: "Stadtwerke Musterstadt" });
  const kundeId = kunde.ok ? kunde.data.id : "";
  const ort = await createEinsatzort(db.prisma, kundeId, { bezeichnung: "Baustelle Nord" });
  const einsatzortId = ort.ok ? ort.data.id : "";
  return { kundeId, einsatzortId };
}

async function mitarbeiter(name: string, qualifikation: "Meister" | "Geselle" | "Lehrling") {
  const ergebnis = await createMitarbeiter(db.prisma, { name, qualifikation });
  return ergebnis.ok ? ergebnis.data.id : "";
}

describe("Auftrag anlegen", () => {
  it("legt einen Auftrag mit fortlaufender Auftragsnummer an", async () => {
    const { kundeId } = await kundeMitOrt();

    const erste = await createAuftrag(db.prisma, { kundeId, auftragswert: "1200,00" });
    const zweite = await createAuftrag(db.prisma, { kundeId, auftragswert: "0" });

    expect(erste.ok).toBe(true);
    expect(zweite.ok).toBe(true);

    const auftraege = await listAuftraege(db.prisma);
    expect(auftraege.map((a) => a.auftragsnummer).sort()).toEqual([1, 2]);
  });

  it("verlangt einen Kunden", async () => {
    const ergebnis = await createAuftrag(db.prisma, { kundeId: "", auftragswert: "0" });
    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.fieldErrors.kundeId?.[0]).toBe("Bitte einen Kunden wählen.");
    }
  });

  it("weist einen Einsatzort ab, der nicht zum Kunden gehoert", async () => {
    const kundeA = await kundeMitOrt();
    const kundeB = await kundeMitOrt();

    const ergebnis = await createAuftrag(db.prisma, {
      kundeId: kundeA.kundeId,
      einsatzortId: kundeB.einsatzortId,
      auftragswert: "0",
    });
    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.fieldErrors.einsatzortId?.[0]).toBe(
        "Der Einsatzort gehoert nicht zu diesem Kunden.",
      );
    }
  });

  it("wandelt einen Euro-Betrag in Cent um", async () => {
    const { kundeId } = await kundeMitOrt();
    const ergebnis = await createAuftrag(db.prisma, { kundeId, auftragswert: "1.500,50" });
    expect(ergebnis.ok).toBe(true);

    const auftrag = await getAuftrag(db.prisma, ergebnis.ok ? ergebnis.data.id : "");
    expect(auftrag?.auftragswert).toBe(150050);
  });

  it("weist einen ungueltigen Betrag ab", async () => {
    const { kundeId } = await kundeMitOrt();
    const ergebnis = await createAuftrag(db.prisma, { kundeId, auftragswert: "viel" });
    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.fieldErrors.auftragswert?.[0]).toBe("Bitte einen gültigen Betrag angeben.");
    }
  });
});

describe("BR4: Lehrling nicht alleine", () => {
  it("lehnt einen Auftrag ab, auf dem nur ein Lehrling eingeteilt ist", async () => {
    const { kundeId } = await kundeMitOrt();
    const auftrag = await createAuftrag(db.prisma, { kundeId, auftragswert: "0" });
    const auftragId = auftrag.ok ? auftrag.data.id : "";
    const lehrlingId = await mitarbeiter("Lena Lehrling", "Lehrling");

    const ergebnis = await addMitarbeiter(db.prisma, auftragId, lehrlingId);
    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.fieldErrors.mitarbeiter?.[0]).toContain("Lehrling");
    }

    const gespeichert = await getAuftrag(db.prisma, auftragId);
    expect(gespeichert?.mitarbeiter).toHaveLength(0);
  });

  it("erlaubt einen Lehrling zusammen mit einem Gesellen", async () => {
    const { kundeId } = await kundeMitOrt();
    const auftrag = await createAuftrag(db.prisma, { kundeId, auftragswert: "0" });
    const auftragId = auftrag.ok ? auftrag.data.id : "";
    const geselleId = await mitarbeiter("Gerd Geselle", "Geselle");
    const lehrlingId = await mitarbeiter("Lena Lehrling", "Lehrling");

    const ersterSchritt = await addMitarbeiter(db.prisma, auftragId, geselleId);
    expect(ersterSchritt.ok).toBe(true);

    const zweiterSchritt = await addMitarbeiter(db.prisma, auftragId, lehrlingId);
    expect(zweiterSchritt.ok).toBe(true);

    const gespeichert = await getAuftrag(db.prisma, auftragId);
    expect(gespeichert?.mitarbeiter).toHaveLength(2);
  });

  it("verhindert, dass der letzte Aufsichtsfuehrende entfernt wird", async () => {
    const { kundeId } = await kundeMitOrt();
    const auftrag = await createAuftrag(db.prisma, { kundeId, auftragswert: "0" });
    const auftragId = auftrag.ok ? auftrag.data.id : "";
    const meisterId = await mitarbeiter("Maria Meister", "Meister");
    const lehrlingId = await mitarbeiter("Lena Lehrling", "Lehrling");
    await addMitarbeiter(db.prisma, auftragId, meisterId);
    await addMitarbeiter(db.prisma, auftragId, lehrlingId);

    const ergebnis = await removeMitarbeiter(db.prisma, auftragId, meisterId);
    expect(ergebnis.ok).toBe(false);

    const gespeichert = await getAuftrag(db.prisma, auftragId);
    expect(gespeichert?.mitarbeiter).toHaveLength(2);
  });

  it("verhindert eine doppelte Einteilung", async () => {
    const { kundeId } = await kundeMitOrt();
    const auftrag = await createAuftrag(db.prisma, { kundeId, auftragswert: "0" });
    const auftragId = auftrag.ok ? auftrag.data.id : "";
    const geselleId = await mitarbeiter("Gerd Geselle", "Geselle");

    await addMitarbeiter(db.prisma, auftragId, geselleId);
    const ergebnis = await addMitarbeiter(db.prisma, auftragId, geselleId);
    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.formError).toBe("Dieser Mitarbeiter ist bereits eingeteilt.");
    }
  });
});

describe("BR1: Vertrag ueber 1.500 Euro", () => {
  it("blockiert das Beenden ohne unterschriebenen Vertrag", async () => {
    const { kundeId } = await kundeMitOrt();
    const auftrag = await createAuftrag(db.prisma, { kundeId, auftragswert: "1500,01" });
    const auftragId = auftrag.ok ? auftrag.data.id : "";

    const ergebnis = await setStatus(db.prisma, auftragId, "beendet");
    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.formError).toContain("1.500 Euro");
    }

    const gespeichert = await getAuftrag(db.prisma, auftragId);
    expect(gespeichert?.status).toBe("ausstehend");
  });

  it("erlaubt das Beenden mit unterschriebenem Vertrag", async () => {
    const { kundeId } = await kundeMitOrt();
    const auftrag = await createAuftrag(db.prisma, { kundeId, auftragswert: "2000,00" });
    const auftragId = auftrag.ok ? auftrag.data.id : "";

    const unterschrieben = await setVertragUnterschrieben(db.prisma, auftragId, true);
    expect(unterschrieben.ok).toBe(true);

    const ergebnis = await setStatus(db.prisma, auftragId, "beendet");
    expect(ergebnis.ok).toBe(true);

    const gespeichert = await getAuftrag(db.prisma, auftragId);
    expect(gespeichert?.status).toBe("beendet");
  });

  it("erlaubt das Beenden bis 1.500 Euro ohne Vertrag", async () => {
    const { kundeId } = await kundeMitOrt();
    const auftrag = await createAuftrag(db.prisma, { kundeId, auftragswert: "1500,00" });
    const auftragId = auftrag.ok ? auftrag.data.id : "";

    const ergebnis = await setStatus(db.prisma, auftragId, "beendet");
    expect(ergebnis.ok).toBe(true);
  });

  it("verhindert das Anheben des Werts eines beendeten Auftrags ohne Vertrag", async () => {
    const { kundeId } = await kundeMitOrt();
    const auftrag = await createAuftrag(db.prisma, { kundeId, auftragswert: "1000,00" });
    const auftragId = auftrag.ok ? auftrag.data.id : "";
    await setStatus(db.prisma, auftragId, "beendet");

    const ergebnis = await updateAuftrag(db.prisma, auftragId, {
      kundeId,
      auftragswert: "3000,00",
    });
    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.fieldErrors.auftragswert?.[0]).toContain("1.500 Euro");
    }
  });
});
