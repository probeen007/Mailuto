import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        try {
          await connectDB();
          
          // Create or update user
          await User.findOneAndUpdate(
            { email: user.email },
            {
              email: user.email,
              name: user.name,
              image: user.image,
              googleId: account.providerAccountId,
            },
            { upsert: true, new: true }
          );
        } catch (error) {
          console.error("Error creating/updating user:", error);
          // Still allow sign in even if database update fails
          return true;
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      
      // On first sign in, fetch and store user ID
      if (user) {
        try {
          await connectDB();
          const dbUser = await User.findOne({ email: user.email });
          if (dbUser) {
            token.userId = dbUser._id.toString();
          }
        } catch (error) {
          console.error("Error fetching user ID in JWT:", error);
        }
      }
      
      // If userId is missing but we have email, fetch it from database
      if (!token.userId && token.email) {
        try {
          await connectDB();
          const dbUser = await User.findOne({ email: token.email });
          if (dbUser) {
            token.userId = dbUser._id.toString();
          }
        } catch (error) {
          console.error("Error fetching missing user ID:", error);
        }
      }
      
      return token;
    },
    async session({ session, token }) {
      // Add user ID from token to session
      if (token.userId) {
        session.user.id = token.userId as string;
      }
      return session;
    },
  },
});

