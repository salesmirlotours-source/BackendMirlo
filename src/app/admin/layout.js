// src/app/admin/layout.js
"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AdminSidebar from "../components/Admin/AdminHeader";

export default function AdminLayout({ children }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (status === "loading") return;

    // No autenticado
    if (status === "unauthenticated" || !session) {
      router.replace("/content/login?callbackUrl=/admin");
      return;
    }

    // Obtener rol
    const userRol = session?.user?.rol || session?.user?.role;

    // No es admin
    if (userRol !== "admin" && userRol !== "super_admin") {
      router.replace("/content/acceso-denegado");
      return;
    }

    // Es admin
    setAuthorized(true);
  }, [session, status, router]);

  // Mientras verifica permisos
  if (status === "loading" || !authorized) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        background: "#1a1a2e",
        color: "white",
        flexDirection: "column",
        gap: "20px"
      }}>
        <div style={{
          width: "50px",
          height: "50px",
          border: "4px solid #333",
          borderTop: "4px solid #C1A919",
          borderRadius: "50%",
          animation: "spin 1s linear infinite"
        }}></div>
        <p>Verificando permisos...</p>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Usuario autorizado - mostrar panel admin
  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#f8f9fa" }}>
      <AdminSidebar />
      <main style={{ 
        flex: 1, 
        marginLeft: "280px",
        padding: "3rem", 
        width: "100%",
        maxWidth: "1600px",
        overflowX: "hidden"
      }}>
        {children}
      </main>
    </div>
  );
}