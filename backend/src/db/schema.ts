import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─── applications ─────────────────────────────────────────────────────────────
// Top-level tenant entity. Each application has its own endpoints and events.

export const applications = pgTable("applications", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  apiKeyHash: text("api_key_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ─── endpoints ────────────────────────────────────────────────────────────────
// Webhook destination URLs registered under an application.

export const endpoints = pgTable("endpoints", {
  id: uuid("id").primaryKey().defaultRandom(),
  applicationId: uuid("application_id")
    .notNull()
    .references(() => applications.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  secret: text("secret").notNull(),
  // Array of event type strings the endpoint subscribes to (e.g. ["order.created"])
  eventTypes: text("event_types").array().notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  failureCount: integer("failure_count").notNull().default(0),
  // Set when the endpoint is automatically paused due to repeated failures
  pausedAt: timestamp("paused_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ─── events ───────────────────────────────────────────────────────────────────
// Inbound webhook events published by an application.

export const events = pgTable("events", {
  id: uuid("id").primaryKey().defaultRandom(),
  applicationId: uuid("application_id")
    .notNull()
    .references(() => applications.id, { onDelete: "cascade" }),
  eventType: text("event_type").notNull(),
  payload: jsonb("payload").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ─── deliveries ───────────────────────────────────────────────────────────────
// Tracks the lifecycle of delivering a single event to a single endpoint.

export const deliveries = pgTable("deliveries", {
  id: uuid("id").primaryKey().defaultRandom(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  endpointId: uuid("endpoint_id")
    .notNull()
    .references(() => endpoints.id, { onDelete: "cascade" }),
  // pending → delivered | failed → dead_lettered (after max retries)
  status: text("status", {
    enum: ["pending", "delivered", "failed", "dead_lettered"],
  })
    .notNull()
    .default("pending"),
  attemptCount: integer("attempt_count").notNull().default(0),
  nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true }),
  lastError: text("last_error"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ─── delivery_attempts ────────────────────────────────────────────────────────
// Immutable log of every HTTP attempt made for a delivery.
// Designed to be converted into a TimescaleDB hypertable partitioned on
// `attempted_at` — see the migration note below.

export const deliveryAttempts = pgTable("delivery_attempts", {
  id: uuid("id").primaryKey().defaultRandom(),
  deliveryId: uuid("delivery_id")
    .notNull()
    .references(() => deliveries.id, { onDelete: "cascade" }),
  attemptNumber: integer("attempt_number").notNull(),
  httpStatus: integer("http_status"),
  responseBody: text("response_body"),
  durationMs: integer("duration_ms").notNull(),
  error: text("error"),
  // ⚠️  This column is the hypertable time dimension — do not rename without
  // also updating the create_hypertable() call below.
  attemptedAt: timestamp("attempted_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ─── Relations ────────────────────────────────────────────────────────────────

export const applicationsRelations = relations(applications, ({ many }) => ({
  endpoints: many(endpoints),
  events: many(events),
}));

export const endpointsRelations = relations(endpoints, ({ one, many }) => ({
  application: one(applications, {
    fields: [endpoints.applicationId],
    references: [applications.id],
  }),
  deliveries: many(deliveries),
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
  application: one(applications, {
    fields: [events.applicationId],
    references: [applications.id],
  }),
  deliveries: many(deliveries),
}));

export const deliveriesRelations = relations(deliveries, ({ one, many }) => ({
  event: one(events, {
    fields: [deliveries.eventId],
    references: [events.id],
  }),
  endpoint: one(endpoints, {
    fields: [deliveries.endpointId],
    references: [endpoints.id],
  }),
  attempts: many(deliveryAttempts),
}));

export const deliveryAttemptsRelations = relations(
  deliveryAttempts,
  ({ one }) => ({
    delivery: one(deliveries, {
      fields: [deliveryAttempts.deliveryId],
      references: [deliveries.id],
    }),
  })
);

// ─── TimescaleDB migration note ───────────────────────────────────────────────
//
// After running the initial Drizzle migration, connect to Postgres and run
// this ONCE to convert delivery_attempts into a TimescaleDB hypertable:
//
//   SELECT create_hypertable('delivery_attempts', 'attempted_at');
//
// What this does:
//   TimescaleDB will transparently partition the delivery_attempts table into
//   time-based "chunks" (default: 7-day intervals). Queries filtered by
//   attempted_at automatically scan only the relevant chunks — on large
//   datasets this is dramatically faster than scanning the entire table.
//   The table still looks and behaves like a normal Postgres table from your
//   application's perspective; only the storage layout changes internally.
//
// Requirements before running:
//   1. The table must be empty (no rows yet).
//   2. The TimescaleDB extension must be enabled:
//        CREATE EXTENSION IF NOT EXISTS timescaledb;
//      (The timescale/timescaledb Docker image enables this automatically.)
//   3. `attempted_at` must have a NOT NULL constraint (it does above).
//
// Do NOT run this automatically — execute it manually once you are ready.
