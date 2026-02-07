import "dotenv/config";

function req(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env ${name}`);
  return v;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.BACKEND_PORT ?? "8080"),
  telegramBotToken: req("TELEGRAM_BOT_TOKEN"),
  jwtSecret: req("JWT_SECRET"),
  cookieSecret: req("COOKIE_SECRET"),
  referralSalt: req("REFERRAL_SALT"),
  redisUrl: req("REDIS_URL"),
  ton: {
    receiver: req("TON_RECEIVER_ADDRESS"),
    tonapiBase: req("TONAPI_BASE"),
    tonapiKey: req("TONAPI_KEY"),
    minConfirmations: Number(process.env.TON_MIN_CONFIRMATIONS ?? "1")
  },
  stars: {
    currency: process.env.STARS_CURRENCY ?? "XTR"
  }
};
