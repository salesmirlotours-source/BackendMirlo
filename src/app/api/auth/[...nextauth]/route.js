// src/app/api/auth/[...nextauth]/route.js
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        try {
          const res = await fetch(`${process.env.API_BASE_URL}/auth/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });

          const data = await res.json();

          if (!res.ok) {
            throw new Error(
              data.error || data.message || "Credenciales inválidas"
            );
          }

          const { user, access_token } = data;

          if (!user || !access_token) {
            return null;
          }

          return {
            ...user,
            accessToken: access_token,
          };
        } catch (error) {
          console.error("Error en authorize:", error);
          throw new Error(error.message || "Error al iniciar sesión");
        }
      },
    }),
  ],
  pages: {
    signIn: "/content/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = user.accessToken;
        token.id = user.id;
        token.email = user.email;
        token.name = user.nombre || user.name;
        token.rol = user.rol;  // ⭐ IMPORTANTE: rol directamente en token
        token.user = user;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.user = {
        ...session.user,
        id: token.id,
        email: token.email,
        name: token.name,
        rol: token.rol,  // ⭐ IMPORTANTE: rol en session.user
      };
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
