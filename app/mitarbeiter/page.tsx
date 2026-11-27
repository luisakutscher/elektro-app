import Link from "next/link";
import { Plus, Search, Wrench } from "lucide-react";
import { listMitarbeiter } from "@/lib/mitarbeiter-service";
import { Badge, Card, EmptyState, LinkButton, PageHeader } from "@/components/ui";
import { qualifikationTone } from "@/components/labels";

export const dynamic = "force-dynamic";

export default async function MitarbeiterPage({
  searchParams,
}: {
  searchParams: Promise<{ suche?: string }>;
}) {
  const { suche } = await searchParams;
  const mitarbeiter = await listMitarbeiter(undefined, suche);
  const hatSuche = Boolean(suche?.trim());

  return (
    <>
      <PageHeader
        eyebrow="Personal"
        title="Mitarbeiter"
        description="Team mit Qualifikationen pflegen. Lehrlinge dürfen nie alleine zu einem Auftrag."
        actions={
          <LinkButton href="/mitarbeiter/neu">
            <Plus className="size-4" aria-hidden />
            Mitarbeiter anlegen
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
            placeholder="Nach Name oder Qualifikation suchen …"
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

      {mitarbeiter.length === 0 ? (
        hatSuche ? (
          <EmptyState
            title="Keine Treffer"
            description={`Für „${suche}“ wurde kein Mitarbeiter gefunden.`}
            action={
              <LinkButton href="/mitarbeiter" variant="ghost">
                Suche zurücksetzen
              </LinkButton>
            }
          />
        ) : (
          <EmptyState
            title="Noch keine Mitarbeiter"
            description="Lege die ersten Mitarbeiter an, um sie später auf Aufträge einzuteilen."
            action={
              <LinkButton href="/mitarbeiter/neu">
                <Plus className="size-4" aria-hidden />
                Ersten Mitarbeiter anlegen
              </LinkButton>
            }
          />
        )
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-sunken/50 text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Qualifikation</th>
                <th className="px-4 py-3 text-right font-medium">Stunden</th>
                <th className="px-4 py-3 text-right font-medium">Aufträge</th>
              </tr>
            </thead>
            <tbody>
              {mitarbeiter.map((person) => (
                <tr
                  key={person.id}
                  className="border-b border-line/70 transition-colors last:border-0 hover:bg-surface-sunken/40"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/mitarbeiter/${person.id}/bearbeiten`}
                      className="font-medium text-ink hover:text-copper-600"
                    >
                      {person.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={qualifikationTone(person.qualifikation)}>
                      {person.qualifikation}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-ink-soft">
                    {person.stunden ?? <span className="text-muted">–</span>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Badge tone={person._count.auftraege > 0 ? "copper" : "neutral"}>
                      <Wrench className="size-3" aria-hidden />
                      <span className="tabular-nums">{person._count.auftraege}</span>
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
