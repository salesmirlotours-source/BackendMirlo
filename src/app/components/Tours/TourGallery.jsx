"use client";
import React, { useState } from "react";
import styles from "./TourGallery.module.css";

const categoriaLabels = {
  paisajes: { label: "Paisajes", icon: "🏞️" },
  fauna: { label: "Fauna", icon: "🦜" },
  flora: { label: "Flora", icon: "🌺" },
  cultura: { label: "Cultura", icon: "🎭" },
  actividades: { label: "Actividades", icon: "🥾" },
  hospedaje: { label: "Hospedaje", icon: "🏨" },
  gastronomia: { label: "Gastronomía", icon: "🍽️" },
};

export default function TourGallery({ images, backendUrl }) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImage, setCurrentImage] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [filterCategory, setFilterCategory] = useState("all");

  // Si no hay imágenes, no mostramos nada
  if (!images || images.length === 0) return null;

  // Función para arreglar URLs
  const fixUrl = (url) => {
    if (!url) return "/placeholder.jpg";
    if (url.startsWith("http")) return url;
    const cleanPath = url.replace(/\\/g, "/");
    return `${backendUrl}${cleanPath}`;
  };

  // Obtener categorías únicas
  const categories = [...new Set(images.filter(img => img.categoria).map(img => img.categoria))];

  // Filtrar imágenes
  const filteredImages = filterCategory === "all"
    ? images
    : images.filter(img => img.categoria === filterCategory);

  // Ordenar por orden si existe
  const sortedImages = [...filteredImages].sort((a, b) => (a.orden || 0) - (b.orden || 0));

  // Abrir lightbox
  const openLightbox = (image, index) => {
    setCurrentImage(image);
    setCurrentIndex(index);
    setLightboxOpen(true);
    document.body.style.overflow = "hidden";
  };

  // Cerrar lightbox
  const closeLightbox = () => {
    setLightboxOpen(false);
    setCurrentImage(null);
    document.body.style.overflow = "auto";
  };

  // Navegar en lightbox
  const goToNext = (e) => {
    e.stopPropagation();
    const nextIndex = (currentIndex + 1) % sortedImages.length;
    setCurrentIndex(nextIndex);
    setCurrentImage(sortedImages[nextIndex]);
  };

  const goToPrev = (e) => {
    e.stopPropagation();
    const prevIndex = (currentIndex - 1 + sortedImages.length) % sortedImages.length;
    setCurrentIndex(prevIndex);
    setCurrentImage(sortedImages[prevIndex]);
  };

  // Manejar teclas
  const handleKeyDown = (e) => {
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") goToNext(e);
    if (e.key === "ArrowLeft") goToPrev(e);
  };

  return (
    <section className={styles.gallerySection}>
      <div className={styles.container}>

        {/* Header */}
        <div className={styles.header}>
          <span className={styles.headerIcon}>📸</span>
          <h2 className={styles.title}>Galería del Tour</h2>
          <p className={styles.subtitle}>
            Descubre los momentos más memorables de esta experiencia
          </p>
        </div>

        {/* Filtros por categoría */}
        {categories.length > 0 && (
          <div className={styles.filters}>
            <button
              className={`${styles.filterBtn} ${filterCategory === "all" ? styles.filterActive : ""}`}
              onClick={() => setFilterCategory("all")}
            >
              Todas ({images.length})
            </button>
            {categories.map((cat) => {
              const catInfo = categoriaLabels[cat] || { label: cat, icon: "📷" };
              const count = images.filter(img => img.categoria === cat).length;
              return (
                <button
                  key={cat}
                  className={`${styles.filterBtn} ${filterCategory === cat ? styles.filterActive : ""}`}
                  onClick={() => setFilterCategory(cat)}
                >
                  {catInfo.icon} {catInfo.label} ({count})
                </button>
              );
            })}
          </div>
        )}

        {/* Grid de Imágenes */}
        <div className={styles.grid}>
          {sortedImages.map((foto, index) => {
            const catInfo = categoriaLabels[foto.categoria] || null;
            return (
              <div
                key={foto.id}
                className={styles.imageCard}
                onClick={() => openLightbox(foto, index)}
              >
                {/* Imagen */}
                <div className={styles.imageWrapper}>
                  <img
                    src={fixUrl(foto.foto_url)}
                    alt={foto.descripcion || "Foto del tour"}
                    className={styles.image}
                  />

                  {/* Badge de categoría */}
                  {catInfo && (
                    <span className={styles.categoryBadge}>
                      {catInfo.icon} {catInfo.label}
                    </span>
                  )}

                  {/* Overlay con icono de zoom */}
                  <div className={styles.overlay}>
                    <span className={styles.zoomIcon}>🔍</span>
                  </div>
                </div>

                {/* Descripción */}
                {foto.descripcion && (
                  <div className={styles.description}>
                    <p>{foto.descripcion}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Contador de fotos */}
        <div className={styles.counter}>
          Mostrando {sortedImages.length} de {images.length} fotos
        </div>
      </div>

      {/* Lightbox */}
      {lightboxOpen && currentImage && (
        <div
          className={styles.lightbox}
          onClick={closeLightbox}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          role="dialog"
          aria-modal="true"
        >
          {/* Botón cerrar */}
          <button className={styles.closeBtn} onClick={closeLightbox}>
            ✕
          </button>

          {/* Navegación */}
          {sortedImages.length > 1 && (
            <>
              <button className={styles.navBtnPrev} onClick={goToPrev}>
                ‹
              </button>
              <button className={styles.navBtnNext} onClick={goToNext}>
                ›
              </button>
            </>
          )}

          {/* Contenido del lightbox */}
          <div className={styles.lightboxContent} onClick={(e) => e.stopPropagation()}>
            <img
              src={fixUrl(currentImage.foto_url)}
              alt={currentImage.descripcion || "Foto del tour"}
              className={styles.lightboxImage}
            />

            {/* Info de la imagen */}
            <div className={styles.lightboxInfo}>
              {currentImage.categoria && categoriaLabels[currentImage.categoria] && (
                <span className={styles.lightboxCategory}>
                  {categoriaLabels[currentImage.categoria].icon} {categoriaLabels[currentImage.categoria].label}
                </span>
              )}
              {currentImage.descripcion && (
                <p className={styles.lightboxDescription}>{currentImage.descripcion}</p>
              )}
              <span className={styles.lightboxCounter}>
                {currentIndex + 1} / {sortedImages.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
