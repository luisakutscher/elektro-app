import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./setup/test-db";
import {
  createEinsatzort,
  createKunde,
  deleteEinsatzort,
  deleteKunde,
  getKunde,
  listKunden,
  updateEinsatzort,
  updateKunde,
} from "@/lib/kunden-service";

let db: TestDb;

beforeEach(async () => {
  if (db) await db.dispose();
  db = await createTestDb();
});

afterAll(async () => {
  if (db) await db.dispose();
});

describe("Kunde anlegen", () => {
  it("legt einen Kunden mit fortlaufender Kundennummer an", async () => {
    const erste = await createKunde(db.prisma, { name: "Stadtwerke Musterstadt" });
    const zweite = await createKunde(db.prisma, { name: "Brandt & Söhne GmbH" });

    expect(erste.ok).toBe(true);
    expect(zweite.ok).toBe(true);

    const kunden = await listKunden(db.prisma);
    expect(kunden.map((k) => k.kundennummer)).toEqual([1, 2]);
    expect(kunden.map((k) => k.name)).toEqual([
      "Stadtwerke Musterstadt",
      "Brandt & Söhne GmbH",
    ]);
  });

  it("verlangt einen Namen", async () => {
    const ergebnis = await createKunde(db.prisma, { name: "   " });

    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.fieldErrors.name?.[0]).toBe("Bitte einen Namen angeben.");
    }
  });

  it("speichert leere optionale Felder als null statt als Leerstring", async () => {
    const ergebnis = await createKunde(db.prisma, { name: "Testkunde", ort: "" });
    expect(ergebnis.ok).toBe(true);

    const kunde = await getKunde(db.prisma, ergebnis.ok ? ergebnis.data.id : "");
    expect(kunde?.ort).toBeNull();
  });

  it("weist eine ungültige E-Mail-Adresse ab", async () => {
    const ergebnis = await createKunde(db.prisma, { name: "Testkunde", email: "keine-mail" });

    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.fieldErrors.email?.[0]).toBe(
        "Bitte eine gültige E-Mail-Adresse angeben.",
      );
    }
  });
});

describe("Kunde pflegen", () => {
  it("aktualisiert die Stammdaten und behält die Kundennummer", async () => {
    const angelegt = await createKunde(db.prisma, { name: "Alt", ort: "Bonn" });
    const id = angelegt.ok ? angelegt.data.id : "";

    const ergebnis = await updateKunde(db.prisma, id, { name: "Neu", ort: "Köln" });
    expect(ergebnis.ok).toBe(true);

    const kunde = await getKunde(db.prisma, id);
    expect(kunde?.name).toBe("Neu");
    expect(kunde?.ort).toBe("Köln");
    expect(kunde?.kundennummer).toBe(1);
  });

  it("meldet einen unbekannten Kunden", async () => {
    const ergebnis = await updateKunde(db.prisma, "gibt-es-nicht", { name: "X" });
    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.formError).toBe("Der Kunde wurde nicht gefunden.");
    }
  });

  it("sucht Kunden nach Name oder Ort", async () => {
    await createKunde(db.prisma, { name: "Alpha", ort: "Bonn" });
    await createKunde(db.prisma, { name: "Beta", ort: "Köln" });

    const treffer = await listKunden(db.prisma, "Köln");
    expect(treffer.map((k) => k.name)).toEqual(["Beta"]);
  });
});

describe("Einsatzort verwalten", () => {
  it("legt einen Einsatzort für einen Kunden an", async () => {
    const kunde = await createKunde(db.prisma, { name: "Kunde mit Ort" });
    const kundeId = kunde.ok ? kunde.data.id : "";

    const ergebnis = await createEinsatzort(db.prisma, kundeId, {
      bezeichnung: "Baustelle Nord",
      strasse: "Werkstraße 1",
      plz: "53111",
      ort: "Bonn",
    });
    expect(ergebnis.ok).toBe(true);

    const kundeMitOrten = await getKunde(db.prisma, kundeId);
    expect(kundeMitOrten?.einsatzorte).toHaveLength(1);
    expect(kundeMitOrten?.einsatzorte[0].bezeichnung).toBe("Baustelle Nord");
  });

  it("verlangt eine Bezeichnung", async () => {
    const kunde = await createKunde(db.prisma, { name: "Kunde" });
    const kundeId = kunde.ok ? kunde.data.id : "";

    const ergebnis = await createEinsatzort(db.prisma, kundeId, { bezeichnung: "" });
    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.fieldErrors.bezeichnung?.[0]).toBe("Bitte eine Bezeichnung angeben.");
    }
  });

  it("verhindert einen Einsatzort für einen unbekannten Kunden", async () => {
    const ergebnis = await createEinsatzort(db.prisma, "gibt-es-nicht", {
      bezeichnung: "Ort",
    });
    expect(ergebnis.ok).toBe(false);
    if (!ergebnis.ok) {
      expect(ergebnis.formError).toBe("Der Kunde wurde nicht gefunden.");
    }
  });

  it("aktualisiert und löscht einen Einsatzort", async () => {
    const kunde = await createKunde(db.prisma, { name: "Kunde" });
    const kundeId = kunde.ok ? kunde.data.id : "";
    const angelegt = await createEinsatzort(db.prisma, kundeId, { bezeichnung: "Alt" });
    const ortId = angelegt.ok ? angelegt.data.id : "";

    const aktualisiert = await updateEinsatzort(db.prisma, ortId, { bezeichnung: "Neu" });
    expect(aktualisiert.ok).toBe(true);

    const geloescht = await deleteEinsatzort(db.prisma, ortId);
    expect(geloescht.ok).toBe(true);

    const kundeMitOrten = await getKunde(db.prisma, kundeId);
    expect(kundeMitOrten?.einsatzorte).toHaveLength(0);
  });
});

describe("Kunde löschen", () => {
  it("löscht zugehörige Einsatzorte mit", async () => {
    const kunde = await createKunde(db.prisma, { name: "Kunde" });
    const kundeId = kunde.ok ? kunde.data.id : "";
    await createEinsatzort(db.prisma, kundeId, { bezeichnung: "Ort 1" });
    await createEinsatzort(db.prisma, kundeId, { bezeichnung: "Ort 2" });

    const ergebnis = await deleteKunde(db.prisma, kundeId);
    expect(ergebnis.ok).toBe(true);

    expect(await getKunde(db.prisma, kundeId)).toBeNull();
    expect(await db.prisma.einsatzort.count()).toBe(0);
  });
});