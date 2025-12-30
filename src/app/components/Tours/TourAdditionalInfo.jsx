"use client";
import React from "react";
import styles from "./TourAdditionalInfo.module.css";

// Iconos SVG mejorados
const IconConsejos = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="12" y1="16" x2="12" y2="12"></line>
    <line x1="12" y1="8" x2="12.01" y2="8"></line>
  </svg>
);

const IconQueLlevar = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
    <line x1="3" y1="6" x2="21" y2="6"></line>
    <path d="M16 10a4 4 0 0 1-8 0"></path>
  </svg>
);

const IconVestimenta = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"></path>
  </svg>
);

const IconClima = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 18a5 5 0 0 0-10 0"></path>
    <line x1="12" y1="9" x2="12" y2="2"></line>
    <line x1="4.22" y1="10.22" x2="5.64" y2="11.64"></line>
    <line x1="1" y1="18" x2="3" y2="18"></line>
    <line x1="21" y1="18" x2="23" y2="18"></line>
    <line x1="18.36" y1="11.64" x2="19.78" y2="10.22"></line>
    <line x1="23" y1="22" x2="1" y2="22"></line>
    <polyline points="16 5 12 9 8 5"></polyline>
  </svg>
);

const IconDefault = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
  </svg>
);

const IconCheck = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

export default function TourAdditionalInfo({ secciones }) {
  const infoSections = secciones
    ? secciones.filter(s => s.tipo && !s.tipo.includes('politica'))
    : [];

  if (infoSections.length === 0) return null;

  const getIcon = (titulo) => {
    const t = titulo.toLowerCase();
    if (t.includes("consejo") || t.includes("tips") || t.includes("general")) return <IconConsejos />;
    if (t.includes("llevar") || t.includes("equipo") || t.includes("mochila")) return <IconQueLlevar />;
    if (t.includes("vestimenta") || t.includes("ropa") || t.includes("calzado")) return <IconVestimenta />;
    if (t.includes("clima") || t.includes("tiempo") || t.includes("temperatura")) return <IconClima />;
    return <IconDefault />;
  };

  const getGridClass = () => {
    const count = infoSections.length;
    if (count === 1) return styles.grid1;
    if (count === 2) return styles.grid2;
    if (count === 3) return styles.grid3;
    if (count >= 4) return styles.grid4;
    return "";
  };

  return (
    <section className={styles.section}>
      {/* Header de la sección */}
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Información importante</h2>
        <p className={styles.sectionSubtitle}>
          Todo lo que necesitas saber antes de tu aventura
        </p>
      </div>

      {/* Grid de cards */}
      <div className={`${styles.grid} ${getGridClass()}`}>
        {infoSections.map((sec) => {
          let listaItems = [];
          if (sec.contenido) {
            listaItems = sec.contenido.split(/\r\n|\n|•/).filter(item => item.trim().length > 0);
            if (listaItems.length === 1 && listaItems[0].length > 50) {
              listaItems = sec.contenido.split('.').filter(item => item.trim().length > 0);
            }
          }

          return (
            <div key={sec.id} className={styles.card}>
              {/* Header del card */}
              <div className={styles.cardHeader}>
                <div className={styles.iconCircle}>
                  {getIcon(sec.titulo)}
                </div>
                <h3 className={styles.cardTitle}>{sec.titulo}</h3>
              </div>

              {/* Lista de items */}
              <ul className={styles.list}>
                {listaItems.map((texto, i) => (
                  <li key={i} className={styles.listItem}>
                    <span className={styles.checkIcon}>
                      <IconCheck />
                    </span>
                    <span className={styles.itemText}>{texto.trim()}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
