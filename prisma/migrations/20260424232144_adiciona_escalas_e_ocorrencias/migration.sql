-- CreateTable
CREATE TABLE "Ocorrencia" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "data" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "tipo" TEXT NOT NULL,
    "motivo" TEXT,
    "funcionarioId" TEXT NOT NULL,
    CONSTRAINT "Ocorrencia_funcionarioId_fkey" FOREIGN KEY ("funcionarioId") REFERENCES "Funcionario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Funcionario" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nome" TEXT NOT NULL,
    "cpf" TEXT NOT NULL,
    "deviceId" TEXT,
    "cargo" TEXT NOT NULL,
    "tipoEscala" TEXT NOT NULL DEFAULT '5x2',
    "jornadaHoras" INTEGER NOT NULL DEFAULT 8,
    "ehConfianca" BOOLEAN NOT NULL DEFAULT false,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Funcionario" ("cargo", "cpf", "criadoEm", "deviceId", "ehConfianca", "id", "nome") SELECT "cargo", "cpf", "criadoEm", "deviceId", "ehConfianca", "id", "nome" FROM "Funcionario";
DROP TABLE "Funcionario";
ALTER TABLE "new_Funcionario" RENAME TO "Funcionario";
CREATE UNIQUE INDEX "Funcionario_cpf_key" ON "Funcionario"("cpf");
CREATE UNIQUE INDEX "Funcionario_deviceId_key" ON "Funcionario"("deviceId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
