"use client";
import { useState } from "react";

// Sub-componente para cada tarjeta de día
const ItineraryItem = ({ dia }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div style={{ marginBottom: "15px" }}>
      {/* Botón (La barra blanca redondeada) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: "100%",
          backgroundColor: "white",
          border: "none",
          borderRadius: "50px", // Bordes muy redondos (estilo pastilla)
          padding: "18px 30px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          cursor: "pointer",
          fontSize: "1.05rem",
          fontWeight: "bold",
          color: "#000",
          fontFamily: "'Helvetica Neue', sans-serif",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
          outline: "none"
        }}
      >
        {/* Texto Izquierda: Día X - Título */}
        <span style={{ textAlign: "left" }}>
          Día {dia.orden_dia} – {dia.titulo_dia}
        </span>
        
        {/* Icono Flecha Derecha */}
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.3s ease",
            minWidth: "20px"
          }}
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>

      {/* Contenido Desplegable (Descripción) */}
      <div
        style={{
          maxHeight: isOpen ? "500px" : "0", // Animación de altura
          overflow: "hidden",
          transition: "max-height 0.4s ease",
          backgroundColor: "rgba(255,255,255,0.95)",
          borderRadius: "0 0 20px 20px", // Redondeado solo abajo
          marginTop: "-20px", // Para que se solape visualmente con el botón
          paddingTop: "25px", // Espacio extra arriba para compensar el solapamiento
          paddingLeft: "30px",
          paddingRight: "30px",
          paddingBottom: isOpen ? "20px" : "0",
          opacity: isOpen ? 1 : 0,
          visibility: isOpen ? "visible" : "hidden", // Para accesibilidad
          transition: "all 0.3s ease"
        }}
      >
        <p style={{ margin: 0, color: "#444", lineHeight: "1.6" }}>
          {dia.descripcion_dia}
        </p>
      </div>
    </div>
  );
};

export default function TourItinerary({ itinerarios }) {
  if (!itinerarios || itinerarios.length === 0) return null;

  // Lógica para dividir en 2 columnas (pares e impares, o mitad y mitad)
  // Aquí usamos mitad y mitad para que se vea equilibrado
  const half = Math.ceil(itinerarios.length / 2);
  const col1 = itinerarios.slice(0, half);
  const col2 = itinerarios.slice(half);

  return (
    <section
      style={{
        backgroundColor: "#C19A19", // <--- TU COLOR DORADO
        padding: "60px 20px",
        marginTop: "80px", // Separación de la sección anterior
        position: "relative",
        // Si tienes la imagen de las hojas (hojas-bg.png), descomenta esto:
        // backgroundImage: "url('/hojas-bg.png')",
        // backgroundSize: "cover",
        // backgroundPosition: "center"
      }}
    >
      {/* Título Centrado */}
      <h2
        style={{
          color: "white",
          textAlign: "center",
          fontSize: "3.5rem",
          fontFamily: "Georgia, serif",
          marginBottom: "50px",
          fontWeight: "normal",
          textShadow: "0 2px 5px rgba(0,0,0,0.1)"
        }}
      >
        Itinerario
      </h2>

      {/* Grid de 2 Columnas */}
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          display: "grid",
          // En móvil 1 columna, en PC 2 columnas
          gridTemplateColumns: "repeat(auto-fit, minmax(450px, 1fr))", 
          gap: "30px",
          alignItems: "start"
        }}
      >
        {/* Columna Izquierda */}
        <div>
          {col1.map((dia) => (
            <ItineraryItem key={dia.orden_dia} dia={dia} />
          ))}
        </div>

        {/* Columna Derecha */}
        <div>
          {col2.map((dia) => (
            <ItineraryItem key={dia.orden_dia} dia={dia} />
          ))}
        </div>
      </div>
    </section>
  );
}