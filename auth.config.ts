/**
 * Edge-compatible auth config — NO Node.js imports.
 * Used by the proxy (middleware) to validate JWT tokens without hitting the DB.
 */
import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  providers: [], // providers with DB calls are added in auth.ts only
  pages: {
    signIn: "/select-profile",
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        // user comes from the authorize() in auth.ts; store profileId in JWT
        token.profileId = (user as { profileId: string }).profileId;
      }
      return token;
    },
    session({ session, token }) {
      session.profileId = token.profileId as string;
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.profileId;
      const isPublic =
        nextUrl.pathname.startsWith("/select-profile") ||
        nextUrl.pathname.startsWith("/api/auth");

      if (isPublic) return true;
      if (isLoggedIn) return true;

      // Redirect to sign-in
      return false;
    },
  },
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
};
