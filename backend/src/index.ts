import express from "express";
import { env } from "./config/env";
import healthRouter from "./routes/health";
import eventRouter from "./routes/events.route";

const app = express();

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// ── Routes ─────────────────────────────────────────────────────────────────────
app.use("/", healthRouter);

app.use("/events", eventRouter)

// ── 404 handler ────────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// ── Global error handler ───────────────────────────────────────────────────────
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error(err.stack);
    res.status(500).json({ error: "Internal server error" });
  }
);

// ── Start ──────────────────────────────────────────────────────────────────────
app.listen(env.PORT, () => {
  console.log(`🚀 0Relay backend running on http://localhost:${env.PORT}`);
  console.log(`   NODE_ENV: ${env.NODE_ENV}`);
});

export default app;
