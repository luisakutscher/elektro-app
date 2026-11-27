import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MapPin, Pencil, Phone } from "lucide-react";
import { getKunde } from "@/lib/kunden-service";
import { Badge, Card, EmptyState, LinkButton, PageHeader } from "@/components/ui";
import {
  BearbeitenEinsatzort,
  LoeschenEinsatzort,
  NeuerEinsatzort,
} from "@/components/einsatzort-form";
import { KundeLoeschen } from "@/components/kunde-loeschen";

export const dynamic = "force-dynamic";

function adresse(ort: { strasse: string | null; plz: string | null; ort: string | null }) {
  const zeile2 = [ort.plz, ort.ort].filter(Boolean).join(" ");
  return [ort.strasse, zeile2].filter(Boolean);
}

export default async function KundeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const kunde = await getKunde(undefined, id);
  if (!kunde) notFound();

  const stammAdresse = adresse(kunde);

  return (
    <>
      <Link
        href="/kunden"
        className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Alle Kunden
      </Link>

      <PageHeader
        eyebrow={`Kunde ${String(kunde.kundennummer).padStart(4, "0")}`}
        title={kunde.name}
        actions={
          <>
            <LinkButton href={`/kunden/${kunde.id}/bearbeiten`} variant="ghost">
              <Pencil className="size-4" aria-hidden />
              Bearbeiten
            </LinkButton>
            <KundeLoeschen id={kunde.id} name={kunde.name} />
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card className="h-fit p-6">
          <h2 className="mb-4 font-serif text-lg font-semibold text-ink">Stammdaten</h2>
          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted">Adresse</dt>
              <dd className="mt-1 text-ink">
                {stammAdresse.length > 0 ? (
                  stammAdresse.map((zeile) => <div key={zeile}>{zeile}</div>)
                ) : (
                  <span className="text-muted">Nicht hinterlegt</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted">Telefon</dt>
              <dd className="mt-1 flex items-center gap-2 text-ink">
                <Phone className="size-3.5 text-muted" aria-hidden />
                {kunde.telefon ?? <span className="text-muted">–</span>}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted">E-Mail</dt>
              <dd className="mt-1 flex items-center gap-2 text-ink">
                <Mail className="size-3.5 text-muted" aria-hidden />
                {kunde.email ?? <span className="text-muted">–</span>}
              </dd>
            </div>
            {kunde.notiz ? (
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted">Notiz</dt>
                <dd className="mt-1 whitespace-pre-line text-ink-soft">{kunde.notiz}</dd>
              </div>
            ) : null}
          </dl>
        </Card>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold text-ink">
              Einsatzorte
              <Badge tone={kunde.einsatzorte.length > 0 ? "copper" : "neutral"}>
                <span className="tabular-nums">{kunde.einsatzorte.length}</span>
              </Badge>
            </h2>
          </div>

          {kunde.einsatzorte.length === 0 ? (
            <EmptyState
              title="Noch keine Einsatzorte"
              description="Einsatzorte sind die Adressen, an denen für diesen Kunden gearbeitet wird."
            />
          ) : (
            <ul className="space-y-3">
              {kunde.einsatzorte.map((ort) => {
                const zeilen = adresse(ort);
                return (
                  <li key={ort.id}>
                    <Card className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="font-medium text-ink">{ort.bezeichnung}</h3>
                          <p className="mt-1 flex items-start gap-2 text-sm text-ink-soft">
                            <MapPin className="mt-0.5 size-3.5 shrink-0 text-muted" aria-hidden />
                            <span>
                              {zeilen.length > 0 ? (
                                zeilen.map((zeile) => <span key={zeile} className="block">{zeile}</span>)
                              ) : (
                                <span className="text-muted">Keine Adresse hinterlegt</span>
                              )}
                            </span>
                          </p>
                          {ort.notiz ? (
                            <p className="mt-2 whitespace-pre-line text-xs text-muted">{ort.notiz}</p>
                          ) : null}
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <BearbeitenEinsatzort ort={ort} kundeId={kunde.id} />
                          <LoeschenEinsatzort ortId={ort.id} kundeId={kunde.id} />
                        </div>
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ul>
          )}

          <NeuerEinsatzort kundeId={kunde.id} />
        </section>
      </div>
    </>
  );
}