"use client";

import { useState } from "react";
import TourFilters from "@/app/components/Tours/TourFilters";
import ToursCatalog from "@/app/components/Tours/ToursCatalog";

export default function ToursPage() {
  const [filters, setFilters] = useState({
    query: "",
    country: "",
    duration: "",
    price: "",
    category: "",
  });

  return (
    <main>
      {/* ⭐ HERO/PORTADA - PANTALLA COMPLETA */}
      <div style={{
        position: "relative",
        width: "100%",
        height: "100vh",
        minHeight: "600px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        color: "white",
        textAlign: "center",
        overflow: "hidden",
        marginTop: "-80px", // Ajusta según tu navbar
        paddingTop: "80px",
      }}>
        {/* Imagen de fondo - PANTALLA COMPLETA */}
        <div style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: "url(/toursC1.png)",
          backgroundSize: "cover",
          backgroundPosition: "center center",
          zIndex: 0,
        }} />

        {/* Overlay oscuro */}
        <div style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0, 0, 0, 0.4)",
          zIndex: 1,
        }} />

        {/* Contenido centrado */}
        <div style={{
          position: "relative",
          zIndex: 2,
          maxWidth: "900px",
          padding: "20px",
        }}>
          {/* Etiqueta superior */}
          <div style={{
            display: "inline-block",
            backgroundColor: "#C1A919",
            color: "white",
            padding: "10px 28px",
            borderRadius: "30px",
            fontSize: "0.85rem",
            fontWeight: "600",
            letterSpacing: "2px",
            textTransform: "uppercase",
            marginBottom: "30px",
          }}>
            🌎 Aventuras en Sudamérica
          </div>

          <h1 style={{
            fontFamily: "Georgia, serif",
            fontSize: "clamp(2.8rem, 7vw, 5rem)",
            fontWeight: "bold",
            marginBottom: "25px",
            textShadow: "0 4px 20px rgba(0,0,0,0.5)",
            lineHeight: "1.15",
            fontStyle: "italic",
          }}>
            Descubre Nuestros Tours
          </h1>
          
          <p style={{
            fontSize: "clamp(1rem, 2vw, 1.2rem)",
            maxWidth: "650px",
            margin: "0 auto 40px",
            opacity: 0.95,
            textShadow: "0 2px 15px rgba(0,0,0,0.4)",
            lineHeight: "1.7",
          }}>
            Explora experiencias únicas de naturaleza y aventura en los destinos más 
            impresionantes. Cada viaje es una historia por contar.
          </p>

          {/* Botón CTA */}
          <button
            onClick={() => {
              document.getElementById("tours-catalog")?.scrollIntoView({ behavior: "smooth" });
            }}
            style={{
              backgroundColor: "#C1A919",
              color: "white",
              border: "none",
              padding: "18px 50px",
              fontSize: "1.05rem",
              fontWeight: "bold",
              borderRadius: "50px",
              cursor: "pointer",
              boxShadow: "0 8px 30px rgba(0,0,0,0.3)",
              transition: "all 0.3s ease",
            }}
            onMouseOver={(e) => {
              e.target.style.transform = "translateY(-3px)";
              e.target.style.boxShadow = "0 12px 40px rgba(0,0,0,0.4)";
            }}
            onMouseOut={(e) => {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "0 8px 30px rgba(0,0,0,0.3)";
            }}
          >
            🎒 Explorar Tours
          </button>
        </div>

        {/* Indicador de scroll - abajo */}
        <div style={{
          position: "absolute",
          bottom: "40px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 2,
          cursor: "pointer",
        }}
        onClick={() => {
          document.getElementById("tours-catalog")?.scrollIntoView({ behavior: "smooth" });
        }}
        >
          <div style={{
            width: "30px",
            height: "50px",
            border: "2px solid rgba(255,255,255,0.6)",
            borderRadius: "20px",
            position: "relative",
          }}>
            <div style={{
              width: "6px",
              height: "10px",
              backgroundColor: "white",
              borderRadius: "3px",
              position: "absolute",
              left: "50%",
              top: "8px",
              transform: "translateX(-50%)",
              animation: "scrollDown 2s infinite",
            }} />
          </div>
        </div>

        <style jsx>{`
          @keyframes scrollDown {
            0% { opacity: 1; top: 8px; }
            50% { opacity: 0.5; top: 25px; }
            100% { opacity: 0; top: 25px; }
          }
        `}</style>
      </div>

      {/* ⭐ SECCIÓN DEL CATÁLOGO */}
      <section id="tours-catalog" style={{
        width: "100%",
        backgroundColor: "#fafafa",
        padding: "80px 0",
      }}>
        <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 30px" }}>
          <h2 style={{
            textAlign: "center",
            fontFamily: "Georgia, serif",
            fontSize: "2.5rem",
            color: "#c59d5f",
            marginBottom: "50px",
            fontWeight: "700",
            fontStyle: "italic",
          }}>
            Encuentra tu próxima aventura
          </h2>

          {/* Filtros */}
          <TourFilters filters={filters} setFilters={setFilters} />

          {/* Catálogo */}
          <ToursCatalog filters={filters} />
        </div>
      </section>
    </main>
  );
}