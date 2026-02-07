import { prisma } from "../db.js";
import { Currency } from "@prisma/client";

export async function credit(userId: string, currency: Currency, amount: string, reason: string, refId?: string) {
  return prisma.ledgerEntry.create({
    data: { userId, currency, amount, reason, refId }
  });
}

export async function debit(userId: string, currency: Currency, amount: string, reason: string, refId?: string) {
  // amount should be negative
  return prisma.ledgerEntry.create({
    data: { userId, currency, amount: `-${amount}`, reason, refId }
  });
}

export async function getBalance(userId: string, currency: Currency) {
  const rows = await prisma.ledgerEntry.findMany({ where: { userId, currency }, select: { amount: true } });
  // Prisma Decimal comes as string-like; easiest: sum in SQL normally.
  // For simplicity, compute via SQL:
  const res = await prisma.$queryRawUnsafe<{ sum: string | null }[]>(
    `SELECT COALESCE(SUM(amount),0)::text as sum FROM "LedgerEntry" WHERE "userId"=$1 AND currency=$2`,
    userId,
    currency
  );
  return res[0]?.sum ?? "0";
}
