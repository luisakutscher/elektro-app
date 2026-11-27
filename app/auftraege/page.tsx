import Link from "next/link";
import { ClipboardList, Plus, Users } from "lucide-react";
import { listAuftraege } from "@/lib/auftrag-service";
import { formatCentToEuro } from "@/lib/auftrag-schema";
import { Badge, Card, EmptyState, LinkButton, PageHeader } from "@/components/ui";
import { statusLabel, statusTone } from "@/components/labels";

export const dynamic = "force-dynamic";

const STATUS_FILTER = [
  { value: "", label: "Alle" },
  { value: "ausstehend", label: "Ausstehend" },
  { value: "beendet", label: "Beendet" },
];

export default async function AuftraegePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const auftraege = await listAuftraege(undefined, { status });
  const aktiv = status ?? "";

  return (
    <>
      <PageHeader
        eyebrow="Auftragsverwaltung"
        title="Aufträge"
        description="Aufträge anlegen, Einsatzorte zuordnen und Mitarbeiter einteilen."
        actions={
          <LinkButton href="/auftraege/neu">
            <Plus className="size-4" aria-hidden />
            Auftrag anlegen
          </LinkButton>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {STATUS_FILTER.map((filter) => (
          <Link
            key={filter.value}
            href={filter.value ? `/auftraege?status=${filter.value}` : "/auftraege"}
            className={
              aktiv === filter.value
                ? "rounded-full bg-copper-500 px-3.5 py-1.5 text-sm font-medium text-paper"
                : "rounded-full border border-line-strong bg-surface px-3.5 py-1.5 text-sm font-medium text-ink-soft hover:bg-surface-sunken"
            }
          >
            {filter.label}
          </Link>
        ))}
      </div>

      {auftraege.length === 0 ? (
        <EmptyState
          title={aktiv ? "Keine Aufträge in diesem Status" : "Noch keine Aufträge"}
          description={
            aktiv
              ? "Wähle einen anderen Filter oder lege einen neuen Auftrag an."
              : "Lege den ersten Auftrag an, um Mitarbeiter einzuteilen und den Status zu verfolgen."
          }
          action={
            <LinkButton href="/auftraege/neu">
              <Plus className="size-4" aria-hidden />
              Auftrag anlegen
            </LinkButton>
          }
        />
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-sunken/50 text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-medium">Nr.</th>
                <th className="px-4 py-3 font-medium">Kunde</th>
                <th className="px-4 py-3 font-medium">Einsatzort</th>
                <th className="px-4 py-3 font-medium">Datum</th>
                <th className="px-4 py-3 text-right font-medium">Wert</th>
                <th className="px-4 py-3 text-right font-medium">Team</th>
                <th className="px-4 py-3 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {auftraege.map((auftrag) => (
                <tr
                  key={auftrag.id}
                  className="border-b border-line/70 transition-colors last:border-0 hover:bg-surface-sunken/40"
                >
                  <td className="px-4 py-3 tabular-nums text-muted">
                    {String(auftrag.auftragsnummer).padStart(4, "0")}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/auftraege/${auftrag.id}`}
                      className="font-medium text-ink hover:text-copper-600"
                    >
                      {auftrag.kunde.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink-soft">
                    {auftrag.einsatzort?.bezeichnung ?? <span className="text-muted">–</span>}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-ink-soft">
                    {auftrag.datum.toLocaleDateString("de-DE")}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-ink">
                    {formatCentToEuro(auftrag.auftragswert)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Badge tone={auftrag._count.mitarbeiter > 0 ? "copper" : "neutral"}>
                      <Users className="size-3" aria-hidden />
                      <span className="tabular-nums">{auftrag._count.mitarbeiter}</span>
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Badge tone={statusTone(auftrag.status)}>
                      <ClipboardList className="size-3" aria-hidden />
                      {statusLabel(auftrag.status)}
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
