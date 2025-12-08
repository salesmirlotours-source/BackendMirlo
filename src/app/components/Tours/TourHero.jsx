"use client";
import React from "react";

export default function TourHero({ tour }) {
  if (!tour) return null;

  return (
    <div style={{
      position: "relative",
      width: "100%",
      height: "85vh",
      minHeight: "600px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      color: "white",
      textAlign: "center",
      padding: "20px",
      overflow: "hidden" // Importante para que el zoom de la imagen no se salga
    }}>
      
      {/* --- ESTILOS CSS INYECTADOS --- */}
      {/* Esto define las animaciones sin necesidad de archivos externos */}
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
          opacity: 0; /* Empieza invisible */
          animation: fadeInUp 1s ease-out 0.4s forwards; /* 0.4s de retraso */
        }
        .btns-animate {
          opacity: 0;
          animation: fadeInUp 1s ease-out 0.8s forwards; /* 0.8s de retraso */
        }
        
        /* Efecto Hover en Botones */
        .hero-btn {
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .hero-btn:hover {
          transform: translateY(-3px) scale(1.05);
          box-shadow: 0 10px 20px rgba(197, 157, 95, 0.4);
        }
      `}</style>

      {/* --- 1. IMAGEN DE FONDO (CON ANIMACIÓN DE ZOOM) --- */}
      <div 
        className="bg-animate"
        style={{
          position: "absolute",
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: "url('/fondo4.png')", // <--- TU IMAGEN DE FONDO
          backgroundSize: "cover",
          backgroundPosition: "center",
          zIndex: 0
      }}></div>

      {/* --- 2. CAPA OSCURA (Overlay) --- */}
      <div style={{
        position: "absolute",
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: "rgba(0,0,0,0.35)", // Un poco más oscuro para mejor contraste
        zIndex: 1
      }}></div>

      {/* --- 3. CONTENIDO (Encima de todo) --- */}
      <div style={{ position: "relative", zIndex: 2, maxWidth: "1000px", width: "100%" }}>
        
        {/* Título Principal (Cae desde arriba) */}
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

        {/* Barra de Información (Sube desde abajo) */}
        <div className="info-animate" style={{
          backgroundColor: "rgba(255, 255, 255, 0.9)", // Un poco más sólido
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
            {tour.duracion_dias} días
          </div>

          <div style={{ width: "1px", height: "30px", backgroundColor: "#ccc" }}></div>

          {/* Nivel */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "1.1rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px" }}>
            <span style={{ fontSize: "1.4rem" }}>⚡</span> 
            {tour.nivel_actividad || "Moderado"}
          </div>

        </div>

        {/* Botones de Acción (Aparecen al final) */}
        <div className="btns-animate" style={{ display: "flex", justifyContent: "center", gap: "25px", flexWrap: "wrap" }}>
          
          {/* Botón 1 */}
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

          {/* Botón 2 */}
          <button className="hero-btn" style={{
            backgroundColor: "transparent", // Transparente con borde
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
          // Pequeño truco para cambiar el fondo al pasar el mouse en estilo en línea (aunque la clase CSS ya lo maneja mejor)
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