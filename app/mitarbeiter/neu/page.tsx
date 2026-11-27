import { PageHeader } from "@/components/ui";
import { MitarbeiterForm } from "@/components/mitarbeiter-form";

export default function NeuerMitarbeiterPage() {
  return (
    <>
      <PageHeader
        eyebrow="Personal"
        title="Mitarbeiter anlegen"
        description="Stammdaten und Qualifikation erfassen. Die Qualifikation steuert die Einteilung auf Aufträge."
      />
      <MitarbeiterForm />
    </>
  );
}
