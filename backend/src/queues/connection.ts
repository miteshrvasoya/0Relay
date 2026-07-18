import { Redis } from "ioredis";
import { env } from "../config/env";

/**
 * Shared ioredis connection for BullMQ.
 *
 * BullMQ requires a dedicated connection — do NOT reuse this instance
 * for regular cache reads/writes. Create a separate ioredis client for that.
 *
 * maxRetriesPerRequest: null is required by BullMQ.
 */
export const bullMQConnection = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

bullMQConnection.on("connect", () => {
  console.log("✅ Redis connected (BullMQ connection)");
});

bullMQConnection.on("error", (err: Error) => {
  console.error("❌ Redis connection error:", err.message);
});
