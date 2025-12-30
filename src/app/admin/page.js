"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { fetchAdminDashboardResumen } from "@/app/services/services";
import Swal from "sweetalert2";

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated" || !session) {
      router.push("/content/login");
      return;
    }

    const token = session?.accessToken || session?.user?.accessToken;
    if (token) {
      fetchAdminDashboardResumen(token)
        .then(data => { setStats(data); setLoading(false); })
        .catch(err => console.error(err));
    }
  }, [session, status, router]);

  if (loading) return <div style={{padding:"40px"}}>Cargando panel...</div>;
  if (!stats) return <div style={{padding:"40px"}}>Error cargando datos.</div>;

  return (
    <div>
      <h2 style={{ fontSize: "2.5rem", marginBottom: "30px", color: "#C1A919", fontFamily: "serif" }}>
        Dashboard
      </h2>
      
      {/* --- FILA 1: RESUMEN (4 Tarjetas) --- */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px", marginBottom: "40px" }}>
        
        <SummaryCard 
          icon="🗺️" 
          title="Tours activos" 
          number={stats.tours_activos} 
          subtitle="tours disponibles"
          color="#4CAF50" // Verde
        />
        <SummaryCard 
          icon="📅" 
          title="Total de reservas" 
          number={stats.total_reservas} 
          subtitle="reservas históricas"
          color="#FF9800" // Naranja
        />
        <SummaryCard 
          icon="💬" 
          title="Comentarios" 
          number={stats.comentarios_pendientes} 
          subtitle="pendientes de moderación"
          color="#FFC107" // Amarillo
        />
        <SummaryCard 
          icon="💰" 
          title="Pagos pendientes" 
          number={stats.pagos_pendientes} 
          subtitle="requieren confirmación"
          color="#E91E63" // Rosa/Rojo
        />

      </div>

      {/* --- FILA 2: DETALLES Y ACCIONES --- */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px" }}>
        
        {/* CAJA IZQUIERDA: RESERVAS POR ESTADO */}
        <div style={sectionBoxStyle}>
          <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"20px"}}>
            <h3 style={sectionTitleStyle}>Reservas por estado</h3>
            <Link href="/admin/reservas" style={smallBtnStyle}>Ver todas las reservas</Link>
          </div>

          <div style={{display:"flex", flexDirection:"column", gap:"15px"}}>
            <StatusRow label="Pre reservas" count={stats.reservas_estado.pre_reserva} icon="⏳" color="#FFC107" />
            <StatusRow label="Confirmadas" count={stats.reservas_estado.confirmada} icon="✅" color="#4CAF50" />
            <StatusRow label="Canceladas por el cliente" count={stats.reservas_estado.cancelada_cliente} icon="❌" color="#F44336" />
            <StatusRow label="Canceladas por el operador" count={stats.reservas_estado.cancelada_operador} icon="🚫" color="#9C27B0" />
          </div>
        </div>

        {/* CAJA DERECHA: ACCIONES RÁPIDAS */}
        <div style={sectionBoxStyle}>
          <h3 style={{...sectionTitleStyle, marginBottom: "25px"}}>Acciones rápidas</h3>
          <div style={{display:"flex", flexDirection:"column", gap:"15px"}}>
            <QuickActionBtn href="/admin/tours" icon="🗺️" label="Gestionar tours" />
            <QuickActionBtn href="/admin/reservas" icon="📅" label="Ver reservas" />
            <QuickActionBtn href="/admin/guias" icon="🤠" label="Administrar guías" />
            <QuickActionBtn href="/admin/usuarios" icon="👤" label="Ver clientes" />
          </div>
        </div>

      </div>
    </div>
  );
}

// --- SUB-COMPONENTES PARA ESTILOS ---

function SummaryCard({ icon, title, number, subtitle, color }) {
  return (
    <div style={{ background: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)", borderTop: `4px solid ${color}`, display: "flex", gap: "15px", alignItems: "center" }}>
      <div style={{ fontSize: "2.5rem" }}>{icon}</div>
      <div>
        <h4 style={{ margin: 0, fontSize: "0.9rem", color: "#666" }}>{title}</h4>
        <div style={{ fontSize: "1.8rem", fontWeight: "bold", color: "#333", lineHeight: "1.2" }}>{number}</div>
        <div style={{ fontSize: "0.8rem", color: "#999" }}>{subtitle}</div>
      </div>
    </div>
  );
}

function StatusRow({ label, count, icon, color }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px", border: "1px solid #eee", borderRadius: "8px", background: "white" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontSize: "1.2rem", background: color, color: "white", width: "30px", height: "30px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "5px" }}>{icon}</span>
        <span style={{ fontWeight: "600", color: "#444" }}>{label}</span>
      </div>
      <span style={{ fontWeight: "bold", fontSize: "1.1rem" }}>{count}</span>
    </div>
  );
}

function QuickActionBtn({ href, icon, label }) {
  return (
    <Link href={href} style={{ 
      display: "flex", alignItems: "center", gap: "15px", 
      padding: "15px", borderRadius: "8px", 
      border: "1px solid #ddd", textDecoration: "none", color: "#333",
      transition: "all 0.2s", fontWeight: "bold", background: "white"
    }}>
      <span style={{ fontSize: "1.2rem" }}>{icon}</span>
      {label}
    </Link>
  );
}

// Estilos generales
const sectionBoxStyle = { background: "#fffaf0", padding: "30px", borderRadius: "15px", border: "1px solid #eee" }; // Fondo crema suave
const sectionTitleStyle = { fontSize: "1.5rem", color: "#C1A919", fontFamily: "serif", margin: 0 };
const smallBtnStyle = { background: "#C1A919", color: "white", padding: "5px 15px", borderRadius: "20px", textDecoration: "none", fontSize: "0.8rem", fontWeight: "bold" };