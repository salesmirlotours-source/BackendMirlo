"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { fetchMisReservas } from "@/app/services/services";
import Swal from "sweetalert2";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Mapeo de estados a estilos y textos
const ESTADOS_RESERVA = {
  pre_reserva: { label: "⏳ Pre-reserva", color: "#f0ad4e", bg: "#fff8e6" },
  confirmada: { label: "✅ Confirmada", color: "#28a745", bg: "#e8f5e9" },
  cancelada_cliente: { label: "❌ Cancelada", color: "#dc3545", bg: "#ffeaea" },
  cancelada_operador: { label: "🚫 Cancelada por operador", color: "#6c757d", bg: "#f5f5f5" },
};

const ESTADOS_PAGO = {
  pendiente: { label: "🕒 Pendiente", color: "#f0ad4e" },
  pagado: { label: "💰 Pagado", color: "#28a745" },
  reembolso_parcial: { label: "↩️ Reembolso parcial", color: "#17a2b8" },
  reembolso_total: { label: "↩️ Reembolso total", color: "#6c757d" },
};

export default function MisReservasPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState("todas");

  const token = session?.accessToken || session?.user?.accessToken;

  useEffect(() => {
    if (status === "loading") return;
    
    if (status === "unauthenticated" || !session) {
      router.push("/auth/login?redirect=/content/mis-reservas");
      return;
    }

    loadReservas();
  }, [status, session, router, token]);

  const loadReservas = async () => {
    if (!token) return;
    
    try {
      const data = await fetchMisReservas(token);
      setReservas(data || []);
    } catch (error) {
      console.error("Error cargando reservas:", error);
      Swal.fire("Error", "No se pudieron cargar tus reservas", "error");
    } finally {
      setLoading(false);
    }
  };

  // Filtrar reservas
  const reservasFiltradas = reservas.filter(r => {
    if (filtroEstado === "todas") return true;
    return r.estado_reserva === filtroEstado;
  });

  // Separar por estado
  const reservasActivas = reservasFiltradas.filter(r => 
    ["pre_reserva", "confirmada"].includes(r.estado_reserva)
  );
  const reservasPasadas = reservasFiltradas.filter(r => 
    ["cancelada_cliente", "cancelada_operador"].includes(r.estado_reserva)
  );

  if (status === "loading" || loading) {
    return (
      <div style={loadingContainerStyle}>
        <div style={spinnerStyle}></div>
        <p>Cargando tus reservas...</p>
      </div>
    );
  }

  return (
    <div style={pageContainerStyle}>
      {/* HEADER */}
      <div style={headerStyle}>
        <div style={headerContentStyle}>
          <h1 style={titleStyle}>🎒 Mis Reservas</h1>
          <p style={subtitleStyle}>
            Gestiona tus viajes y aventuras
          </p>
        </div>
        <Link href="/content/tours" style={newReservaBtnStyle}>
          ➕ Nueva Reserva
        </Link>
      </div>

      {/* STATS RÁPIDOS */}
      <div style={statsContainerStyle}>
        <div style={statCardStyle}>
          <span style={statNumberStyle}>{reservas.length}</span>
          <span style={statLabelStyle}>Total Reservas</span>
        </div>
        <div style={{...statCardStyle, borderColor: "#28a745"}}>
          <span style={{...statNumberStyle, color: "#28a745"}}>
            {reservas.filter(r => r.estado_reserva === "confirmada").length}
          </span>
          <span style={statLabelStyle}>Confirmadas</span>
        </div>
        <div style={{...statCardStyle, borderColor: "#f0ad4e"}}>
          <span style={{...statNumberStyle, color: "#f0ad4e"}}>
            {reservas.filter(r => r.estado_reserva === "pre_reserva").length}
          </span>
          <span style={statLabelStyle}>Pendientes</span>
        </div>
      </div>

      {/* FILTROS */}
      <div style={filtrosContainerStyle}>
        <span style={{ fontWeight: "bold", color: "#666" }}>Filtrar por:</span>
        <div style={filtrosBtnsStyle}>
          {[
            { value: "todas", label: "Todas" },
            { value: "pre_reserva", label: "⏳ Pendientes" },
            { value: "confirmada", label: "✅ Confirmadas" },
            { value: "cancelada_cliente", label: "❌ Canceladas" },
          ].map(f => (
            <button
              key={f.value}
              onClick={() => setFiltroEstado(f.value)}
              style={{
                ...filtroBtnStyle,
                background: filtroEstado === f.value ? "#C1A919" : "white",
                color: filtroEstado === f.value ? "white" : "#666",
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* CONTENIDO */}
      {reservas.length === 0 ? (
        <div style={emptyStateStyle}>
          <span style={{ fontSize: "4rem" }}>🏝️</span>
          <h2>¡Aún no tienes reservas!</h2>
          <p>Explora nuestros tours y reserva tu próxima aventura</p>
          <Link href="/content/tours" style={exploreBtnStyle}>
            🔍 Explorar Tours
          </Link>
        </div>
      ) : reservasFiltradas.length === 0 ? (
        <div style={emptyStateStyle}>
          <span style={{ fontSize: "3rem" }}>🔍</span>
          <h3>No hay reservas con este filtro</h3>
          <button onClick={() => setFiltroEstado("todas")} style={exploreBtnStyle}>
            Ver todas
          </button>
        </div>
      ) : (
        <>
          {/* RESERVAS ACTIVAS */}
          {reservasActivas.length > 0 && (
            <section style={{ marginBottom: "40px" }}>
              <h2 style={sectionTitleStyle}>📅 Próximos Viajes</h2>
              <div style={reservasGridStyle}>
                {reservasActivas.map(reserva => (
                  <ReservaCard key={reserva.id} reserva={reserva} onUpdate={loadReservas} token={token} />
                ))}
              </div>
            </section>
          )}

          {/* RESERVAS PASADAS */}
          {reservasPasadas.length > 0 && (
            <section>
              <h2 style={{...sectionTitleStyle, color: "#999"}}>📜 Historial</h2>
              <div style={reservasGridStyle}>
                {reservasPasadas.map(reserva => (
                  <ReservaCard key={reserva.id} reserva={reserva} onUpdate={loadReservas} token={token} isPast />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* INFO DE CONTACTO */}
      <div style={contactInfoStyle}>
        <h3>¿Necesitas ayuda con tu reserva?</h3>
        <p>Contáctanos por WhatsApp o correo electrónico</p>
        <div style={{ display: "flex", gap: "15px", justifyContent: "center", marginTop: "15px" }}>
          <a href="https://wa.me/593999999999" target="_blank" rel="noopener noreferrer" style={contactBtnStyle}>
            📱 WhatsApp
          </a>
          <a href="mailto:info@mirlotours.com" style={{...contactBtnStyle, background: "#C1A919"}}>
            ✉️ Email
          </a>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// COMPONENTE CARD DE RESERVA
// ==========================================
function ReservaCard({ reserva, onUpdate, token, isPast = false }) {
  const router = useRouter();
  const estadoReserva = ESTADOS_RESERVA[reserva.estado_reserva] || ESTADOS_RESERVA.pre_reserva;
  const estadoPago = ESTADOS_PAGO[reserva.estado_pago] || ESTADOS_PAGO.pendiente;

  const handleCancelar = async () => {
    const result = await Swal.fire({
      title: '¿Cancelar reserva?',
      html: `
        <p>¿Estás seguro de que deseas cancelar esta reserva?</p>
        <p style="color: #dc3545; font-size: 0.9rem; margin-top: 10px;">
          ⚠️ Revisa nuestras políticas de cancelación antes de continuar.
        </p>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No, mantener'
    });

    if (result.isConfirmed) {
      try {
        const res = await fetch(`${API_URL}/reservas/${reserva.id}/cancelar`, {
          method: "PATCH",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });

        if (res.ok) {
          Swal.fire("Cancelada", "Tu reserva ha sido cancelada", "success");
          onUpdate();
        } else {
          throw new Error("Error al cancelar");
        }
      } catch (error) {
        Swal.fire("Error", "No se pudo cancelar la reserva. Contacta con soporte.", "error");
      }
    }
  };

  return (
    <div style={{
      ...cardStyle,
      opacity: isPast ? 0.7 : 1,
      borderLeftColor: estadoReserva.color,
    }}>
      {/* HEADER DE LA CARD */}
      <div style={cardHeaderStyle}>
        <div>
          <span style={{
            ...estadoBadgeStyle,
            background: estadoReserva.bg,
            color: estadoReserva.color,
          }}>
            {estadoReserva.label}
          </span>
          <span style={{ fontSize: "0.8rem", color: "#999", marginLeft: "10px" }}>
            #{reserva.id}
          </span>
        </div>
        <span style={{ fontSize: "0.85rem", color: "#666" }}>
          {new Date(reserva.created_at).toLocaleDateString('es-ES', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          })}
        </span>
      </div>

      {/* CONTENIDO */}
      <div style={cardBodyStyle}>
        <h3 style={tourNameStyle}>
          {reserva.tour_nombre || `Tour #${reserva.tour_id}`}
        </h3>
        
        <div style={detailsGridStyle}>
          <div style={detailItemStyle}>
            <span style={detailIconStyle}>👥</span>
            <span>{reserva.numero_personas} persona(s)</span>
          </div>
          <div style={detailItemStyle}>
            <span style={detailIconStyle}>💵</span>
            <span>${reserva.monto_total || 0} {reserva.moneda || "USD"}</span>
          </div>
          <div style={detailItemStyle}>
            <span style={detailIconStyle}>📅</span>
            <span>{reserva.fecha_inicio || "Por confirmar"}</span>
          </div>
          <div style={detailItemStyle}>
            <span style={detailIconStyle}>💳</span>
            <span style={{ color: estadoPago.color }}>{estadoPago.label}</span>
          </div>
        </div>

        {/* MENSAJE SEGÚN ESTADO */}
        {reserva.estado_reserva === "pre_reserva" && (
          <div style={alertBoxStyle}>
            <strong>⏳ Pendiente de confirmación</strong>
            <p>Tu reserva está siendo procesada. Te contactaremos pronto para coordinar el pago.</p>
          </div>
        )}

        {reserva.estado_reserva === "confirmada" && reserva.estado_pago === "pagado" && (
          <div style={{...alertBoxStyle, background: "#e8f5e9", borderColor: "#28a745"}}>
            <strong>✅ ¡Todo listo!</strong>
            <p>Tu viaje está confirmado. ¡Prepárate para la aventura!</p>
          </div>
        )}
      </div>

      {/* ACCIONES */}
      <div style={cardActionsStyle}>
        <Link href={`/content/mis-reservas/${reserva.id}`} style={actionBtnStyle}>
          👁️ Ver Detalles
        </Link>
        
        {reserva.estado_reserva === "pre_reserva" && (
          <button onClick={handleCancelar} style={cancelBtnStyle}>
            ❌ Cancelar
          </button>
        )}

        {reserva.estado_reserva === "confirmada" && (
          <a 
            href={`https://wa.me/593999999999?text=Hola, tengo una consulta sobre mi reserva #${reserva.id}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{...actionBtnStyle, background: "#25D366", color: "white"}}
          >
            📱 Contactar
          </a>
        )}
      </div>
    </div>
  );
}

// ==========================================
// ESTILOS
// ==========================================
const pageContainerStyle = {
  maxWidth: "1200px",
  margin: "0 auto",
  padding: "30px 20px",
  fontFamily: "'Segoe UI', sans-serif",
};

const loadingContainerStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "50vh",
  color: "#666",
};

const spinnerStyle = {
  width: "50px",
  height: "50px",
  border: "4px solid #f0f0f0",
  borderTop: "4px solid #C1A919",
  borderRadius: "50%",
  animation: "spin 1s linear infinite",
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "30px",
  flexWrap: "wrap",
  gap: "20px",
};

const headerContentStyle = {};

const titleStyle = {
  margin: 0,
  fontSize: "2.2rem",
  color: "#333",
};

const subtitleStyle = {
  margin: "5px 0 0 0",
  color: "#666",
  fontSize: "1rem",
};

const newReservaBtnStyle = {
  background: "#C1A919",
  color: "white",
  padding: "12px 25px",
  borderRadius: "30px",
  textDecoration: "none",
  fontWeight: "bold",
  boxShadow: "0 4px 15px rgba(193, 169, 25, 0.3)",
  transition: "transform 0.2s",
};

const statsContainerStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
  gap: "20px",
  marginBottom: "30px",
};

const statCardStyle = {
  background: "white",
  padding: "20px",
  borderRadius: "15px",
  textAlign: "center",
  boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  borderLeft: "4px solid #C1A919",
};

const statNumberStyle = {
  display: "block",
  fontSize: "2rem",
  fontWeight: "bold",
  color: "#C1A919",
};

const statLabelStyle = {
  fontSize: "0.85rem",
  color: "#666",
};

const filtrosContainerStyle = {
  display: "flex",
  alignItems: "center",
  gap: "15px",
  marginBottom: "30px",
  flexWrap: "wrap",
};

const filtrosBtnsStyle = {
  display: "flex",
  gap: "10px",
  flexWrap: "wrap",
};

const filtroBtnStyle = {
  padding: "8px 16px",
  border: "1px solid #ddd",
  borderRadius: "20px",
  cursor: "pointer",
  fontSize: "0.9rem",
  transition: "all 0.2s",
};

const emptyStateStyle = {
  textAlign: "center",
  padding: "60px 20px",
  background: "#f9f9f9",
  borderRadius: "20px",
};

const exploreBtnStyle = {
  display: "inline-block",
  marginTop: "20px",
  padding: "12px 30px",
  background: "#C1A919",
  color: "white",
  borderRadius: "30px",
  textDecoration: "none",
  fontWeight: "bold",
  border: "none",
  cursor: "pointer",
};

const sectionTitleStyle = {
  fontSize: "1.3rem",
  color: "#333",
  marginBottom: "20px",
  paddingBottom: "10px",
  borderBottom: "2px solid #f0f0f0",
};

const reservasGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
  gap: "25px",
};

const cardStyle = {
  background: "white",
  borderRadius: "15px",
  overflow: "hidden",
  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  borderLeft: "5px solid #C1A919",
  transition: "transform 0.2s, box-shadow 0.2s",
};

const cardHeaderStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "15px 20px",
  background: "#fafafa",
  borderBottom: "1px solid #f0f0f0",
};

const estadoBadgeStyle = {
  padding: "5px 12px",
  borderRadius: "20px",
  fontSize: "0.8rem",
  fontWeight: "bold",
};

const cardBodyStyle = {
  padding: "20px",
};

const tourNameStyle = {
  margin: "0 0 15px 0",
  fontSize: "1.2rem",
  color: "#333",
};

const detailsGridStyle = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "12px",
};

const detailItemStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  fontSize: "0.9rem",
  color: "#555",
};

const detailIconStyle = {
  fontSize: "1.1rem",
};

const alertBoxStyle = {
  marginTop: "15px",
  padding: "12px 15px",
  background: "#fff8e6",
  borderRadius: "10px",
  border: "1px solid #f0ad4e",
  fontSize: "0.85rem",
};

const cardActionsStyle = {
  display: "flex",
  gap: "10px",
  padding: "15px 20px",
  background: "#fafafa",
  borderTop: "1px solid #f0f0f0",
};

const actionBtnStyle = {
  flex: 1,
  padding: "10px",
  background: "#f0f0f0",
  color: "#333",
  border: "none",
  borderRadius: "8px",
  textDecoration: "none",
  textAlign: "center",
  fontSize: "0.85rem",
  fontWeight: "500",
  cursor: "pointer",
  transition: "background 0.2s",
};

const cancelBtnStyle = {
  ...actionBtnStyle,
  background: "#ffeaea",
  color: "#dc3545",
};

const contactInfoStyle = {
  marginTop: "50px",
  padding: "30px",
  background: "linear-gradient(135deg, #f8f4e8 0%, #fff 100%)",
  borderRadius: "20px",
  textAlign: "center",
  border: "1px solid #e0d9c8",
};

const contactBtnStyle = {
  display: "inline-block",
  padding: "10px 25px",
  background: "#25D366",
  color: "white",
  borderRadius: "25px",
  textDecoration: "none",
  fontWeight: "bold",
  fontSize: "0.9rem",
};