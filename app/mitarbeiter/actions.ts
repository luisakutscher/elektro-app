"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createMitarbeiter,
  deleteMitarbeiter,
  updateMitarbeiter,
} from "@/lib/mitarbeiter-service";
import type { MitarbeiterInput } from "@/lib/auftrag-schema";
import type { ActionResult } from "@/lib/service-types";

function toInput(formData: FormData): MitarbeiterInput {
  return {
    name: String(formData.get("name") ?? ""),
    qualifikation: String(formData.get("qualifikation") ?? "") as MitarbeiterInput["qualifikation"],
    stunden: String(formData.get("stunden") ?? ""),
    notiz: String(formData.get("notiz") ?? ""),
  };
}

export async function createMitarbeiterAction(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const ergebnis = await createMitarbeiter(undefined, toInput(formData));
  if (ergebnis.ok) {
    revalidatePath("/mitarbeiter");
    redirect("/mitarbeiter");
  }
  return ergebnis;
}

export async function updateMitarbeiterAction(
  id: string,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const ergebnis = await updateMitarbeiter(undefined, id, toInput(formData));
  if (ergebnis.ok) {
    revalidatePath("/mitarbeiter");
    revalidatePath(`/mitarbeiter/${id}/bearbeiten`);
    redirect("/mitarbeiter");
  }
  return ergebnis;
}

export async function deleteMitarbeiterAction(id: string): Promise<void> {
  await deleteMitarbeiter(undefined, id);
  revalidatePath("/mitarbeiter");
  redirect("/mitarbeiter");
}
