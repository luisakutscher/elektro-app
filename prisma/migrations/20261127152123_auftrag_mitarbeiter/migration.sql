-- CreateTable
CREATE TABLE "Mitarbeiter" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "qualifikation" TEXT NOT NULL,
    "stunden" INTEGER,
    "notiz" TEXT,
    "erstelltAm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "geaendertAm" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Auftrag" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "auftragsnummer" INTEGER NOT NULL,
    "kundeId" TEXT NOT NULL,
    "einsatzortId" TEXT,
    "datum" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'ausstehend',
    "auftragswert" INTEGER NOT NULL DEFAULT 0,
    "vertragUnterschriebenAm" DATETIME,
    "beschreibung" TEXT,
    "notiz" TEXT,
    "erstelltAm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "geaendertAm" DATETIME NOT NULL,
    CONSTRAINT "Auftrag_kundeId_fkey" FOREIGN KEY ("kundeId") REFERENCES "Kunde" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Auftrag_einsatzortId_fkey" FOREIGN KEY ("einsatzortId") REFERENCES "Einsatzort" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AuftragMitarbeiter" (
    "auftragId" TEXT NOT NULL,
    "mitarbeiterId" TEXT NOT NULL,
    "erstelltAm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY ("auftragId", "mitarbeiterId"),
    CONSTRAINT "AuftragMitarbeiter_auftragId_fkey" FOREIGN KEY ("auftragId") REFERENCES "Auftrag" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AuftragMitarbeiter_mitarbeiterId_fkey" FOREIGN KEY ("mitarbeiterId") REFERENCES "Mitarbeiter" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Auftrag_auftragsnummer_key" ON "Auftrag"("auftragsnummer");

-- CreateIndex
CREATE INDEX "Auftrag_kundeId_idx" ON "Auftrag"("kundeId");

-- CreateIndex
CREATE INDEX "Auftrag_einsatzortId_idx" ON "Auftrag"("einsatzortId");

-- CreateIndex
CREATE INDEX "AuftragMitarbeiter_mitarbeiterId_idx" ON "AuftragMitarbeiter"("mitarbeiterId");
