"use client"; // Obligatorio para usar useState

import { useState } from "react"; // <--- ESTO ES LO QUE FALTABA
import TourFilters from "@/app/components/Tours/TourFilters";
import ToursCatalog from "@/app/components/Tours/ToursCatalog";
// Asegúrate de que la ruta al CSS sea correcta según donde guardaste el archivo
import styles from "@/app/components/Tours/ToursCatalog.module.css"; 

export default function ToursPage() {
  // Ahora sí funcionará el estado
  const [filters, setFilters] = useState({
    query: "",
    country: "",
    duration: "",
    price: "",
    category: "",
  });

  return (
    <main className={styles.section}>
      <h1 className={styles.mainTitle}>Nuestros Tours</h1>

      {/* 1. Componente de Filtros (Controla el estado) */}
      <TourFilters filters={filters} setFilters={setFilters} />

      {/* 2. Componente de Catálogo (Recibe el estado y muestra resultados) */}
      <ToursCatalog filters={filters} />
    </main>
  );
}