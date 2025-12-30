"use client";
import { useState } from "react";
import styles from "./TourItinerary.module.css";

// Sub-componente para cada tarjeta de día
const ItineraryItem = ({ dia }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={styles.item}>
      {/* Botón acordeón */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={styles.itemButton}
        aria-expanded={isOpen}
      >
        <span className={styles.buttonText}>
          <span className={styles.dayNumber}>Día {dia.orden_dia}</span>
          <span className={styles.dayTitle}> – {dia.titulo_dia}</span>
        </span>

        {/* Icono Flecha */}
        <svg
          className={`${styles.arrow} ${isOpen ? styles.arrowOpen : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>

      {/* Contenido Desplegable */}
      <div
        className={`${styles.itemContent} ${
          isOpen ? styles.itemContentOpen : styles.itemContentClosed
        }`}
      >
        <p className={styles.description}>
          {dia.descripcion_dia}
        </p>
      </div>
    </div>
  );
};

export default function TourItinerary({ itinerarios }) {
  if (!itinerarios || itinerarios.length === 0) return null;

  // Dividir en 2 columnas equilibradas
  const half = Math.ceil(itinerarios.length / 2);
  const col1 = itinerarios.slice(0, half);
  const col2 = itinerarios.slice(half);

  return (
    <section className={styles.section}>
      {/* Título */}
      <h2 className={styles.title}>Itinerario</h2>

      {/* Grid de 2 Columnas */}
      <div className={styles.grid}>
        {/* Columna Izquierda */}
        <div className={styles.column}>
          {col1.map((dia) => (
            <ItineraryItem key={dia.orden_dia} dia={dia} />
          ))}
        </div>

        {/* Columna Derecha */}
        {col2.length > 0 && (
          <div className={styles.column}>
            {col2.map((dia) => (
              <ItineraryItem key={dia.orden_dia} dia={dia} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
