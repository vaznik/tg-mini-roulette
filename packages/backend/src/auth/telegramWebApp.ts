import crypto from "crypto";
import { env } from "../env.js";

function hmac(key: Buffer | string, data: string) {
  return crypto.createHmac("sha256", key).update(data).digest();
}

export function verifyInitData(initData: string): { ok: boolean; data?: Record<string, string> } {
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return { ok: false };

  params.delete("hash");

  const pairs: string[] = [];
  for (const [k, v] of [...params.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    pairs.push(`${k}=${v}`);
  }
  const dataCheckString = pairs.join("\n");

  // secretKey = HMAC_SHA256("WebAppData", bot_token) per docs :contentReference[oaicite:5]{index=5}
  const secretKey = hmac("WebAppData", env.telegramBotToken);
  const computed = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  if (computed !== hash) return { ok: false };

  const out: Record<string, string> = {};
  for (const [k, v] of params.entries()) out[k] = v;
  return { ok: true, data: out };
}
