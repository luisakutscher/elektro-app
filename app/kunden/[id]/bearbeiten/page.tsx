import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { KundeForm } from "@/components/kunde-form";
import { getKunde } from "@/lib/kunden-service";

export const dynamic = "force-dynamic";

export default async function KundeBearbeitenPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const kunde = await getKunde(undefined, id);
  if (!kunde) notFound();

  return (
    <>
      <PageHeader
        eyebrow="Kundenverwaltung"
        title="Kunde bearbeiten"
        description={`Stammdaten von ${kunde.name} anpassen.`}
      />
      <KundeForm
        kunde={{
          id: kunde.id,
          name: kunde.name,
          strasse: kunde.strasse,
          plz: kunde.plz,
          ort: kunde.ort,
          telefon: kunde.telefon,
          email: kunde.email,
          notiz: kunde.notiz,
        }}
      />
    </>
  );
}