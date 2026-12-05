// ── AGENT-OWNED: tRPC API surface ────────────────────────────────────────────
// This portfolio is a DISPLAY-ONLY site: every word of its content is authored
// in client/src/content.ts and rendered statically. There is nothing for a
// visitor to create, read from a database, or upload — so the app exposes no
// BUSINESS procedures at all.
//
// The template's example `items` and `files` routers were removed along with
// their tables. The `auth` router below is NOT optional: the platform's
// client-side SDK (client/src/_core/useAuth.tsx) calls `auth.me` / `auth.login`
// / `auth.signup` / `auth.logout` on every render, so removing it breaks the
// app even though this site has no login UI. It is kept exactly as the template
// ships it.
//
// This app ships WITHOUT user accounts: use publicProcedure only. Do not use
// protectedProcedure / adminProcedure / ctx.user unless accounts are enabled —
// see AGENT.md › Accounts.
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure } from "./_core/trpc";
import { authProvider, registerLocalUser, AuthError, EmailTakenError } from "./_core/auth";

// Auth: login/logout are provider-agnostic (go through the AuthProvider).
// signup is LOCAL-only (SSO signup happens at the IdP) — guard if you switch.
const authRouter = router({
  me: publicProcedure.query(({ ctx }) => ctx.user),

  signup: publicProcedure
    .input(z.object({ email: z.email(), password: z.string().min(8), name: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const user = await registerLocalUser(input.email, input.password, input.name);
        await authProvider().login(ctx.c, input.email, input.password); // set session cookie
        return user;
      } catch (e: unknown) {
        // CONFLICT, not a 500: the request was well-formed, the address is just
        // taken. registerLocalUser has already turned the driver's SQLSTATE
        // 23505 into this type — never pattern-match a DB error message here,
        // Drizzle hides it behind a "Failed query: <sql>" wrapper.
        if (e instanceof EmailTakenError) throw new TRPCError({ code: "CONFLICT", message: e.message });
        throw e;
      }
    }),

  login: publicProcedure
    .input(z.object({ email: z.email(), password: z.string() }))
    .mutation(async ({ ctx, input }) => {
      try {
        return await authProvider().login(ctx.c, input.email, input.password);
      } catch (e) {
        if (e instanceof AuthError) throw new TRPCError({ code: "UNAUTHORIZED", message: e.message });
        throw e;
      }
    }),

  logout: publicProcedure.mutation(async ({ ctx }) => {
    await authProvider().logout(ctx.c);
    return { ok: true };
  }),
});

export const appRouter = router({
  auth: authRouter,
});

export type AppRouter = typeof appRouter;
