import { FastifyRequest } from "fastify";
import { verifyInitData } from "./telegramWebApp.js";
import { prisma } from "../db.js";
import crypto from "crypto";
import { env } from "../env.js";

function genRefCode(tgId: bigint) {
  const raw = `${tgId}:${env.referralSalt}`;
  return crypto.createHash("sha256").update(raw).digest("hex").slice(0, 10);
}

export async function authUser(req: FastifyRequest) {
  const initData = req.headers["x-telegram-initdata"];
  if (typeof initData !== "string") throw new Error("NO_INITDATA");

  const v = verifyInitData(initData);
  if (!v.ok || !v.data) throw new Error("BAD_INITDATA");

  // WebApp provides user as JSON string
  const userJson = v.data["user"];
  if (!userJson) throw new Error("NO_USER");
  const tgUser = JSON.parse(userJson) as { id: number; username?: string };

  const tgId = BigInt(tgUser.id);

  // referral from start_param
  const startParam = v.data["start_param"]; // optional

  let user = await prisma.user.findUnique({ where: { tgId } });
  if (!user) {
    let referrerId: string | undefined;
    if (startParam && startParam.startsWith("ref_")) {
      const code = startParam.replace("ref_", "");
      const ref = await prisma.user.findUnique({ where: { refCode: code } });
      if (ref) referrerId = ref.id;
    }

    user = await prisma.user.create({
      data: {
        tgId,
        username: tgUser.username ?? null,
        refCode: genRefCode(tgId),
        referrerId: referrerId ?? null
      }
    });
  }

  return { user, tgUser };
}
