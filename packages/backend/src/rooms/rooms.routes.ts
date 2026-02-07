import { FastifyInstance } from "fastify";
import { authUser } from "../auth/middleware.js";
import { createRoomSchema, joinRoomSchema } from "@app/shared/src/validation.js";
import { createRoom, joinRoom } from "./rooms.service.js";
import { Currency, GameType } from "@prisma/client";
import { prisma } from "../db.js";

export async function roomsRoutes(app: FastifyInstance) {
  app.get("/me", async (req) => {
    const { user } = await authUser(req);
    return { user: { id: user.id, tgId: user.tgId.toString(), username: user.username, refCode: user.refCode } };
  });

  app.post("/rooms", async (req) => {
    const { user } = await authUser(req);
    const body = createRoomSchema.parse(req.body);

    const r = await createRoom(user.id, {
      currency: body.currency as Currency,
      stakeAmount: body.stakeAmount,
      maxPlayers: body.maxPlayers,
      startInSeconds: body.startInSeconds,
      startOnFill: body.startOnFill,
      gameType: body.gameType as GameType
    });

    return r;
  });

  app.get("/rooms", async (req) => {
    await authUser(req);
    const rooms = await prisma.room.findMany({
      where: { status: "OPEN" },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { players: true }
    });
    return rooms.map(r => ({
      id: r.id,
      currency: r.currency,
      stakeAmount: r.stakeAmount.toString(),
      maxPlayers: r.maxPlayers,
      players: r.players.length,
      startAt: r.startAt,
      startOnFill: r.startOnFill,
      gameType: r.gameType,
      serverSeedHash: r.serverSeedHash
    }));
  });

  app.post("/rooms/join", async (req) => {
    const { user } = await authUser(req);
    const body = joinRoomSchema.parse(req.body);
    return joinRoom(user.id, body.roomId, body.clientSeed);
  });
}
