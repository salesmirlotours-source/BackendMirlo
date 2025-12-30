"use client";

import React from 'react';
import styles from './TourBookingCTA.module.css';

const TourBookingCTA = ({ tourImage, tourNombre }) => {

  // LÓGICA DE LA IMAGEN DE FONDO:
  // 1. Si le pasamos una imagen específica (tourImage), la usa.
  // 2. Si no, usa "/fondo5.png" que tienes en la carpeta public.
  const bgImage = tourImage || "/fondo5.png";

  const scrollToReserva = () => {
    // Buscar el sidebar de reserva o la sección de reserva
    const sidebarReserva = document.getElementById("sidebar-reserva");
    const reservaSection = document.getElementById("seccion-reserva");

    if (sidebarReserva) {
      // En desktop: scroll al sidebar y hacer click en el botón de reservar
      sidebarReserva.scrollIntoView({ behavior: "smooth", block: "start" });
      // Pequeño delay para que el scroll termine
      setTimeout(() => {
        const btnReservar = sidebarReserva.querySelector('button');
        if (btnReservar) btnReservar.click();
      }, 500);
    } else if (reservaSection) {
      reservaSection.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      // Scroll al inicio del contenido principal
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const abrirWhatsApp = () => {
    const mensaje = encodeURIComponent(`Hola! Me interesa reservar el tour ${tourNombre || ""}. ¿Podrían darme más información?`);
    window.open(`https://wa.me/593987297703?text=${mensaje}`, "_blank");
  };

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

          {/* Botón 1: Reserva - Hace scroll al sidebar */}
          <button
            onClick={scrollToReserva}
            className={`${styles.btn} ${styles.btnPrimary}`}
          >
            Reserva tu espacio
          </button>

          {/* Botón 2: Whatsapp */}
          <button
            onClick={abrirWhatsApp}
            className={`${styles.btn} ${styles.btnSecondary}`}
          >
            Escríbenos por Whatsapp
          </button>
        </div>
      </div>
    </section>
  );
};

export default TourBookingCTA;
