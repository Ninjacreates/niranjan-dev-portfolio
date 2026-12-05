// ── AGENT-OWNED: business data-access ────────────────────────────────────────
// This portfolio is display-only: its content lives in client/src/content.ts and
// nothing is persisted, so there are no business queries to write here.
//
// The template's example `items` queries were removed along with the `items`
// table. If you later add something that must persist, declare the table in
// drizzle/schema.ts, run the `apply_migrations` tool, and add its queries here.
//
// `_core/db` still owns the shared `db` handle and the `users` / `files` system
// tables — nothing in this app needs them yet.
export {};
