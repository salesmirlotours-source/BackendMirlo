"use client";
import React from "react";

export default function TourGallery({ images, backendUrl }) {
  // Si no hay imágenes, no mostramos nada
  if (!images || images.length === 0) return null;

  // Función interna para arreglar URLs dentro del componente
  const fixUrl = (url) => {
    if (!url) return "/placeholder.jpg";
    if (url.startsWith("http")) return url;
    // Quitamos barras invertidas de Windows si existen
    const cleanPath = url.replace(/\\/g, "/");
    return `${backendUrl}${cleanPath}`;
  };

  return (
    <section style={{ 
      padding: "80px 20px", 
      backgroundColor: "#fff", // Fondo blanco limpio
      textAlign: "center"
    }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        
        {/* Título con tu estilo Georgia Dorado */}
        <h2 style={{
          fontSize: "3.5rem",
          color: "#c59d5f", // Dorado elegante
          marginBottom: "50px",
          fontFamily: "Georgia, serif",
          fontWeight: "normal"
        }}>
          Galería
        </h2>

        {/* Grid de Imágenes */}
        <div style={{ 
          display: "grid", 
          // Rejilla responsive: se adapta automáticamente
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", 
          gap: "25px" 
        }}>
          {images.map((foto) => (
            <div key={foto.id} style={{ overflow: "hidden", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.08)" }}>
              <img 
                src={fixUrl(foto.foto_url)} 
                alt="Foto del tour"
                style={{ 
                  width: "100%", 
                  height: "280px", // Altura fija para uniformidad
                  objectFit: "cover", 
                  transition: "transform 0.4s ease",
                  cursor: "pointer",
                  display: "block"
                }}
                // Efecto Zoom al pasar el mouse (opcional, se ve pro)
                onMouseOver={(e) => e.target.style.transform = "scale(1.05)"}
                onMouseOut={(e) => e.target.style.transform = "scale(1)"}
              />
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}