"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import styles from "./TravelersTestimonialsSection.module.css";
import { adminListComentarios } from "@/app/services/services";

const FALLBACK_TESTIMONIALS = [
  {
    id: "fallback-1",
    nombre: "María Gonzáles",
    comentario:
      "Una experiencia increíble. Los guías son expertos y amables, además el enfoque de conservación hace la diferencia.",
    calificacion: 5,
  },
  {
    id: "fallback-2",
    nombre: "Carlos Herrera",
    comentario:
      "Los paisajes, la organización y la calidad del acompañamiento superaron mis expectativas. Volvería sin dudar.",
    calificacion: 5,
  },
  {
    id: "fallback-3",
    nombre: "Ana Lucía Pérez",
    comentario:
      "Se nota el compromiso con la naturaleza y las comunidades locales. Me sentí cuidada y conectada con el entorno.",
    calificacion: 5,
  },
  {
    id: "fallback-4",
    nombre: "Roberto Mendoza",
    comentario:
      "La mejor decisión de viaje que he tomado. Cada detalle fue cuidado y las fotografías que logré son espectaculares.",
    calificacion: 5,
  },
  {
    id: "fallback-5",
    nombre: "Laura Sánchez",
    comentario:
      "Un viaje transformador. La conexión con la naturaleza y la calidad humana del equipo hacen de Mirlo Tours algo único.",
    calificacion: 5,
  },
];

export default function TravelersTestimonialsSection({ adminToken }) {
  const [testimonials, setTestimonials] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    async function loadComentarios() {
      try {
        const data = await adminListComentarios("aprobado", adminToken);
        const list = data?.comentarios || data || [];

        if (!Array.isArray(list) || list.length === 0) {
          setTestimonials(FALLBACK_TESTIMONIALS);
        } else {
          setTestimonials(list);
        }
      } catch (error) {
        console.error("Error cargando comentarios:", error);
        setTestimonials(FALLBACK_TESTIMONIALS);
      }
    }

    loadComentarios();
  }, [adminToken]);

  // Auto-play cada 6 segundos
  useEffect(() => {
    if (testimonials.length <= 3 || isPaused) return;

    intervalRef.current = setInterval(() => {
      setIsAnimating(true);
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
      setTimeout(() => setIsAnimating(false), 700);
    }, 6000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [testimonials.length, isPaused]);

  const goToSlide = useCallback((index) => {
    if (isAnimating || index === currentIndex) return;
    setIsAnimating(true);
    setCurrentIndex(index);
    setTimeout(() => setIsAnimating(false), 700);
  }, [currentIndex, isAnimating]);

  const nextSlide = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    setTimeout(() => setIsAnimating(false), 700);
  }, [testimonials.length, isAnimating]);

  const prevSlide = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    setTimeout(() => setIsAnimating(false), 700);
  }, [testimonials.length, isAnimating]);

  if (!testimonials.length) return null;

  // Obtener testimonios visibles (3 a la vez)
  const getVisibleTestimonials = () => {
    const visible = [];
    for (let i = 0; i < 3; i++) {
      const index = (currentIndex + i) % testimonials.length;
      visible.push({ ...testimonials[index], position: i });
    }
    return visible;
  };

  const visibleTestimonials = getVisibleTestimonials();

  const renderStars = (rating) => {
    const count = Math.min(Math.max(Number(rating) || 5, 1), 5);
    return "★".repeat(count);
  };

  return (
    <section
      className={styles.section}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className={styles.headerSection}>
        <span className={styles.tagline}>Testimonios</span>
        <h2 className={styles.title}>Lo que dicen nuestros viajeros</h2>
        <p className={styles.subtitle}>
          Experiencias reales de quienes han viajado con nosotros
        </p>
      </div>

      <div className={styles.carouselWrapper}>
        {/* Flechas de navegación */}
        {testimonials.length > 3 && (
          <button
            className={`${styles.navArrow} ${styles.navArrowLeft}`}
            onClick={prevSlide}
            aria-label="Anterior"
            disabled={isAnimating}
          >
            &#10094;
          </button>
        )}

        <div className={`${styles.grid} ${isAnimating ? styles.animating : ""}`}>
          {visibleTestimonials.map((item, idx) => {
            const nombre =
              item.nombre_cliente ||
              item.nombre_usuario ||
              item.nombre ||
              "Viajero anónimo";

            return (
              <article
                key={`${item.id}-${currentIndex}-${idx}`}
                className={`${styles.card} ${styles.cardAnimated}`}
                style={{
                  animationDelay: `${idx * 0.15}s`,
                  "--card-index": idx
                }}
              >
                <div className={styles.quoteIcon}>"</div>
                <div className={styles.stars}>
                  {renderStars(item.calificacion)}
                </div>
                <p className={styles.comment}>
                  {item.comentario || item.texto || item.review}
                </p>
                <div className={styles.authorSection}>
                  <div className={styles.authorAvatar}>
                    {nombre.charAt(0).toUpperCase()}
                  </div>
                  <p className={styles.name}>{nombre}</p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Flechas de navegación */}
        {testimonials.length > 3 && (
          <button
            className={`${styles.navArrow} ${styles.navArrowRight}`}
            onClick={nextSlide}
            aria-label="Siguiente"
            disabled={isAnimating}
          >
            &#10095;
          </button>
        )}
      </div>

      {/* Indicadores (dots) */}
      {testimonials.length > 3 && (
        <div className={styles.dotsContainer}>
          {testimonials.map((_, index) => (
            <button
              key={index}
              className={`${styles.dot} ${index === currentIndex ? styles.dotActive : ""}`}
              onClick={() => goToSlide(index)}
              aria-label={`Ir al testimonio ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Barra de progreso */}
      {testimonials.length > 3 && (
        <div className={styles.progressContainer}>
          <div
            className={`${styles.progressBar} ${isPaused ? styles.progressPaused : ""}`}
            key={currentIndex}
          ></div>
        </div>
      )}
    </section>
  );
}
