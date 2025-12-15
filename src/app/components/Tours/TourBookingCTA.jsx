"use client";

import React from 'react';
import Link from 'next/link';
import styles from './TourBookingCTA.module.css';

const TourBookingCTA = ({ tourImage }) => {
  
  // LÓGICA DE LA IMAGEN DE FONDO:
  // 1. Si le pasamos una imagen específica (tourImage), la usa.
  // 2. Si no, usa "/fondo5.png" que tienes en la carpeta public.
  const bgImage = tourImage || "/fondo5.png"; 

  return (
    <section className={styles.section}>
      {/* Imagen de Fondo */}
      <img 
        src={bgImage} 
        alt="Paisaje de fondo" 
        className={styles.bgImage} 
      />
      
      {/* Capa oscura para que se lea el texto */}
      <div className={styles.overlay}></div>

      {/* Contenido Central */}
      <div className={styles.content}>
        <h2 className={styles.title}>
          Reserva tu lugar<br />en este tour único
        </h2>

        <div className={styles.buttonsWrapper}>
          
          {/* Botón 1: Reserva */}
          {/* Puedes cambiar el href="#formulario" para que baje al form de contacto */}
          <Link href="#contacto" className={`${styles.btn} ${styles.btnPrimary}`}>
            Reserva tu espacio
          </Link>

          {/* Botón 2: Whatsapp */}
          <Link 
            href="https://wa.me/593999999999" // ¡Pon tu número aquí!
            target="_blank" 
            rel="noopener noreferrer"
            className={`${styles.btn} ${styles.btnSecondary}`} 
          >
            Escríbenos por Whatsapp
          </Link>
        </div>
      </div>
    </section>
  );
};

export default TourBookingCTA;