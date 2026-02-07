import crypto from "crypto";

export function sha256Hex(input: string) {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export function hmacSha256Hex(key: string, msg: string) {
  return crypto.createHmac("sha256", key).update(msg).digest("hex");
}

export function randIntFromHex(hex: string, maxExclusive: number) {
  // take 8 bytes -> 64-bit
  const slice = hex.slice(0, 16);
  const n = BigInt("0x" + slice);
  return Number(n % BigInt(maxExclusive));
}
