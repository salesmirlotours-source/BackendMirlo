"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./WhyChooseUsSection.module.css";

const FEATURES = [
  {
    icon: "👥",
    title: "Grupos Pequeños",
    text: "Máximo 8 personas por tour, para una experiencia personalizada y de calidad.",
  },
  {
    icon: "🧭",
    title: "Guías Especializados",
    text: "Ornitólogos y naturalistas con años de experiencia en cada región.",
  },
  {
    icon: "🛡️",
    title: "Turismo Responsable",
    text: "Comprometidos con la conservación y el desarrollo sostenible local.",
  },
  {
    icon: "💛",
    title: "Experiencias Únicas",
    text: "Acceso a reservas privadas y lugares poco conocidos fuera de las rutas turísticas.",
  },
];

export default function WhyChooseUsSection() {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        // Si la sección es visible, activamos el estado
        if (entry.isIntersecting) {
          setIsVisible(true);
          // Opcional: desconectar para que no se anime de nuevo al subir y bajar
          // observer.disconnect(); 
        }
      },
      {
        threshold: 0.2, // Se activa cuando el 20% del componente es visible
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  return (
    <section 
      ref={sectionRef} 
      /* Si isVisible es true, agregamos la clase styles.visible */
      className={`${styles.section} ${isVisible ? styles.visible : ''}`}
    >
      <h2 className={styles.title}>¿Por qué Elegirnos?</h2>
      <p className={styles.subtitle}>
        Nuestro compromiso con experiencias de calidad y conservación
      </p>

      <div className={styles.grid}>
        {FEATURES.map((item, idx) => (
          <div key={item.title} className={styles.card}>
            <div className={styles.iconCircle}>{item.icon}</div>
            <h3 className={styles.cardTitle}>{item.title}</h3>
            <p className={styles.cardText}>{item.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}