import Link from "next/link";
import { MapPin, Plus, Search, Users } from "lucide-react";
import { listKunden } from "@/lib/kunden-service";
import { Badge, Card, EmptyState, LinkButton, PageHeader } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function KundenPage({
  searchParams,
}: {
  searchParams: Promise<{ suche?: string }>;
}) {
  const { suche } = await searchParams;
  const kunden = await listKunden(undefined, suche);
  const hatSuche = Boolean(suche?.trim());

  return (
    <>
      <PageHeader
        eyebrow="Kundenverwaltung"
        title="Kunden"
        description="Kundenstamm mit Adressen und den zugehörigen Einsatzorten pflegen."
        actions={
          <LinkButton href="/kunden/neu">
            <Plus className="size-4" aria-hidden />
            Kunde anlegen
          </LinkButton>
        }
      />

      <form className="mb-6 flex max-w-md items-center gap-2">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            name="suche"
            defaultValue={suche ?? ""}
            placeholder="Nach Name, Ort oder Straße suchen …"
            className="w-full rounded-lg border border-line-strong bg-surface py-2 pl-9 pr-3 text-sm text-ink shadow-sm placeholder:text-muted/70 focus:border-copper-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm font-medium text-ink-soft hover:bg-surface-sunken"
        >
          Suchen
        </button>
      </form>

      {kunden.length === 0 ? (
        hatSuche ? (
          <EmptyState
            title="Keine Treffer"
            description={`Für „${suche}“ wurde kein Kunde gefunden.`}
            action={
              <LinkButton href="/kunden" variant="ghost">
                Suche zurücksetzen
              </LinkButton>
            }
          />
        ) : (
          <EmptyState
            title="Noch keine Kunden"
            description="Lege den ersten Kunden an, um Adressen und Einsatzorte zu verwalten."
            action={
              <LinkButton href="/kunden/neu">
                <Plus className="size-4" aria-hidden />
                Ersten Kunden anlegen
              </LinkButton>
            }
          />
        )
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-sunken/50 text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-medium">Nr.</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Ort</th>
                <th className="px-4 py-3 text-right font-medium">Einsatzorte</th>
              </tr>
            </thead>
            <tbody>
              {kunden.map((kunde) => (
                <tr
                  key={kunde.id}
                  className="border-b border-line/70 transition-colors last:border-0 hover:bg-surface-sunken/40"
                >
                  <td className="px-4 py-3 tabular-nums text-muted">
                    {String(kunde.kundennummer).padStart(4, "0")}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/kunden/${kunde.id}`}
                      className="font-medium text-ink hover:text-copper-600"
                    >
                      {kunde.name}
                    </Link>
                    {kunde.strasse ? (
                      <span className="block text-xs text-muted">{kunde.strasse}</span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-ink-soft">
                    {kunde.ort ? (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-muted" aria-hidden />
                        {kunde.ort}
                      </span>
                    ) : (
                      <span className="text-muted">–</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Badge tone={kunde._count.einsatzorte > 0 ? "copper" : "neutral"}>
                      <Users className="size-3" aria-hidden />
                      <span className="tabular-nums">{kunde._count.einsatzorte}</span>
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}