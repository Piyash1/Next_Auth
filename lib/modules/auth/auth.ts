import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import authConfig from "./auth.config";
import { db } from "@/lib/db/prisma";
import { DEFAULT_ROLE } from "@/lib/modules/authorization/permissions";

/**
 * Main Auth.js configuration
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" },
  ...authConfig,

  events: {
    /**
     * Assign default role to new OAuth users
     */
    async linkAccount({ user }) {
      // Skip if user doesn't have an ID
      if (!user.id) return;

      // Mark email as verified for OAuth users
      await db.user.update({
        where: { id: user.id },
        data: { emailVerified: new Date() },
      });

      // Assign default role if not already assigned
      const existingRole = await db.userRole.findFirst({
        where: { userId: user.id },
      });

      if (!existingRole) {
        const defaultRole = await db.role.findUnique({
          where: { name: DEFAULT_ROLE },
        });

        if (defaultRole) {
          await db.userRole.create({
            data: {
              userId: user.id,
              roleId: defaultRole.id,
            },
          });
        }
      }
    },
  },

  callbacks: {
    /**
     * Control if user can sign in
     */
    async signIn({ user, account }) {
      // Allow OAuth sign-in without email verification
      if (account?.provider !== "credentials") {
        return true;
      }

      // For credentials, check if email is verified
      const existingUser = await db.user.findUnique({
        where: { id: user.id },
      });

      // Require email verification for credentials login
      if (!existingUser?.emailVerified) {
        return false;
      }

      return true;
    },

    /**
     * Add custom claims to JWT token
     */
    async jwt({ token, user, trigger, session }) {
      if (!token.sub) return token;

      // On sign in, add user data to token
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.picture = user.image;
      }

      // Handle session update
      if (trigger === "update" && session) {
        token.name = session.name;
        token.picture = session.image;
      }

      // Fetch roles and permissions
      const dbUser = await db.user.findUnique({
        where: { id: token.sub },
        include: {
          userRoles: {
            include: {
              role: {
                include: {
                  rolePermissions: {
                    include: {
                      permission: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (dbUser) {
        token.roles = dbUser.userRoles.map((ur) => ur.role.name);
        token.permissions = [
          ...new Set(
            dbUser.userRoles.flatMap((ur) =>
              ur.role.rolePermissions.map((rp) => rp.permission.name)
            )
          ),
        ];
        token.emailVerified = dbUser.emailVerified;
      }

      return token;
    },

    /**
     * Add token data to session
     */
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string;
        session.user.roles = (token.roles as string[]) || [];
        session.user.permissions = (token.permissions as string[]) || [];
        session.user.emailVerified = token.emailVerified as Date | null;
      }
      return session;
    },
  },
});
