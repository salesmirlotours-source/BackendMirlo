"use client";

import React, { useState, useEffect } from "react";
import styles from "./Contactanos.module.css";
import TourContact from "@/app/components/Tours/TourContact";
import ScrollToTop from "@/app/components/reutilizables/ScrollToTop";

export default function ContactanosPage() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const scrollToContacto = () => {
    document.getElementById("seccion-contacto")?.scrollIntoView({ behavior: "smooth" });
  };

  const abrirWhatsApp = () => {
    const mensaje = encodeURIComponent("Hola! Me gustaría obtener más información sobre sus tours.");
    window.open(`https://wa.me/593985676029?text=${mensaje}`, "_blank");
  };

  return (
    <main className={styles.main}>
      
      {/* ========== HERO FULLSCREEN ========== */}
      <section className={styles.hero}>
        <div className={styles.heroBackground}>
          <img src="/carrusel4.png" alt="Contáctanos" />
        </div>
        <div className={styles.heroOverlay} />
        
        <div className={`${styles.heroContent} ${isVisible ? styles.visible : ''}`}>
          <span className={styles.heroTag}>💬 Estamos para ti</span>
          
          <h1 className={styles.heroTitle}>
            Queremos darte la<br />
            mejor experiencia desde<br />
            <span className={styles.heroHighlight}>el primer mensaje</span>
          </h1>
          
          <p className={styles.heroSubtitle}>
            Tu aventura comienza con una conversación
          </p>
          
          <div className={styles.heroBtns}>
            <button className={styles.heroBtn} onClick={scrollToContacto}>
              ✉️ Escríbenos
            </button>
            <button className={styles.heroBtnOutline} onClick={abrirWhatsApp}>
              📱 WhatsApp Directo
            </button>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className={styles.scrollIndicator} onClick={scrollToContacto}>
          <div className={styles.scrollMouse}>
            <div className={styles.scrollWheel}></div>
          </div>
          <span>Desliza</span>
        </div>
      </section>

      {/* ========== SECCIÓN AYUDA ========== */}
      <section className={styles.ayuda}>
        <div className={styles.ayudaContainer}>
          
          {/* Icono decorativo */}
          <div className={styles.ayudaIcon}>
            <span>🤝</span>
          </div>
          
          <h2 className={styles.ayudaTitle}>
            ¿Tienes preguntas? Estamos aquí para ayudarte
          </h2>
          
          <p className={styles.ayudaTexto}>
            Si necesitas más información sobre nuestros recorridos, destinos o paquetes turísticos, envíanos 
            un mensaje y uno de nuestros guías o asesores te responderá lo antes posible.
          </p>
          
          {/* Cards de métodos de contacto */}
          <div className={styles.contactMethods}>
            <div className={styles.methodCard} onClick={abrirWhatsApp}>
              <div className={styles.methodIcon}>📱</div>
              <h3>WhatsApp</h3>
              <p>Respuesta inmediata</p>
              <span className={styles.methodAction}>+593 98 567 6029</span>
            </div>
            
            <div className={styles.methodCard}>
              <div className={styles.methodIcon}>📧</div>
              <h3>Email</h3>
              <p>Respuesta en 24h</p>
              <span className={styles.methodAction}>Salesmirlotours@gmail.com</span>
            </div>
            
            <div className={styles.methodCard}>
              <div className={styles.methodIcon}>📍</div>
              <h3>Ubicación</h3>
              <p>Visítanos</p>
              <span className={styles.methodAction}>Quito, Ecuador</span>
            </div>
          </div>

          <button className={styles.chatBtn} onClick={abrirWhatsApp}>
            💬 Chatea con nosotros ahora
          </button>
        </div>
      </section>

      {/* ========== FORMULARIO DE CONTACTO ========== */}
      <section id="seccion-contacto" className={styles.contactoSection}>
        <TourContact slug="general" tourNombre="Consulta General" />
      </section>

      {/* ========== INFO COMBINADA: HORARIOS + POR QUÉ ELEGIRNOS + REDES ========== */}
      <section className={styles.infoSection}>
        <div className={styles.infoSectionContainer}>

          {/* Header de la sección */}
          <div className={styles.infoHeader}>
            <span className={styles.infoTag}>Información</span>
            <h2 className={styles.infoMainTitle}>Todo lo que necesitas saber</h2>
            <p className={styles.infoMainSubtitle}>
              Horarios, razones para elegirnos y cómo conectar con nosotros
            </p>
          </div>

          {/* Grid de 3 columnas */}
          <div className={styles.infoGrid}>

            {/* Columna 1: Horarios */}
            <div className={styles.infoCard}>
              <div className={styles.infoCardIcon}>
                <span>🕐</span>
              </div>
              <h3 className={styles.infoCardTitle}>Horarios de Atención</h3>

              <div className={styles.horariosLista}>
                <div className={styles.horarioRow}>
                  <div className={styles.horarioDia}>
                    <span className={styles.horarioDot}></span>
                    Lunes - Viernes
                  </div>
                  <span className={styles.horarioHora}>9:00 AM - 6:00 PM</span>
                </div>
                <div className={styles.horarioRow}>
                  <div className={styles.horarioDia}>
                    <span className={styles.horarioDot}></span>
                    Sábados
                  </div>
                  <span className={styles.horarioHora}>9:00 AM - 2:00 PM</span>
                </div>
                <div className={styles.horarioRow}>
                  <div className={styles.horarioDia}>
                    <span className={styles.horarioDot}></span>
                    Domingos
                  </div>
                  <span className={styles.horarioHora}>Solo emergencias</span>
                </div>
              </div>

              <div className={styles.garantiaBadge}>
                <span className={styles.garantiaBadgeIcon}>✓</span>
                <span>Respuesta en menos de 24h</span>
              </div>
            </div>

            {/* Columna 2: Por qué elegirnos */}
            <div className={styles.infoCard}>
              <div className={styles.infoCardIcon}>
                <span>⭐</span>
              </div>
              <h3 className={styles.infoCardTitle}>¿Por qué elegirnos?</h3>

              <div className={styles.beneficiosGrid}>
                <div className={styles.beneficioItem}>
                  <span className={styles.beneficioEmoji}>🏆</span>
                  <div>
                    <strong>+10 años</strong>
                    <p>de experiencia</p>
                  </div>
                </div>
                <div className={styles.beneficioItem}>
                  <span className={styles.beneficioEmoji}>👥</span>
                  <div>
                    <strong>Grupos pequeños</strong>
                    <p>máx. 12 personas</p>
                  </div>
                </div>
                <div className={styles.beneficioItem}>
                  <span className={styles.beneficioEmoji}>🌿</span>
                  <div>
                    <strong>Eco-friendly</strong>
                    <p>turismo responsable</p>
                  </div>
                </div>
                <div className={styles.beneficioItem}>
                  <span className={styles.beneficioEmoji}>💯</span>
                  <div>
                    <strong>Satisfacción</strong>
                    <p>garantizada</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Columna 3: Redes Sociales */}
            <div className={styles.infoCard}>
              <div className={styles.infoCardIcon}>
                <span>🌐</span>
              </div>
              <h3 className={styles.infoCardTitle}>Síguenos</h3>

              <div className={styles.redesGrid}>
                <a
                  href="https://www.facebook.com/mirlotours"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.redSocialBtn}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  <span>Facebook</span>
                </a>

                <a
                  href="https://www.instagram.com/mirlotours"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.redSocialBtn}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
                  </svg>
                  <span>Instagram</span>
                </a>

                <a
                  href="https://wa.me/593985676029"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.redSocialBtn}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  <span>WhatsApp</span>
                </a>
              </div>

              {/* TripAdvisor mini */}
              <a
                href="https://www.tripadvisor.com/Attraction_Review-g294308-d24855498-Reviews-Mirlo_Tours-Quito_Pichincha_Province.html"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.tripAdvisorMini}
              >
                <div className={styles.tripAdvisorMiniIcon}>
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.006 4.295c-2.67 0-5.338.784-7.645 2.353H0l1.963 2.135a5.997 5.997 0 0 0 4.04 10.43 5.976 5.976 0 0 0 4.075-1.6L12 19.705l1.922-2.09a5.972 5.972 0 0 0 4.073 1.598 5.997 5.997 0 0 0 4.04-10.43L24 6.648h-4.35a13.573 13.573 0 0 0-7.644-2.353zM6.003 17.209a3.998 3.998 0 1 1 0-7.996 3.998 3.998 0 0 1 0 7.996zm11.994 0a3.998 3.998 0 1 1 0-7.996 3.998 3.998 0 0 1 0 7.996zM6.003 11.212a1.999 1.999 0 1 0 0 3.998 1.999 1.999 0 0 0 0-3.998zm11.994 0a1.999 1.999 0 1 0 0 3.998 1.999 1.999 0 0 0 0-3.998z"/>
                  </svg>
                </div>
                <div className={styles.tripAdvisorMiniContent}>
                  <span className={styles.tripAdvisorMiniStars}>⭐⭐⭐⭐⭐</span>
                  <span className={styles.tripAdvisorMiniText}>Ver en TripAdvisor</span>
                </div>
              </a>
            </div>

          </div>
        </div>
      </section>

      {/* Botón Scroll to Top */}
      <ScrollToTop />

    </main>
  );
}