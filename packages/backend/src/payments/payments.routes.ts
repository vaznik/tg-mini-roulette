import { FastifyInstance } from "fastify";
import { authUser } from "../auth/middleware.js";
import { createStarsDeposit } from "./stars.service.js";
import { createTonDepositIntent, verifyAndConfirmTonDeposit } from "./ton.service.js";
import { prisma } from "../db.js";

export async function paymentsRoutes(app: FastifyInstance) {
  // Create Stars deposit (pending) and ask bot for invoice link
  app.post("/payments/stars/create", async (req) => {
    const { user } = await authUser(req);
    const body = req.body as { roomId: string };
    const room = await prisma.room.findUnique({ where: { id: body.roomId } });
    if (!room || room.currency !== "STARS") throw new Error("BAD_ROOM");

    const dep = await createStarsDeposit(user.id, room.stakeAmount.toString(), room.id);

    // Bot will create invoice link; backend returns depositId for correlation.
    return { depositId: dep.id, amountXtr: room.stakeAmount.toString() };
  });

  // Create TON deposit intent (pending) for TonConnect
  app.post("/payments/ton/create", async (req) => {
    const { user } = await authUser(req);
    const body = req.body as { roomId: string };
    const room = await prisma.room.findUnique({ where: { id: body.roomId } });
    if (!room || room.currency !== "TON") throw new Error("BAD_ROOM");
    const dep = await createTonDepositIntent(user.id, room.stakeAmount.toString(), room.id);
    return { depositId: dep.id, amountTon: room.stakeAmount.toString() };
  });

  // Confirm TON by tx hash
  app.post("/payments/ton/confirm", async (req) => {
    const { user } = await authUser(req);
    const body = req.body as { depositId: string; txHash: string };
    const dep = await prisma.deposit.findUnique({ where: { id: body.depositId } });
    if (!dep || dep.userId !== user.id) throw new Error("NO_ACCESS");
    const updated = await verifyAndConfirmTonDeposit(body.depositId, body.txHash);
    return { status: updated.status };
  });

  // Stars confirm is called by bot (server-to-server) — no WebApp auth.
  app.post("/payments/stars/confirm", async (req) => {
    // In prod protect with secret header from bot.
    const body = req.body as { depositId: string; chargeId: string };
    const dep = await prisma.deposit.update({
      where: { id: body.depositId },
      data: { status: "CONFIRMED", providerRef: body.chargeId }
    });
    return { ok: true, deposit: { id: dep.id, status: dep.status } };
  });
}
