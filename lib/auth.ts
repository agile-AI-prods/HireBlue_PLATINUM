import { NextAuthOptions } from "next-auth"
import { prisma } from "@/lib/prisma"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { validateDefaultAdminCredentials } from "@/lib/admin-auth"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        autoLoginToken: { label: "Auto Login Token", type: "text" }
      },
      async authorize(credentials) {
        console.log('🔐 Login attempt for email:', credentials?.email);
        
        if (!credentials?.email || !credentials?.password) {
          console.log('❌ Missing credentials');
          return null
        }

        // Check if this is the default admin login
        if (validateDefaultAdminCredentials(credentials.email, credentials.password)) {
          console.log('🔐 Default admin login detected');
          
          // Find or create the default admin user
          let adminUser = await prisma.user.findUnique({
            where: { email: credentials.email }
          });

          if (!adminUser) {
            console.log('👤 Creating default admin user...');
            const hashedPassword = await bcrypt.hash(credentials.password, 12);
            
            adminUser = await prisma.user.create({
              data: {
                email: credentials.email,
                password: hashedPassword,
                role: 'admin',
                name: process.env.DEFAULT_ADMIN_NAME || 'Admin',
                emailVerified: new Date()
              }
            });
            console.log('✅ Default admin user created');
          }

          console.log('✅ Default admin login successful');
          return {
            id: adminUser.id,
            email: adminUser.email,
            name: adminUser.name,
            role: adminUser.role,
          }
        }

        // Handle auto-login case
        if (credentials.password === '__AUTO_LOGIN__' && credentials.autoLoginToken) {
          console.log('🔄 Auto-login detected');
          
          const user = await prisma.user.findUnique({
            where: { email: credentials.email },
            select: {
              id: true,
              email: true,
              name: true,
              role: true,
              emailVerified: true
            }
          })

          if (!user || !user.emailVerified) {
            console.log('❌ Auto-login: User not found or email not verified');
            return null
          }

          console.log('✅ Auto-login successful for user:', user.id);
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          }
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        })

        console.log('👤 User found:', !!user);
        console.log('📧 Email verified:', user?.emailVerified);
        console.log('🔑 Has password:', !!user?.password);
        console.log('👤 User role:', user?.role);

        if (!user || !user.password) {
          console.log('❌ User not found or no password');
          return null
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        console.log('🔓 Password valid:', isPasswordValid);

        if (!isPasswordValid) {
          console.log('❌ Invalid password');
          return null
        }

        // Enforce email verification
        if (!user.emailVerified) {
          console.log('❌ Email not verified');
          throw new Error('EMAIL_NOT_VERIFIED')
        }

        console.log('✅ Login successful for user:', user.id);

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }
      }
    })
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub!
        session.user.role = token.role
      }
      return session
    },
    async redirect({ url, baseUrl }) {
      // Handle role-based redirects after login
      if (url.startsWith("/")) return `${baseUrl}${url}`
      else if (new URL(url).origin === baseUrl) return url
      return baseUrl
    }
  },
  pages: {
    signIn: '/login',
  }
}
