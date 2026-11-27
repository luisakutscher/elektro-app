import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { MitarbeiterForm } from "@/components/mitarbeiter-form";
import { MitarbeiterLoeschen } from "@/components/mitarbeiter-loeschen";
import { getMitarbeiter } from "@/lib/mitarbeiter-service";

export const dynamic = "force-dynamic";

export default async function MitarbeiterBearbeitenPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const mitarbeiter = await getMitarbeiter(undefined, id);
  if (!mitarbeiter) notFound();

  return (
    <>
      <PageHeader
        eyebrow="Personal"
        title="Mitarbeiter bearbeiten"
        description={`Stammdaten von ${mitarbeiter.name} anpassen.`}
        actions={<MitarbeiterLoeschen id={mitarbeiter.id} name={mitarbeiter.name} />}
      />
      <MitarbeiterForm
        mitarbeiter={{
          id: mitarbeiter.id,
          name: mitarbeiter.name,
          qualifikation: mitarbeiter.qualifikation,
          stunden: mitarbeiter.stunden,
          notiz: mitarbeiter.notiz,
        }}
      />
    </>
  );
}
