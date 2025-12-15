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
import TourAdditionalInfo from "@/app/components/Tours/TourAdditionalInfo"; // <--- NUEVO COMPONENTE
import TourLeader from "@/app/components/Tours/TourLeader";
import TourPolicies from "@/app/components/Tours/TourPolicies";
import TourContact from "@/app/components/Tours/TourContact";
import TourBookingCTA from "@/app/components/Tours/TourBookingCTA";

const BACKEND_URL = "http://localhost:5000"; 

export default function TourDetailPage() {
  const params = useParams();
  const slug = params?.slug;

  const [tour, setTour] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    async function loadData() {
      try {
        setLoading(true);
        const data = await fetchTourBySlug(slug);
        setTour(data.tour || data);
      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [slug]);

  if (loading) return <div style={{ padding: "50px", textAlign: "center" }}>Cargando detalles...</div>;
  if (!tour) return <div style={{ padding: "50px", textAlign: "center" }}>Tour no encontrado :(</div>;

  return (
    <>
      <style jsx global>{`
        body {
          background-color: #ffffff !important;
          margin: 0; 
          padding: 0;
        }
      `}</style>

      {/* 1. PORTADA */}
      <TourHero tour={tour} />

      {/* 2. DESCRIPCIÓN */}
      <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "60px 20px", fontFamily: "'Helvetica Neue', sans-serif" }}>
        <TourOverview tour={tour} />
      </div>

      {/* 3. ITINERARIO */}
      <TourItinerary itinerarios={tour.itinerarios} />

      {/* 4. GALERÍA */}
      <TourGallery images={tour.galeria} backendUrl={BACKEND_URL} />

      {/* 5. INCLUYE / PRECIO */}
      <TourIncludes 
        incluye={tour.incluye} 
        precio={tour.precio_pp || tour.precio} 
      />

      {/* 6. INFORMACIÓN ADICIONAL (CONSEJOS, CLIMA, ETC.) */}
      <TourAdditionalInfo secciones={tour.secciones} />

      {/* 7. gUIAS */}
      <TourLeader guia={tour.guia_principal} />

      <TourPolicies secciones={tour.secciones} />
      <TourContact slug={tour.slug} />
        <TourBookingCTA tourImage={tour.banner_url} />
     
    </>
  );
}