import { defineConfig } from "vitest/config";
import path from "node:path";

// Vitest needs its OWN config: vite.config.ts sets `root: client/` (so the dev
// server serves the SPA), and vitest would inherit that root and silently never
// discover `server/**/*.test.ts` — exactly the tests AGENT.md tells the agent to
// write. Keep the repo root as the test root and spell the include globs out.
//
// environment: "node" — tests target the business seams (routers/db/services),
// not the DOM; jsdom is deliberately not a dependency.
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client/src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
    },
  },
  test: {
    root: import.meta.dirname,
    environment: "node",
    // Load `.env` before any test module: `server/_core/env.ts` validates
    // DATABASE_URL / JWT_SECRET / APP_SLUG at import time, and the router tests
    // import it transitively. Without this the suite fails on a missing env var
    // even though `.env` exists (the dev server loads it via dotenv/config).
    setupFiles: ["./server/test-setup.ts"],
    // 20s, not vitest's 5s default: this sandbox runs on ONE CPU core, and
    // server/_core/auth.none.test.ts re-imports the auth module per case
    // (vi.resetModules + dynamic import). That measured 5.3s here — passing on
    // a normal machine, timing out on this one. The tests are not slow by
    // design, so the ceiling is raised rather than the work changed.
    testTimeout: 20000,
    include: [
      "client/src/**/*.test.{ts,tsx}",
      "server/**/*.test.ts",
      "shared/**/*.test.ts",
    ],
  },
});
