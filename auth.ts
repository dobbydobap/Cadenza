import NextAuth from "next-auth";
import { authConfig, SCOPES_LIST } from "@/auth.config";

/**
 * Full Auth.js instance — extends the edge-safe config with Node-only callbacks
 * that hit Firestore (via dynamic import to keep tree-shake clean).
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, account, profile }) {
      if (account && profile?.email) {
        token.accessToken = account.access_token;
        token.accessTokenExpires =
          (account.expires_at ?? Math.floor(Date.now() / 1000) + 3600) * 1000;
        if (account.refresh_token) {
          try {
            const [{ users }, { encrypt }] = await Promise.all([
              import("@/lib/firestore"),
              import("@/lib/crypto"),
            ]);
            const encrypted = await encrypt(account.refresh_token);
            await users.upsert(profile.email, {
              email: profile.email,
              name: profile.name ?? null,
              image:
                typeof profile.picture === "string" ? profile.picture : null,
              encryptedRefreshToken: encrypted,
              scopes: SCOPES_LIST,
            });
          } catch (err) {
            console.warn(
              "Failed to persist refresh token:",
              err instanceof Error ? err.message : String(err),
            );
          }
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.email =
          (token.email as string | undefined) ?? session.user.email;
      }
      session.accessToken = token.accessToken as string | undefined;
      session.accessTokenExpires = token.accessTokenExpires as number | undefined;
      return session;
    },
  },
});
