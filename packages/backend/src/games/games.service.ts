import { prisma } from "../db.js";
import { withLock } from "../util/locks.js";
import { rouletteResult } from "./provablyFair.js";
import { credit } from "../ledger/ledger.service.js";

const HOUSE_EDGE_BP = 500; // 5% (basis points*100). Поменяй как надо.

export async function tryStartAndSettleRoom(roomId: string, serverSeed: string) {
  return withLock(`settle:${roomId}`, 10000, async () => {
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: { players: { include: { user: true, deposit: true } } }
    });
    if (!room) throw new Error("ROOM_NOT_FOUND");
    if (room.status !== "OPEN") return;

    // only settle if full OR startAt passed
    const full = room.players.length >= room.maxPlayers;
    const timeOk = room.startAt ? room.startAt.getTime() <= Date.now() : false;
    if (!(full || timeOk || room.startOnFill === false)) {
      return;
    }

    // Check all deposits confirmed
    for (const p of room.players) {
      if (!p.depositId) throw new Error("PLAYER_NO_DEPOSIT");
      if (!p.deposit || p.deposit.status !== "CONFIRMED") throw new Error("DEPOSIT_NOT_CONFIRMED");
    }

    // Build client seeds list
    const seeds = room.players.map(p => p.clientSeed ?? `auto:${p.user.tgId.toString()}`);

    const res = rouletteResult(serverSeed, room.id, room.id, seeds);
    const winnerIndex = res.number % room.players.length;
    const winner = room.players[winnerIndex];

    const stake = room.stakeAmount.toString();
    const pot = (Number(stake) * room.players.length);
    const fee = pot * (HOUSE_EDGE_BP / 10000);
    const payout = pot - fee;

    // Credit winner
    await credit(winner.userId, room.currency, payout.toString(), "GAME_PAYOUT", room.id);

    // Referral reward: 20% of fee to referrer
    const refPct = 0.20;
    const refAmount = fee * refPct;

    if (winner.user.referrerId) {
      await credit(winner.user.referrerId, room.currency, refAmount.toString(), "REF_REWARD", room.id);
    }

    await prisma.room.update({
      where: { id: room.id },
      data: { status: "SETTLED", serverSeedReveal: serverSeed }
    });

    await prisma.game.upsert({
      where: { roomId: room.id },
      update: { result: { winnerUserId: winner.userId, rouletteNumber: res.number, proof: res.proof }, settledAt: new Date() },
      create: { roomId: room.id, result: { winnerUserId: winner.userId, rouletteNumber: res.number, proof: res.proof }, settledAt: new Date() }
    });

    return { winnerUserId: winner.userId, rouletteNumber: res.number, serverSeedReveal: serverSeed };
  });
}
