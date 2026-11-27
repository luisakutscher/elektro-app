import Link from "next/link";
import { ClipboardList, Users, Wrench, Zap } from "lucide-react";

const nav = [
  { href: "/auftraege", label: "Aufträge", icon: ClipboardList },
  { href: "/kunden", label: "Kunden", icon: Users },
  { href: "/mitarbeiter", label: "Mitarbeiter", icon: Wrench },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-surface/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-copper-500 text-paper shadow-sm">
              <Zap className="size-5" aria-hidden />
            </span>
            <span className="leading-tight">
              <span className="block font-serif text-lg font-semibold text-ink">
                Brandt &amp; Söhne
              </span>
              <span className="block text-xs tracking-wide text-muted">
                Elektrobetrieb
              </span>
            </span>
          </Link>

          <nav className="ml-4 flex items-center gap-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-sunken hover:text-ink"
              >
                <item.icon className="size-4" aria-hidden />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
