import Link from "next/link";
import { ArrowRight, Users, Zap } from "lucide-react";
import { Card, PageHeader } from "@/components/ui";

export default function Home() {
  return (
    <>
      <PageHeader
        eyebrow="Brandt & Söhne"
        title="Verwaltung für den Elektrobetrieb"
        description="Aufträge, Mitarbeiter, Material und Rechnungen an einem Ort. Der Einstieg beginnt beim Kundenstamm."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/kunden" className="group">
          <Card className="h-full p-6 transition-colors group-hover:border-copper-100">
            <span className="flex size-10 items-center justify-center rounded-xl bg-copper-50 text-copper-600">
              <Users className="size-5" aria-hidden />
            </span>
            <h2 className="mt-4 font-serif text-lg font-semibold text-ink">Kunden</h2>
            <p className="mt-1 text-sm text-muted">
              Kundenstamm und Einsatzorte erfassen und pflegen.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-copper-600">
              Öffnen
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Card>
        </Link>

        <Card className="h-full p-6 opacity-60">
          <span className="flex size-10 items-center justify-center rounded-xl bg-surface-sunken text-muted">
            <Zap className="size-5" aria-hidden />
          </span>
          <h2 className="mt-4 font-serif text-lg font-semibold text-ink">Aufträge</h2>
          <p className="mt-1 text-sm text-muted">Folgt mit Feature F-002.</p>
        </Card>
      </div>
    </>
  );
}