import pino from "pino";

/** JSON lines on stdout. Vercel collects stdout, so nothing else is needed in production. */
export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  base: { service: "web" },
  redact: ["password", "accessToken", "authorization"],
});

export type Logger = pino.Logger;
