import "dotenv/config";
function req(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env ${name}`);
  return v;
}
export const env = {
  token: req("TELEGRAM_BOT_TOKEN"),
  webhookBase: req("BOT_WEBHOOK_BASE"),
  webhookPath: req("BOT_WEBHOOK_PATH"),
  backendBase: process.env.BACKEND_INTERNAL ?? "http://localhost:8080",
  starsCurrency: process.env.STARS_CURRENCY ?? "XTR"
};
