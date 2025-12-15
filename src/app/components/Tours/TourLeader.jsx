"use client"; 

import React from 'react';
import styles from './TourLeader.module.css';

const TourLeader = ({ guia }) => {
  // 1. Si el backend manda null, nos ocultamos
  if (!guia) return null;

  // 2. OBTENER LA URL BASE DE LAS VARIABLES DE ENTORNO
  // Si no existe la variable, usa localhost como respaldo
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  // 3. LÓGICA DE LA FOTO
  const fotoBase = guia.foto || ""; 
  let imageUrl = "https://via.placeholder.com/400x450?text=Sin+Foto"; // Imagen por defecto

  if (fotoBase) {
    // Si la foto ya viene con "http" (es externa), la usamos tal cual
    if (fotoBase.startsWith('http')) {
      imageUrl = fotoBase;
    } else {
      // Si es una ruta relativa (/uploads/...), le pegamos la URL del backend
      imageUrl = `${API_URL}${fotoBase}`;
    }
  }

  return (
    <section className={styles.container}>
      <h2 className={styles.title}>Tour Leader</h2>
      
      <div className={styles.contentWrapper}>
        <div className={styles.imageCard}>
          <img 
            src={imageUrl} 
            alt={`Foto de ${guia.nombre}`} 
            className={styles.image} 
            onError={(e) => { 
                e.target.onerror = null; 
                e.target.src = "https://via.placeholder.com/400x450?text=Error+Carga"; 
            }}
          />
          <div className={styles.nameBadge}>
            {guia.nombre}
          </div>
        </div>

        <div className={styles.infoContainer}>
          <p className={styles.bio}>
            {guia.bio || "Información del guía no disponible."}
          </p>

          <ul className={styles.metaList}>
            {guia.especialidad && (
              <li className={styles.metaItem}>
                <span className={styles.label}>Especialidad:</span>
                {guia.especialidad}
              </li>
            )}
            
            {guia.idiomas && (
              <li className={styles.metaItem}>
                <span className={styles.label}>Idiomas:</span>
                {guia.idiomas}
              </li>
            )}

            {guia.pais_base && (
              <li className={styles.metaItem}>
                <span className={styles.label}>Base:</span>
                {guia.pais_base}
              </li>
            )}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default TourLeader;