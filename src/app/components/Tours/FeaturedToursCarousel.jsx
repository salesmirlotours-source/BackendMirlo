"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./FeaturedToursCarousel.module.css";
import { fetchTours } from "@/app/services/services"; 

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const FALLBACK_TOURS = [
  {
    id: "fb-1",
    nombre: "Avistamiento en Selva Amazónica",
    slug: "selva-amazonica",
    pais: "Ecuador",
    duracion_dias: 5,
    nivel_actividad: "moderada",
    precio_pp: 850,
    banner_url: "https://images.unsplash.com/photo-1550147760-44c9966d6bc7?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "fb-2",
    nombre: "Cumbres Andinas: Trekking",
    slug: "cumbres-andinas",
    pais: "Perú",
    duracion_dias: 7,
    nivel_actividad: "alta",
    precio_pp: 1200,
    banner_url: "https://images.unsplash.com/photo-1518182170546-0766ce6fec56?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "fb-3",
    nombre: "Costas y Aves Migratorias",
    slug: "costas-aves",
    pais: "Costa Rica",
    duracion_dias: 6,
    nivel_actividad: "baja",
    precio_pp: 950,
    banner_url: "https://images.unsplash.com/photo-1589556264800-08ae9e129a8c?auto=format&fit=crop&w=800&q=80",
  },
];

export default function FeaturedToursCarousel() {
  const [tours, setTours] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFallback, setIsFallback] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTours() {
      try {
        const data = await fetchTours();
        const list = data.tours || data || [];

        if (Array.isArray(list) && list.length > 0) {
          setTours(list);
          setIsFallback(false);
        } else {
          throw new Error("Lista vacía");
        }
      } catch (error) {
        console.error("Usando fallback tours:", error);
        setTours(FALLBACK_TOURS);
        setIsFallback(true);
      } finally {
        setLoading(false);
      }
    }
    loadTours();
  }, []);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % tours.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + tours.length) % tours.length);
  };

  const getVisibleTours = () => {
    if (!tours.length) return [];
    const visible = [];
    for (let i = 0; i < 3; i++) {
        const index = (currentIndex + i) % tours.length;
        visible.push(tours[index]);
    }
    return visible;
  };

  const visibleTours = getVisibleTours();

  const getImageUrl = (url) => {
    if (!url) return "https://via.placeholder.com/600x400?text=No+Image";
    if (url.startsWith("http")) return url;
    return `${API_URL}${url}`;
  };

  if (loading) {
    return <section className={styles.sectionLoading}><div>Cargando experiencias...</div></section>;
  }

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>Tours Destacados</h2>
        <div className={styles.separator}></div>
        <p className={styles.subtitle}>
          Nuestras experiencias más populares para conectar con la naturaleza
        </p>
      </div>

      <div className={styles.carouselContainer}>
        {/* Flecha Izquierda */}
        <button className={`${styles.arrow} ${styles.arrowLeft}`} onClick={prevSlide} aria-label="Anterior">
           &#10094;
        </button>

        {/* Cards Wrapper */}
        <div className={styles.cardsWrapper}>
          {visibleTours.map((tour, idx) => (
            <div key={`${tour.id}-${idx}`} className={styles.card}>
              
              <div className={styles.imageWrapper}>
                <img
                  src={getImageUrl(tour.banner_url || tour.foto_portada)}
                  alt={tour.nombre}
                  className={styles.cardImage}
                />
                <div className={styles.badges}>
                    {tour.pais && <span className={styles.countryBadge}>{tour.pais}</span>}
                    {tour.nivel_actividad && (
                        <span className={`${styles.activityBadge} ${styles[tour.nivel_actividad]}`}>
                            {tour.nivel_actividad}
                        </span>
                    )}
                </div>
              </div>

              <div className={styles.cardBody}>
                <h3 className={styles.cardTitle}>{tour.nombre}</h3>
                
                <div className={styles.metaInfo}>
                    <span>⏱ {tour.duracion_dias || tour.duracion} días</span>
                    <span className={styles.priceHighlight}>
                        ${tour.precio_pp || tour.precio} <small>USD</small>
                    </span>
                </div>

                <Link href={`/tours/${tour.slug}`} className={styles.detailsBtn}>
                  Ver itinerario
                </Link>
              </div>

            </div>
          ))}
        </div>

        {/* Flecha Derecha */}
        <button className={`${styles.arrow} ${styles.arrowRight}`} onClick={nextSlide} aria-label="Siguiente">
          &#10095;
        </button>
      </div>

      {isFallback && (
        <div className={styles.maintenanceMsg}>
          <p>* Mostrando tours de ejemplo</p>
        </div>
      )}
    </section>
  );
}