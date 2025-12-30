"use client";
import React from "react";
import styles from "./TourIncludes.module.css";

// Iconos SVG
const IconCheck = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

const IconX = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

const IconStar = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
  </svg>
);

export default function TourIncludes({ incluye, precio }) {
  const includedItems = incluye
    ? incluye.filter(i => i.tipo === 'INCLUYE' || i.tipo === 'incluye')
    : [];
  const notIncludedItems = incluye
    ? incluye.filter(i => i.tipo === 'no_incluye' || i.tipo === 'NO_INCLUYE')
    : [];

  return (
    <section className={styles.section}>
      {/* Header de la sección */}
      <div className={styles.sectionHeader}>
        <div className={styles.badge}>
          <IconStar />
          <span>Todo incluido</span>
        </div>
        <h2 className={styles.sectionTitle}>¿Qué incluye tu aventura?</h2>
        <p className={styles.sectionSubtitle}>
          Conoce todos los servicios y beneficios que tendrás durante tu viaje
        </p>
      </div>

      {/* Grid principal */}
      <div className={styles.contentGrid}>
        {/* Card de lo que INCLUYE */}
        <div className={`${styles.card} ${styles.cardIncluye}`}>
          <div className={styles.cardHeader}>
            <div className={styles.cardIcon}>
              <IconCheck />
            </div>
            <h3 className={styles.cardTitle}>Incluye</h3>
            <span className={styles.itemCount}>{includedItems.length} servicios</span>
          </div>

          <ul className={styles.list}>
            {includedItems.length > 0 ? (
              includedItems.map(item => (
                <li key={item.id} className={styles.listItem}>
                  <span className={styles.checkIcon}>
                    <IconCheck />
                  </span>
                  <span className={styles.itemText}>{item.descripcion}</span>
                </li>
              ))
            ) : (
              <li className={styles.emptyMessage}>No hay información disponible.</li>
            )}
          </ul>
        </div>

        {/* Card de lo que NO INCLUYE */}
        <div className={`${styles.card} ${styles.cardNoIncluye}`}>
          <div className={styles.cardHeader}>
            <div className={`${styles.cardIcon} ${styles.cardIconNo}`}>
              <IconX />
            </div>
            <h3 className={styles.cardTitle}>No incluye</h3>
            <span className={styles.itemCount}>{notIncludedItems.length} items</span>
          </div>

          <ul className={styles.list}>
            {notIncludedItems.length > 0 ? (
              notIncludedItems.map(item => (
                <li key={item.id} className={`${styles.listItem} ${styles.listItemNo}`}>
                  <span className={styles.xIcon}>
                    <IconX />
                  </span>
                  <span className={styles.itemText}>{item.descripcion}</span>
                </li>
              ))
            ) : (
              <li className={styles.emptyMessage}>¡Todo está incluido!</li>
            )}
          </ul>
        </div>
      </div>

      {/* Card de precio destacado */}
      <div className={styles.priceCard}>
        <div className={styles.priceDecoration}></div>
        <div className={styles.priceContent}>
          <div className={styles.priceLabel}>Precio por persona</div>
          <div className={styles.priceAmount}>
            <span className={styles.currency}>$</span>
            <span className={styles.value}>{precio || "---"}</span>
            <span className={styles.perPerson}>USD</span>
          </div>
          <p className={styles.priceNote}>Incluye todos los servicios mencionados arriba</p>
        </div>
        <div className={styles.priceImage}>
          <img src="/fondo2.png" alt="Paisaje" />
          <div className={styles.priceImageOverlay}></div>
        </div>
      </div>
    </section>
  );
}
