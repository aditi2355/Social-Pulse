import { createRequire } from "module";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validators/auth";

type AuthUser = {
  id: string;
  email: string;
  username: string;
};

type JwtToken = {
  id?: string;
  email?: string | null;
  username?: string;
};

type SessionValue = {
  user?: AuthUser;
};

type NextAuthFactory = (config: {
  session: {
    strategy: "jwt";
    maxAge: number;
  };
  providers: unknown[];
  callbacks: {
    authorized: (params: { auth: unknown }) => Promise<boolean>;
    jwt: (params: { token: JwtToken; user?: AuthUser }) => Promise<JwtToken>;
    session: (params: { session: SessionValue; token: JwtToken }) => Promise<SessionValue>;
  };
  pages: {
    signIn: string;
  };
}) => {
  handlers: {
    GET: (request: Request) => Promise<Response>;
    POST: (request: Request) => Promise<Response>;
  };
  auth: () => Promise<SessionValue | null>;
  signIn: typeof import("next-auth/react").signIn;
  signOut: typeof import("next-auth/react").signOut;
};

const requireFromModule = createRequire(import.meta.url);
const NextAuth = (requireFromModule("next-auth") as { default: NextAuthFactory }).default;

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials): Promise<AuthUser | null> {
        const parsedCredentials = loginSchema.safeParse(credentials);
        if (!parsedCredentials.success) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: {
            email: parsedCredentials.data.email
          }
        });

        if (!user) {
          return null;
        }

        const validPassword = await compare(parsedCredentials.data.password, user.passwordHash);
        if (!validPassword) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          username: user.username
        };
      }
    })
  ],
  callbacks: {
    async authorized({ auth: session }: { auth: unknown }): Promise<boolean> {
      return Boolean(session);
    },
    async jwt({ token, user }: { token: JwtToken; user?: AuthUser }): Promise<JwtToken> {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.username = user.username;
      }

      return token;
    },
    async session({ session, token }: { session: SessionValue; token: JwtToken }): Promise<SessionValue> {
      if (session.user) {
        session.user.id = typeof token.id === "string" ? token.id : "";
        session.user.email = token.email ?? "";
        session.user.username = typeof token.username === "string" ? token.username : "";
      }

      return session;
    }
  },
  pages: {
    signIn: "/auth/login"
  }
});
