"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  addMitarbeiter,
  createAuftrag,
  deleteAuftrag,
  removeMitarbeiter,
  setStatus,
  setVertragUnterschrieben,
  updateAuftrag,
} from "@/lib/auftrag-service";
import type { AuftragInput, AuftragStatus } from "@/lib/auftrag-schema";
import type { ActionResult } from "@/lib/service-types";

function toInput(formData: FormData): AuftragInput {
  return {
    kundeId: String(formData.get("kundeId") ?? ""),
    einsatzortId: String(formData.get("einsatzortId") ?? ""),
    datum: String(formData.get("datum") ?? ""),
    auftragswert: String(formData.get("auftragswert") ?? ""),
    beschreibung: String(formData.get("beschreibung") ?? ""),
    notiz: String(formData.get("notiz") ?? ""),
  };
}

export async function createAuftragAction(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const ergebnis = await createAuftrag(undefined, toInput(formData));
  if (ergebnis.ok) {
    revalidatePath("/auftraege");
    redirect(`/auftraege/${ergebnis.data.id}`);
  }
  return ergebnis;
}

export async function updateAuftragAction(
  id: string,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const ergebnis = await updateAuftrag(undefined, id, toInput(formData));
  if (ergebnis.ok) {
    revalidatePath("/auftraege");
    revalidatePath(`/auftraege/${id}`);
    redirect(`/auftraege/${id}`);
  }
  return ergebnis;
}

export async function deleteAuftragAction(id: string): Promise<void> {
  await deleteAuftrag(undefined, id);
  revalidatePath("/auftraege");
  redirect("/auftraege");
}

export async function addMitarbeiterAction(
  auftragId: string,
  mitarbeiterId: string,
): Promise<ActionResult<{ id: string }>> {
  const ergebnis = await addMitarbeiter(undefined, auftragId, mitarbeiterId);
  if (ergebnis.ok) {
    revalidatePath(`/auftraege/${auftragId}`);
  }
  return ergebnis;
}

export async function removeMitarbeiterAction(
  auftragId: string,
  mitarbeiterId: string,
): Promise<ActionResult<{ id: string }>> {
  const ergebnis = await removeMitarbeiter(undefined, auftragId, mitarbeiterId);
  if (ergebnis.ok) {
    revalidatePath(`/auftraege/${auftragId}`);
  }
  return ergebnis;
}

export async function setStatusAction(
  id: string,
  status: AuftragStatus,
): Promise<ActionResult<{ id: string }>> {
  const ergebnis = await setStatus(undefined, id, status);
  if (ergebnis.ok) {
    revalidatePath("/auftraege");
    revalidatePath(`/auftraege/${id}`);
  }
  return ergebnis;
}

export async function setVertragUnterschriebenAction(
  id: string,
  unterschrieben: boolean,
): Promise<ActionResult<{ id: string }>> {
  const ergebnis = await setVertragUnterschrieben(undefined, id, unterschrieben);
  if (ergebnis.ok) {
    revalidatePath(`/auftraege/${id}`);
  }
  return ergebnis;
}
