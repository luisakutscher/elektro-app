import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  FileSignature,
  MapPin,
  Pencil,
  User,
} from "lucide-react";
import { getAuftrag, vertragErforderlich } from "@/lib/auftrag-service";
import { listMitarbeiter } from "@/lib/mitarbeiter-service";
import { formatCentToEuro } from "@/lib/auftrag-schema";
import { Badge, Card, PageHeader, LinkButton } from "@/components/ui";
import { statusLabel, statusTone } from "@/components/labels";
import { AuftragEinteilung } from "@/components/auftrag-einteilung";
import { AuftragBeenden, VertragSteuerung } from "@/components/auftrag-status";
import { AuftragLoeschen } from "@/components/auftrag-loeschen";

export const dynamic = "force-dynamic";

export default async function AuftragDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auftrag = await getAuftrag(undefined, id);
  if (!auftrag) notFound();

  const alleMitarbeiter = await listMitarbeiter();
  const eingeteilt = auftrag.mitarbeiter.map((m) => ({
    id: m.mitarbeiter.id,
    name: m.mitarbeiter.name,
    qualifikation: m.mitarbeiter.qualifikation,
  }));
  const verfuegbar = alleMitarbeiter.map((m) => ({
    id: m.id,
    name: m.name,
    qualifikation: m.qualifikation,
  }));

  const vertragNoetig = vertragErforderlich(auftrag.auftragswert);
  const unterschrieben = Boolean(auftrag.vertragUnterschriebenAm);
  const nummer = String(auftrag.auftragsnummer).padStart(4, "0");

  return (
    <>
      <Link
        href="/auftraege"
        className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Alle Aufträge
      </Link>

      <PageHeader
        eyebrow={`Auftrag ${nummer}`}
        title={auftrag.kunde.name}
        actions={
          <>
            <LinkButton href={`/auftraege/${auftrag.id}/bearbeiten`} variant="ghost">
              <Pencil className="size-4" aria-hidden />
              Bearbeiten
            </LinkButton>
            <AuftragLoeschen id={auftrag.id} nummer={nummer} />
          </>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Badge tone={statusTone(auftrag.status)}>{statusLabel(auftrag.status)}</Badge>
        <Badge tone={unterschrieben ? "sage" : vertragNoetig ? "clay" : "neutral"}>
          <FileSignature className="size-3" aria-hidden />
          {unterschrieben
            ? "Vertrag unterschrieben"
            : vertragNoetig
              ? "Vertrag offen"
              : "Kein Vertrag nötig"}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-4 font-serif text-lg font-semibold text-ink">Auftragsdaten</h2>
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted">Kunde</dt>
                <dd className="mt-1">
                  <Link
                    href={`/kunden/${auftrag.kunde.id}`}
                    className="inline-flex items-center gap-2 text-ink hover:text-copper-600"
                  >
                    <User className="size-3.5 text-muted" aria-hidden />
                    {auftrag.kunde.name}
                  </Link>
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted">Einsatzort</dt>
                <dd className="mt-1 flex items-center gap-2 text-ink">
                  <MapPin className="size-3.5 text-muted" aria-hidden />
                  {auftrag.einsatzort?.bezeichnung ?? <span className="text-muted">–</span>}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted">Datum</dt>
                <dd className="mt-1 flex items-center gap-2 tabular-nums text-ink">
                  <CalendarDays className="size-3.5 text-muted" aria-hidden />
                  {auftrag.datum.toLocaleDateString("de-DE")}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted">Auftragswert</dt>
                <dd className="mt-1 tabular-nums text-lg font-semibold text-ink">
                  {formatCentToEuro(auftrag.auftragswert)}
                </dd>
                {vertragNoetig ? (
                  <p className="mt-1 text-xs text-clay-700">
                    Über 1.500 € – schriftlicher Vertrag erforderlich.
                  </p>
                ) : null}
              </div>
              {auftrag.beschreibung ? (
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted">Beschreibung</dt>
                  <dd className="mt-1 whitespace-pre-line text-ink-soft">{auftrag.beschreibung}</dd>
                </div>
              ) : null}
              {auftrag.notiz ? (
                <div>
                  <dt className="text-xs uppercase tracking-wide text-muted">Notiz</dt>
                  <dd className="mt-1 whitespace-pre-line text-ink-soft">{auftrag.notiz}</dd>
                </div>
              ) : null}
            </dl>
          </Card>

          <Card className="space-y-4 p-6">
            <h2 className="font-serif text-lg font-semibold text-ink">Status &amp; Vertrag</h2>
            <AuftragBeenden id={auftrag.id} status={auftrag.status} />
            {vertragNoetig ? <VertragSteuerung id={auftrag.id} unterschrieben={unterschrieben} /> : null}
          </Card>
        </div>

        <Card className="h-fit p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-ink">
              Eingeteiltes Team
              <Badge tone={eingeteilt.length > 0 ? "copper" : "neutral"}>
                <span className="tabular-nums">{eingeteilt.length}</span>
              </Badge>
            </h2>
          </div>
          <AuftragEinteilung
            auftragId={auftrag.id}
            eingeteilt={eingeteilt}
            verfuegbar={verfuegbar}
          />
        </Card>
      </div>
    </>
  );
}
