"use client";
import styles from "./TourComments.module.css";

export default function TourComments({ comentarios = [] }) {
  // Calcular promedio de calificaciones
  const promedio = comentarios.length > 0
    ? comentarios.reduce((acc, c) => acc + c.calificacion, 0) / comentarios.length
    : 0;

  const renderStars = (rating) => {
    return [1, 2, 3, 4, 5].map((star) => (
      <span
        key={star}
        className={`${styles.star} ${star <= rating ? styles.starFilled : ""}`}
      >
        ★
      </span>
    ));
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Si no hay comentarios aprobados, no mostrar la sección
  if (!comentarios || comentarios.length === 0) {
    return null;
  }

  return (
    <section className={styles.commentsSection}>
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <span className={styles.headerIcon}>💬</span>
          <h2 className={styles.title}>Reseñas de Viajeros</h2>
          <div className={styles.ratingSummary}>
            <span className={styles.ratingNumber}>{promedio.toFixed(1)}</span>
            <div className={styles.stars}>{renderStars(Math.round(promedio))}</div>
            <span className={styles.totalReviews}>
              ({comentarios.length} {comentarios.length === 1 ? "reseña" : "reseñas"})
            </span>
          </div>
        </div>

        {/* Lista de comentarios */}
        <div className={styles.commentsList}>
          {comentarios.map((comentario) => (
            <div key={comentario.id} className={styles.commentCard}>
              <div className={styles.commentHeader}>
                <div className={styles.userInfo}>
                  <div className={styles.userAvatar}>
                    {comentario.usuario?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <span className={styles.userName}>{comentario.usuario}</span>
                </div>
                <div className={styles.stars}>{renderStars(comentario.calificacion)}</div>
              </div>
              <p className={styles.commentText}>{comentario.comentario}</p>
              <span className={styles.commentDate}>{formatDate(comentario.created_at)}</span>
            </div>
          ))}
        </div>

        {/* Nota informativa */}
        <div className={styles.infoNote}>
          <span className={styles.infoIcon}>ℹ️</span>
          <p>Las reseñas solo pueden ser escritas por viajeros que completaron este tour.</p>
        </div>
      </div>
    </section>
  );
}
