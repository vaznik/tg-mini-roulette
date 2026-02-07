import { prisma } from "../db.js";
import { withLock } from "../util/locks.js";
import { makeServerSeed, commit } from "../games/provablyFair.js";
import { Currency, RoomStatus, GameType } from "@prisma/client";

export async function createRoom(userId: string, input: {
  currency: Currency;
  stakeAmount: string;
  maxPlayers: number;
  startInSeconds?: number;
  startOnFill?: boolean;
  gameType: GameType;
}) {
  const serverSeed = makeServerSeed();
  const serverSeedHash = commit(serverSeed);

  const startAt = input.startInSeconds
    ? new Date(Date.now() + input.startInSeconds * 1000)
    : null;

  const room = await prisma.room.create({
    data: {
      currency: input.currency,
      stakeAmount: input.stakeAmount as any,
      maxPlayers: input.maxPlayers,
      startAt,
      startOnFill: input.startOnFill ?? false,
      createdById: userId,
      gameType: input.gameType,
      serverSeedHash,
      serverSeedReveal: null
    }
  });

  // Store serverSeedReveal only when settling; serverSeed itself must be stored securely.
  // For demo we store in DB encrypted? In prod use KMS. Here store in redis for simplicity:
  // redis.set(`seed:${room.id}`, serverSeed)
  return { roomId: room.id, serverSeedHash };
}

export async function joinRoom(userId: string, roomId: string, clientSeed?: string) {
  return withLock(`join:${roomId}:${userId}`, 4000, async () => {
    const room = await prisma.room.findUnique({ where: { id: roomId }, include: { players: true } });
    if (!room) throw new Error("ROOM_NOT_FOUND");
    if (room.status !== RoomStatus.OPEN) throw new Error("ROOM_NOT_OPEN");
    if (room.players.length >= room.maxPlayers) throw new Error("ROOM_FULL");

    await prisma.roomPlayer.create({
      data: { roomId, userId, clientSeed: clientSeed ?? null }
    });

    return { ok: true };
  });
}
