import Link from "next/link";
import { Inbox, Loader, TriangleAlert } from "lucide-react";

type Tone = "copper" | "sage" | "clay" | "neutral";

const badgeTones: Record<Tone, string> = {
  copper: "bg-copper-50 text-copper-700 ring-copper-100",
  sage: "bg-sage-50 text-sage-700 ring-sage-50",
  clay: "bg-clay-50 text-clay-700 ring-clay-50",
  neutral: "bg-surface-sunken text-ink-soft ring-line",
};

export function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: Tone;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badgeTones[tone]}`}
    >
      {children}
    </span>
  );
}

export function PageHeader({
  title,
  eyebrow,
  description,
  actions,
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-1.5">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-copper-600">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-3xl font-semibold text-ink sm:text-4xl">{title}</h1>
        {description ? (
          <p className="max-w-2xl text-sm text-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-card border border-line bg-surface shadow-[var(--shadow-card)] ${className}`}
    >
      {children}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line-strong bg-surface/60 px-6 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-surface-sunken text-muted">
        <Inbox className="size-6" aria-hidden />
      </span>
      <h2 className="font-serif text-lg font-semibold text-ink">{title}</h2>
      {description ? (
        <p className="max-w-md text-sm text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function ErrorNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-card border border-clay-600/30 bg-clay-50 px-4 py-3 text-sm text-clay-700">
      <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}

export function LoadingState({ label = "Wird geladen …" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 rounded-card border border-line bg-surface px-6 py-14 text-sm text-muted">
      <Loader className="size-4 animate-spin" aria-hidden />
      {label}
    </div>
  );
}

export function SubmitButton({
  children,
  pending,
  pendingLabel = "Speichern …",
}: {
  children: React.ReactNode;
  pending?: boolean;
  pendingLabel?: string;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-copper-500 px-4 py-2 text-sm font-semibold text-paper shadow-sm transition-colors hover:bg-copper-600 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? pendingLabel : children}
    </button>
  );
}

export function LinkButton({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
}) {
  const styles =
    variant === "primary"
      ? "bg-copper-500 text-paper hover:bg-copper-600"
      : "border border-line-strong bg-surface text-ink-soft hover:bg-surface-sunken hover:text-ink";
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold shadow-sm transition-colors ${styles}`}
    >
      {children}
    </Link>
  );
}