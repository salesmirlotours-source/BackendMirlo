"use client";

import { useState } from "react";
import TourFilters from "@/app/components/Tours/TourFilters";
import ToursCatalog from "@/app/components/Tours/ToursCatalog";
import styles from "./tours.module.css";

export default function ToursPage() {
  const [filters, setFilters] = useState({
    query: "",
    country: "",
    duration: "",
    price: "",
    category: "",
  });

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

          <TourFilters filters={filters} setFilters={setFilters} />
          <ToursCatalog filters={filters} />
        </div>
      </section>
    </main>
  );
}