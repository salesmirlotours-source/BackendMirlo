"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import styles from "./ToursCatalog.module.css";
import { fetchTours } from "@/app/services/services";

const FALLBACK_TOURS = [
  // ... tus datos de fallback (igual que antes) ...
  {
    id: "fallback-1",
    nombre: "Ecuador Photo Tour",
    slug: "ecuador-photo-tour",
    pais: "Ecuador",
    duracion: 7,
    categoria: "Foto Tour",
    precio: 150,
    foto_portada: "/fallback-selva.jpg",
  },
  {
    id: "fallback-2",
    nombre: "Cumbres Andinas Trekking",
    slug: "cumbres-andinas",
    pais: "Perú",
    duracion: 7,
    categoria: "Wildlife",
    precio: 150,
    foto_portada: "/fallback-andes.jpg",
  },
  {
    id: "fallback-3",
    nombre: "Costas y Aves Migratorias",
    slug: "costas-aves",
    pais: "Costa Rica",
    duracion: 7,
    categoria: "Expedición",
    precio: 150,
    foto_portada: "/fallback-costas.jpg",
  },
];

// AHORA RECIBE 'filters' DESDE EL PADRE
export default function ToursCatalog({ filters }) {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTours() {
      try {
        const data = await fetchTours();
        const list = data?.tours || data || [];
        setTours((!Array.isArray(list) || list.length === 0) ? FALLBACK_TOURS : list);
      } catch (error) {
        console.error("Error cargando tours:", error);
        setTours(FALLBACK_TOURS);
      } finally {
        setLoading(false);
      }
    }
    loadTours();
  }, []);

  // FILTRADO (Usa la prop 'filters' que viene del padre)
  const filteredTours = useMemo(() => {
    if (!filters) return tours; // Protección por si filters no llega

    return tours.filter((tour) => {
      const matchesQuery = tour.nombre
        ? tour.nombre.toLowerCase().includes((filters.query || "").toLowerCase())
        : false;
      const matchesCountry = filters.country ? tour.pais === filters.country : true;
      const matchesCategory = filters.category ? tour.categoria === filters.category : true;
      const matchesDuration = filters.duration ? tour.duracion >= parseInt(filters.duration) : true;
      const matchesPrice = filters.price ? tour.precio <= parseInt(filters.price) : true;

      return matchesQuery && matchesCountry && matchesCategory && matchesDuration && matchesPrice;
    });
  }, [tours, filters]);

  if (loading) return <div className={styles.loading}>Cargando tours...</div>;

  return (
    <div className={styles.gridContainer}>
      {/* YA NO RENDERIZAMOS <TourFilters /> AQUÍ DENTRO */}
      
      {filteredTours.length > 0 ? (
        filteredTours.map((tour) => (
          <div key={tour.id || tour.slug} className={styles.card}>
            <div className={styles.imageWrapper}>
              <img src={tour.foto_portada || "/fallback-selva.jpg"} alt={tour.nombre} />
              {tour.pais && <span className={styles.countryBadge}>📍 {tour.pais}</span>}
            </div>
            <div className={styles.cardBody}>
              <h3 className={styles.cardTitle}>{tour.nombre}</h3>
              <div className={styles.metaRow}>
                <span>📅 {tour.duracion} días</span>
                {tour.categoria && (
                  <span className={`${styles.tag} ${styles[tour.categoria.replace(/\s/g, '')] || ''}`}>
                    {tour.categoria}
                  </span>
                )}
              </div>
              <div className={styles.priceRow}>
                <span className={styles.priceLabel}>Desde</span>
                <span className={styles.priceNumber}>${tour.precio}</span>
                <span className={styles.currency}>USD</span>
              </div>
              <Link href={`/content/tours/${tour.slug}`} className={styles.detailsBtn}>
                Ver detalles
              </Link>
            </div>
          </div>
        ))
      ) : (
        <div className={styles.noResults}>
          <p>No se encontraron tours con esos criterios.</p>
        </div>
      )}
    </div>
  );
}