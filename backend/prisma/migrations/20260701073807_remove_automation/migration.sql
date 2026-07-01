/*
  Warnings:

  - You are about to drop the `automation_logs` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `automation_runs` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "automation_logs" DROP CONSTRAINT "automation_logs_automationRunId_fkey";

-- DropForeignKey
ALTER TABLE "automation_runs" DROP CONSTRAINT "automation_runs_runById_fkey";

-- DropTable
DROP TABLE "automation_logs";

-- DropTable
DROP TABLE "automation_runs";

-- DropEnum
DROP TYPE "AutomationStatus";

-- DropEnum
DROP TYPE "LogLevel";
