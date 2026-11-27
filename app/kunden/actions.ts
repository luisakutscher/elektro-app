"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createEinsatzort,
  createKunde,
  deleteEinsatzort,
  deleteKunde,
  updateEinsatzort,
  updateKunde,
  type ActionResult,
} from "@/lib/kunden-service";
import type { EinsatzortInput, KundeInput } from "@/lib/kunden-schema";

function toInput(formData: FormData): KundeInput {
  return {
    name: String(formData.get("name") ?? ""),
    strasse: String(formData.get("strasse") ?? ""),
    plz: String(formData.get("plz") ?? ""),
    ort: String(formData.get("ort") ?? ""),
    telefon: String(formData.get("telefon") ?? ""),
    email: String(formData.get("email") ?? ""),
    notiz: String(formData.get("notiz") ?? ""),
  };
}

function toEinsatzortInput(formData: FormData): EinsatzortInput {
  return {
    bezeichnung: String(formData.get("bezeichnung") ?? ""),
    strasse: String(formData.get("strasse") ?? ""),
    plz: String(formData.get("plz") ?? ""),
    ort: String(formData.get("ort") ?? ""),
    notiz: String(formData.get("notiz") ?? ""),
  };
}

export async function createKundeAction(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const ergebnis = await createKunde(undefined, toInput(formData));
  if (ergebnis.ok) {
    revalidatePath("/kunden");
    redirect(`/kunden/${ergebnis.data.id}`);
  }
  return ergebnis;
}

export async function updateKundeAction(
  id: string,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const ergebnis = await updateKunde(undefined, id, toInput(formData));
  if (ergebnis.ok) {
    revalidatePath("/kunden");
    revalidatePath(`/kunden/${id}`);
    redirect(`/kunden/${id}`);
  }
  return ergebnis;
}

export async function deleteKundeAction(id: string): Promise<void> {
  await deleteKunde(undefined, id);
  revalidatePath("/kunden");
  redirect("/kunden");
}

export async function createEinsatzortAction(
  kundeId: string,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const ergebnis = await createEinsatzort(undefined, kundeId, toEinsatzortInput(formData));
  if (ergebnis.ok) {
    revalidatePath(`/kunden/${kundeId}`);
  }
  return ergebnis;
}

export async function updateEinsatzortAction(
  id: string,
  kundeId: string,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const ergebnis = await updateEinsatzort(undefined, id, toEinsatzortInput(formData));
  if (ergebnis.ok) {
    revalidatePath(`/kunden/${kundeId}`);
  }
  return ergebnis;
}

export async function deleteEinsatzortAction(id: string, kundeId: string): Promise<void> {
  await deleteEinsatzort(undefined, id);
  revalidatePath(`/kunden/${kundeId}`);
}