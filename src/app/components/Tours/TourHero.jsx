"use client";
import React from "react";

export default function TourHero({ tour }) {
  // Si no hay tour, no mostramos nada para evitar errores
  if (!tour) return null;

  return (
    <div style={{
      position: "relative",
      width: "100%",
      
      /* Ocupa toda la pantalla verticalmente */
      height: "100vh", 
      
      minHeight: "600px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      color: "white",
      textAlign: "center",
      padding: "20px",
      overflow: "hidden",
      margin: 0
    }}>
      
      {/* --- ESTILOS CSS PARA ANIMACIONES --- */}
      <style jsx>{`
        @keyframes kenburns {
          0% { transform: scale(1); }
          100% { transform: scale(1.1); }
        }
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .bg-animate {
          animation: kenburns 20s infinite alternate ease-in-out;
        }
        .title-animate {
          animation: fadeInDown 1s ease-out forwards;
        }
        .info-animate {
          opacity: 0;
          animation: fadeInUp 1s ease-out 0.4s forwards;
        }
        .btns-animate {
          opacity: 0;
          animation: fadeInUp 1s ease-out 0.8s forwards;
        }
        
        .hero-btn {
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .hero-btn:hover {
          transform: translateY(-3px) scale(1.05);
          box-shadow: 0 10px 20px rgba(197, 157, 95, 0.4);
        }
      `}</style>

      {/* --- 1. IMAGEN DE FONDO FIJA --- */}
      <div 
        className="bg-animate"
        style={{
          position: "absolute",
          top: 0, left: 0, right: 0, bottom: 0,
          /* Aquí está fija como pediste: */
          backgroundImage: "url('/fondo4.png')", 
          backgroundSize: "cover",
          backgroundPosition: "center",
          zIndex: 0
        }}></div>

      {/* --- 2. CAPA OSCURA (Overlay) --- */}
      <div style={{
        position: "absolute",
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: "rgba(0,0,0,0.35)", 
        zIndex: 1
      }}></div>

      {/* --- 3. CONTENIDO DEL TOUR (Dinámico) --- */}
      <div style={{ position: "relative", zIndex: 2, maxWidth: "1000px", width: "100%" }}>
        
        {/* Título */}
        <h1 className="title-animate" style={{
          fontFamily: "Georgia, serif",
          fontSize: "5rem",
          fontWeight: "bold",
          marginBottom: "40px",
          textShadow: "0 4px 15px rgba(0,0,0,0.6)",
          lineHeight: "1.1"
        }}>
          {tour.nombre || "Nombre del Tour"}
        </h1>

        {/* Barra de Información */}
        <div className="info-animate" style={{
          backgroundColor: "rgba(255, 255, 255, 0.9)",
          backdropFilter: "blur(10px)",
          borderRadius: "50px",
          padding: "18px 50px",
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "40px",
          alignItems: "center",
          color: "#333",
          marginBottom: "50px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.3)"
        }}>
          
          {/* Ubicación */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "1.1rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px" }}>
            <span style={{ fontSize: "1.4rem" }}>📍</span> 
            {tour.pais || "Ubicación"}
          </div>

          <div style={{ width: "1px", height: "30px", backgroundColor: "#ccc" }}></div>

          {/* Duración */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "1.1rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px" }}>
            <span style={{ fontSize: "1.4rem" }}>📅</span> 
            {tour.duracion_dias || 1} días
          </div>

          <div style={{ width: "1px", height: "30px", backgroundColor: "#ccc" }}></div>

          {/* Nivel */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "1.1rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px" }}>
            <span style={{ fontSize: "1.4rem" }}>⚡</span> 
            {tour.nivel_actividad || "General"}
          </div>

        </div>

        {/* Botones */}
        <div className="btns-animate" style={{ display: "flex", justifyContent: "center", gap: "25px", flexWrap: "wrap" }}>
          
          <button className="hero-btn" style={{
            backgroundColor: "#c59d5f",
            color: "white",
            border: "none",
            padding: "20px 45px",
            fontSize: "1.1rem",
            fontWeight: "bold",
            borderRadius: "50px",
            cursor: "pointer",
            boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
            letterSpacing: "0.5px"
          }}>
            Reserva tu espacio
          </button>

          <button className="hero-btn" style={{
            backgroundColor: "transparent",
            border: "2px solid white",
            color: "white",
            padding: "18px 45px",
            fontSize: "1.1rem",
            fontWeight: "bold",
            borderRadius: "50px",
            cursor: "pointer",
            boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
            backdropFilter: "blur(2px)",
            letterSpacing: "0.5px"
          }}
          onMouseOver={(e) => { e.target.style.backgroundColor = "white"; e.target.style.color = "#c59d5f"; }}
          onMouseOut={(e) => { e.target.style.backgroundColor = "transparent"; e.target.style.color = "white"; }}
          >
            Escríbenos por Whatsapp
          </button>

        </div>
      </div>
    </div>
  );
}