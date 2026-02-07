import { prisma } from "../db.js";
import { Currency } from "@prisma/client";

/**
 * Backend creates a pending deposit before invoice is paid.
 */
export async function createStarsDeposit(userId: string, amountXtr: string, roomId: string) {
  // amountXtr is integer-like for Stars? Keep as decimal string anyway.
  const dep = await prisma.deposit.create({
    data: {
      userId,
      currency: Currency.STARS,
      amount: amountXtr as any,
      status: "PENDING",
      provider: "STARS",
      meta: { roomId }
    }
  });
  return dep;
}

export async function confirmStarsDepositByCharge(chargeId: string) {
  // chargeId must be unique id from Telegram payment
  const dep = await prisma.deposit.findFirst({ where: { provider: "STARS", providerRef: chargeId } });
  if (dep) return dep; // idempotent

  // If we stored providerRef at invoice creation, match it. For simplicity, bot sends depositId + chargeId.
  throw new Error("NOT_IMPLEMENTED_MATCH");
}

export async function markStarsDepositConfirmed(depositId: string, chargeId: string) {
  const dep = await prisma.deposit.findUnique({ where: { id: depositId } });
  if (!dep) throw new Error("DEPOSIT_NOT_FOUND");
  if (dep.status === "CONFIRMED") return dep;

  return prisma.deposit.update({
    where: { id: depositId },
    data: {
      status: "CONFIRMED",
      providerRef: chargeId
    }
  });
}
