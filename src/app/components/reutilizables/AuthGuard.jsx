"use client";

import { useSession, signOut } from "next-auth/react";
import { useEffect } from "react";

export default function AuthGuard({ children }) {
  const { data: session, status } = useSession();

  useEffect(() => {
    // Si hay sesión, verificar si el token expiró
    if (session?.error === "TokenExpired" || session?.error === "RefreshAccessTokenError") {
      console.log("🔒 Token expirado, cerrando sesión...");
      signOut({ callbackUrl: "/content/login" });
    }
  }, [session]);

  // Verificar token del backend periódicamente
  useEffect(() => {
    if (status !== "authenticated" || !session?.accessToken) return;

    const checkToken = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const res = await fetch(`${API_URL}/auth/verify`, {
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
          },
        });

        if (res.status === 401 || res.status === 422) {
          console.log("🔒 Token inválido en backend, cerrando sesión...");
          signOut({ callbackUrl: "/content/login" });
        }
      } catch (error) {
        console.error("Error verificando token:", error);
      }
    };

    // Verificar inmediatamente
    checkToken();

    // Verificar cada 5 minutos
    const interval = setInterval(checkToken, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [status, session?.accessToken]);

  return children;
}