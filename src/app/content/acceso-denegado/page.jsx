"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

export default function AccesoDenegadoPage() {
  const { data: session } = useSession();

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      textAlign: "center",
      padding: "40px 20px",
      background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
    }}>
      {/* Icono */}
      <div style={{
        fontSize: "5rem",
        marginBottom: "20px",
      }}>
        🚫
      </div>

      {/* Título */}
      <h1 style={{
        fontFamily: "Georgia, serif",
        fontSize: "clamp(2rem, 5vw, 3rem)",
        color: "#C1A919",
        marginBottom: "15px",
        fontStyle: "italic",
      }}>
        Acceso Denegado
      </h1>

      {/* Mensaje */}
      <p style={{
        fontSize: "1.1rem",
        color: "rgba(255,255,255,0.8)",
        maxWidth: "500px",
        marginBottom: "10px",
        lineHeight: "1.6",
      }}>
        No tienes permisos para acceder a esta sección.
      </p>
      
      <p style={{
        fontSize: "0.95rem",
        color: "rgba(255,255,255,0.6)",
        marginBottom: "40px",
      }}>
        Esta área está reservada únicamente para administradores.
      </p>

      {/* Info del usuario */}
      {session?.user && (
        <div style={{
          background: "rgba(255,255,255,0.1)",
          padding: "15px 25px",
          borderRadius: "10px",
          marginBottom: "30px",
          color: "rgba(255,255,255,0.7)",
          fontSize: "0.9rem",
        }}>
          <p style={{ margin: 0 }}>
            Conectado como: <strong style={{ color: "#C1A919" }}>{session.user.email}</strong>
          </p>
          <p style={{ margin: "5px 0 0 0" }}>
            Rol actual: <strong>{session.user.rol || "cliente"}</strong>
          </p>
        </div>
      )}

      {/* Botones */}
      <div style={{
        display: "flex",
        gap: "15px",
        flexWrap: "wrap",
        justifyContent: "center",
      }}>
        <Link 
          href="/content/Home"
          style={{
            background: "#C1A919",
            color: "white",
            padding: "14px 35px",
            borderRadius: "50px",
            textDecoration: "none",
            fontWeight: "600",
            transition: "all 0.3s ease",
            boxShadow: "0 4px 15px rgba(193, 169, 25, 0.3)",
          }}
        >
          🏠 Ir al Inicio
        </Link>
        
        <Link 
          href="/content/tours"
          style={{
            background: "transparent",
            color: "white",
            padding: "12px 35px",
            borderRadius: "50px",
            textDecoration: "none",
            fontWeight: "600",
            border: "2px solid rgba(255,255,255,0.5)",
            transition: "all 0.3s ease",
          }}
        >
          🎒 Ver Tours
        </Link>
      </div>

      {/* Contacto */}
      <p style={{
        marginTop: "50px",
        fontSize: "0.85rem",
        color: "rgba(255,255,255,0.5)",
      }}>
        ¿Crees que esto es un error? {" "}
        <Link 
          href="/content/Contactanos" 
          style={{ color: "#C1A919", textDecoration: "underline" }}
        >
          Contáctanos
        </Link>
      </p>
    </div>
  );
}