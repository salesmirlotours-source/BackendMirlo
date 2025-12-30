"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import styles from "./FeaturedToursCarousel.module.css";
import { fetchTours } from "@/app/services/services";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'%3E%3Crect fill='%23f0f0f0' width='600' height='400'/%3E%3Ctext fill='%23999' font-family='Arial' font-size='24' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3E🏞️ Cargando imagen...%3C/text%3E%3C/svg%3E";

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
  const [isPaused, setIsPaused] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [slideDirection, setSlideDirection] = useState("next");
  const intervalRef = useRef(null);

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

  // Auto-play cada 5 segundos
  useEffect(() => {
    if (tours.length === 0 || isPaused) return;

    intervalRef.current = setInterval(() => {
      setSlideDirection("next");
      setIsAnimating(true);
      setCurrentIndex((prev) => (prev + 1) % tours.length);
      setTimeout(() => setIsAnimating(false), 600);
    }, 5000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [tours.length, isPaused]);

  const nextSlide = useCallback(() => {
    if (isAnimating) return;
    setSlideDirection("next");
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev + 1) % tours.length);
    setTimeout(() => setIsAnimating(false), 600);
  }, [tours.length, isAnimating]);

  const prevSlide = useCallback(() => {
    if (isAnimating) return;
    setSlideDirection("prev");
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev - 1 + tours.length) % tours.length);
    setTimeout(() => setIsAnimating(false), 600);
  }, [tours.length, isAnimating]);

  const goToSlide = useCallback((index) => {
    if (isAnimating || index === currentIndex) return;
    setSlideDirection(index > currentIndex ? "next" : "prev");
    setIsAnimating(true);
    setCurrentIndex(index);
    setTimeout(() => setIsAnimating(false), 600);
  }, [currentIndex, isAnimating]);

  const getVisibleTours = () => {
    if (!tours.length) return [];
    const visible = [];
    for (let i = 0; i < 3; i++) {
        const index = (currentIndex + i) % tours.length;
        visible.push({ ...tours[index], position: i });
    }
    return visible;
  };

  const visibleTours = getVisibleTours();

  const getImageUrl = (tour) => {
    const url = tour.foto_portada || tour.banner_url;
    if (!url) return FALLBACK_IMAGE;
    if (url.startsWith("http")) return url;
    return `${API_URL}${url}`;
  };

  if (loading) {
    return (
      <section className={styles.sectionLoading}>
        <div className={styles.loadingSpinner}></div>
        <p>Cargando experiencias...</p>
      </section>
    );
  }

  return (
    <section
      className={styles.section}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className={styles.header}>
        <h2 className={styles.title}>Tours Destacados</h2>
        <div className={styles.separator}></div>
        <p className={styles.subtitle}>
          Nuestras experiencias más populares para conectar con la naturaleza
        </p>
      </div>

      <div className={styles.carouselContainer}>
        {/* Flecha Izquierda */}
        <button
          className={`${styles.arrow} ${styles.arrowLeft}`}
          onClick={prevSlide}
          aria-label="Anterior"
          disabled={isAnimating}
        >
           &#10094;
        </button>

        {/* Cards Wrapper */}
        <div className={`${styles.cardsWrapper} ${isAnimating ? styles.animating : ""}`}>
          {visibleTours.map((tour, idx) => (
            <div
              key={`${tour.id}-${currentIndex}-${idx}`}
              className={`${styles.card} ${styles.cardAnimated}`}
              style={{
                animationDelay: `${idx * 0.1}s`,
                "--card-index": idx
              }}
            >

              <div className={styles.imageWrapper}>
                <img
                  src={getImageUrl(tour)}
                  alt={tour.nombre}
                  className={styles.cardImage}
                  onError={(e) => {
                    if (e.target.src !== FALLBACK_IMAGE) {
                      e.target.src = FALLBACK_IMAGE;
                    }
                  }}
                />
                <div className={styles.imageOverlay}></div>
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

                <Link href={`/content/tours/${tour.slug}`} className={styles.detailsBtn}>
                  Ver itinerario
                </Link>
              </div>

            </div>
          ))}
        </div>

        {/* Flecha Derecha */}
        <button
          className={`${styles.arrow} ${styles.arrowRight}`}
          onClick={nextSlide}
          aria-label="Siguiente"
          disabled={isAnimating}
        >
          &#10095;
        </button>
      </div>

      {/* Indicadores de navegación (dots) */}
      {tours.length > 3 && (
        <div className={styles.dotsContainer}>
          {tours.map((_, index) => (
            <button
              key={index}
              className={`${styles.dot} ${index === currentIndex ? styles.dotActive : ""}`}
              onClick={() => goToSlide(index)}
              aria-label={`Ir al tour ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Barra de progreso del auto-play */}
      <div className={styles.progressContainer}>
        <div
          className={`${styles.progressBar} ${isPaused ? styles.progressPaused : ""}`}
          key={currentIndex}
        ></div>
      </div>

      {isFallback && (
        <div className={styles.maintenanceMsg}>
          <p>* Mostrando tours de ejemplo</p>
        </div>
      )}
    </section>
  );
}