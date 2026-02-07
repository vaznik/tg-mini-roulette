import { redis } from "./redis.js";

export async function withLock<T>(key: string, ttlMs: number, fn: () => Promise<T>) {
  const lockKey = `lock:${key}`;
  const token = `${Date.now()}:${Math.random()}`;
  const ok = await redis.set(lockKey, token, "PX", ttlMs, "NX");
  if (!ok) throw new Error("LOCKED");
  try {
    return await fn();
  } finally {
    const cur = await redis.get(lockKey);
    if (cur === token) await redis.del(lockKey);
  }
}
