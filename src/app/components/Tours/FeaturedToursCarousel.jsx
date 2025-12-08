"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./FeaturedToursCarousel.module.css";
import { fetchTours } from "@/app/services/services";

const FALLBACK_TOURS = [
  {
    id: "fallback-1",
    nombre: "Avistamiento Tropical Selva Amazónica",
    slug: "avistamiento-tropical-selva-amazonica",
    pais: "Ecuador",
    duracion: 7,
    categoria: "Foto Tour",
    precio: 150,
    foto_portada: "/fallback-selva.jpg", // crea estas imágenes en /public o cámbialas
  },
  {
    id: "fallback-2",
    nombre: "Cumbres Andinas Trekking de Altura",
    slug: "cumbres-andinas-trekking-altura",
    pais: "Perú",
    duracion: 6,
    categoria: "Wildlife",
    precio: 150,
    foto_portada: "/fallback-andes.jpg",
  },
  {
    id: "fallback-3",
    nombre: "Costas y Aves Migratorias",
    slug: "costas-aves-migratorias",
    pais: "Costa Rica",
    duracion: 7,
    categoria: "Expedición",
    precio: 150,
    foto_portada: "/fallback-costas.jpg",
  },
];

export default function FeaturedToursCarousel() {
  const [tours, setTours] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFallback, setIsFallback] = useState(false);

  useEffect(() => {
    async function loadTours() {
      try {
        const data = await fetchTours();
        const list = data?.tours || data || [];

        if (!Array.isArray(list) || list.length === 0) {
          // Backend respondió pero sin datos utilizables
          setTours(FALLBACK_TOURS);
          setIsFallback(true);
        } else {
          setTours(list);
          setIsFallback(false);
        }
      } catch (error) {
        console.error("Error cargando tours:", error);
        // Si falla el servidor, usamos tours de respaldo
        setTours(FALLBACK_TOURS);
        setIsFallback(true);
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

  if (!tours.length) {
    return (
      <section className={styles.section}>
        <p className={styles.loading}>Cargando tours destacados...</p>
      </section>
    );
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Tours Destacados</h2>
      <p className={styles.subtitle}>
        Nuestras experiencias más populares para conectar con la naturaleza
      </p>

      <div className={styles.carouselContainer}>
        {/* Flecha izquierda */}
        <button
          className={`${styles.arrow} ${styles.arrowLeft}`}
          onClick={prevSlide}
          aria-label="Anterior"
        >
          <span>←</span>
        </button>

        {/* Cards visibles */}
        <div className={styles.cardsWrapper}>
          {tours.map((tour, index) => {
            const isActive =
              index === currentIndex ||
              index === (currentIndex + 1) % tours.length ||
              index === (currentIndex + 2) % tours.length;

            if (!isActive) return null;

            return (
              <div key={tour.id || tour.slug} className={styles.card}>
                <div className={styles.imageWrapper}>
                  <img
                    src={tour.foto_portada || "/fallback-selva.jpg"}
                    alt={tour.nombre}
                  />
                  {tour.pais && (
                    <span className={styles.countryBadge}>{tour.pais}</span>
                  )}
                </div>

                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{tour.nombre}</h3>

                  <div className={styles.infoRow}>
                    {tour.pais && <span>📍 {tour.pais}</span>}
                    {tour.duracion && <span>📅 {tour.duracion} días</span>}
                    {tour.categoria && (
                      <span className={styles.tag}>{tour.categoria}</span>
                    )}
                  </div>

                  <div className={styles.priceBox}>
                    <span className={styles.price}>
                      ${tour.precio ?? 0}
                    </span>
                    <small> USD</small>
                  </div>

                  {/* Luego puedes mejorar esto si la ruta cambia */}
                  <Link
                    href={`/tours/${tour.slug || ""}`}
                    className={styles.detailsBtn}
                  >
                    Ver detalles
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Flecha derecha */}
        <button
          className={`${styles.arrow} ${styles.arrowRight}`}
          onClick={nextSlide}
          aria-label="Siguiente"
        >
          <span>→</span>
        </button>
      </div>

      {isFallback && (
        <div className={styles.maintenanceBox}>
          <h3>Estamos en mantenimiento</h3>
          <p>
            En este momento nuestros sistemas están en actualización. Te
            mostramos algunos tours de referencia mientras tanto.
          </p>
          <p>
            Para más información o reservas, por favor comunícate con nuestro
            equipo de tours a través de la sección de{" "}
            <Link href="/contacto" className={styles.contactLink}>
              contacto
            </Link>
            .
          </p>
        </div>
      )}
    </section>
  );
}
