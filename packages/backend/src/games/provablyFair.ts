import crypto from "crypto";
import { hmacSha256Hex, randIntFromHex, sha256Hex } from "@app/shared/src/fair.js";

export function makeServerSeed() {
  return crypto.randomBytes(32).toString("hex");
}
export function commit(serverSeed: string) {
  return sha256Hex(serverSeed);
}

export function rouletteResult(serverSeed: string, roomId: string, roundId: string, clientSeeds: string[]) {
  const msg = `${roomId}:${roundId}:${clientSeeds.join("|")}:0`;
  const hex = hmacSha256Hex(serverSeed, msg);
  const n = randIntFromHex(hex, 37); // 0..36
  return { number: n, proof: { msg, hmac: hex } };
}
