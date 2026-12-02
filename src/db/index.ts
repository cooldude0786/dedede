import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

type DbInstance = ReturnType<typeof drizzle<typeof schema>>;

let cachedDb: DbInstance | null = null;
let schemaReadyPromise: Promise<void> | null = null;

function getRuntimeDbUrl(): string {
  return (
    process.env.DATABASE_URL_POOLED?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    ""
  );
}

export function isDbConfigured(): boolean {
  return getRuntimeDbUrl().length > 0;
}

export function getDb(): DbInstance {
  const url = getRuntimeDbUrl();
  if (!url) {
    throw new Error("DATABASE_URL is not configured.");
  }
  if (!cachedDb) {
    const sql = neon(url);
    cachedDb = drizzle(sql, { schema });
  }
  return cachedDb;
}

/**
 * Ensures tables and the singleton workshop_state row exist on first request,
 * so fresh Neon databases work immediately without manual migration steps.
 */
export async function ensureSchema(): Promise<void> {
  const url = getRuntimeDbUrl();
  if (!url) {
    throw new Error("DATABASE_URL is not configured.");
  }
  if (schemaReadyPromise) {
    return schemaReadyPromise;
  }

  schemaReadyPromise = (async () => {
    const sql = neon(url);

    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        recovery_pin_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'student',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS workshop_state (
        id INTEGER PRIMARY KEY,
        unlocked_episodes JSONB NOT NULL DEFAULT '["intro", "v0"]'::jsonb,
        unlocked_diagrams JSONB NOT NULL DEFAULT '[]'::jsonb,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS user_progress (
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        read_topics JSONB NOT NULL DEFAULT '[]'::jsonb,
        completed_episodes JSONB NOT NULL DEFAULT '[]'::jsonb,
        episode_summaries JSONB NOT NULL DEFAULT '{}'::jsonb,
        last_episode TEXT NOT NULL DEFAULT 'intro',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      ALTER TABLE user_progress
      ADD COLUMN IF NOT EXISTS episode_summaries JSONB NOT NULL DEFAULT '{}'::jsonb;
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS quiz_attempts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        episode TEXT NOT NULL,
        answers JSONB NOT NULL,
        score INTEGER NOT NULL,
        total INTEGER NOT NULL,
        submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      INSERT INTO workshop_state (id, unlocked_episodes, unlocked_diagrams)
      VALUES (1, '["intro", "v0"]'::jsonb, '[]'::jsonb)
      ON CONFLICT (id) DO NOTHING;
    `;
  })().catch((err) => {
    schemaReadyPromise = null;
    throw err;
  });

  return schemaReadyPromise;
}
