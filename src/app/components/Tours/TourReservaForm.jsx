"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { crearPreReserva } from "@/app/services/services";
import Swal from "sweetalert2";

export default function TourReservaForm({ tour }) {
  const { data: session, status } = useSession();
  const [mostrarForm, setMostrarForm] = useState(false);
  const [paso, setPaso] = useState(1);

  // Datos de la reserva
  const [fechaSeleccionada, setFechaSeleccionada] = useState("");
  const [numPersonas, setNumPersonas] = useState(1);
  const [comentarios, setComentarios] = useState("");

  // Datos personales
  const [datosPersonales, setDatosPersonales] = useState({
    nombre: "",
    email: "",
    telefono: "",
    emailAlternativo: "",
    usarEmailAlternativo: false,
  });

  const [enviando, setEnviando] = useState(false);
  const [reservaExitosa, setReservaExitosa] = useState(null);

  const token = session?.accessToken || session?.user?.accessToken;
  const isLoggedIn = status === "authenticated" && session;

  useEffect(() => {
    if (session?.user) {
      setDatosPersonales(prev => ({
        ...prev,
        nombre: session.user.name || session.user.nombre || "",
        email: session.user.email || "",
        telefono: session.user.telefono || "",
      }));
    }
  }, [session]);

  const fechasDisponibles = (tour.fechas || []).filter(f => {
    const cuposLibres = f.cupos_totales - (f.cupos_ocupados || 0);
    return cuposLibres > 0 && f.estado === "abierta";
  });

  const fechaInfo = fechasDisponibles.find(f => String(f.id) === fechaSeleccionada);
  const cuposDisponibles = fechaInfo ? fechaInfo.cupos_totales - (fechaInfo.cupos_ocupados || 0) : 0;
  const precioTotal = (tour.precio_pp || 0) * numPersonas;

  const validarPaso1 = () => {
    if (!fechaSeleccionada) {
      Swal.fire("Atención", "Por favor selecciona una fecha de salida", "warning");
      return false;
    }
    if (numPersonas < 1 || numPersonas > cuposDisponibles) {
      Swal.fire("Atención", `Selecciona entre 1 y ${cuposDisponibles} personas`, "warning");
      return false;
    }
    return true;
  };

  const validarPaso2 = () => {
    if (!datosPersonales.nombre.trim()) {
      Swal.fire("Atención", "Por favor ingresa tu nombre", "warning");
      return false;
    }
    if (!datosPersonales.email.trim()) {
      Swal.fire("Atención", "Por favor ingresa tu email", "warning");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(datosPersonales.email)) {
      Swal.fire("Atención", "Por favor ingresa un email válido", "warning");
      return false;
    }
    if (datosPersonales.usarEmailAlternativo && datosPersonales.emailAlternativo) {
      if (!emailRegex.test(datosPersonales.emailAlternativo)) {
        Swal.fire("Atención", "El email alternativo no es válido", "warning");
        return false;
      }
    }
    return true;
  };

  const siguientePaso = () => {
    if (paso === 1 && validarPaso1()) setPaso(2);
    else if (paso === 2 && validarPaso2()) setPaso(3);
  };

  const pasoAnterior = () => {
    if (paso > 1) setPaso(paso - 1);
  };

  const handleConfirmarReserva = async () => {
    const emailDestino = datosPersonales.usarEmailAlternativo && datosPersonales.emailAlternativo
      ? datosPersonales.emailAlternativo
      : datosPersonales.email;

    const result = await Swal.fire({
      title: '¿Confirmar Pre-Reserva?',
      html: `
        <div style="text-align: left; font-size: 0.95rem;">
          <p><strong>Tour:</strong> ${tour.nombre}</p>
          <p><strong>Fecha:</strong> ${fechaInfo?.fecha_inicio} → ${fechaInfo?.fecha_fin}</p>
          <p><strong>Personas:</strong> ${numPersonas}</p>
          <p><strong>Total:</strong> $${precioTotal} USD</p>
          <hr style="margin: 15px 0;">
          <p><strong>Email de confirmación:</strong><br/>${emailDestino}</p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#C1A919',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, confirmar',
      cancelButtonText: 'Revisar datos',
      reverseButtons: true
    });

    if (!result.isConfirmed) return;

    setEnviando(true);

    try {
      const payload = {
        fecha_tour_id: parseInt(fechaSeleccionada),
        numero_personas: numPersonas,
        comentarios_cliente: comentarios.trim() || null,
        monto_total: precioTotal,
        datos_contacto: {
          nombre: datosPersonales.nombre,
          email: emailDestino,
          telefono: datosPersonales.telefono,
          email_alternativo: datosPersonales.usarEmailAlternativo ? datosPersonales.emailAlternativo : null
        }
      };

      const response = await crearPreReserva(tour.id, payload, token);

      setReservaExitosa({
        id: response.reserva?.id || response.id,
        fecha: fechaInfo,
        personas: numPersonas,
        total: precioTotal,
        email: emailDestino
      });

      setFechaSeleccionada("");
      setNumPersonas(1);
      setComentarios("");
      setPaso(1);
      setMostrarForm(false);

    } catch (error) {
      console.error("Error:", error);
      Swal.fire({
        title: "Error",
        text: error.message || "No se pudo procesar tu reserva.",
        icon: "error",
        footer: '<a href="https://wa.me/593999999999">¿Problemas? Contáctanos</a>'
      });
    } finally {
      setEnviando(false);
    }
  };

  // Formatear fecha de manera legible
  const formatearFecha = (fechaStr) => {
    if (!fechaStr) return "";
    const fecha = new Date(fechaStr);
    const opciones = { day: 'numeric', month: 'short', year: 'numeric' };
    return fecha.toLocaleDateString('es-ES', opciones);
  };

  // ========== RENDER: ÉXITO ==========
  if (reservaExitosa) {
    return (
      <section id="seccion-reserva" style={sectionStyle}>
        <div style={successMainContainer}>
          {/* Confetti Effect */}
          <div style={confettiContainer}>
            {[...Array(20)].map((_, i) => (
              <div key={i} style={{
                ...confettiPiece,
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                backgroundColor: ['#C1A919', '#4CAF50', '#2196F3', '#FF9800'][Math.floor(Math.random() * 4)]
              }} />
            ))}
          </div>

          <div style={successCard}>
            <div style={successIconContainer}>
              <div style={successIconOuter}>
                <div style={successIconInner}>
                  <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
              </div>
            </div>

            <h2 style={successTitle}>¡Reserva Enviada!</h2>
            <p style={successSubtitle}>Tu aventura está a punto de comenzar</p>

            <div style={ticketContainer}>
              <div style={ticketHeader}>
                <span style={ticketIcon}>🎫</span>
                <span style={ticketLabel}>CONFIRMACIÓN DE PRE-RESERVA</span>
              </div>

              <div style={ticketBody}>
                <div style={ticketRow}>
                  <div style={ticketCol}>
                    <span style={ticketFieldLabel}>Nº Reserva</span>
                    <span style={ticketFieldValue}>#{reservaExitosa.id}</span>
                  </div>
                  <div style={ticketCol}>
                    <span style={ticketFieldLabel}>Estado</span>
                    <span style={ticketBadge}>Pendiente</span>
                  </div>
                </div>

                <div style={ticketDivider}>
                  <div style={ticketDividerLine}></div>
                  <span style={ticketDividerIcon}>✈️</span>
                  <div style={ticketDividerLine}></div>
                </div>

                <div style={ticketMainInfo}>
                  <h3 style={ticketTourName}>{tour.nombre}</h3>
                  <div style={ticketDateRange}>
                    <div style={ticketDateBox}>
                      <span style={ticketDateLabel}>Inicio</span>
                      <span style={ticketDateValue}>{formatearFecha(reservaExitosa.fecha?.fecha_inicio)}</span>
                    </div>
                    <div style={ticketArrow}>→</div>
                    <div style={ticketDateBox}>
                      <span style={ticketDateLabel}>Fin</span>
                      <span style={ticketDateValue}>{formatearFecha(reservaExitosa.fecha?.fecha_fin)}</span>
                    </div>
                  </div>
                </div>

                <div style={ticketFooterInfo}>
                  <div style={ticketFooterItem}>
                    <span style={ticketFooterIcon}>👥</span>
                    <span>{reservaExitosa.personas} persona{reservaExitosa.personas > 1 ? 's' : ''}</span>
                  </div>
                  <div style={ticketFooterItem}>
                    <span style={ticketFooterIcon}>💰</span>
                    <span style={ticketPrice}>${reservaExitosa.total} USD</span>
                  </div>
                </div>
              </div>

              <div style={ticketEmailSection}>
                <span style={ticketEmailIcon}>📧</span>
                <div>
                  <span style={ticketEmailLabel}>Confirmación enviada a:</span>
                  <span style={ticketEmailValue}>{reservaExitosa.email}</span>
                </div>
              </div>
            </div>

            <div style={nextStepsContainer}>
              <h4 style={nextStepsTitle}>Próximos pasos</h4>
              <div style={nextStepsList}>
                <div style={nextStepItem}>
                  <div style={nextStepNumber}>1</div>
                  <span>Revisa tu correo (incluyendo spam)</span>
                </div>
                <div style={nextStepItem}>
                  <div style={nextStepNumber}>2</div>
                  <span>Te contactaremos en 24 horas</span>
                </div>
                <div style={nextStepItem}>
                  <div style={nextStepNumber}>3</div>
                  <span>Confirma el pago para asegurar tu lugar</span>
                </div>
              </div>
            </div>

            <div style={successActions}>
              <Link href="/content/mis-reservas" style={btnPrimaryAction}>
                Ver mis reservas
              </Link>
              <a
                href={`https://wa.me/593987297703?text=Hola! Acabo de hacer la pre-reserva %23${reservaExitosa.id} para ${tour.nombre}`}
                target="_blank"
                rel="noopener noreferrer"
                style={btnWhatsappAction}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                WhatsApp
              </a>
            </div>

            <button onClick={() => setReservaExitosa(null)} style={btnNewReservation}>
              Hacer otra reserva
            </button>
          </div>
        </div>

        <style jsx>{`
          @keyframes confettiFall {
            0% { transform: translateY(-100vh) rotate(0deg); opacity: 1; }
            100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
          }
          @keyframes checkmark {
            0% { transform: scale(0); }
            50% { transform: scale(1.2); }
            100% { transform: scale(1); }
          }
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </section>
    );
  }

  // ========== RENDER: FORMULARIO PRINCIPAL ==========
  return (
    <section id="seccion-reserva" style={sectionStyle}>
      <div style={mainContainer}>
        {/* Header visual */}
        <div style={headerSection}>
          <div style={headerBadge}>
            <span>Reserva Online</span>
          </div>
          <h2 style={mainTitle}>Asegura tu lugar en esta aventura</h2>
          <p style={mainSubtitle}>Completa tu reserva en 3 simples pasos</p>

          {/* Info cards rápidas */}
          <div style={quickInfoCards}>
            <div style={quickInfoCard}>
              <span style={quickInfoIcon}>⏱️</span>
              <span style={quickInfoText}>Proceso rápido</span>
            </div>
            <div style={quickInfoCard}>
              <span style={quickInfoIcon}>🔒</span>
              <span style={quickInfoText}>Pago seguro</span>
            </div>
            <div style={quickInfoCard}>
              <span style={quickInfoIcon}>✅</span>
              <span style={quickInfoText}>Confirmación inmediata</span>
            </div>
          </div>
        </div>

        {/* Precio destacado */}
        <div style={priceHighlight}>
          <div style={priceContent}>
            <span style={priceLabel}>Precio por persona</span>
            <div style={priceAmount}>
              <span style={priceCurrency}>$</span>
              <span style={priceNumber}>{tour.precio_pp || 0}</span>
              <span style={priceUnit}>USD</span>
            </div>
          </div>
          <div style={priceFeatures}>
            <span>✓ Sin cargos ocultos</span>
            <span>✓ Pago flexible</span>
          </div>
        </div>

        {/* No logueado */}
        {!isLoggedIn && (
          <div style={loginContainer}>
            <div style={loginIconWrapper}>
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#C1A919" strokeWidth="1.5">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            </div>
            <h3 style={loginTitle}>Inicia sesión para continuar</h3>
            <p style={loginText}>Necesitas una cuenta para gestionar tus reservas y recibir confirmaciones</p>

            <div style={loginButtons}>
              <Link href={`/content/login?redirect=/content/tours/${tour.slug}`} style={btnLogin}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                  <polyline points="10 17 15 12 10 7"></polyline>
                  <line x1="15" y1="12" x2="3" y2="12"></line>
                </svg>
                Iniciar Sesión
              </Link>
              <Link href={`/auth/register?redirect=/content/tours/${tour.slug}`} style={btnRegister}>
                Crear Cuenta Gratis
              </Link>
            </div>

            <div style={loginDivider}>
              <span>o consulta por WhatsApp</span>
            </div>

            <a
              href={`https://wa.me/593987297703?text=Hola! Me interesa reservar el tour ${tour.nombre}`}
              target="_blank"
              rel="noopener noreferrer"
              style={btnWhatsappAlt}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Consultar por WhatsApp
            </a>
          </div>
        )}

        {/* Logueado - CTA inicial */}
        {isLoggedIn && !mostrarForm && (
          <div style={ctaContainer}>
            {fechasDisponibles.length === 0 ? (
              <div style={noFechasContainer}>
                <div style={noFechasIcon}>📅</div>
                <h3 style={noFechasTitle}>Sin fechas disponibles</h3>
                <p style={noFechasText}>Actualmente no hay fechas programadas para este tour</p>
                <a
                  href={`https://wa.me/593987297703?text=Hola! Me interesa el tour ${tour.nombre} pero no veo fechas disponibles. ¿Cuándo habrá nuevas salidas?`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={btnConsultar}
                >
                  Consultar nuevas fechas
                </a>
              </div>
            ) : (
              <>
                <div style={welcomeUser}>
                  <div style={userAvatar}>
                    {(session?.user?.name || "U")[0].toUpperCase()}
                  </div>
                  <div>
                    <p style={welcomeText}>¡Hola, <strong>{session?.user?.name || "viajero"}</strong>!</p>
                    <p style={welcomeSubtext}>Estás a un paso de vivir esta experiencia</p>
                  </div>
                </div>

                <div style={fechasPreview}>
                  <h4 style={fechasPreviewTitle}>Próximas salidas disponibles</h4>
                  <div style={fechasGrid}>
                    {fechasDisponibles.slice(0, 3).map(f => (
                      <div key={f.id} style={fechaCard}>
                        <div style={fechaCardDate}>
                          <span style={fechaCardMonth}>{new Date(f.fecha_inicio).toLocaleDateString('es-ES', { month: 'short' })}</span>
                          <span style={fechaCardDay}>{new Date(f.fecha_inicio).getDate()}</span>
                        </div>
                        <div style={fechaCardInfo}>
                          <span style={fechaCardRange}>{f.fecha_inicio} - {f.fecha_fin}</span>
                          <span style={fechaCardCupos}>{f.cupos_totales - (f.cupos_ocupados || 0)} cupos</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button onClick={() => setMostrarForm(true)} style={btnStartReserva}>
                  <span>Comenzar reserva</span>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>

                <p style={ctaNote}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="16" x2="12" y2="12"></line>
                    <line x1="12" y1="8" x2="12.01" y2="8"></line>
                  </svg>
                  Solo toma 2 minutos completar la reserva
                </p>
              </>
            )}
          </div>
        )}

        {/* Formulario por pasos */}
        {isLoggedIn && mostrarForm && (
          <div style={formContainer}>
            {/* Progress Steps */}
            <div style={stepsContainer}>
              {[
                { num: 1, label: "Fecha y personas", icon: "📅" },
                { num: 2, label: "Tus datos", icon: "👤" },
                { num: 3, label: "Confirmación", icon: "✅" }
              ].map((step, idx) => (
                <div key={step.num} style={stepWrapper}>
                  <div style={{
                    ...stepCircle,
                    background: paso >= step.num
                      ? "linear-gradient(135deg, #C1A919 0%, #a08915 100%)"
                      : "#e0e0e0",
                    color: paso >= step.num ? "white" : "#999",
                    transform: paso === step.num ? "scale(1.1)" : "scale(1)",
                    boxShadow: paso === step.num ? "0 4px 15px rgba(193, 169, 25, 0.4)" : "none"
                  }}>
                    {paso > step.num ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    ) : (
                      <span>{step.icon}</span>
                    )}
                  </div>
                  <span style={{
                    ...stepLabel,
                    color: paso >= step.num ? "#C1A919" : "#999",
                    fontWeight: paso === step.num ? "600" : "400"
                  }}>{step.label}</span>
                  {idx < 2 && (
                    <div style={{
                      ...stepLine,
                      background: paso > step.num
                        ? "linear-gradient(90deg, #C1A919, #C1A919)"
                        : "#e0e0e0"
                    }} />
                  )}
                </div>
              ))}
            </div>

            {/* PASO 1: Fecha y Personas */}
            {paso === 1 && (
              <div style={stepContent}>
                <h3 style={stepTitle}>Selecciona fecha y cantidad de personas</h3>

                <div style={fieldGroup}>
                  <label style={fieldLabel}>
                    <span style={fieldIcon}>📅</span>
                    Fecha de salida
                  </label>
                  <div style={selectWrapper}>
                    <select
                      value={fechaSeleccionada}
                      onChange={(e) => setFechaSeleccionada(e.target.value)}
                      style={selectField}
                    >
                      <option value="">Selecciona una fecha...</option>
                      {fechasDisponibles.map(f => (
                        <option key={f.id} value={f.id}>
                          {f.fecha_inicio} → {f.fecha_fin} ({f.cupos_totales - (f.cupos_ocupados || 0)} cupos disponibles)
                        </option>
                      ))}
                    </select>
                    <div style={selectArrow}>▼</div>
                  </div>
                </div>

                <div style={fieldGroup}>
                  <label style={fieldLabel}>
                    <span style={fieldIcon}>👥</span>
                    Número de personas
                  </label>
                  <div style={personasSelector}>
                    <button
                      type="button"
                      onClick={() => setNumPersonas(Math.max(1, numPersonas - 1))}
                      style={{...personasBtn, opacity: numPersonas <= 1 ? 0.5 : 1}}
                      disabled={numPersonas <= 1}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                      </svg>
                    </button>
                    <div style={personasDisplay}>
                      <span style={personasNum}>{numPersonas}</span>
                      <span style={personasText}>persona{numPersonas > 1 ? 's' : ''}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNumPersonas(Math.min(cuposDisponibles || 10, numPersonas + 1))}
                      style={{...personasBtn, opacity: fechaSeleccionada && numPersonas >= cuposDisponibles ? 0.5 : 1}}
                      disabled={fechaSeleccionada && numPersonas >= cuposDisponibles}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                      </svg>
                    </button>
                  </div>
                  {fechaSeleccionada && (
                    <span style={helperText}>Máximo {cuposDisponibles} personas para esta fecha</span>
                  )}
                </div>

                <div style={fieldGroup}>
                  <label style={fieldLabel}>
                    <span style={fieldIcon}>💬</span>
                    Comentarios o solicitudes especiales
                    <span style={optionalTag}>Opcional</span>
                  </label>
                  <textarea
                    value={comentarios}
                    onChange={(e) => setComentarios(e.target.value)}
                    placeholder="Ej: Dieta vegetariana, necesidades especiales, celebración de cumpleaños..."
                    style={textareaField}
                    rows={3}
                    maxLength={500}
                  />
                  <span style={charCounter}>{comentarios.length}/500</span>
                </div>

                {/* Resumen de precio */}
                {fechaSeleccionada && (
                  <div style={priceBreakdown}>
                    <div style={priceBreakdownHeader}>
                      <span>Resumen de precio</span>
                    </div>
                    <div style={priceBreakdownBody}>
                      <div style={priceRow}>
                        <span>${tour.precio_pp} USD × {numPersonas} persona{numPersonas > 1 ? 's' : ''}</span>
                        <span>${precioTotal} USD</span>
                      </div>
                      <div style={priceTotalRow}>
                        <span>Total a pagar</span>
                        <span style={priceTotalAmount}>${precioTotal} USD</span>
                      </div>
                    </div>
                  </div>
                )}

                <div style={formActions}>
                  <button type="button" onClick={() => setMostrarForm(false)} style={btnCancel}>
                    Cancelar
                  </button>
                  <button type="button" onClick={siguientePaso} style={btnNext}>
                    Continuar
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* PASO 2: Datos Personales */}
            {paso === 2 && (
              <div style={stepContent}>
                <h3 style={stepTitle}>Confirma tus datos de contacto</h3>
                <p style={stepSubtitle}>Usaremos esta información para enviarte la confirmación</p>

                <div style={fieldGroup}>
                  <label style={fieldLabel}>
                    <span style={fieldIcon}>👤</span>
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    value={datosPersonales.nombre}
                    onChange={(e) => setDatosPersonales({...datosPersonales, nombre: e.target.value})}
                    style={inputField}
                    placeholder="Tu nombre completo"
                  />
                </div>

                <div style={fieldGroup}>
                  <label style={fieldLabel}>
                    <span style={fieldIcon}>📧</span>
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    value={datosPersonales.email}
                    onChange={(e) => setDatosPersonales({...datosPersonales, email: e.target.value})}
                    style={inputField}
                    placeholder="tu@email.com"
                  />
                  <span style={helperText}>Aquí enviaremos tu confirmación</span>
                </div>

                <div style={fieldGroup}>
                  <label style={fieldLabel}>
                    <span style={fieldIcon}>📱</span>
                    Teléfono / WhatsApp
                    <span style={optionalTag}>Opcional</span>
                  </label>
                  <input
                    type="tel"
                    value={datosPersonales.telefono}
                    onChange={(e) => setDatosPersonales({...datosPersonales, telefono: e.target.value})}
                    style={inputField}
                    placeholder="+593 99 999 9999"
                  />
                </div>

                <div style={checkboxGroup}>
                  <label style={checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={datosPersonales.usarEmailAlternativo}
                      onChange={(e) => setDatosPersonales({...datosPersonales, usarEmailAlternativo: e.target.checked})}
                      style={checkboxInput}
                    />
                    <span style={checkboxCustom}>
                      {datosPersonales.usarEmailAlternativo && (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      )}
                    </span>
                    <span>Enviar confirmación a otro correo</span>
                  </label>
                </div>

                {datosPersonales.usarEmailAlternativo && (
                  <div style={{...fieldGroup, marginTop: "15px", animation: "fadeIn 0.3s ease"}}>
                    <label style={fieldLabel}>
                      <span style={fieldIcon}>📧</span>
                      Correo alternativo
                    </label>
                    <input
                      type="email"
                      value={datosPersonales.emailAlternativo}
                      onChange={(e) => setDatosPersonales({...datosPersonales, emailAlternativo: e.target.value})}
                      style={inputField}
                      placeholder="otro@email.com"
                    />
                  </div>
                )}

                <div style={formActions}>
                  <button type="button" onClick={pasoAnterior} style={btnBack}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="15 18 9 12 15 6"></polyline>
                    </svg>
                    Atrás
                  </button>
                  <button type="button" onClick={siguientePaso} style={btnNext}>
                    Revisar reserva
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* PASO 3: Confirmación */}
            {paso === 3 && (
              <div style={stepContent}>
                <h3 style={stepTitle}>Revisa tu reserva</h3>
                <p style={stepSubtitle}>Verifica que todos los datos sean correctos antes de confirmar</p>

                <div style={reviewSection}>
                  <div style={reviewCard}>
                    <div style={reviewCardHeader}>
                      <span style={reviewCardIcon}>🏔️</span>
                      <span>Detalles del Tour</span>
                    </div>
                    <div style={reviewCardBody}>
                      <div style={reviewItem}>
                        <span style={reviewLabel}>Tour</span>
                        <span style={reviewValue}>{tour.nombre}</span>
                      </div>
                      <div style={reviewItem}>
                        <span style={reviewLabel}>Fechas</span>
                        <span style={reviewValue}>{fechaInfo?.fecha_inicio} → {fechaInfo?.fecha_fin}</span>
                      </div>
                      <div style={reviewItem}>
                        <span style={reviewLabel}>Personas</span>
                        <span style={reviewValue}>{numPersonas}</span>
                      </div>
                      <div style={reviewItemHighlight}>
                        <span style={reviewLabel}>Total</span>
                        <span style={reviewValueBig}>${precioTotal} USD</span>
                      </div>
                    </div>
                  </div>

                  <div style={reviewCard}>
                    <div style={reviewCardHeader}>
                      <span style={reviewCardIcon}>👤</span>
                      <span>Datos de Contacto</span>
                    </div>
                    <div style={reviewCardBody}>
                      <div style={reviewItem}>
                        <span style={reviewLabel}>Nombre</span>
                        <span style={reviewValue}>{datosPersonales.nombre}</span>
                      </div>
                      <div style={reviewItem}>
                        <span style={reviewLabel}>Email</span>
                        <span style={reviewValue}>
                          {datosPersonales.usarEmailAlternativo && datosPersonales.emailAlternativo
                            ? datosPersonales.emailAlternativo
                            : datosPersonales.email}
                        </span>
                      </div>
                      {datosPersonales.telefono && (
                        <div style={reviewItem}>
                          <span style={reviewLabel}>Teléfono</span>
                          <span style={reviewValue}>{datosPersonales.telefono}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {comentarios && (
                    <div style={reviewCard}>
                      <div style={reviewCardHeader}>
                        <span style={reviewCardIcon}>💬</span>
                        <span>Comentarios</span>
                      </div>
                      <div style={reviewCardBody}>
                        <p style={reviewComment}>{comentarios}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div style={confirmNotice}>
                  <div style={confirmNoticeIcon}>📧</div>
                  <div>
                    <p style={confirmNoticeTitle}>Recibirás un correo de confirmación</p>
                    <p style={confirmNoticeText}>Nuestro equipo te contactará en menos de 24 horas para coordinar el pago y confirmar tu reserva.</p>
                  </div>
                </div>

                <div style={formActions}>
                  <button type="button" onClick={pasoAnterior} style={btnBack}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="15 18 9 12 15 6"></polyline>
                    </svg>
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmarReserva}
                    disabled={enviando}
                    style={{
                      ...btnConfirm,
                      opacity: enviando ? 0.7 : 1,
                      cursor: enviando ? "wait" : "pointer"
                    }}
                  >
                    {enviando ? (
                      <>
                        <div style={spinnerSmall}></div>
                        Procesando...
                      </>
                    ) : (
                      <>
                        Confirmar Pre-Reserva
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </section>
  );
}

// ==================== ESTILOS ====================

// Sección principal
const sectionStyle = {
  padding: "80px 20px",
  background: "var(--background-section)",
  position: "relative",
  overflow: "hidden",
};

const mainContainer = {
  maxWidth: "800px",
  margin: "0 auto",
  position: "relative",
};

// Header
const headerSection = {
  textAlign: "center",
  marginBottom: "40px",
};

const headerBadge = {
  display: "inline-block",
  padding: "8px 20px",
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white",
  borderRadius: "30px",
  fontSize: "0.85rem",
  fontWeight: "600",
  textTransform: "uppercase",
  letterSpacing: "1px",
  marginBottom: "20px",
};

const mainTitle = {
  fontSize: "2.5rem",
  fontWeight: "700",
  color: "var(--text-main)",
  margin: "0 0 15px 0",
  fontFamily: "Georgia, serif",
};

const mainSubtitle = {
  fontSize: "1.1rem",
  color: "var(--text-secondary)",
  margin: "0 0 30px 0",
};

const quickInfoCards = {
  display: "flex",
  justifyContent: "center",
  gap: "20px",
  flexWrap: "wrap",
};

const quickInfoCard = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "10px 20px",
  background: "var(--background-card)",
  borderRadius: "30px",
  boxShadow: "var(--shadow-sm)",
};

const quickInfoIcon = {
  fontSize: "1.2rem",
};

const quickInfoText = {
  fontSize: "0.9rem",
  color: "var(--text-secondary)",
  fontWeight: "500",
};

// Precio destacado
const priceHighlight = {
  background: "var(--background-card)",
  borderRadius: "20px",
  padding: "30px",
  marginBottom: "30px",
  boxShadow: "var(--shadow-md)",
  border: "2px solid var(--primary-gold)",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "20px",
};

const priceContent = {
  display: "flex",
  flexDirection: "column",
  gap: "5px",
};

const priceLabel = {
  fontSize: "0.9rem",
  color: "var(--text-secondary)",
  textTransform: "uppercase",
  letterSpacing: "0.5px",
};

const priceAmount = {
  display: "flex",
  alignItems: "baseline",
  gap: "5px",
};

const priceCurrency = {
  fontSize: "1.5rem",
  color: "var(--primary-gold)",
  fontWeight: "600",
};

const priceNumber = {
  fontSize: "3rem",
  fontWeight: "700",
  color: "var(--primary-gold)",
  lineHeight: "1",
};

const priceUnit = {
  fontSize: "1rem",
  color: "var(--text-light)",
  marginLeft: "5px",
};

const priceFeatures = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  fontSize: "0.9rem",
  color: "var(--text-secondary)",
};

// Login container
const loginContainer = {
  background: "var(--background-card)",
  borderRadius: "20px",
  padding: "50px 40px",
  textAlign: "center",
  boxShadow: "var(--shadow-md)",
};

const loginIconWrapper = {
  marginBottom: "20px",
};

const loginTitle = {
  fontSize: "1.5rem",
  fontWeight: "600",
  color: "var(--text-main)",
  margin: "0 0 10px 0",
};

const loginText = {
  color: "var(--text-secondary)",
  margin: "0 0 30px 0",
  maxWidth: "400px",
  marginLeft: "auto",
  marginRight: "auto",
};

const loginButtons = {
  display: "flex",
  gap: "15px",
  justifyContent: "center",
  flexWrap: "wrap",
  marginBottom: "25px",
};

const btnLogin = {
  display: "inline-flex",
  alignItems: "center",
  gap: "10px",
  padding: "14px 30px",
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white",
  borderRadius: "30px",
  textDecoration: "none",
  fontWeight: "600",
  fontSize: "1rem",
  transition: "all 0.3s ease",
  boxShadow: "0 4px 15px rgba(193, 169, 25, 0.3)",
};

const btnRegister = {
  display: "inline-flex",
  alignItems: "center",
  gap: "10px",
  padding: "14px 30px",
  background: "var(--background-card)",
  color: "var(--primary-gold)",
  border: "2px solid var(--primary-gold)",
  borderRadius: "30px",
  textDecoration: "none",
  fontWeight: "600",
  fontSize: "1rem",
  transition: "all 0.3s ease",
};

const loginDivider = {
  position: "relative",
  margin: "25px 0",
  textAlign: "center",
  color: "var(--text-muted)",
  fontSize: "0.9rem",
};

const btnWhatsappAlt = {
  display: "inline-flex",
  alignItems: "center",
  gap: "10px",
  padding: "14px 30px",
  background: "#25D366",
  color: "white",
  borderRadius: "30px",
  textDecoration: "none",
  fontWeight: "600",
  fontSize: "1rem",
};

// CTA Container
const ctaContainer = {
  background: "var(--background-card)",
  borderRadius: "20px",
  padding: "40px",
  textAlign: "center",
  boxShadow: "var(--shadow-md)",
};

const welcomeUser = {
  display: "flex",
  alignItems: "center",
  gap: "15px",
  justifyContent: "center",
  marginBottom: "30px",
};

const userAvatar = {
  width: "50px",
  height: "50px",
  borderRadius: "50%",
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "1.3rem",
  fontWeight: "bold",
};

const welcomeText = {
  margin: 0,
  fontSize: "1.1rem",
  color: "var(--text-main)",
  textAlign: "left",
};

const welcomeSubtext = {
  margin: "5px 0 0",
  fontSize: "0.9rem",
  color: "var(--text-secondary)",
  textAlign: "left",
};

const fechasPreview = {
  marginBottom: "30px",
};

const fechasPreviewTitle = {
  fontSize: "0.9rem",
  color: "var(--text-secondary)",
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  marginBottom: "15px",
};

const fechasGrid = {
  display: "flex",
  gap: "15px",
  justifyContent: "center",
  flexWrap: "wrap",
};

const fechaCard = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  padding: "12px 18px",
  background: "var(--background-section)",
  borderRadius: "12px",
  border: "1px solid var(--border-light)",
};

const fechaCardDate = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  padding: "8px 12px",
  background: "var(--primary-gold)",
  borderRadius: "8px",
  color: "white",
};

const fechaCardMonth = {
  fontSize: "0.7rem",
  textTransform: "uppercase",
};

const fechaCardDay = {
  fontSize: "1.3rem",
  fontWeight: "bold",
  lineHeight: "1",
};

const fechaCardInfo = {
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: "3px",
};

const fechaCardRange = {
  fontSize: "0.85rem",
  color: "var(--text-main)",
  fontWeight: "500",
};

const fechaCardCupos = {
  fontSize: "0.8rem",
  color: "var(--success)",
  fontWeight: "600",
};

const btnStartReserva = {
  display: "inline-flex",
  alignItems: "center",
  gap: "12px",
  padding: "18px 45px",
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white",
  border: "none",
  borderRadius: "35px",
  fontSize: "1.15rem",
  fontWeight: "600",
  cursor: "pointer",
  boxShadow: "0 6px 25px rgba(193, 169, 25, 0.4)",
  transition: "all 0.3s ease",
};

const ctaNote = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
  marginTop: "20px",
  fontSize: "0.9rem",
  color: "var(--text-light)",
};

// No fechas
const noFechasContainer = {
  padding: "30px",
};

const noFechasIcon = {
  fontSize: "3rem",
  marginBottom: "15px",
};

const noFechasTitle = {
  fontSize: "1.3rem",
  color: "var(--text-main)",
  margin: "0 0 10px 0",
};

const noFechasText = {
  color: "var(--text-secondary)",
  margin: "0 0 20px 0",
};

const btnConsultar = {
  display: "inline-block",
  padding: "14px 30px",
  background: "#25D366",
  color: "white",
  borderRadius: "30px",
  textDecoration: "none",
  fontWeight: "600",
};

// Form container
const formContainer = {
  background: "var(--background-card)",
  borderRadius: "20px",
  padding: "40px",
  boxShadow: "var(--shadow-md)",
};

// Steps
const stepsContainer = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "center",
  marginBottom: "40px",
  gap: "0",
};

const stepWrapper = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  position: "relative",
};

const stepCircle = {
  width: "50px",
  height: "50px",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "1.2rem",
  transition: "all 0.3s ease",
  marginBottom: "10px",
};

const stepLabel = {
  fontSize: "0.8rem",
  textAlign: "center",
  maxWidth: "80px",
  transition: "all 0.3s ease",
};

const stepLine = {
  position: "absolute",
  top: "25px",
  left: "calc(50% + 30px)",
  width: "60px",
  height: "3px",
  borderRadius: "2px",
  transition: "all 0.3s ease",
};

// Step content
const stepContent = {
  animation: "fadeIn 0.4s ease",
};

const stepTitle = {
  fontSize: "1.4rem",
  fontWeight: "600",
  color: "var(--text-main)",
  margin: "0 0 10px 0",
  textAlign: "center",
};

const stepSubtitle = {
  fontSize: "0.95rem",
  color: "var(--text-secondary)",
  margin: "0 0 30px 0",
  textAlign: "center",
};

// Fields
const fieldGroup = {
  marginBottom: "25px",
  position: "relative",
};

const fieldLabel = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  marginBottom: "10px",
  fontSize: "0.95rem",
  fontWeight: "600",
  color: "var(--text-main)",
};

const fieldIcon = {
  fontSize: "1.1rem",
};

const optionalTag = {
  marginLeft: "auto",
  fontSize: "0.75rem",
  color: "var(--text-muted)",
  fontWeight: "normal",
  background: "var(--background-alt)",
  padding: "3px 8px",
  borderRadius: "10px",
};

const selectWrapper = {
  position: "relative",
};

const selectField = {
  width: "100%",
  padding: "16px 45px 16px 18px",
  borderRadius: "14px",
  border: "2px solid var(--border-color)",
  fontSize: "1rem",
  background: "var(--background-input)",
  color: "var(--text-main)",
  cursor: "pointer",
  appearance: "none",
  transition: "all 0.3s ease",
  outline: "none",
};

const selectArrow = {
  position: "absolute",
  right: "18px",
  top: "50%",
  transform: "translateY(-50%)",
  fontSize: "0.8rem",
  color: "var(--text-muted)",
  pointerEvents: "none",
};

const inputField = {
  width: "100%",
  padding: "16px 18px",
  borderRadius: "14px",
  border: "2px solid var(--border-color)",
  fontSize: "1rem",
  background: "var(--background-input)",
  color: "var(--text-main)",
  outline: "none",
  transition: "all 0.3s ease",
  boxSizing: "border-box",
};

const textareaField = {
  width: "100%",
  padding: "16px 18px",
  borderRadius: "14px",
  border: "2px solid var(--border-color)",
  fontSize: "1rem",
  background: "var(--background-input)",
  color: "var(--text-main)",
  outline: "none",
  resize: "vertical",
  fontFamily: "inherit",
  minHeight: "100px",
  boxSizing: "border-box",
};

const helperText = {
  display: "block",
  marginTop: "8px",
  fontSize: "0.85rem",
  color: "var(--text-light)",
};

const charCounter = {
  position: "absolute",
  right: "15px",
  bottom: "15px",
  fontSize: "0.75rem",
  color: "var(--text-muted)",
};

// Personas selector
const personasSelector = {
  display: "flex",
  alignItems: "center",
  gap: "25px",
  justifyContent: "center",
  padding: "15px 0",
};

const personasBtn = {
  width: "50px",
  height: "50px",
  borderRadius: "50%",
  border: "2px solid var(--primary-gold)",
  background: "var(--background-card)",
  color: "var(--primary-gold)",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "all 0.3s ease",
};

const personasDisplay = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  minWidth: "80px",
};

const personasNum = {
  fontSize: "2.5rem",
  fontWeight: "700",
  color: "var(--text-main)",
  lineHeight: "1",
};

const personasText = {
  fontSize: "0.9rem",
  color: "var(--text-secondary)",
};

// Price breakdown
const priceBreakdown = {
  background: "var(--background-section)",
  borderRadius: "16px",
  overflow: "hidden",
  marginBottom: "25px",
  border: "1px solid var(--border-light)",
};

const priceBreakdownHeader = {
  padding: "15px 20px",
  background: "var(--primary-gold-light)",
  fontWeight: "600",
  color: "var(--primary-gold)",
  fontSize: "0.9rem",
};

const priceBreakdownBody = {
  padding: "20px",
};

const priceRow = {
  display: "flex",
  justifyContent: "space-between",
  padding: "10px 0",
  color: "var(--text-secondary)",
  fontSize: "0.95rem",
};

const priceTotalRow = {
  display: "flex",
  justifyContent: "space-between",
  padding: "15px 0 5px",
  borderTop: "2px dashed var(--border-color)",
  marginTop: "10px",
  fontWeight: "600",
  fontSize: "1.1rem",
  color: "var(--text-main)",
};

const priceTotalAmount = {
  color: "var(--primary-gold)",
  fontSize: "1.4rem",
};

// Checkbox
const checkboxGroup = {
  marginTop: "20px",
};

const checkboxLabel = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  cursor: "pointer",
  padding: "15px 20px",
  background: "var(--background-alt)",
  borderRadius: "12px",
  transition: "all 0.3s ease",
  color: "var(--text-main)",
};

const checkboxInput = {
  display: "none",
};

const checkboxCustom = {
  width: "24px",
  height: "24px",
  borderRadius: "6px",
  border: "2px solid var(--primary-gold)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "var(--background-card)",
  transition: "all 0.3s ease",
};

// Form actions
const formActions = {
  display: "flex",
  gap: "15px",
  justifyContent: "flex-end",
  marginTop: "30px",
  flexWrap: "wrap",
};

const btnCancel = {
  padding: "14px 28px",
  background: "var(--background-alt)",
  color: "var(--text-secondary)",
  border: "none",
  borderRadius: "30px",
  fontSize: "1rem",
  fontWeight: "500",
  cursor: "pointer",
  transition: "all 0.3s ease",
};

const btnBack = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  padding: "14px 28px",
  background: "var(--background-alt)",
  color: "var(--text-secondary)",
  border: "none",
  borderRadius: "30px",
  fontSize: "1rem",
  fontWeight: "500",
  cursor: "pointer",
  transition: "all 0.3s ease",
};

const btnNext = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  padding: "14px 35px",
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white",
  border: "none",
  borderRadius: "30px",
  fontSize: "1rem",
  fontWeight: "600",
  cursor: "pointer",
  boxShadow: "0 4px 15px rgba(193, 169, 25, 0.3)",
  transition: "all 0.3s ease",
};

const btnConfirm = {
  display: "inline-flex",
  alignItems: "center",
  gap: "10px",
  padding: "16px 40px",
  background: "linear-gradient(135deg, #4CAF50 0%, #2e7d32 100%)",
  color: "white",
  border: "none",
  borderRadius: "30px",
  fontSize: "1.05rem",
  fontWeight: "600",
  cursor: "pointer",
  boxShadow: "0 4px 15px rgba(76, 175, 80, 0.3)",
  transition: "all 0.3s ease",
};

const spinnerSmall = {
  width: "20px",
  height: "20px",
  border: "3px solid rgba(255,255,255,0.3)",
  borderTop: "3px solid white",
  borderRadius: "50%",
  animation: "spin 1s linear infinite",
};

// Review section
const reviewSection = {
  display: "flex",
  flexDirection: "column",
  gap: "20px",
  marginBottom: "25px",
};

const reviewCard = {
  background: "var(--background-alt)",
  borderRadius: "16px",
  overflow: "hidden",
};

const reviewCardHeader = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  padding: "15px 20px",
  background: "var(--background-section)",
  fontWeight: "600",
  color: "var(--text-main)",
};

const reviewCardIcon = {
  fontSize: "1.2rem",
};

const reviewCardBody = {
  padding: "20px",
};

const reviewItem = {
  display: "flex",
  justifyContent: "space-between",
  padding: "12px 0",
  borderBottom: "1px solid var(--border-light)",
};

const reviewItemHighlight = {
  display: "flex",
  justifyContent: "space-between",
  padding: "15px 0 5px",
  borderTop: "2px dashed var(--border-color)",
  marginTop: "10px",
};

const reviewLabel = {
  color: "var(--text-secondary)",
  fontSize: "0.95rem",
};

const reviewValue = {
  fontWeight: "600",
  color: "var(--text-main)",
};

const reviewValueBig = {
  fontWeight: "700",
  color: "var(--primary-gold)",
  fontSize: "1.4rem",
};

const reviewComment = {
  margin: 0,
  color: "var(--text-secondary)",
  fontStyle: "italic",
  lineHeight: "1.6",
};

const confirmNotice = {
  display: "flex",
  gap: "15px",
  padding: "20px",
  background: "#e8f5e9",
  borderRadius: "14px",
  border: "1px solid #a5d6a7",
};

const confirmNoticeIcon = {
  fontSize: "2rem",
};

const confirmNoticeTitle = {
  margin: "0 0 5px",
  fontWeight: "600",
  color: "#2e7d32",
};

const confirmNoticeText = {
  margin: 0,
  fontSize: "0.9rem",
  color: "var(--text-secondary)",
};

// Success styles
const successMainContainer = {
  maxWidth: "600px",
  margin: "0 auto",
  position: "relative",
};

const confettiContainer = {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  overflow: "hidden",
  pointerEvents: "none",
};

const confettiPiece = {
  position: "absolute",
  width: "10px",
  height: "10px",
  borderRadius: "2px",
  animation: "confettiFall 3s ease-out forwards",
};

const successCard = {
  background: "var(--background-card)",
  borderRadius: "24px",
  padding: "50px 40px",
  boxShadow: "var(--shadow-lg)",
  textAlign: "center",
  position: "relative",
};

const successIconContainer = {
  marginBottom: "25px",
};

const successIconOuter = {
  display: "inline-block",
  padding: "10px",
  borderRadius: "50%",
  background: "linear-gradient(135deg, rgba(76, 175, 80, 0.2) 0%, rgba(46, 125, 50, 0.2) 100%)",
};

const successIconInner = {
  width: "90px",
  height: "90px",
  borderRadius: "50%",
  background: "linear-gradient(135deg, #4CAF50 0%, #2e7d32 100%)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  animation: "checkmark 0.5s ease-out",
};

const successTitle = {
  fontSize: "2rem",
  fontWeight: "700",
  color: "#2e7d32",
  margin: "0 0 10px",
};

const successSubtitle = {
  fontSize: "1.1rem",
  color: "var(--text-secondary)",
  margin: "0 0 30px",
};

const ticketContainer = {
  background: "var(--background-alt)",
  borderRadius: "16px",
  overflow: "hidden",
  textAlign: "left",
  marginBottom: "30px",
};

const ticketHeader = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  padding: "15px 20px",
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white",
};

const ticketIcon = {
  fontSize: "1.3rem",
};

const ticketLabel = {
  fontSize: "0.8rem",
  fontWeight: "600",
  letterSpacing: "1px",
};

const ticketBody = {
  padding: "25px",
};

const ticketRow = {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: "15px",
};

const ticketCol = {
  display: "flex",
  flexDirection: "column",
  gap: "5px",
};

const ticketFieldLabel = {
  fontSize: "0.75rem",
  color: "var(--text-light)",
  textTransform: "uppercase",
};

const ticketFieldValue = {
  fontSize: "1.1rem",
  fontWeight: "600",
  color: "var(--text-main)",
};

const ticketBadge = {
  display: "inline-block",
  padding: "4px 12px",
  background: "#fff3cd",
  color: "#856404",
  borderRadius: "20px",
  fontSize: "0.85rem",
  fontWeight: "600",
};

const ticketDivider = {
  display: "flex",
  alignItems: "center",
  margin: "20px 0",
};

const ticketDividerLine = {
  flex: 1,
  height: "2px",
  background: "var(--border-color)",
  borderRadius: "1px",
};

const ticketDividerIcon = {
  padding: "0 15px",
  fontSize: "1.2rem",
};

const ticketMainInfo = {
  marginBottom: "20px",
};

const ticketTourName = {
  fontSize: "1.3rem",
  fontWeight: "700",
  color: "var(--text-main)",
  margin: "0 0 15px",
};

const ticketDateRange = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "20px",
};

const ticketDateBox = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  padding: "12px 20px",
  background: "var(--background-section)",
  borderRadius: "10px",
};

const ticketDateLabel = {
  fontSize: "0.7rem",
  color: "var(--text-light)",
  textTransform: "uppercase",
};

const ticketDateValue = {
  fontSize: "1rem",
  fontWeight: "600",
  color: "var(--text-main)",
};

const ticketArrow = {
  fontSize: "1.5rem",
  color: "var(--primary-gold)",
};

const ticketFooterInfo = {
  display: "flex",
  justifyContent: "space-around",
  paddingTop: "20px",
  borderTop: "2px dashed var(--border-color)",
};

const ticketFooterItem = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
};

const ticketFooterIcon = {
  fontSize: "1.2rem",
};

const ticketPrice = {
  fontWeight: "700",
  color: "var(--primary-gold)",
  fontSize: "1.2rem",
};

const ticketEmailSection = {
  display: "flex",
  alignItems: "center",
  gap: "15px",
  padding: "20px",
  background: "#e8f5e9",
  borderTop: "1px solid #c8e6c9",
};

const ticketEmailIcon = {
  fontSize: "2rem",
};

const ticketEmailLabel = {
  display: "block",
  fontSize: "0.85rem",
  color: "var(--text-secondary)",
};

const ticketEmailValue = {
  display: "block",
  fontWeight: "600",
  color: "#2e7d32",
  marginTop: "3px",
};

const nextStepsContainer = {
  marginBottom: "30px",
};

const nextStepsTitle = {
  fontSize: "1rem",
  fontWeight: "600",
  color: "var(--text-main)",
  marginBottom: "15px",
};

const nextStepsList = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
};

const nextStepItem = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  padding: "12px 15px",
  background: "var(--background-alt)",
  borderRadius: "10px",
  fontSize: "0.95rem",
  color: "var(--text-secondary)",
  textAlign: "left",
};

const nextStepNumber = {
  width: "28px",
  height: "28px",
  borderRadius: "50%",
  background: "var(--primary-gold)",
  color: "white",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: "600",
  fontSize: "0.9rem",
  flexShrink: 0,
};

const successActions = {
  display: "flex",
  gap: "15px",
  justifyContent: "center",
  flexWrap: "wrap",
};

const btnPrimaryAction = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  padding: "14px 30px",
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white",
  borderRadius: "30px",
  textDecoration: "none",
  fontWeight: "600",
  transition: "all 0.3s ease",
};

const btnWhatsappAction = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  padding: "14px 30px",
  background: "#25D366",
  color: "white",
  borderRadius: "30px",
  textDecoration: "none",
  fontWeight: "600",
  transition: "all 0.3s ease",
};

const btnNewReservation = {
  marginTop: "25px",
  padding: "12px 30px",
  background: "transparent",
  color: "var(--text-secondary)",
  border: "2px solid var(--border-color)",
  borderRadius: "30px",
  fontSize: "0.95rem",
  fontWeight: "500",
  cursor: "pointer",
  transition: "all 0.3s ease",
};
