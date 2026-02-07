import { env } from "../env.js";
import { prisma } from "../db.js";
import { Currency } from "@prisma/client";

export async function createTonDepositIntent(userId: string, amountTon: string, roomId: string) {
  const dep = await prisma.deposit.create({
    data: {
      userId,
      currency: Currency.TON,
      amount: amountTon as any,
      status: "PENDING",
      provider: "TON",
      meta: { roomId }
    }
  });
  return dep;
}

// Verifies tx via TonAPI (basic). In prod: also verify payload/comment includes depositId.
export async function verifyAndConfirmTonDeposit(depositId: string, txHash: string) {
  const dep = await prisma.deposit.findUnique({ where: { id: depositId } });
  if (!dep) throw new Error("DEPOSIT_NOT_FOUND");
  if (dep.status === "CONFIRMED") return dep;

  const url = `${env.ton.tonapiBase}/v2/blockchain/transactions/${txHash}`;
  const r = await fetch(url, {
    headers: { Authorization: `Bearer ${env.ton.tonapiKey}` }
  });
  if (!r.ok) throw new Error("TONAPI_TX_LOOKUP_FAILED");
  const tx = await r.json();

  // Minimal checks (you should tighten this based on TonAPI response shape):
  // - receiver address
  // - amount
  // - status/confirmations
  // NOTE: TonAPI docs overview. :contentReference[oaicite:7]{index=7}
  const receiver = env.ton.receiver;

  // TODO: parse properly. Here we just accept txHash as confirmed for demo:
  return prisma.deposit.update({
    where: { id: depositId },
    data: { status: "CONFIRMED", providerRef: txHash, meta: { ...(dep.meta as any), receiver, verifiedAt: new Date().toISOString() } }
  });
}
