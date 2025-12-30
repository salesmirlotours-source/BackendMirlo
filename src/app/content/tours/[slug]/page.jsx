"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { fetchTourBySlug } from "@/app/services/services";

// --- IMPORTACIONES DE COMPONENTES ---
import TourHero from "@/app/components/Tours/TourHero";
import TourOverview from "@/app/components/Tours/TourOverview";
import TourItinerary from "@/app/components/Tours/TourItinerary";
import TourGallery from "@/app/components/Tours/TourGallery";
import TourIncludes from "@/app/components/Tours/TourIncludes";
import TourAdditionalInfo from "@/app/components/Tours/TourAdditionalInfo";
import TourLeader from "@/app/components/Tours/TourLeader";
import TourPolicies from "@/app/components/Tours/TourPolicies";
import TourContact from "@/app/components/Tours/TourContact";
import TourBookingCTA from "@/app/components/Tours/TourBookingCTA";
import TourSidebarReserva from "@/app/components/Tours/TourSidebarReserva";
import TourMap from "@/app/components/Tours/TourMap";
import TourComments from "@/app/components/Tours/TourComments";
import ScrollToTop from "@/app/components/reutilizables/ScrollToTop";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function TourDetailPage() {
  const params = useParams();
  const slug = params?.slug;

  const [tour, setTour] = useState(null);
  const [comentarios, setComentarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFloatingBtn, setShowFloatingBtn] = useState(false);

  useEffect(() => {
    if (!slug) return;
    async function loadData() {
      try {
        setLoading(true);
        const data = await fetchTourBySlug(slug);
        setTour(data.tour || data);
        // Comentarios aprobados vienen en data.comentarios o data.tour.comentarios
        setComentarios(data.comentarios || data.tour?.comentarios || []);
      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [slug]);

  // Mostrar botón flotante después del hero
  useEffect(() => {
    const handleScroll = () => {
      setShowFloatingBtn(window.scrollY > 400);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToReserva = () => {
    const sidebarReserva = document.getElementById("sidebar-reserva");
    if (sidebarReserva) {
      sidebarReserva.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => {
        const btnReservar = sidebarReserva.querySelector('button');
        if (btnReservar) btnReservar.click();
      }, 500);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (loading) {
    return (
      <div style={loadingContainerStyle}>
        <div style={loadingSpinnerStyle}></div>
        <p style={{ marginTop: "20px", color: "var(--text-secondary)" }}>Cargando tu aventura...</p>
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!tour) {
    return (
      <div style={notFoundContainerStyle}>
        <span style={{ fontSize: "4rem" }}>🏔️</span>
        <h2 style={{ margin: "20px 0 10px", color: "var(--text-main)" }}>Tour no encontrado</h2>
        <p style={{ color: "var(--text-secondary)", marginBottom: "30px" }}>El tour que buscas no existe o ha sido removido.</p>
        <Link href="/content/tours" style={backButtonStyle}>
          ← Volver a Tours
        </Link>
      </div>
    );
  }

  return (
    <>
      <style jsx global>{`
        body {
          background-color: var(--background-page) !important;
          margin: 0;
          padding: 0;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }

        .section-animate {
          animation: fadeInUp 0.6s ease-out forwards;
          background-color: var(--background-page);
        }

        .section-divider {
          height: 4px;
          background: linear-gradient(90deg, transparent, var(--primary-gold, #C1A919), transparent);
          margin: 0;
          border: none;
        }

        /* Layout principal con sidebar */
        .main-layout {
          max-width: 1400px;
          margin: 0 auto;
          padding: 60px 20px;
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 50px;
          align-items: start;
        }

        .main-content {
          min-width: 0;
        }

        .sidebar-container {
          position: relative;
        }

        /* Botón flotante */
        .floating-reserva-btn {
          position: fixed;
          bottom: 30px;
          right: 30px;
          z-index: 1000;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 16px 28px;
          background: linear-gradient(135deg, #C1A919 0%, #a08915 100%);
          color: white;
          border: none;
          border-radius: 50px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 6px 25px rgba(193, 169, 25, 0.5);
          transition: all 0.3s ease;
        }

        .floating-reserva-btn:hover {
          transform: translateY(-3px) scale(1.02);
          box-shadow: 0 10px 35px rgba(193, 169, 25, 0.6);
        }

        .floating-reserva-btn svg {
          width: 20px;
          height: 20px;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .main-layout {
            grid-template-columns: 1fr;
            padding: 40px 20px 120px;
          }

          .sidebar-container {
            display: block;
          }

          .floating-reserva-btn {
            bottom: 20px;
            right: 20px;
            padding: 14px 22px;
            font-size: 0.95rem;
          }

          .floating-reserva-btn .btn-text {
            display: none;
          }

          .floating-reserva-btn {
            padding: 16px;
            border-radius: 50%;
          }
        }
      `}</style>

      {/* BOTÓN FLOTANTE DE RESERVA */}
      <button
        onClick={scrollToReserva}
        className="floating-reserva-btn"
        style={{
          opacity: showFloatingBtn ? 1 : 0,
          pointerEvents: showFloatingBtn ? "auto" : "none",
          transform: showFloatingBtn ? "translateY(0)" : "translateY(20px)",
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
          <path d="M9 16l2 2 4-4"></path>
        </svg>
        <span className="btn-text">Reservar Tour</span>
      </button>

      {/* 1. PORTADA / HERO */}
      <TourHero tour={tour} />

      {/* Layout principal con sidebar */}
      <div className="main-layout">
        {/* Contenido principal */}
        <div className="main-content">
          {/* 2. DESCRIPCIÓN / OVERVIEW */}
          <section id="section-overview" className="section-animate">
            <TourOverview tour={tour} />
          </section>
        </div>

        {/* Sidebar con reserva */}
        <div className="sidebar-container">
          <TourSidebarReserva tour={tour} />
        </div>
      </div>

      <hr className="section-divider" />

      {/* 3. ITINERARIO */}
      <section id="section-itinerary" className="section-animate">
        <TourItinerary itinerarios={tour.itinerarios} />
      </section>

      {/* 4. GALERÍA */}
      <section id="section-gallery" className="section-animate">
        <TourGallery images={tour.galeria} backendUrl={BACKEND_URL} />
      </section>

      <hr className="section-divider" />

      {/* 5. INCLUYE / PRECIO */}
      <section id="section-includes" className="section-animate">
        <TourIncludes
          incluye={tour.incluye}
          precio={tour.precio_pp || tour.precio}
        />
      </section>

      {/* 6. INFORMACIÓN ADICIONAL */}
      <section id="section-info" className="section-animate">
        <TourAdditionalInfo secciones={tour.secciones} />
      </section>

      {/* 7. GUÍAS */}
      <section className="section-animate">
        <TourLeader guia={tour.guia_principal} />
      </section>

      {/* 7.5 MAPA DE RUTA */}
      <section id="section-map" className="section-animate">
        <TourMap slug={tour.slug} />
      </section>

      {/* 8. POLÍTICAS */}
      <section className="section-animate">
        <TourPolicies secciones={tour.secciones} />
      </section>

      {/* 9. COMENTARIOS / RESEÑAS */}
      <section className="section-animate">
        <TourComments comentarios={comentarios} />
      </section>

      <hr className="section-divider" />

      {/* 10. CONTACTO */}
      <section className="section-animate">
        <TourContact slug={tour.slug} />
      </section>

      {/* 10. CTA FINAL */}
      <section className="section-animate">
        <TourBookingCTA tourImage={tour.banner_url} tourNombre={tour.nombre} />
      </section>

      {/* Botón Scroll to Top */}
      <ScrollToTop />
    </>
  );
}

// ==================== ESTILOS ====================

const loadingContainerStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "100vh",
  backgroundColor: "var(--background-page)",
};

const loadingSpinnerStyle = {
  width: "60px",
  height: "60px",
  border: "4px solid var(--border-light, #f0e6c8)",
  borderTop: "4px solid var(--primary-gold, #C1A919)",
  borderRadius: "50%",
  animation: "spin 1s linear infinite",
};

const notFoundContainerStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "100vh",
  textAlign: "center",
  padding: "20px",
  backgroundColor: "var(--background-page)",
  color: "var(--text-main)",
};

const backButtonStyle = {
  display: "inline-block",
  padding: "15px 30px",
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white",
  borderRadius: "30px",
  textDecoration: "none",
  fontWeight: "bold",
  transition: "transform 0.3s ease",
};
