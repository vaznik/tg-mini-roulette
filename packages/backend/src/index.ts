import fastify from "fastify";
import cors from "@fastify/cors";
import cookie from "@fastify/cookie";
import { env } from "./env.js";
import { roomsRoutes } from "./rooms/rooms.routes.js";
import { paymentsRoutes } from "./payments/payments.routes.js";

const app = fastify({ logger: true });

await app.register(cors, { origin: true, credentials: true });
await app.register(cookie, { secret: env.cookieSecret });

app.get("/health", async () => ({ ok: true }));

await app.register(roomsRoutes, { prefix: "/api" });
await app.register(paymentsRoutes, { prefix: "/api" });

app.listen({ port: env.port, host: "0.0.0.0" }).catch((e) => {
  app.log.error(e);
  process.exit(1);
});
