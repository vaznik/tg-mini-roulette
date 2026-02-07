export type Currency = "STARS" | "TON" | "GIFT_MODE";

export type RoomStatus = "OPEN" | "LOCKED" | "STARTED" | "SETTLED" | "CANCELLED";

export type DepositStatus = "PENDING" | "CONFIRMED" | "REFUNDED" | "FAILED";

export type GameType = "ROULETTE" | "COINFLIP";

export interface CreateRoomInput {
  currency: Currency;
  stakeAmount: string; // decimal as string
  maxPlayers: number;
  startInSeconds?: number; // optional
  startOnFill?: boolean;
  gameType: GameType;
}

export interface JoinRoomInput {
  roomId: string;
  clientSeed?: string;
}
