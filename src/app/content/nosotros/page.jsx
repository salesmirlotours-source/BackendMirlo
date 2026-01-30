"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./SobreNosotros.module.css";
import { useTheme } from "@/app/providers";
import ScrollToTop from "@/app/components/reutilizables/ScrollToTop";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function SobreNosotrosPage() {
  const { theme } = useTheme();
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

            <Link href="/content/contactanos" className={styles.contactBtn}>
              Contáctanos
            </Link>
          </div>

          {/* Columna del logo */}
          <div className={styles.quienesLogo}>
            <img src={theme === "dark" ? "/mirloNegro.png" : "/logoVertical.png"} alt="Mirlo Tours Logo" />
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
          <h2 className={styles.guiasTitle}>Nuestros Guías</h2>
          <p className={styles.guiasSubtitle}>
            Expertos apasionados por la naturaleza y la fotografía de vida silvestre
          </p>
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
                  onClick={() => setSelectedGuia(guia)}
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
                      <span className={styles.guiaEspecialidad}>{guia.especialidad}</span>
                    )}
                    <span className={styles.guiaClickHint}>Click para ver más</span>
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

      {/* ========== POLÍTICAS DE PRIVACIDAD ========== */}
      <section id="politicas-privacidad" className={styles.legalSection}>
        <div className={styles.legalContainer}>
          <h2 className={styles.legalTitle}>Política de Privacidad</h2>
          <p className={styles.legalUpdate}>Última actualización: Diciembre 2024</p>

          <div className={styles.legalContent}>
            <div className={styles.legalBlock}>
              <h3>1. Información que Recopilamos</h3>
              <p>
                En Mirlo Tours recopilamos información personal que usted nos proporciona voluntariamente
                al registrarse, realizar reservas o contactarnos. Esta información puede incluir:
              </p>
              <ul>
                <li>Nombre completo y datos de identificación</li>
                <li>Dirección de correo electrónico y número de teléfono</li>
                <li>Información de pago (procesada de forma segura)</li>
                <li>Preferencias de viaje y requisitos especiales</li>
              </ul>
            </div>

            <div className={styles.legalBlock}>
              <h3>2. Uso de la Información</h3>
              <p>Utilizamos su información personal para:</p>
              <ul>
                <li>Procesar y gestionar sus reservas de tours</li>
                <li>Enviar confirmaciones y actualizaciones sobre sus viajes</li>
                <li>Proporcionar atención al cliente personalizada</li>
                <li>Mejorar nuestros servicios y experiencia de usuario</li>
                <li>Enviar comunicaciones promocionales (con su consentimiento)</li>
              </ul>
            </div>

            <div className={styles.legalBlock}>
              <h3>3. Protección de Datos</h3>
              <p>
                Implementamos medidas de seguridad técnicas y organizativas para proteger su información
                personal contra acceso no autorizado, alteración, divulgación o destrucción. Sus datos
                de pago son procesados a través de plataformas seguras certificadas.
              </p>
            </div>

            <div className={styles.legalBlock}>
              <h3>4. Compartir Información</h3>
              <p>
                No vendemos ni alquilamos su información personal a terceros. Podemos compartir datos
                únicamente con proveedores de servicios necesarios para operar nuestros tours (hoteles,
                transporte, guías) y siempre bajo acuerdos de confidencialidad.
              </p>
            </div>

            <div className={styles.legalBlock}>
              <h3>5. Sus Derechos</h3>
              <p>Usted tiene derecho a:</p>
              <ul>
                <li>Acceder a su información personal</li>
                <li>Solicitar corrección de datos inexactos</li>
                <li>Solicitar eliminación de sus datos</li>
                <li>Retirar su consentimiento en cualquier momento</li>
              </ul>
            </div>

            <div className={styles.legalBlock}>
              <h3>6. Contacto</h3>
              <p>
                Para cualquier consulta sobre esta política de privacidad, puede contactarnos en:
                <a href="mailto:Salesmirlotours@gmail.com" className={styles.legalLink}> Salesmirlotours@gmail.com</a>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========== TÉRMINOS Y CONDICIONES ========== */}
      <section id="terminos-condiciones" className={styles.legalSection}>
        <div className={styles.legalContainer}>
          <h2 className={styles.legalTitle}>Términos y Condiciones</h2>
          <p className={styles.legalUpdate}>Última actualización: Diciembre 2024</p>

          <div className={styles.legalContent}>
            <div className={styles.legalBlock}>
              <h3>1. Aceptación de Términos</h3>
              <p>
                Al utilizar los servicios de Mirlo Tours y realizar reservas a través de nuestra
                plataforma, usted acepta cumplir con estos términos y condiciones. Si no está de
                acuerdo con alguna parte, le recomendamos no utilizar nuestros servicios.
              </p>
            </div>

            <div className={styles.legalBlock}>
              <h3>2. Reservas y Pagos</h3>
              <ul>
                <li>Las reservas requieren un depósito mínimo del 30% para confirmar</li>
                <li>El saldo restante debe pagarse 15 días antes de la fecha del tour</li>
                <li>Los precios están sujetos a disponibilidad y pueden variar</li>
                <li>Aceptamos pagos con tarjeta de crédito/débito y transferencia bancaria</li>
              </ul>
            </div>

            <div className={styles.legalBlock}>
              <h3>3. Política de Cancelación</h3>
              <ul>
                <li><strong>Más de 30 días antes:</strong> Reembolso del 90% del depósito</li>
                <li><strong>15-30 días antes:</strong> Reembolso del 50% del depósito</li>
                <li><strong>Menos de 15 días:</strong> No hay reembolso</li>
                <li>Cancelaciones por fuerza mayor serán evaluadas caso por caso</li>
              </ul>
            </div>

            <div className={styles.legalBlock}>
              <h3>4. Responsabilidades del Viajero</h3>
              <p>El participante se compromete a:</p>
              <ul>
                <li>Proporcionar información veraz y completa al momento de la reserva</li>
                <li>Contar con documentación válida (pasaporte, visas si aplica)</li>
                <li>Seguir las instrucciones del guía durante los tours</li>
                <li>Respetar la fauna, flora y comunidades locales</li>
                <li>Contar con seguro de viaje (altamente recomendado)</li>
              </ul>
            </div>

            <div className={styles.legalBlock}>
              <h3>5. Limitación de Responsabilidad</h3>
              <p>
                Mirlo Tours no se hace responsable por pérdidas o daños causados por circunstancias
                fuera de nuestro control, incluyendo condiciones climáticas, cancelaciones de vuelos,
                cambios en regulaciones gubernamentales o situaciones de fuerza mayor.
              </p>
            </div>

            <div className={styles.legalBlock}>
              <h3>6. Modificaciones al Itinerario</h3>
              <p>
                Nos reservamos el derecho de modificar itinerarios por razones de seguridad,
                condiciones climáticas u operativas. En caso de cambios significativos, ofreceremos
                alternativas equivalentes o reembolso según corresponda.
              </p>
            </div>

            <div className={styles.legalBlock}>
              <h3>7. Propiedad Intelectual</h3>
              <p>
                Todo el contenido de este sitio web (textos, imágenes, logos, fotografías) es
                propiedad de Mirlo Tours y está protegido por derechos de autor. No está permitido
                su uso sin autorización previa.
              </p>
            </div>

            <div className={styles.legalBlock}>
              <h3>8. Legislación Aplicable</h3>
              <p>
                Estos términos se rigen por las leyes de la República del Ecuador. Cualquier disputa
                será resuelta en los tribunales competentes de la ciudad de Quito.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Botón Scroll to Top */}
      <ScrollToTop />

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