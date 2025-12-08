"use client";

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
  return (
    <section className={styles.section}>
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
