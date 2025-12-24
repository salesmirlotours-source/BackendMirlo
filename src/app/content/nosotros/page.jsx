"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./SobreNosotros.module.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function SobreNosotrosPage() {
  const [guias, setGuias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGuia, setSelectedGuia] = useState(null); // ⭐ NUEVO: Guía seleccionado

  // Cargar guías desde el backend
  useEffect(() => {
    async function loadGuias() {
      try {
        const res = await fetch(`${API_URL}/tours/guias`);
        if (res.ok) {
          const data = await res.json();
          setGuias(data.filter(g => g.activo !== false));
        }
      } catch (error) {
        console.error("Error cargando guías:", error);
      } finally {
        setLoading(false);
      }
    }
    loadGuias();
  }, []);

  // ⭐ Cerrar modal con ESC
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") setSelectedGuia(null);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  return (
    <main className={styles.main}>
      
      {/* ========== HERO/PORTADA ========== */}
      <section className={styles.hero}>
        <div className={styles.heroBackground}>
          <img src="/carrusel3.png" alt="Sobre Nosotros" />
        </div>
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <span className={styles.heroTag}>🦅 Conócenos</span>
          <h1 className={styles.heroTitle}>Sobre Nosotros</h1>
          <p className={styles.heroSubtitle}>
            Pasión por la naturaleza, compromiso con la aventura
          </p>
        </div>
        <div className={styles.scrollIndicator} onClick={() => {
          document.getElementById("quienes-somos")?.scrollIntoView({ behavior: "smooth" });
        }}>
          <div className={styles.scrollMouse}>
            <div className={styles.scrollWheel} />
          </div>
        </div>
      </section>

      {/* ========== QUIÉNES SOMOS ========== */}
      <section id="quienes-somos" className={styles.quienesSomos}>
        <div className={styles.quienesContainer}>
          
          {/* Columna de texto */}
          <div className={styles.quienesTexto}>
            <h2 className={styles.quienesTitle}>¿Quiénes somos?</h2>
            
            <p>
              En Mirlo Tours nos dedicamos a crear experiencias de viaje enfocadas en la 
              naturaleza y la fotografía. Exploramos destinos excepcionales como la 
              Amazonía, los bosques nublados y Galápagos, lugares donde la biodiversidad 
              sorprende en cada momento.
            </p>
            
            <p>
              Trabajamos junto a guías locales y fotógrafos profesionales para ofrecer 
              recorridos auténticos, seguros y respetuosos con la vida silvestre. Queremos 
              que cada viajero viva la emoción de observar animales en su entorno natural y 
              capturar imágenes únicas.
            </p>
            
            <p>
              Nuestro nombre se inspira en el mirlo, un ave atenta y curiosa que representa 
              nuestra forma de viajar: con sensibilidad, respeto y admiración por la 
              naturaleza. Mirlo Tours: descubre, explora y captura la vida salvaje.
            </p>

            <Link href="/content/Contactanos" className={styles.contactBtn}>
              Contáctanos
            </Link>
          </div>

          {/* Columna del logo */}
          <div className={styles.quienesLogo}>
            <img src="/logoVertical.png" alt="Mirlo Tours Logo" />
          </div>

        </div>
      </section>

      {/* ========== NUESTROS VALORES ========== */}
      <section className={styles.valores}>
        <div className={styles.valoresContainer}>
          <h2 className={styles.valoresTitle}>Nuestros Valores</h2>
          
          <div className={styles.valoresGrid}>
            <div className={styles.valorCard}>
              <span className={styles.valorIcon}>🌿</span>
              <h3>Sostenibilidad</h3>
              <p>Turismo responsable que protege los ecosistemas y apoya a las comunidades locales.</p>
            </div>
            
            <div className={styles.valorCard}>
              <span className={styles.valorIcon}>🔍</span>
              <h3>Autenticidad</h3>
              <p>Experiencias genuinas lejos del turismo masivo, conectando con la naturaleza real.</p>
            </div>
            
            <div className={styles.valorCard}>
              <span className={styles.valorIcon}>📸</span>
              <h3>Pasión</h3>
              <p>Amor por la fotografía de naturaleza y el avistamiento de fauna silvestre.</p>
            </div>
            
            <div className={styles.valorCard}>
              <span className={styles.valorIcon}>🤝</span>
              <h3>Compromiso</h3>
              <p>Atención personalizada y grupos pequeños para una experiencia inolvidable.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ========== NUESTROS GUÍAS ========== */}
      <section className={styles.guias}>
        <div className={styles.guiasHeader}>
          <h2 className={styles.guiasTitle}>Nuestros guías</h2>
        </div>
        
        <div className={styles.guiasContainer}>
          {loading ? (
            <p className={styles.loading}>Cargando equipo...</p>
          ) : guias.length > 0 ? (
            <div className={styles.guiasGrid}>
              {guias.map((guia) => (
                <div 
                  key={guia.id} 
                  className={styles.guiaCard}
                  onClick={() => setSelectedGuia(guia)} // ⭐ Abrir modal
                  style={{ cursor: "pointer" }}
                >
                  <div className={styles.guiaImageWrapper}>
                    <img 
                      src={guia.foto_url ? `${API_URL}${guia.foto_url}` : "/avatar-placeholder.png"} 
                      alt={guia.nombre}
                      className={styles.guiaImage}
                    />
                  </div>
                  <div className={styles.guiaInfo}>
                    <h3 className={styles.guiaNombre}>{guia.nombre}</h3>
                    {guia.especialidad && (
                      <p className={styles.guiaEspecialidad}>{guia.especialidad}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.noGuias}>Próximamente conocerás a nuestro equipo.</p>
          )}
        </div>
      </section>

      {/* ========== CTA FINAL ========== */}
      <section className={styles.cta}>
        <div className={styles.ctaContent}>
          <h2>¿Listo para tu próxima aventura?</h2>
          <p>Únete a nosotros y descubre la magia de la naturaleza sudamericana</p>
          <div className={styles.ctaButtons}>
            <Link href="/content/tours" className={styles.ctaPrimary}>
              🎒 Ver Tours
            </Link>
            <Link href="/content/Contactanos" className={styles.ctaSecondary}>
              📩 Contáctanos
            </Link>
          </div>
        </div>
      </section>

      {/* ========== ⭐ MODAL DE GUÍA ========== */}
      {selectedGuia && (
        <div 
          className={styles.modalOverlay}
          onClick={() => setSelectedGuia(null)}
        >
          <div 
            className={styles.modalContent}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Botón cerrar */}
            <button 
              className={styles.modalClose}
              onClick={() => setSelectedGuia(null)}
            >
              ✕
            </button>

            {/* Contenido del modal */}
            <div className={styles.modalBody}>
              {/* Foto */}
              <div className={styles.modalImage}>
                <img 
                  src={selectedGuia.foto_url ? `${API_URL}${selectedGuia.foto_url}` : "/avatar-placeholder.png"} 
                  alt={selectedGuia.nombre}
                />
              </div>

              {/* Info */}
              <div className={styles.modalInfo}>
                <h2 className={styles.modalNombre}>{selectedGuia.nombre}</h2>
                
                {selectedGuia.especialidad && (
                  <p className={styles.modalEspecialidad}>
                    🎯 {selectedGuia.especialidad}
                  </p>
                )}

                {selectedGuia.pais_base && (
                  <p className={styles.modalDetalle}>
                    📍 <strong>Base:</strong> {selectedGuia.pais_base}
                  </p>
                )}

                {selectedGuia.idiomas && (
                  <p className={styles.modalDetalle}>
                    🗣️ <strong>Idiomas:</strong> {selectedGuia.idiomas}
                  </p>
                )}

                {selectedGuia.bio && (
                  <div className={styles.modalBio}>
                    <h4>Sobre {selectedGuia.nombre.split(" ")[0]}</h4>
                    <p>{selectedGuia.bio}</p>
                  </div>
                )}

                <Link 
                  href="/content/Contactanos" 
                  className={styles.modalBtn}
                  onClick={() => setSelectedGuia(null)}
                >
                  📩 Contactar
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}