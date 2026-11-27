import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { AuftragForm } from "@/components/auftrag-form";
import { getAuftrag } from "@/lib/auftrag-service";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AuftragBearbeitenPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auftrag = await getAuftrag(undefined, id);
  if (!auftrag) notFound();

  const kunden = await prisma.kunde.findMany({
    orderBy: { kundennummer: "asc" },
    select: {
      id: true,
      name: true,
      einsatzorte: { orderBy: { erstelltAm: "asc" }, select: { id: true, bezeichnung: true } },
    },
  });

  const datum = auftrag.datum.toISOString().slice(0, 10);
  const auftragswert = (auftrag.auftragswert / 100).toFixed(2).replace(".", ",");

  return (
    <>
      <PageHeader
        eyebrow={`Auftrag ${String(auftrag.auftragsnummer).padStart(4, "0")}`}
        title="Auftrag bearbeiten"
        description={`Auftragsdaten für ${auftrag.kunde.name} anpassen.`}
      />
      <AuftragForm
        kunden={kunden}
        auftrag={{
          id: auftrag.id,
          kundeId: auftrag.kundeId,
          einsatzortId: auftrag.einsatzortId,
          datum,
          auftragswert,
          beschreibung: auftrag.beschreibung,
          notiz: auftrag.notiz,
        }}
      />
    </>
  );
}
