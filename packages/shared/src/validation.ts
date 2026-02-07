import { z } from "zod";

export const createRoomSchema = z.object({
  currency: z.enum(["STARS", "TON", "GIFT_MODE"]),
  stakeAmount: z.string().min(1),
  maxPlayers: z.number().int().min(2).max(50),
  startInSeconds: z.number().int().min(10).max(3600).optional(),
  startOnFill: z.boolean().optional(),
  gameType: z.enum(["ROULETTE", "COINFLIP"]),
});

export const joinRoomSchema = z.object({
  roomId: z.string().uuid(),
  clientSeed: z.string().min(1).max(128).optional(),
});
