"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { crearPreReserva } from "@/app/services/services";
import Swal from "sweetalert2";
import styles from "./TourSidebarReserva.module.css";

export default function TourSidebarReserva({ tour }) {
  const { data: session, status } = useSession();
  const [expanded, setExpanded] = useState(false);
  const [paso, setPaso] = useState(1);
  const [mobileMinimized, setMobileMinimized] = useState(false);

  // Datos de la reserva
  const [fechaSeleccionada, setFechaSeleccionada] = useState("");
  const [numPersonas, setNumPersonas] = useState(1);
  const [comentarios, setComentarios] = useState("");

  // Datos personales
  const [datosPersonales, setDatosPersonales] = useState({
    nombre: "",
    email: "",
    telefono: "",
  });

  const [enviando, setEnviando] = useState(false);

  const token = session?.accessToken || session?.user?.accessToken;
  const isLoggedIn = status === "authenticated" && session;

  useEffect(() => {
    if (session?.user) {
      setDatosPersonales({
        nombre: session.user.name || session.user.nombre || "",
        email: session.user.email || "",
        telefono: session.user.telefono || "",
      });
    }
  }, [session]);

  const fechasDisponibles = (tour.fechas || []).filter(f => {
    const cuposLibres = f.cupos_totales - (f.cupos_ocupados || 0);
    return cuposLibres > 0 && f.estado === "abierta";
  });

  const fechaInfo = fechasDisponibles.find(f => String(f.id) === fechaSeleccionada);
  const cuposDisponibles = fechaInfo ? fechaInfo.cupos_totales - (fechaInfo.cupos_ocupados || 0) : 10;
  const precioTotal = (tour.precio_pp || 0) * numPersonas;

  const formatearFecha = (fechaStr) => {
    if (!fechaStr) return "";
    const fecha = new Date(fechaStr);
    return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  };

  const handleReservar = async () => {
    if (!fechaSeleccionada) {
      Swal.fire("Atención", "Selecciona una fecha de salida", "warning");
      return;
    }
    if (!datosPersonales.nombre || !datosPersonales.email) {
      Swal.fire("Atención", "Completa tu nombre y email", "warning");
      return;
    }

    const result = await Swal.fire({
      title: '¿Confirmar Pre-Reserva?',
      html: `
        <div style="text-align: left; font-size: 0.95rem;">
          <p><strong>Tour:</strong> ${tour.nombre}</p>
          <p><strong>Fecha:</strong> ${fechaInfo?.fecha_inicio} → ${fechaInfo?.fecha_fin}</p>
          <p><strong>Personas:</strong> ${numPersonas}</p>
          <p><strong>Total:</strong> $${precioTotal} USD</p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#C1A919',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Confirmar',
      cancelButtonText: 'Revisar',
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
          email: datosPersonales.email,
          telefono: datosPersonales.telefono,
        }
      };

      const response = await crearPreReserva(tour.id, payload, token);

      Swal.fire({
        title: '¡Reserva Enviada!',
        html: `
          <p>Tu pre-reserva <strong>#${response.reserva?.id || response.id}</strong> fue registrada.</p>
          <p>Recibirás un correo de confirmación en <strong>${datosPersonales.email}</strong></p>
        `,
        icon: 'success',
        confirmButtonColor: '#C1A919',
      });

      setExpanded(false);
      setFechaSeleccionada("");
      setNumPersonas(1);
      setComentarios("");

    } catch (error) {
      Swal.fire("Error", error.message || "No se pudo procesar tu reserva.", "error");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      {/* Botón flotante cuando está minimizado en móvil */}
      {mobileMinimized && (
        <button
          className={styles.mobileFloatingBtn}
          onClick={() => setMobileMinimized(false)}
        >
          <span className={styles.floatingBtnPrice}>${tour.precio_pp || 0}</span>
          <span className={styles.floatingBtnText}>Reservar</span>
        </button>
      )}

      <div
        id="sidebar-reserva"
        className={`${styles.sidebar} ${mobileMinimized ? styles.sidebarMinimized : ''}`}
      >
        <div className={styles.card}>
          {/* Botón para cerrar/minimizar en móvil */}
          <button
            className={styles.mobileCloseBtn}
            onClick={() => setMobileMinimized(true)}
            aria-label="Minimizar"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </button>

          {/* Header con precio */}
          <div className={styles.priceHeader}>
          <span className={styles.priceLabel}>Desde</span>
          <div className={styles.priceRow}>
            <span className={styles.priceValue}>${tour.precio_pp || 0}</span>
            <span className={styles.priceUnit}>USD / persona</span>
          </div>
        </div>

        {/* Info rápida */}
        <div className={styles.quickInfo}>
          <div className={styles.infoItem}>
            <span className={styles.infoIcon}>⏱️</span>
            <span>{tour.duracion || "5 días"}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoIcon}>👥</span>
            <span>Máx. {tour.capacidad || 15} personas</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoIcon}>📍</span>
            <span>{tour.ubicacion || "Ecuador"}</span>
          </div>
        </div>

        {/* Próximas fechas */}
        {fechasDisponibles.length > 0 && !expanded && (
          <div className={styles.fechasPreview}>
            <h4 className={styles.fechasTitle}>Próximas salidas</h4>
            <div className={styles.fechasList}>
              {fechasDisponibles.slice(0, 2).map(f => (
                <div key={f.id} className={styles.fechaItem}>
                  <div className={styles.fechaDate}>
                    <span className={styles.fechaDay}>{new Date(f.fecha_inicio).getDate()}</span>
                    <span className={styles.fechaMonth}>
                      {new Date(f.fecha_inicio).toLocaleDateString('es-ES', { month: 'short' })}
                    </span>
                  </div>
                  <div className={styles.fechaInfo}>
                    <span className={styles.fechaCupos}>
                      {f.cupos_totales - (f.cupos_ocupados || 0)} cupos
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Estado no logueado */}
        {!isLoggedIn && (
          <div className={styles.loginSection}>
            <p className={styles.loginText}>Inicia sesión para reservar</p>
            <Link href={`/content/login?redirect=/content/tours/${tour.slug}`} className={styles.btnLogin}>
              Iniciar Sesión
            </Link>
            <Link href={`/auth/register?redirect=/content/tours/${tour.slug}`} className={styles.btnRegisterLink}>
              ¿No tienes cuenta? Regístrate
            </Link>
          </div>
        )}

        {/* Formulario expandido */}
        {isLoggedIn && expanded && (
          <div className={styles.formSection}>
            {/* Paso 1: Selección */}
            {paso === 1 && (
              <>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Fecha de salida</label>
                  <select
                    value={fechaSeleccionada}
                    onChange={(e) => setFechaSeleccionada(e.target.value)}
                    className={styles.selectField}
                  >
                    <option value="">Seleccionar fecha...</option>
                    {fechasDisponibles.map(f => (
                      <option key={f.id} value={f.id}>
                        {formatearFecha(f.fecha_inicio)} - {formatearFecha(f.fecha_fin)} ({f.cupos_totales - (f.cupos_ocupados || 0)} cupos)
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Personas</label>
                  <div className={styles.personasControl}>
                    <button
                      type="button"
                      onClick={() => setNumPersonas(Math.max(1, numPersonas - 1))}
                      className={styles.personasBtn}
                      disabled={numPersonas <= 1}
                    >
                      −
                    </button>
                    <span className={styles.personasNum}>{numPersonas}</span>
                    <button
                      type="button"
                      onClick={() => setNumPersonas(Math.min(cuposDisponibles, numPersonas + 1))}
                      className={styles.personasBtn}
                      disabled={numPersonas >= cuposDisponibles}
                    >
                      +
                    </button>
                  </div>
                </div>

                {fechaSeleccionada && (
                  <div className={styles.totalBox}>
                    <span>Total</span>
                    <span className={styles.totalValue}>${precioTotal} USD</span>
                  </div>
                )}

                <button
                  onClick={() => setPaso(2)}
                  className={styles.btnPrimary}
                  disabled={!fechaSeleccionada}
                >
                  Continuar
                </button>
              </>
            )}

            {/* Paso 2: Datos */}
            {paso === 2 && (
              <>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Nombre completo</label>
                  <input
                    type="text"
                    value={datosPersonales.nombre}
                    onChange={(e) => setDatosPersonales({...datosPersonales, nombre: e.target.value})}
                    className={styles.inputField}
                    placeholder="Tu nombre"
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Email</label>
                  <input
                    type="email"
                    value={datosPersonales.email}
                    onChange={(e) => setDatosPersonales({...datosPersonales, email: e.target.value})}
                    className={styles.inputField}
                    placeholder="tu@email.com"
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Teléfono (opcional)</label>
                  <input
                    type="tel"
                    value={datosPersonales.telefono}
                    onChange={(e) => setDatosPersonales({...datosPersonales, telefono: e.target.value})}
                    className={styles.inputField}
                    placeholder="+593 99 999 9999"
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Comentarios (opcional)</label>
                  <textarea
                    value={comentarios}
                    onChange={(e) => setComentarios(e.target.value)}
                    className={styles.textareaField}
                    placeholder="Solicitudes especiales..."
                    rows={2}
                  />
                </div>

                <div className={styles.totalBox}>
                  <span>Total a pagar</span>
                  <span className={styles.totalValue}>${precioTotal} USD</span>
                </div>

                <div className={styles.formActions}>
                  <button onClick={() => setPaso(1)} className={styles.btnSecondary}>
                    Atrás
                  </button>
                  <button
                    onClick={handleReservar}
                    className={styles.btnConfirm}
                    disabled={enviando}
                  >
                    {enviando ? "Procesando..." : "Reservar"}
                  </button>
                </div>
              </>
            )}

            <button onClick={() => { setExpanded(false); setPaso(1); }} className={styles.btnCancel}>
              Cancelar
            </button>
          </div>
        )}

        {/* CTA inicial */}
        {isLoggedIn && !expanded && (
          <>
            {fechasDisponibles.length === 0 ? (
              <div className={styles.noFechas}>
                <p>Sin fechas disponibles</p>
                <a
                  href={`https://wa.me/593987297703?text=Hola! Me interesa el tour ${tour.nombre}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.btnWhatsapp}
                >
                  Consultar por WhatsApp
                </a>
              </div>
            ) : (
              <button onClick={() => setExpanded(true)} className={styles.btnReservar}>
                Reservar Ahora
              </button>
            )}
          </>
        )}

        {/* WhatsApp siempre visible */}
        <a
          href={`https://wa.me/593987297703?text=Hola! Tengo una consulta sobre el tour ${tour.nombre}`}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.whatsappLink}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          ¿Dudas? Escríbenos
        </a>
        </div>

        {/* Garantías */}
        <div className={styles.guarantees}>
          <div className={styles.guaranteeItem}>
            <span>✓</span> Confirmación inmediata
          </div>
          <div className={styles.guaranteeItem}>
            <span>✓</span> Pago seguro
          </div>
          <div className={styles.guaranteeItem}>
            <span>✓</span> Cancelación flexible
          </div>
        </div>
      </div>
    </>
  );
}
