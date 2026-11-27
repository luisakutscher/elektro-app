import type { Qualifikation } from "@/lib/auftrag-schema";

type Tone = "copper" | "sage" | "clay" | "neutral";

export function qualifikationTone(qualifikation: string): Tone {
  switch (qualifikation) {
    case "Meister":
      return "copper";
    case "Geselle":
      return "sage";
    default:
      return "neutral";
  }
}

export function statusTone(status: string): Tone {
  return status === "beendet" ? "sage" : "copper";
}

export function statusLabel(status: string): string {
  return status === "beendet" ? "Beendet" : "Ausstehend";
}

export const QUALIFIKATIONS_OPTIONS: { value: Qualifikation; label: string }[] = [
  { value: "Meister", label: "Meister" },
  { value: "Geselle", label: "Geselle" },
  { value: "Lehrling", label: "Lehrling" },
];
