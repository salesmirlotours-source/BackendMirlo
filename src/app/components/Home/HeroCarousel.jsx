// src/components/Home/HeroCarousel.jsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import styles from "./HeroCarousel.module.css";

const slides = [
  {
    id: 1,
    image: "/hero1.jpg", // Cambia por tus imágenes
    title: "Descubre el mundo con la",
    highlight: "mirada del mirlo",
    subtitle: "Experiencias de observación de aves y naturaleza que transforman tu conexión con el planeta",
  },
  {
    id: 2,
    image: "/hero2.jpg",
    title: "Explora la naturaleza en",
    highlight: "su máximo esplendor",
    subtitle: "Tours guiados por expertos que te llevarán a lugares únicos e inolvidables",
  },
  {
    id: 3,
    image: "/hero3.jpg",
    title: "Vive aventuras que",
    highlight: "cambiarán tu perspectiva",
    subtitle: "Conecta con la biodiversidad y descubre especies fascinantes en cada recorrido",
  },
];

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Auto-slide cada 5 segundos
  useEffect(() => {
    const timer = setInterval(() => {
      handleNext();
    }, 5000);

    return () => clearInterval(timer);
  }, [currentSlide]);

  const handleNext = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setTimeout(() => setIsTransitioning(false), 500);
  };

  const handlePrev = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setTimeout(() => setIsTransitioning(false), 500);
  };

  const goToSlide = (index) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentSlide(index);
    setTimeout(() => setIsTransitioning(false), 500);
  };

  return (
    <section className={styles.hero}>
      {/* Slides */}
      <div className={styles.slidesContainer}>
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`${styles.slide} ${
              index === currentSlide ? styles.active : ""
            }`}
            style={{ backgroundImage: `url(${slide.image})` }}
          >
            <div className={styles.overlay}></div>
          </div>
        ))}
      </div>

      {/* Content */}
      <div className={styles.content}>
        <div className={styles.textContainer}>
          <h1 className={styles.title}>
            {slides[currentSlide].title}{" "}
            <span className={styles.highlight}>
              {slides[currentSlide].highlight}
            </span>
          </h1>
          <p className={styles.subtitle}>{slides[currentSlide].subtitle}</p>
          <Link href="/tours" className={styles.ctaButton}>
            Ver tours
          </Link>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={handlePrev}
        className={`${styles.arrow} ${styles.arrowLeft}`}
        aria-label="Anterior"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <button
        onClick={handleNext}
        className={`${styles.arrow} ${styles.arrowRight}`}
        aria-label="Siguiente"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>

      {/* Dots Navigation */}
      <div className={styles.dotsContainer}>
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`${styles.dot} ${
              index === currentSlide ? styles.dotActive : ""
            }`}
            aria-label={`Ir a slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}