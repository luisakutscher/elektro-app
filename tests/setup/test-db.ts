import { readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

const migrationsDir = join(process.cwd(), "prisma", "migrations");

function migrationSql(): string {
  return readdirSync(migrationsDir)
    .filter((name) => !name.startsWith("."))
    .filter((name) => statSync(join(migrationsDir, name)).isDirectory())
    .sort()
    .map((name) => readFileSync(join(migrationsDir, name, "migration.sql"), "utf8"))
    .join("\n");
}

export type TestDb = {
  prisma: PrismaClient;
  dispose: () => Promise<void>;
};

export async function createTestDb(): Promise<TestDb> {
  const file = join(tmpdir(), `elektro-test-${randomUUID()}.db`);
  const adapter = new PrismaBetterSqlite3({ url: `file:${file}` });
  const prisma = new PrismaClient({ adapter });

  const sql = migrationSql();
  for (const statement of sql.split(";")) {
    if (statement.trim().length > 0) {
      await prisma.$executeRawUnsafe(statement);
    }
  }

  return {
    prisma,
    dispose: async () => {
      await prisma.$disconnect();
      rmSync(file, { force: true });
      rmSync(`${file}-journal`, { force: true });
    },
  };
}