"use client";

import React, { useState } from 'react';
import styles from './TourPolicies.module.css';

// Iconos SVG
const IconShield = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
  </svg>
);

const IconChevronDown = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"></polyline>
  </svg>
);

const IconInfo = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="16" x2="12" y2="12"></line>
    <line x1="12" y1="8" x2="12.01" y2="8"></line>
  </svg>
);

const TourPolicies = ({ secciones }) => {
  const [openIndex, setOpenIndex] = useState(0);

  if (!secciones) return null;

  const politicas = secciones.filter(seccion =>
    seccion.tipo && seccion.tipo.includes('politicas')
  );

  if (politicas.length === 0) return null;

  const toggleAccordion = (index) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  return (
    <section className={styles.section}>
      {/* Header */}
      <div className={styles.sectionHeader}>
        <div className={styles.badge}>
          <IconShield />
          <span>Información legal</span>
        </div>
        <h2 className={styles.sectionTitle}>Políticas y cancelación</h2>
        <p className={styles.sectionSubtitle}>
          Conoce nuestras políticas para una experiencia sin contratiempos
        </p>
      </div>

      {/* Contenido */}
      <div className={styles.contentGrid}>
        {/* Acordeón de políticas */}
        <div className={styles.accordionContainer}>
          {politicas.map((pol, index) => (
            <div
              key={pol.id}
              className={`${styles.accordionItem} ${openIndex === index ? styles.active : ''}`}
            >
              <button
                className={styles.accordionHeader}
                onClick={() => toggleAccordion(index)}
                aria-expanded={openIndex === index}
              >
                <div className={styles.accordionIcon}>
                  <IconInfo />
                </div>
                <span className={styles.accordionTitle}>{pol.titulo}</span>
                <div className={`${styles.chevron} ${openIndex === index ? styles.chevronOpen : ''}`}>
                  <IconChevronDown />
                </div>
              </button>

              <div
                className={styles.accordionContent}
                style={{
                  maxHeight: openIndex === index ? '500px' : '0',
                  opacity: openIndex === index ? 1 : 0
                }}
              >
                <div className={styles.accordionBody}>
                  <p className={styles.policyText}>{pol.contenido}</p>
                </div>
              </div>
            </div>
          ))}

          {/* Nota */}
          <div className={styles.noteCard}>
            <IconInfo />
            <p className={styles.noteText}>
              Al realizar una reserva, el viajero acepta los términos y condiciones detallados anteriormente.
            </p>
          </div>
        </div>

        {/* Imagen decorativa */}
        <div className={styles.imageContainer}>
          <div className={styles.imageWrapper}>
            <img
              src="https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?auto=format&fit=crop&w=600&q=80"
              alt="Viajeros"
              className={styles.image}
            />
            <div className={styles.imageOverlay}></div>
            <div className={styles.imageContent}>
              <span className={styles.imageLabel}>Viaja seguro</span>
              <span className={styles.imageTitle}>Tu tranquilidad es nuestra prioridad</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TourPolicies;
