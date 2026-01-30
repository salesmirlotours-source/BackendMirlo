"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { fetchMisReservas } from "@/app/services/services";
import Swal from "sweetalert2";
import styles from "./MisReservas.module.css";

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
      router.push("/content/login?redirect=/content/mis-reservas");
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
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Cargando tus reservas...</p>
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      {/* HEADER */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>🎒 Mis Reservas</h1>
          <p className={styles.subtitle}>
            Gestiona tus viajes y aventuras
          </p>
        </div>
        <Link href="/content/tours" className={styles.newReservaBtn}>
          ➕ Nueva Reserva
        </Link>
      </div>

      {/* STATS RÁPIDOS */}
      <div className={styles.statsContainer}>
        <div className={styles.statCard}>
          <span className={styles.statNumber}>{reservas.length}</span>
          <span className={styles.statLabel}>Total Reservas</span>
        </div>
        <div className={styles.statCardGreen}>
          <span className={styles.statNumberGreen}>
            {reservas.filter(r => r.estado_reserva === "confirmada").length}
          </span>
          <span className={styles.statLabel}>Confirmadas</span>
        </div>
        <div className={styles.statCardOrange}>
          <span className={styles.statNumberOrange}>
            {reservas.filter(r => r.estado_reserva === "pre_reserva").length}
          </span>
          <span className={styles.statLabel}>Pendientes</span>
        </div>
      </div>

      {/* FILTROS */}
      <div className={styles.filtrosContainer}>
        <span className={styles.filtrosLabel}>Filtrar por:</span>
        <div className={styles.filtrosBtns}>
          {[
            { value: "todas", label: "Todas" },
            { value: "pre_reserva", label: "⏳ Pendientes" },
            { value: "confirmada", label: "✅ Confirmadas" },
            { value: "cancelada_cliente", label: "❌ Canceladas" },
          ].map(f => (
            <button
              key={f.value}
              onClick={() => setFiltroEstado(f.value)}
              className={filtroEstado === f.value ? styles.filtroBtnActive : styles.filtroBtn}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* CONTENIDO */}
      {reservas.length === 0 ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>🏝️</span>
          <h2>¡Aún no tienes reservas!</h2>
          <p>Explora nuestros tours y reserva tu próxima aventura</p>
          <Link href="/content/tours" className={styles.exploreBtn}>
            🔍 Explorar Tours
          </Link>
        </div>
      ) : reservasFiltradas.length === 0 ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIconSmall}>🔍</span>
          <h3>No hay reservas con este filtro</h3>
          <button onClick={() => setFiltroEstado("todas")} className={styles.exploreBtn}>
            Ver todas
          </button>
        </div>
      ) : (
        <>
          {/* RESERVAS ACTIVAS */}
          {reservasActivas.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>📅 Próximos Viajes</h2>
              <div className={styles.reservasGrid}>
                {reservasActivas.map(reserva => (
                  <ReservaCard key={reserva.id} reserva={reserva} onUpdate={loadReservas} token={token} />
                ))}
              </div>
            </section>
          )}

          {/* RESERVAS PASADAS */}
          {reservasPasadas.length > 0 && (
            <section>
              <h2 className={styles.sectionTitlePast}>📜 Historial</h2>
              <div className={styles.reservasGrid}>
                {reservasPasadas.map(reserva => (
                  <ReservaCard key={reserva.id} reserva={reserva} onUpdate={loadReservas} token={token} isPast />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* INFO DE CONTACTO */}
      <div className={styles.contactInfo}>
        <h3>¿Necesitas ayuda con tu reserva?</h3>
        <p>Contáctanos por WhatsApp o correo electrónico</p>
        <div className={styles.contactBtns}>
          <a href="https://wa.me/593985676029" target="_blank" rel="noopener noreferrer" className={styles.contactBtn}>
            📱 WhatsApp
          </a>
          <a href="mailto:Salesmirlotours@gmail.com" className={styles.contactBtnEmail}>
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
    <div
      className={isPast ? styles.cardPast : styles.card}
      style={{ borderLeftColor: estadoReserva.color }}
    >
      {/* HEADER DE LA CARD */}
      <div className={styles.cardHeader}>
        <div>
          <span
            className={styles.estadoBadge}
            style={{ background: estadoReserva.bg, color: estadoReserva.color }}
          >
            {estadoReserva.label}
          </span>
          <span className={styles.reservaId}>
            #{reserva.id}
          </span>
        </div>
        <span className={styles.cardDate}>
          {new Date(reserva.created_at).toLocaleDateString('es-ES', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          })}
        </span>
      </div>

      {/* CONTENIDO */}
      <div className={styles.cardBody}>
        <h3 className={styles.tourName}>
          {reserva.tour_nombre || `Tour #${reserva.tour_id}`}
        </h3>

        <div className={styles.detailsGrid}>
          <div className={styles.detailItem}>
            <span className={styles.detailIcon}>👥</span>
            <span>{reserva.numero_personas} persona(s)</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailIcon}>💵</span>
            <span>${reserva.monto_total || 0} {reserva.moneda || "USD"}</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailIcon}>📅</span>
            <span>{reserva.fecha_inicio || "Por confirmar"}</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailIcon}>💳</span>
            <span style={{ color: estadoPago.color }}>{estadoPago.label}</span>
          </div>
        </div>

        {/* MENSAJE SEGÚN ESTADO */}
        {reserva.estado_reserva === "pre_reserva" && (
          <div className={styles.alertBox}>
            <strong>⏳ Pendiente de confirmación</strong>
            <p>Tu reserva está siendo procesada. Te contactaremos pronto para coordinar el pago.</p>
          </div>
        )}

        {reserva.estado_reserva === "confirmada" && reserva.estado_pago === "pagado" && (
          <div className={styles.alertBoxSuccess}>
            <strong>✅ ¡Todo listo!</strong>
            <p>Tu viaje está confirmado. ¡Prepárate para la aventura!</p>
          </div>
        )}
      </div>

      {/* ACCIONES */}
      <div className={styles.cardActions}>
        <Link href={`/content/mis-reservas/${reserva.id}`} className={styles.actionBtn}>
          👁️ Ver Detalles
        </Link>

        {reserva.estado_reserva === "pre_reserva" && (
          <button onClick={handleCancelar} className={styles.cancelBtn}>
            ❌ Cancelar
          </button>
        )}

        {reserva.estado_reserva === "confirmada" && (
          <a
            href={`https://wa.me/593985676029?text=Hola, tengo una consulta sobre mi reserva #${reserva.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.whatsappBtn}
          >
            📱 Contactar
          </a>
        )}
      </div>
    </div>
  );
}

