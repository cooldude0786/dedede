import { integer, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  recoveryPinHash: text("recovery_pin_hash").notNull(),
  role: text("role").$type<"student" | "presenter">().notNull().default("student"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const workshopState = pgTable("workshop_state", {
  id: integer("id").primaryKey(),
  unlockedEpisodes: jsonb("unlocked_episodes")
    .$type<string[]>()
    .notNull()
    .default(["intro", "v0"]),
  unlockedDiagrams: jsonb("unlocked_diagrams")
    .$type<string[]>()
    .notNull()
    .default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const userProgress = pgTable("user_progress", {
  userId: integer("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  readTopics: jsonb("read_topics").$type<string[]>().notNull().default([]),
  completedEpisodes: jsonb("completed_episodes")
    .$type<string[]>()
    .notNull()
    .default([]),
  episodeSummaries: jsonb("episode_summaries")
    .$type<Record<string, string>>()
    .notNull()
    .default({}),
  lastEpisode: text("last_episode").notNull().default("intro"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const quizAttempts = pgTable("quiz_attempts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  episode: text("episode").notNull(),
  answers: jsonb("answers").$type<Record<string, number>>().notNull(),
  score: integer("score").notNull(),
  total: integer("total").notNull(),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).defaultNow().notNull(),
});
