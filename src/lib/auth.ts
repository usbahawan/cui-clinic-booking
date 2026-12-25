import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { apiFetch } from "./api-client";
import { resolveCorrelationId, CORRELATION_HEADER } from "./correlation";
import type { Role } from "./types";

type LoginResponse = {
  accessToken: string;
  user: { id: number; name: string; role: Role };
};

export const authOptions: NextAuthOptions = {
  // Same lifetime as the API token, so the two expire together.
  session: { strategy: "jwt", maxAge: 2 * 60 * 60, updateAge: 2 * 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Campus account",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const response = await apiFetch("/auth/login", {
          method: "POST",
          body: { username: credentials?.username, password: credentials?.password },
          correlationId: resolveCorrelationId(request.headers?.[CORRELATION_HEADER] ?? null),
        }).catch(() => null);

        if (!response || response.status >= 500) throw new Error("ApiUnavailable");
        if (!response.ok) return null;

        const { accessToken, user } = (await response.json()) as LoginResponse;
        return { id: String(user.id), name: user.name, role: user.role, accessToken };
      },
    }),
  ],
  callbacks: {
    // `user` only exists at login. After that the values live in the encrypted cookie.
    jwt({ token, user }) {
      return user ? { ...token, id: user.id, role: user.role, accessToken: user.accessToken } : token;
    },
    // The browser can read the session, so it gets the role but not the access token.
    session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    },
  },
};
