"use client";

import { useEffect, useState } from "react";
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
];

export default function TravelersTestimonialsSection({ adminToken }) {
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    async function loadComentarios() {
      try {
        // usamos el servicio de comentarios (admin) con estado aprobado
        const data = await adminListComentarios("aprobado", adminToken);
        const list = data?.comentarios || data || [];

        if (!Array.isArray(list) || list.length === 0) {
          setTestimonials(FALLBACK_TESTIMONIALS);
        } else {
          setTestimonials(list);
        }
      } catch (error) {
        console.error("Error cargando comentarios:", error);
        // si falla el backend, mostramos solo los testimonios por defecto
        setTestimonials(FALLBACK_TESTIMONIALS);
      }
    }

    loadComentarios();
  }, [adminToken]);

  if (!testimonials.length) return null;

  // Mostramos solo los primeros 3 para seguir la maqueta
  const visibleTestimonials = testimonials.slice(0, 3);

  const renderStars = (rating) => {
    const count = Math.min(Math.max(Number(rating) || 5, 1), 5);
    return "★".repeat(count);
  };

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Lo que dice nuestros viajeros</h2>
      <p className={styles.subtitle}>
        Experiencias reales de quienes han viajado con nosotros
      </p>

      <div className={styles.grid}>
        {visibleTestimonials.map((item) => {
          const nombre =
            item.nombre_cliente ||
            item.nombre_usuario ||
            item.nombre ||
            "Viajero anónimo";

          return (
            <article key={item.id || nombre} className={styles.card}>
              <div className={styles.stars}>
                {renderStars(item.calificacion)}
              </div>
              <p className={styles.comment}>
                “{item.comentario || item.texto || item.review}”
              </p>
              <p className={styles.name}>{nombre}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
