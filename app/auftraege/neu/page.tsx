import { PageHeader } from "@/components/ui";
import { AuftragForm } from "@/components/auftrag-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NeuerAuftragPage() {
  const kunden = await prisma.kunde.findMany({
    orderBy: { kundennummer: "asc" },
    select: {
      id: true,
      name: true,
      einsatzorte: { orderBy: { erstelltAm: "asc" }, select: { id: true, bezeichnung: true } },
    },
  });

  return (
    <>
      <PageHeader
        eyebrow="Auftragsverwaltung"
        title="Auftrag anlegen"
        description="Kunde und Einsatzort wählen. Mitarbeiter werden anschließend auf der Auftragsseite eingeteilt."
      />
      <AuftragForm kunden={kunden} />
    </>
  );
}
