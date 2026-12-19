import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { prisma } from '@/server/infrastructure/prisma';
import { verifySecret } from './password.service';

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Mật khẩu', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase().trim() },
          include: { permissions: true },
        });

        if (!user || !user.isVerified || user.isBlocked) {
          return null;
        }

        const isValid = await verifySecret(user.passwordHash, credentials.password);
        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          permissions: user.permissions.map((p) => p.permission),
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as unknown as { role: string }).role;
        token.permissions = (user as unknown as { permissions: string[] }).permissions;
      }
      if (token.id) {
        const freshUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          include: { permissions: true },
        });
        if (!freshUser || freshUser.isBlocked) {
          return {};
        }
        token.role = freshUser.role;
        token.permissions = freshUser.permissions.map((p) => p.permission);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        (session.user as { id: string }).id = token.id as string;
        (session.user as { role: string }).role = token.role as string;
        (session.user as { permissions: string[] }).permissions =
          (token.permissions as string[]) || [];
      }
      return session;
    },
  },
};
