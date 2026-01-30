"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { fetchMiReserva, crearComentario } from "@/app/services/services";
import Swal from "sweetalert2";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const ESTADOS_RESERVA = {
  pre_reserva: { label: "⏳ Pre-reserva", color: "#f0ad4e", bg: "#fff8e6", icon: "⏳" },
  confirmada: { label: "✅ Confirmada", color: "#28a745", bg: "#e8f5e9", icon: "✅" },
  cancelada_cliente: { label: "❌ Cancelada por ti", color: "#dc3545", bg: "#ffeaea", icon: "❌" },
  cancelada_operador: { label: "🚫 Cancelada por operador", color: "#6c757d", bg: "#f5f5f5", icon: "🚫" },
};

const ESTADOS_PAGO = {
  pendiente: { label: "Pendiente", color: "#f0ad4e", icon: "🕒" },
  pagado: { label: "Pagado", color: "#28a745", icon: "💰" },
  reembolso_parcial: { label: "Reembolso parcial", color: "#17a2b8", icon: "↩️" },
  reembolso_total: { label: "Reembolso total", color: "#6c757d", icon: "↩️" },
};

export default function DetalleReservaPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [reserva, setReserva] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Estados para el formulario de comentario
  const [mostrarFormComentario, setMostrarFormComentario] = useState(false);
  const [comentario, setComentario] = useState("");
  const [calificacion, setCalificacion] = useState(5);
  const [enviandoComentario, setEnviandoComentario] = useState(false);
  const [comentarioEnviado, setComentarioEnviado] = useState(false);

  const token = session?.accessToken || session?.user?.accessToken;

  useEffect(() => {
    if (status === "loading") return;
    
    if (status === "unauthenticated" || !session) {
      router.push("/content/login");
      return;
    }

    loadReserva();
  }, [status, session, id, token]);

  const loadReserva = async () => {
    if (!token) return;
    
    try {
      const data = await fetchMiReserva(id, token);
      setReserva(data);
    } catch (error) {
      console.error("Error:", error);
      Swal.fire("Error", "No se pudo cargar la reserva", "error");
      router.push("/mis-reservas");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelar = async () => {
    const result = await Swal.fire({
      title: '¿Cancelar esta reserva?',
      html: `
        <div style="text-align: left; padding: 10px;">
          <p><strong>Políticas de cancelación:</strong></p>
          <ul style="font-size: 0.9rem; color: #666;">
            <li>Más de 30 días: Reembolso del 100%</li>
            <li>15-30 días: Reembolso del 50%</li>
            <li>Menos de 15 días: Sin reembolso</li>
          </ul>
        </div>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, cancelar reserva',
      cancelButtonText: 'No, mantener'
    });

    if (result.isConfirmed) {
      try {
        const res = await fetch(`${API_URL}/reservas/${id}/cancelar`, {
          method: "PATCH",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });

        if (res.ok) {
          await Swal.fire("Cancelada", "Tu reserva ha sido cancelada", "success");
          loadReserva();
        } else {
          throw new Error();
        }
      } catch (error) {
        Swal.fire("Error", "No se pudo cancelar. Contacta con soporte.", "error");
      }
    }
  };

  // Enviar comentario
  const handleEnviarComentario = async (e) => {
    e.preventDefault();
    
    if (!comentario.trim()) {
      Swal.fire("Atención", "Por favor escribe un comentario", "warning");
      return;
    }

    if (comentario.trim().length < 10) {
      Swal.fire("Atención", "El comentario debe tener al menos 10 caracteres", "warning");
      return;
    }

    setEnviandoComentario(true);

    try {
      await crearComentario(reserva.tour_id, {
        comentario: comentario.trim(),
        calificacion: calificacion
      }, token);

      setComentarioEnviado(true);
      setComentario("");
      setCalificacion(5);
      setMostrarFormComentario(false);
      
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "No se pudo enviar el comentario. Intenta de nuevo.", "error");
    } finally {
      setEnviandoComentario(false);
    }
  };

  if (loading) {
    return (
      <div style={loadingStyle}>
        <div style={spinnerStyle}></div>
        <p>Cargando reserva...</p>
      </div>
    );
  }

  if (!reserva) return null;

  const estadoReserva = ESTADOS_RESERVA[reserva.estado_reserva] || ESTADOS_RESERVA.pre_reserva;
  const estadoPago = ESTADOS_PAGO[reserva.estado_pago] || ESTADOS_PAGO.pendiente;
  
  // Solo puede comentar si la reserva está confirmada y pagada
  const puedeComenta = reserva.estado_reserva === "confirmada" && reserva.estado_pago === "pagado";

  return (
    <div style={pageStyle}>
      {/* HEADER */}
      <div style={headerStyle}>
        <Link href="/mis-reservas" style={backLinkStyle}>
          ← Volver a mis reservas
        </Link>
        <h1 style={titleStyle}>Reserva #{reserva.id}</h1>
      </div>

      {/* ESTADO PRINCIPAL */}
      <div style={{
        ...estadoHeroStyle,
        background: `linear-gradient(135deg, ${estadoReserva.bg} 0%, white 100%)`,
        borderColor: estadoReserva.color,
      }}>
        <span style={{ fontSize: "4rem" }}>{estadoReserva.icon}</span>
        <div>
          <h2 style={{ margin: 0, color: estadoReserva.color }}>{estadoReserva.label}</h2>
          <p style={{ margin: "5px 0 0", color: "#666" }}>
            {reserva.estado_reserva === "pre_reserva" && "Tu reserva está siendo procesada. Te contactaremos pronto."}
            {reserva.estado_reserva === "confirmada" && "¡Tu viaje está confirmado! Prepárate para la aventura."}
            {reserva.estado_reserva === "cancelada_cliente" && "Esta reserva fue cancelada a tu solicitud."}
            {reserva.estado_reserva === "cancelada_operador" && "Esta reserva fue cancelada por el operador."}
          </p>
        </div>
      </div>

      <div style={contentGridStyle}>
        {/* COLUMNA IZQUIERDA - INFO DEL TOUR */}
        <div style={cardStyle}>
          <h3 style={cardTitleStyle}>🏔️ Información del Tour</h3>
          
          <div style={infoRowStyle}>
            <span style={labelStyle}>Tour:</span>
            <span style={valueStyle}>{reserva.tour_nombre || `Tour #${reserva.tour_id}`}</span>
          </div>
          
          <div style={infoRowStyle}>
            <span style={labelStyle}>Fecha de salida:</span>
            <span style={valueStyle}>{reserva.fecha_inicio || "Por confirmar"}</span>
          </div>
          
          <div style={infoRowStyle}>
            <span style={labelStyle}>Fecha de regreso:</span>
            <span style={valueStyle}>{reserva.fecha_fin || "Por confirmar"}</span>
          </div>
          
          <div style={infoRowStyle}>
            <span style={labelStyle}>Pasajeros:</span>
            <span style={valueStyle}>{reserva.numero_personas} persona(s)</span>
          </div>

          {reserva.tour_slug && (
            <Link href={`/content/tours/${reserva.tour_slug}`} style={viewTourBtnStyle}>
              👁️ Ver detalles del tour
            </Link>
          )}
        </div>

        {/* COLUMNA DERECHA - PAGO */}
        <div style={cardStyle}>
          <h3 style={cardTitleStyle}>💳 Información de Pago</h3>
          
          <div style={precioDestacadoStyle}>
            <span style={{ fontSize: "0.9rem", color: "#666" }}>Total a pagar</span>
            <span style={{ fontSize: "2.5rem", fontWeight: "bold", color: "#C1A919" }}>
              ${reserva.monto_total || 0}
            </span>
            <span style={{ color: "#999" }}>{reserva.moneda || "USD"}</span>
          </div>

          <div style={infoRowStyle}>
            <span style={labelStyle}>Estado del pago:</span>
            <span style={{
              padding: "5px 12px",
              borderRadius: "20px",
              background: estadoPago.color + "20",
              color: estadoPago.color,
              fontWeight: "bold",
              fontSize: "0.9rem",
            }}>
              {estadoPago.icon} {estadoPago.label}
            </span>
          </div>

          {reserva.metodo_pago_externo && (
            <div style={infoRowStyle}>
              <span style={labelStyle}>Método de pago:</span>
              <span style={valueStyle}>{reserva.metodo_pago_externo}</span>
            </div>
          )}

          {reserva.referencia_pago && (
            <div style={infoRowStyle}>
              <span style={labelStyle}>Referencia:</span>
              <span style={valueStyle}>{reserva.referencia_pago}</span>
            </div>
          )}

          {reserva.fecha_pago && (
            <div style={infoRowStyle}>
              <span style={labelStyle}>Fecha de pago:</span>
              <span style={valueStyle}>{reserva.fecha_pago}</span>
            </div>
          )}

          {reserva.estado_pago === "pendiente" && reserva.estado_reserva === "pre_reserva" && (
            <div style={pagoInfoBoxStyle}>
              <h4 style={{ margin: "0 0 10px 0" }}>📞 ¿Cómo pagar?</h4>
              <p style={{ margin: 0, fontSize: "0.9rem" }}>
                Contáctanos por WhatsApp para coordinar el pago y confirmar tu reserva.
              </p>
              <a 
                href={`https://wa.me/593985676029?text=Hola! Quiero pagar mi reserva #${reserva.id} por $${reserva.monto_total} USD`}
                target="_blank"
                rel="noopener noreferrer"
                style={whatsappBtnStyle}
              >
                📱 Pagar por WhatsApp
              </a>
            </div>
          )}
        </div>
      </div>

      {/* ⭐ SECCIÓN DE COMENTARIOS - SOLO SI ESTÁ CONFIRMADA Y PAGADA */}
      {puedeComenta && (
        <div style={{...cardStyle, marginTop: "30px"}}>
          <h3 style={cardTitleStyle}>⭐ Comparte tu experiencia</h3>
          
          {comentarioEnviado ? (
            // Mensaje de éxito
            <div style={comentarioExitoStyle}>
              <div style={iconoExitoStyle}>✓</div>
              <h4 style={{ margin: "0 0 10px 0", color: "#2e7d32" }}>
                ¡Gracias por tu opinión!
              </h4>
              <p style={{ margin: 0, color: "#666", fontSize: "0.95rem" }}>
                Tu comentario ha sido enviado y está siendo revisado por nuestro equipo. 
                Aparecerá publicado una vez sea aprobado.
              </p>
              <button 
                onClick={() => setComentarioEnviado(false)} 
                style={btnEscribirOtroStyle}
              >
                Escribir otro comentario
              </button>
            </div>
          ) : !mostrarFormComentario ? (
            // Invitación a comentar
            <div style={invitacionComentarStyle}>
              <span style={{ fontSize: "3rem" }}>💬</span>
              <h4 style={{ margin: "10px 0", color: "#333" }}>
                ¿Cómo fue tu experiencia en {reserva.tour_nombre}?
              </h4>
              <p style={{ color: "#666", margin: "0 0 20px 0" }}>
                Tu opinión ayuda a otros viajeros a elegir su próxima aventura
              </p>
              <button 
                onClick={() => setMostrarFormComentario(true)}
                style={btnDejarComentarioStyle}
              >
                ✍️ Dejar mi comentario
              </button>
            </div>
          ) : (
            // Formulario de comentario
            <form onSubmit={handleEnviarComentario} style={formComentarioStyle}>
              {/* Calificación con estrellas */}
              <div style={{ marginBottom: "20px" }}>
                <label style={labelFormStyle}>Tu calificación</label>
                <div style={estrellasContainerStyle}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setCalificacion(star)}
                      style={{
                        ...btnEstrellaStyle,
                        color: star <= calificacion ? "#FFD700" : "#ddd",
                        transform: star <= calificacion ? "scale(1.1)" : "scale(1)"
                      }}
                    >
                      ★
                    </button>
                  ))}
                  <span style={{ marginLeft: "15px", color: "#666", fontSize: "0.9rem" }}>
                    {calificacion === 5 && "¡Excelente!"}
                    {calificacion === 4 && "Muy bueno"}
                    {calificacion === 3 && "Bueno"}
                    {calificacion === 2 && "Regular"}
                    {calificacion === 1 && "Malo"}
                  </span>
                </div>
              </div>

              {/* Textarea */}
              <div style={{ marginBottom: "20px" }}>
                <label style={labelFormStyle}>Tu comentario</label>
                <textarea
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  placeholder="Cuéntanos sobre tu experiencia... ¿Qué fue lo que más te gustó? ¿Lo recomendarías a otros viajeros?"
                  style={textareaStyle}
                  rows={4}
                  maxLength={1000}
                />
                <div style={contadorStyle}>
                  {comentario.length}/1000 caracteres
                </div>
              </div>

              {/* Botones */}
              <div style={{ display: "flex", gap: "15px", justifyContent: "flex-end" }}>
                <button 
                  type="button"
                  onClick={() => setMostrarFormComentario(false)}
                  style={btnCancelarComentarioStyle}
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={enviandoComentario || !comentario.trim()}
                  style={{
                    ...btnEnviarComentarioStyle,
                    opacity: enviandoComentario || !comentario.trim() ? 0.6 : 1,
                    cursor: enviandoComentario || !comentario.trim() ? "not-allowed" : "pointer"
                  }}
                >
                  {enviandoComentario ? "⏳ Enviando..." : "📤 Enviar comentario"}
                </button>
              </div>

              <p style={disclaimerStyle}>
                🛡️ Tu comentario será revisado antes de publicarse para mantener 
                la calidad de nuestra comunidad.
              </p>
            </form>
          )}
        </div>
      )}

      {/* TIMELINE / HISTORIAL */}
      <div style={{...cardStyle, marginTop: "30px"}}>
        <h3 style={cardTitleStyle}>📋 Historial de la Reserva</h3>
        
        <div style={timelineStyle}>
          <div style={timelineItemStyle}>
            <div style={timelineDotStyle}>1</div>
            <div>
              <strong>Reserva creada</strong>
              <p style={{ margin: "5px 0 0", color: "#666", fontSize: "0.85rem" }}>
                {new Date(reserva.created_at).toLocaleString('es-ES')}
              </p>
            </div>
          </div>

          {reserva.estado_pago === "pagado" && (
            <div style={timelineItemStyle}>
              <div style={{...timelineDotStyle, background: "#28a745"}}>2</div>
              <div>
                <strong>Pago confirmado</strong>
                <p style={{ margin: "5px 0 0", color: "#666", fontSize: "0.85rem" }}>
                  {reserva.fecha_pago || "Fecha no registrada"}
                </p>
              </div>
            </div>
          )}

          {reserva.estado_reserva === "confirmada" && (
            <div style={timelineItemStyle}>
              <div style={{...timelineDotStyle, background: "#28a745"}}>✓</div>
              <div>
                <strong>Reserva confirmada</strong>
                <p style={{ margin: "5px 0 0", color: "#666", fontSize: "0.85rem" }}>
                  ¡Todo listo para tu viaje!
                </p>
              </div>
            </div>
          )}

          {reserva.estado_reserva.includes("cancelada") && (
            <div style={timelineItemStyle}>
              <div style={{...timelineDotStyle, background: "#dc3545"}}>✕</div>
              <div>
                <strong>Reserva cancelada</strong>
                {reserva.motivo_cancelacion && (
                  <p style={{ margin: "5px 0 0", color: "#666", fontSize: "0.85rem" }}>
                    Motivo: {reserva.motivo_cancelacion}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ACCIONES */}
      <div style={actionsContainerStyle}>
        {reserva.estado_reserva === "pre_reserva" && (
          <button onClick={handleCancelar} style={cancelBtnStyle}>
            ❌ Cancelar Reserva
          </button>
        )}

        <a 
          href={`https://wa.me/593985676029?text=Hola, tengo una consulta sobre mi reserva #${reserva.id}`}
          target="_blank"
          rel="noopener noreferrer"
          style={supportBtnStyle}
        >
          💬 ¿Necesitas ayuda?
        </a>
      </div>

      {/* NOTAS DEL CLIENTE */}
      {reserva.comentarios_cliente && (
        <div style={{...cardStyle, marginTop: "20px", background: "#f9f9f9"}}>
          <h4 style={{ margin: "0 0 10px 0" }}>📝 Tus notas</h4>
          <p style={{ margin: 0, color: "#666" }}>{reserva.comentarios_cliente}</p>
        </div>
      )}
    </div>
  );
}

// ==========================================
// ESTILOS
// ==========================================
const pageStyle = {
  maxWidth: "900px",
  margin: "0 auto",
  padding: "30px 20px",
  fontFamily: "'Segoe UI', sans-serif",
};

const loadingStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "50vh",
};

const spinnerStyle = {
  width: "40px",
  height: "40px",
  border: "3px solid #f0f0f0",
  borderTop: "3px solid #C1A919",
  borderRadius: "50%",
  animation: "spin 1s linear infinite",
};

const headerStyle = {
  marginBottom: "30px",
};

const backLinkStyle = {
  color: "#C1A919",
  textDecoration: "none",
  fontSize: "0.95rem",
  fontWeight: "500",
};

const titleStyle = {
  margin: "10px 0 0 0",
  fontSize: "1.8rem",
  color: "#333",
};

const estadoHeroStyle = {
  display: "flex",
  alignItems: "center",
  gap: "20px",
  padding: "25px 30px",
  borderRadius: "15px",
  border: "2px solid",
  marginBottom: "30px",
};

const contentGridStyle = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "25px",
};

const cardStyle = {
  background: "white",
  borderRadius: "15px",
  padding: "25px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
};

const cardTitleStyle = {
  margin: "0 0 20px 0",
  fontSize: "1.1rem",
  color: "#333",
  paddingBottom: "10px",
  borderBottom: "2px solid #f0f0f0",
};

const infoRowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "12px 0",
  borderBottom: "1px solid #f5f5f5",
};

const labelStyle = {
  color: "#666",
  fontSize: "0.9rem",
};

const valueStyle = {
  fontWeight: "500",
  color: "#333",
};

const viewTourBtnStyle = {
  display: "block",
  marginTop: "20px",
  padding: "12px",
  background: "#f0f0f0",
  color: "#333",
  textAlign: "center",
  borderRadius: "10px",
  textDecoration: "none",
  fontWeight: "500",
};

const precioDestacadoStyle = {
  textAlign: "center",
  padding: "20px",
  background: "#fffaf0",
  borderRadius: "12px",
  marginBottom: "20px",
};

const pagoInfoBoxStyle = {
  marginTop: "20px",
  padding: "20px",
  background: "#e8f5e9",
  borderRadius: "12px",
  textAlign: "center",
};

const whatsappBtnStyle = {
  display: "inline-block",
  marginTop: "15px",
  padding: "12px 25px",
  background: "#25D366",
  color: "white",
  borderRadius: "25px",
  textDecoration: "none",
  fontWeight: "bold",
};

const timelineStyle = {
  position: "relative",
  paddingLeft: "30px",
};

const timelineItemStyle = {
  display: "flex",
  gap: "15px",
  marginBottom: "20px",
  position: "relative",
};

const timelineDotStyle = {
  width: "30px",
  height: "30px",
  borderRadius: "50%",
  background: "#C1A919",
  color: "white",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: "bold",
  fontSize: "0.8rem",
  flexShrink: 0,
};

const actionsContainerStyle = {
  display: "flex",
  gap: "15px",
  justifyContent: "center",
  marginTop: "30px",
};

const cancelBtnStyle = {
  padding: "12px 30px",
  background: "#ffeaea",
  color: "#dc3545",
  border: "1px solid #dc3545",
  borderRadius: "25px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "0.95rem",
};

const supportBtnStyle = {
  padding: "12px 30px",
  background: "#f0f0f0",
  color: "#333",
  borderRadius: "25px",
  textDecoration: "none",
  fontWeight: "500",
  fontSize: "0.95rem",
};

// ⭐ ESTILOS PARA COMENTARIOS
const invitacionComentarStyle = {
  textAlign: "center",
  padding: "30px 20px",
  background: "linear-gradient(135deg, #fffaf0 0%, #fff 100%)",
  borderRadius: "12px",
  border: "1px dashed #C1A919",
};

const btnDejarComentarioStyle = {
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white",
  padding: "14px 35px",
  borderRadius: "30px",
  border: "none",
  fontSize: "1rem",
  fontWeight: "bold",
  cursor: "pointer",
  boxShadow: "0 4px 15px rgba(193, 169, 25, 0.3)",
};

const comentarioExitoStyle = {
  textAlign: "center",
  padding: "40px 30px",
  background: "linear-gradient(135deg, #e8f5e9 0%, #fff 100%)",
  borderRadius: "12px",
  border: "1px solid #a5d6a7",
};

const iconoExitoStyle = {
  width: "60px",
  height: "60px",
  borderRadius: "50%",
  background: "#4CAF50",
  color: "white",
  fontSize: "2rem",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  margin: "0 auto 15px auto",
};

const btnEscribirOtroStyle = {
  marginTop: "20px",
  padding: "10px 25px",
  background: "transparent",
  color: "#4CAF50",
  border: "1px solid #4CAF50",
  borderRadius: "25px",
  cursor: "pointer",
  fontWeight: "500",
};

const formComentarioStyle = {
  padding: "10px 0",
};

const labelFormStyle = {
  display: "block",
  marginBottom: "10px",
  fontWeight: "600",
  color: "#555",
  fontSize: "0.95rem",
};

const estrellasContainerStyle = {
  display: "flex",
  alignItems: "center",
  gap: "5px",
};

const btnEstrellaStyle = {
  background: "none",
  border: "none",
  fontSize: "2.2rem",
  cursor: "pointer",
  transition: "all 0.2s",
  padding: "0 3px",
};

const textareaStyle = {
  width: "100%",
  padding: "15px",
  borderRadius: "12px",
  border: "1px solid #ddd",
  fontSize: "1rem",
  resize: "vertical",
  fontFamily: "inherit",
  outline: "none",
  transition: "border-color 0.2s",
};

const contadorStyle = {
  textAlign: "right",
  fontSize: "0.8rem",
  color: "#999",
  marginTop: "5px",
};

const btnCancelarComentarioStyle = {
  padding: "12px 25px",
  background: "#f5f5f5",
  color: "#666",
  border: "none",
  borderRadius: "25px",
  cursor: "pointer",
  fontWeight: "500",
};

const btnEnviarComentarioStyle = {
  padding: "12px 30px",
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white",
  border: "none",
  borderRadius: "25px",
  fontSize: "1rem",
  fontWeight: "bold",
  cursor: "pointer",
  boxShadow: "0 4px 15px rgba(193, 169, 25, 0.3)",
};

const disclaimerStyle = {
  textAlign: "center",
  fontSize: "0.8rem",
  color: "#999",
  marginTop: "20px",
  marginBottom: 0,
};