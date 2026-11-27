import { PageHeader } from "@/components/ui";
import { KundeForm } from "@/components/kunde-form";

export default function NeuerKundePage() {
  return (
    <>
      <PageHeader
        eyebrow="Kundenverwaltung"
        title="Kunde anlegen"
        description="Stammdaten erfassen. Einsatzorte lassen sich anschließend auf der Kundenseite ergänzen."
      />
      <KundeForm />
    </>
  );
}