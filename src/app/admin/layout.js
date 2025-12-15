// src/app/admin/layout.js
"use client";

import AdminSidebar from "../components/Admin/AdminHeader";

export default function AdminLayout({ children }) {
  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "#f8f9fa" }}>
      
      {/* 1. EL SIDEBAR (Fijo a la izquierda) */}
      <AdminSidebar />

      {/* 2. EL CONTENIDO PRINCIPAL (A la derecha) */}
      <main style={{ 
        flex: 1, 
        marginLeft: "280px", // Mismo ancho que definimos en AdminSidebar
        padding: "3rem", 
        width: "100%", // Asegura que ocupe todo el espacio restante
        maxWidth: "1600px", // Opcional: para que no se estire demasiado en pantallas gigantes
        overflowX: "hidden" // Evita scroll horizontal indeseado
      }}>
        {children}
      </main>
      
    </div>
  );
}