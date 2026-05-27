import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { authConfig } from "./auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      id: "profile",
      name: "Profile",
      credentials: {
        profileId: { label: "Profile ID", type: "text" },
      },
      async authorize(credentials) {
        const parsed = z
          .object({ profileId: z.string().min(1) })
          .safeParse(credentials);

        if (!parsed.success) return null;

        const profile = await prisma.profile.findUnique({
          where: { id: parsed.data.profileId },
        });

        if (!profile) return null;

        return {
          id: profile.id,
          name: profile.name,
          email: `${profile.id}@local.trackeese`,
          profileId: profile.id,
        };
      },
    }),
  ],
});
