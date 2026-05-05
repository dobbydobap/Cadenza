import Google from "next-auth/providers/google";
import type { NextAuthConfig } from "next-auth";

const SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/calendar.readonly",
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.send",
];

/**
 * Edge-safe Auth.js config — providers + base callbacks only.
 * No Firestore, no Node-only modules, so it can be imported by `proxy.ts`.
 */
export const authConfig = {
  trustHost: true,
  session: { strategy: "jwt" },
  pages: { signIn: "/" },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          scope: SCOPES.join(" "),
          access_type: "offline",
          prompt: "consent",
          include_granted_scopes: "true",
        },
      },
    }),
  ],
  callbacks: {
    authorized: ({ auth: a }) => !!a,
  },
} satisfies NextAuthConfig;

export const SCOPES_LIST = SCOPES;
