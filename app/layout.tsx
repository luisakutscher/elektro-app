import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Elektrobetrieb Brandt & Söhne",
  description:
    "Verwaltungs-App für Aufträge, Mitarbeiter, Material und Rechnungen.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
