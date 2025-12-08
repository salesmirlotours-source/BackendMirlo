"use client";

import styles from "./PageHero.module.css";

export default function PageHero({
  title,
  subtitle,
  image = "/carrusel1.png",
  height = "420px",
  align = "center",
  overlay = "rgba(0,0,0,0.4)",
}) {
  return (
    <section
      className={styles.hero}
      style={{
        height,
        "--hero-bg": `url(${image})`,
        "--overlay": overlay,
        "--align": align,
      }}
    >
      <div className={styles.overlay}></div>

      <div className={styles.content}>
        <h1 className={styles.title}>{title}</h1>

        {subtitle && (
          <p className={styles.subtitle}>{subtitle}</p>
        )}
      </div>
    </section>
  );
}
