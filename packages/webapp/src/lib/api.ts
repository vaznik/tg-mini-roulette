import { getInitData } from "./tg";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8080/api";

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const initData = getInitData();
  const r = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
      "content-type": "application/json",
      "x-telegram-initdata": initData
    }
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}
