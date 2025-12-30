"use client";

import Link from "next/link";
import styles from "./HeroCarousel.module.css";

export default function HeroCarousel() {
  return (
    <section className={styles.hero}>
      {/* Video de Fondo */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className={styles.videoBackground}
      >
        <source src="/Video_Cascada.mp4" type="video/mp4" />
        Tu navegador no soporta videos HTML5.
      </video>

      {/* Capa oscura (Overlay) */}
      <div className={styles.overlay}></div>

      {/* Contenido de Texto */}
      <div className={styles.content}>
        <div className={styles.textContainer}>
          <h1 className={styles.title}>
            Descubre el mundo con la
            <span className={styles.highlight}>mirada del mirlo</span>
          </h1>
          
          <p className={styles.subtitle}>
            Experiencias de observación de aves y naturaleza que transforman tu conexión con el planeta.
          </p>
          
          <Link href="/content/tours" className={styles.ctaButton}>
            Ver tours
          </Link>
        </div>
      </div>
    </section>
  );
}