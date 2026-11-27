import { EmptyState, LinkButton } from "@/components/ui";

export default function NotFound() {
  return (
    <EmptyState
      title="Seite nicht gefunden"
      description="Diese Seite oder dieser Kunde existiert nicht (mehr)."
      action={<LinkButton href="/kunden">Zur Kundenliste</LinkButton>}
    />
  );
}