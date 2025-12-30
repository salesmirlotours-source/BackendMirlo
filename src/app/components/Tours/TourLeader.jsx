"use client";

import React from 'react';
import styles from './TourLeader.module.css';

// Iconos SVG
const IconStar = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
  </svg>
);

const IconGlobe = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="2" y1="12" x2="22" y2="12"></line>
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
  </svg>
);

const IconMapPin = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

const IconAward = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="7"></circle>
    <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
  </svg>
);

const TourLeader = ({ guia }) => {
  if (!guia) return null;

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const fotoBase = guia.foto || "";
  let imageUrl = "/placeholder-guide.jpg";

  if (fotoBase) {
    if (fotoBase.startsWith('http')) {
      imageUrl = fotoBase;
    } else {
      imageUrl = `${API_URL}${fotoBase}`;
    }
  }

  return (
    <section className={styles.section}>
      {/* Header */}
      <div className={styles.sectionHeader}>
        <div className={styles.badge}>
          <IconAward />
          <span>Guía experto</span>
        </div>
        <h2 className={styles.sectionTitle}>Conoce a tu guía</h2>
        <p className={styles.sectionSubtitle}>
          Un profesional apasionado te acompañará en esta aventura
        </p>
      </div>

      {/* Card principal */}
      <div className={styles.card}>
        <div className={styles.cardContent}>
          {/* Imagen del guía */}
          <div className={styles.imageContainer}>
            <div className={styles.imageWrapper}>
              <img
                src={imageUrl}
                alt={`Foto de ${guia.nombre}`}
                className={styles.image}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://via.placeholder.com/400x450?text=Guía";
                }}
              />
              <div className={styles.imageOverlay}></div>
            </div>
            <div className={styles.nameBadge}>
              <span className={styles.guideName}>{guia.nombre}</span>
              <span className={styles.guideRole}>Tour Leader</span>
            </div>
          </div>

          {/* Info del guía */}
          <div className={styles.infoContainer}>
            {/* Bio */}
            <div className={styles.bioSection}>
              <p className={styles.bio}>
                {guia.bio || "Información del guía no disponible."}
              </p>
            </div>

            {/* Stats */}
            <div className={styles.statsGrid}>
              {guia.especialidad && (
                <div className={styles.statItem}>
                  <div className={styles.statIcon}>
                    <IconStar />
                  </div>
                  <div className={styles.statContent}>
                    <span className={styles.statLabel}>Especialidad</span>
                    <span className={styles.statValue}>{guia.especialidad}</span>
                  </div>
                </div>
              )}

              {guia.idiomas && (
                <div className={styles.statItem}>
                  <div className={styles.statIcon}>
                    <IconGlobe />
                  </div>
                  <div className={styles.statContent}>
                    <span className={styles.statLabel}>Idiomas</span>
                    <span className={styles.statValue}>{guia.idiomas}</span>
                  </div>
                </div>
              )}

              {guia.pais_base && (
                <div className={styles.statItem}>
                  <div className={styles.statIcon}>
                    <IconMapPin />
                  </div>
                  <div className={styles.statContent}>
                    <span className={styles.statLabel}>Base</span>
                    <span className={styles.statValue}>{guia.pais_base}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TourLeader;
