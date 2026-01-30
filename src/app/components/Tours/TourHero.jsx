"use client";
import React, { useState, useEffect, useRef } from "react";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function TourHero({ tour }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef(null);
  const intervalRef = useRef(null);

  // ⭐ DEBUG: Ver qué recibe el componente
  console.log("=== DEBUG TourHero ===");
  console.log("Tour completo:", tour);
  console.log("Tour banners:", tour?.banners);
  console.log("BACKEND_URL:", BACKEND_URL);

  if (!tour) return null;

  // Obtener banners activos o usar banner_url como fallback
  const banners = tour.banners?.filter(b => b.activo) || [];
  
  // ⭐ DEBUG: Ver banners filtrados
  console.log("Banners filtrados (activos):", banners);
  console.log("Cantidad de banners:", banners.length);
  
  // Si no hay banners configurados, crear uno con el banner_url existente
  const slides = banners.length > 0 ? banners : [
    {
      id: 0,
      tipo: "imagen",
      media_url: tour.banner_url || "/fondo4.png",
      overlay_opacity: 0.35,
      posicion_vertical: "center"
    }
  ];

  // ⭐ DEBUG: Ver slides finales
  console.log("Slides finales:", slides);

  const currentSlide = slides[currentIndex] || slides[0];
  const hasMultipleSlides = slides.length > 1;

  // ⭐ DEBUG: Ver slide actual y URL construida
  const getMediaUrl = (url) => {
    if (!url) return "/fondo4.png";
    if (url.startsWith("http")) return url;
    return `${BACKEND_URL}${url}`;
  };

  console.log("Slide actual:", currentSlide);
  console.log("URL construida:", getMediaUrl(currentSlide.media_url));
  console.log("=== FIN DEBUG ===");

  // Auto-avance del carrusel (solo para imágenes)
  useEffect(() => {
    if (hasMultipleSlides && currentSlide.tipo === "imagen") {
      intervalRef.current = setInterval(() => {
        setCurrentIndex(prev => (prev + 1) % slides.length);
      }, 6000);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [currentIndex, hasMultipleSlides, currentSlide.tipo, slides.length]);

  // Control de video
  useEffect(() => {
    if (videoRef.current && currentSlide.tipo === "video") {
      if (isPlaying) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying, currentSlide.tipo]);

  const goToSlide = (index) => {
    setCurrentIndex(index);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const prevSlide = () => {
    setCurrentIndex(prev => (prev - 1 + slides.length) % slides.length);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const nextSlide = () => {
    setCurrentIndex(prev => (prev + 1) % slides.length);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const scrollToReserva = () => {
    // Buscar el sidebar de reserva o la sección de reserva
    const sidebarReserva = document.getElementById("sidebar-reserva");
    const reservaSection = document.getElementById("seccion-reserva");

    if (sidebarReserva) {
      // En desktop: scroll al sidebar y hacer click en el botón de reservar
      sidebarReserva.scrollIntoView({ behavior: "smooth", block: "start" });
      // Pequeño delay para que el scroll termine
      setTimeout(() => {
        const btnReservar = sidebarReserva.querySelector('button');
        if (btnReservar) btnReservar.click();
      }, 500);
    } else if (reservaSection) {
      reservaSection.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      // Scroll al inicio del contenido principal
      window.scrollTo({ top: window.innerHeight, behavior: "smooth" });
    }
  };

  const abrirWhatsApp = () => {
    const mensaje = encodeURIComponent(`Hola! Me interesa el tour "${tour.nombre}". ¿Podrían darme más información?`);
    window.open(`https://wa.me/593985676029?text=${mensaje}`, "_blank");
  };

  return (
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
      padding: "20px",
      overflow: "hidden",
      margin: 0
    }}>
      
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
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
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
        .scroll-indicator {
          animation: bounce 2s infinite;
        }
        .slide-fade {
          animation: fadeIn 0.8s ease-out;
        }
        
        .hero-btn {
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .hero-btn:hover {
          transform: translateY(-3px) scale(1.05);
          box-shadow: 0 10px 20px rgba(197, 157, 95, 0.4);
        }
        
        .nav-arrow {
          transition: all 0.3s ease;
        }
        .nav-arrow:hover {
          background: rgba(255,255,255,0.3) !important;
          transform: scale(1.1);
        }
        
        .dot-indicator {
          transition: all 0.3s ease;
        }
        .dot-indicator:hover {
          transform: scale(1.2);
        }
      `}</style>

      {/* --- FONDO (Imagen o Video) --- */}
      {currentSlide.tipo === "video" ? (
        <video
          ref={videoRef}
          key={currentSlide.id}
          className="slide-fade"
          autoPlay
          muted
          loop
          playsInline
          poster={currentSlide.poster_url ? getMediaUrl(currentSlide.poster_url) : undefined}
          style={{
            position: "absolute",
            top: 0, left: 0, right: 0, bottom: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            zIndex: 0
          }}
        >
          <source src={getMediaUrl(currentSlide.media_url)} type="video/mp4" />
        </video>
      ) : (
        <div 
          key={currentSlide.id}
          className="bg-animate slide-fade"
          style={{
            position: "absolute",
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundImage: `url(${getMediaUrl(currentSlide.media_url)})`,
            backgroundSize: "cover",
            backgroundPosition: `center ${currentSlide.posicion_vertical || "center"}`,
            zIndex: 0
          }}
        />
      )}

      {/* --- Overlay oscuro --- */}
      <div style={{
        position: "absolute",
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: `rgba(0,0,0,${currentSlide.overlay_opacity || 0.35})`,
        zIndex: 1
      }} />

      {/* --- Controles de video --- */}
      {currentSlide.tipo === "video" && (
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          style={{
            position: "absolute",
            bottom: "100px",
            right: "30px",
            zIndex: 10,
            background: "rgba(0,0,0,0.5)",
            border: "none",
            borderRadius: "50%",
            width: "50px",
            height: "50px",
            cursor: "pointer",
            color: "white",
            fontSize: "1.2rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
          title={isPlaying ? "Pausar" : "Reproducir"}
        >
          {isPlaying ? "⏸️" : "▶️"}
        </button>
      )}

      {/* --- Navegación del carrusel --- */}
      {hasMultipleSlides && (
        <>
          {/* Flechas */}
          <button
            className="nav-arrow"
            onClick={prevSlide}
            style={{
              position: "absolute",
              left: "20px",
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 10,
              background: "rgba(0,0,0,0.3)",
              border: "none",
              borderRadius: "50%",
              width: "50px",
              height: "50px",
              cursor: "pointer",
              color: "white",
              fontSize: "1.5rem"
            }}
          >
            ‹
          </button>
          
          <button
            className="nav-arrow"
            onClick={nextSlide}
            style={{
              position: "absolute",
              right: "20px",
              top: "50%",
              transform: "translateY(-50%)",
              zIndex: 10,
              background: "rgba(0,0,0,0.3)",
              border: "none",
              borderRadius: "50%",
              width: "50px",
              height: "50px",
              cursor: "pointer",
              color: "white",
              fontSize: "1.5rem"
            }}
          >
            ›
          </button>

          {/* Indicadores (dots) */}
          <div style={{
            position: "absolute",
            bottom: "30px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 10,
            display: "flex",
            gap: "12px"
          }}>
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                className="dot-indicator"
                onClick={() => goToSlide(idx)}
                style={{
                  width: idx === currentIndex ? "30px" : "12px",
                  height: "12px",
                  borderRadius: idx === currentIndex ? "6px" : "50%",
                  background: idx === currentIndex ? "#C1A919" : "rgba(255,255,255,0.5)",
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.3s ease"
                }}
                title={slide.tipo === "video" ? "🎬 Video" : `Imagen ${idx + 1}`}
              />
            ))}
          </div>

          {/* Contador */}
          <div style={{
            position: "absolute",
            top: "30px",
            right: "30px",
            zIndex: 10,
            background: "rgba(0,0,0,0.5)",
            padding: "8px 15px",
            borderRadius: "20px",
            fontSize: "0.9rem"
          }}>
            {currentSlide.tipo === "video" ? "🎬" : "📷"} {currentIndex + 1} / {slides.length}
          </div>
        </>
      )}

      {/* --- Contenido principal --- */}
      <div style={{ position: "relative", zIndex: 2, maxWidth: "1000px", width: "100%" }}>
        
        {/* Título (del banner o del tour) */}
        <h1 className="title-animate" style={{
          fontFamily: "Georgia, serif",
          fontSize: "clamp(2.5rem, 8vw, 5rem)",
          fontWeight: "bold",
          marginBottom: "40px",
          textShadow: "0 4px 15px rgba(0,0,0,0.6)",
          lineHeight: "1.1"
        }}>
          {currentSlide.titulo || tour.nombre || "Nombre del Tour"}
        </h1>

        {/* Subtítulo del banner (si existe) */}
        {currentSlide.subtitulo && (
          <p style={{
            fontSize: "1.3rem",
            marginBottom: "30px",
            opacity: 0.9,
            textShadow: "0 2px 10px rgba(0,0,0,0.5)"
          }}>
            {currentSlide.subtitulo}
          </p>
        )}

        {/* Barra de información */}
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
          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "1.1rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px" }}>
            <span style={{ fontSize: "1.4rem" }}>📍</span>
            {tour.pais || "Ubicación"}
          </div>

          <div style={{ width: "1px", height: "30px", backgroundColor: "#ccc" }} />

          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "1.1rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px" }}>
            <span style={{ fontSize: "1.4rem" }}>📅</span>
            {tour.duracion_dias || 1} días
          </div>

          <div style={{ width: "1px", height: "30px", backgroundColor: "#ccc" }} />

          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "1.1rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px" }}>
            <span style={{ fontSize: "1.4rem" }}>⚡</span>
            {tour.nivel_actividad || "General"}
          </div>

          {tour.precio_pp && (
            <>
              <div style={{ width: "1px", height: "30px", backgroundColor: "#ccc" }} />
              <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "1.1rem", fontWeight: "700", color: "#C1A919" }}>
                <span style={{ fontSize: "1.4rem" }}>💰</span>
                ${tour.precio_pp} USD
              </div>
            </>
          )}
        </div>

        {/* Botones */}
        <div className="btns-animate" style={{ display: "flex", justifyContent: "center", gap: "25px", flexWrap: "wrap" }}>
          <button
            className="hero-btn"
            onClick={scrollToReserva}
            style={{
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
            }}
          >
            {currentSlide.texto_boton || "🎒 Reserva tu espacio"}
          </button>

          <button
            className="hero-btn"
            onClick={abrirWhatsApp}
            style={{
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
              letterSpacing: "0.5px",
              transition: "all 0.3s ease"
            }}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = "#25D366";
              e.target.style.borderColor = "#25D366";
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = "transparent";
              e.target.style.borderColor = "white";
            }}
          >
            📱 Escríbenos por WhatsApp
          </button>
        </div>

        {/* Indicador de scroll */}
        <div
          className="scroll-indicator"
          onClick={scrollToReserva}
          style={{ marginTop: "60px", cursor: "pointer" }}
        >
          <div style={{ fontSize: "2rem", opacity: 0.7 }}>↓</div>
          <div style={{ fontSize: "0.8rem", opacity: 0.6 }}>Desliza para ver más</div>
        </div>
      </div>
    </div>
  );
}