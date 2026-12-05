/**
 * Vitest setup — load `.env` before any test module is imported.
 *
 * The template's `server/_core/env.ts` validates `DATABASE_URL` / `JWT_SECRET` /
 * `APP_SLUG` at import time, and `server/routers.test.ts` imports the router,
 * which imports `env`. Without this file the suite fails with
 * "Missing required env var: DATABASE_URL" even though `.env` exists — the
 * dev server loads it via `dotenv/config`, but vitest did not.
 *
 * `dotenv` does not override variables that are already set, so a CI runner
 * that injects its own values still wins.
 */
import "dotenv/config";
