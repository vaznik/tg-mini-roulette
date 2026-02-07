import { Telegraf } from "telegraf";
import { env } from "./env.js";

const bot = new Telegraf(env.token);

// Start with referral param: /start ref_xxxxx
bot.start(async (ctx) => {
  const text =
    "Открой Mini App кнопкой ниже.\n\n" +
    "Если тебя пригласили — код уже применится автоматически при запуске.";
  await ctx.reply(text, {
    reply_markup: {
      inline_keyboard: [
        [{ text: "Open Mini App", web_app: { url: process.env.PUBLIC_WEBAPP_URL ?? "http://localhost:3000" } }]
      ]
    }
  });
});

// Stars payments: pre-checkout must be approved
bot.on("pre_checkout_query", async (ctx) => {
  await ctx.answerPreCheckoutQuery(true);
});

// Successful payment
bot.on("message", async (ctx) => {
  const m: any = ctx.message;
  if (!m?.successful_payment) return;

  const sp = m.successful_payment;
  // payload that we put in invoice
  const payload = sp.invoice_payload as string; // should contain depositId
  const chargeId = sp.provider_payment_charge_id || sp.telegram_payment_charge_id || "unknown";

  // payload example: "dep:<depositId>"
  const depositId = payload.startsWith("dep:") ? payload.slice(4) : payload;

  await fetch(`${env.backendBase}/api/payments/stars/confirm`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-bot-secret": "CHANGE_ME" },
    body: JSON.stringify({ depositId, chargeId })
  });

  await ctx.reply("Платеж принят ✅ Можешь возвращаться в Mini App.");
});

bot.launch().then(() => console.log("Bot launched"));

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
