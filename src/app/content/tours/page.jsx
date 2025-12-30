"use client";

import { useState, useEffect, useMemo } from "react";
import TourFilters from "@/app/components/Tours/TourFilters";
import ToursCatalog from "@/app/components/Tours/ToursCatalog";
import ScrollToTop from "@/app/components/reutilizables/ScrollToTop";
import { fetchTours } from "@/app/services/services";
import styles from "./tours.module.css";

export default function ToursPage() {
  const [filters, setFilters] = useState({
    query: "",
    country: "",
    duration: "",
    price: "",
    category: "",
  });

  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cargar tours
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

  // Extraer opciones dinámicas de países y categorías
  const filterOptions = useMemo(() => {
    const countries = [...new Set(tours.map(t => t.pais).filter(Boolean))];
    const categories = [...new Set(tours.map(t => t.categoria).filter(Boolean))];
    return { countries, categories };
  }, [tours]);

  const scrollToCatalog = () => {
    document.getElementById("tours-catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main>
      {/* HERO/PORTADA */}
      <div className={styles.heroSection}>
        <div className={styles.heroBackground} />
        <div className={styles.heroOverlay} />

        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            🌎 Aventuras en Sudamérica
          </div>

          <h1 className={styles.heroTitle}>
            Descubre Nuestros Tours
          </h1>
          
          <p className={styles.heroDescription}>
            Explora experiencias únicas de naturaleza y aventura en los destinos más 
            impresionantes. Cada viaje es una historia por contar.
          </p>

          <button onClick={scrollToCatalog} className={styles.heroButton}>
            🎒 Explorar Tours
          </button>
        </div>

        <div className={styles.scrollIndicator} onClick={scrollToCatalog}>
          <div className={styles.scrollMouse}>
            <div className={styles.scrollWheel} />
          </div>
        </div>
      </div>

      {/* CATÁLOGO */}
      <section id="tours-catalog" className={styles.catalogSection}>
        <div className={styles.catalogContainer}>
          <h2 className={styles.catalogTitle}>
            Encuentra tu próxima aventura
          </h2>

          <TourFilters
            filters={filters}
            setFilters={setFilters}
            filterOptions={filterOptions}
          />
          <ToursCatalog filters={filters} tours={tours} loading={loading} />
        </div>
      </section>

      {/* Botón Scroll to Top */}
      <ScrollToTop />
    </main>
  );
}