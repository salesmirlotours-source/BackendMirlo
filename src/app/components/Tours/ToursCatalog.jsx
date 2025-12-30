"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { fetchTours } from "@/app/services/services";
import styles from "./tours.module.css"; // Ajusta la ruta según tu estructura

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect fill='%23f0f0f0' width='400' height='300'/%3E%3Ctext fill='%23999' font-family='Arial' font-size='18' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3E🏞️ Sin imagen%3C/text%3E%3C/svg%3E";

export default function ToursCatalog({ filters }) {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTours() {
      try {
        const data = await fetchTours();
        const list = data?.tours || data || [];
        setTours(Array.isArray(list) ? list : []);
      } catch (error) {
        console.error("Error cargando tours:", error);
        setTours([]);
      } finally {
        setLoading(false);
      }
    }
    loadTours();
  }, []);

  const filteredTours = useMemo(() => {
    if (!filters) return tours;

    return tours.filter((tour) => {
      const nombre = tour.nombre || "";
      const matchesQuery = nombre.toLowerCase().includes((filters.query || "").toLowerCase());
      const matchesCountry = filters.country ? tour.pais === filters.country : true;
      const matchesCategory = filters.category ? tour.categoria === filters.category : true;
      const duracion = tour.duracion_dias || 0;
      const matchesDuration = filters.duration ? duracion >= parseInt(filters.duration) : true;
      const precio = tour.precio_pp || 0;
      const matchesPrice = filters.price ? precio <= parseInt(filters.price) : true;

      return matchesQuery && matchesCountry && matchesCategory && matchesDuration && matchesPrice;
    });
  }, [tours, filters]);

  const getImageUrl = (tour) => {
    const imageUrl = tour.foto_portada || tour.banner_url;
    if (!imageUrl) return FALLBACK_IMAGE;
    if (imageUrl.startsWith('http')) return imageUrl;
    return `${API_URL}${imageUrl}`;
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingIcon}>⏳</div>
        <span suppressHydrationWarning>Cargando tours...</span>
      </div>
    );
  }

  return (
    <div className={styles.toursGrid}>
      {filteredTours.length > 0 ? (
        filteredTours.map((tour) => (
          <div key={tour.id || tour.slug} className={styles.tourCard}>
            {/* Imagen */}
            <div className={styles.tourImageWrapper}>
              <img 
                src={getImageUrl(tour)} 
                alt={tour.nombre}
                className={styles.tourImage}
                onError={(e) => {
                  if (e.target.src !== FALLBACK_IMAGE) {
                    e.target.src = FALLBACK_IMAGE;
                  }
                }}
              />
              {tour.pais && (
                <span className={styles.countryBadge} suppressHydrationWarning>
                  📍 {tour.pais}
                </span>
              )}
            </div>
            
            {/* Contenido */}
            <div className={styles.tourCardBody}>
              <div>
                <h3 className={styles.tourTitle} suppressHydrationWarning>
                  {tour.nombre}
                </h3>
                
                <div className={styles.tourMeta} suppressHydrationWarning>
                  <span>📅 {tour.duracion_dias} días</span>
                  {tour.nivel_actividad && (
                    <span className={styles.activityLevel}>
                      {tour.nivel_actividad}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <div className={styles.priceContainer} suppressHydrationWarning>
                  <span className={styles.priceLabel}>Desde</span>
                  <span className={styles.priceAmount}>
                    ${tour.precio_pp || 0}
                  </span>
                  <span className={styles.priceCurrency}>USD</span>
                </div>

                <Link 
                  href={`/content/tours/${tour.slug}`}
                  className={styles.detailsButton}
                  suppressHydrationWarning
                >
                  Ver detalles →
                </Link>
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className={styles.noResults}>
          <div className={styles.noResultsIcon}>🔍</div>
          <p className={styles.noResultsText} suppressHydrationWarning>
            No se encontraron tours con esos criterios.
          </p>
          <p className={styles.noResultsHint} suppressHydrationWarning>
            Intenta ajustar los filtros
          </p>
        </div>
      )}
    </div>
  );
}