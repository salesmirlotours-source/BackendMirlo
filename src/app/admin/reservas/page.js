"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { adminListReservas, adminConfirmarReserva } from "@/app/services/services";
import Swal from "sweetalert2";

export default function AdminReservasPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  // Estado
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterEstado, setFilterEstado] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const token = session?.accessToken || session?.user?.accessToken;

  // Cargar Reservas
  const loadReservas = () => {
    if (!token) return;
    setLoading(true);
    
    const filtros = {};
    if (filterEstado) filtros.estado_pago = filterEstado;

    adminListReservas(filtros, token)
      .then(data => setReservas(data.reservas || data || []))
      .catch(err => {
        console.error(err);
        Swal.fire("Error", "No se pudieron cargar las reservas", "error");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated" || !session) {
      router.push("/auth/login");
      return;
    }
    if (token) loadReservas();
  }, [token, status, filterEstado, router]);

  // Filtrado local por buscador
  const filteredReservas = reservas.filter(r => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      r.usuario?.nombre?.toLowerCase().includes(search) ||
      r.tour?.nombre?.toLowerCase().includes(search) ||
      r.id.toString().includes(search)
    );
  });

  const handleConfirmarPago = async (reserva) => {
    const { value: referencia } = await Swal.fire({
      title: 'Confirmar Pago',
      text: `Ingresa la referencia para la reserva #${reserva.id}`,
      input: 'text',
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      confirmButtonText: 'Confirmar'
    });

    if (referencia) {
      try {
        await adminConfirmarReserva(reserva.id, {
          metodo_pago_externo: "manual_admin",
          referencia_pago: referencia,
          fecha_pago: new Date().toISOString().split('T')[0]
        }, token);
        Swal.fire("¡Pago Registrado!", "", "success");
        loadReservas();
      } catch (error) {
        Swal.fire("Error", "No se pudo actualizar", "error");
      }
    }
  };

  if (status === "loading") return <div style={{padding:"40px"}}>Cargando panel...</div>;

  return (
    <div>
      <h1 style={{ fontSize: "2.5rem", color: "#C1A919", fontFamily: "serif", marginBottom: "30px" }}>
        Gestión de reservas
      </h1>

      {/* --- FILTROS Y BUSCADOR --- */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "15px" }}>
        
        <div style={{ flex: 1, display: "flex", gap: "15px" }}>
          {/* Select Filtro */}
          <select 
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            style={selectStyle}
          >
            <option value="">Filtrar por estado...</option>
            <option value="pendiente">Pendientes de Pago</option>
            <option value="pagado">Pagadas</option>
            <option value="cancelada">Canceladas</option>
          </select>

          {/* Buscador */}
          <input 
            type="text" 
            placeholder="🔍 Buscar por cliente o tour..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ ...selectStyle, minWidth: "300px" }}
          />
        </div>

        {/* Botón Nuevo (Estilo Dorado/Marrón como en foto de Tours) */}
        {/* En la foto de Reservas no sale botón nuevo, pero es útil tenerlo. 
            Si quieres que sea idéntico a la foto, puedes quitarlo o dejarlo estilo "Ghost" */}
      </div>

      {/* --- TABLA --- */}
      <div style={{ overflowX: "auto", borderRadius: "10px", border: "1px solid #C1A919", background: "white" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "1000px" }}>
          <thead>
            {/* Cabecera Dorada Oscura */}
            <tr style={{ background: "#C1A919", color: "white", textAlign: "left", fontSize: "0.95rem" }}>
              <th style={thStyle}>Nº</th>
              <th style={thStyle}>ID</th>
              <th style={thStyle}>Cliente</th>
              <th style={thStyle}>Tour</th>
              <th style={thStyle}>Fecha de reserva</th>
              <th style={thStyle}>Personas</th>
              <th style={thStyle}>Estado de la reserva</th>
              <th style={thStyle}>Estado del pago</th>
              <th style={thStyle}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="9" style={{padding: "40px", textAlign: "center"}}>Cargando datos...</td></tr>
            ) : filteredReservas.map((reserva, index) => (
              <tr key={reserva.id} style={{ borderBottom: "1px solid #eee", fontSize: "0.9rem", background: index % 2 === 0 ? "white" : "#fffaf0" }}>
                
                <td style={tdStyle}>{index + 1}</td>
                <td style={{...tdStyle, fontWeight: "bold"}}>T-{String(reserva.id).padStart(3, '0')}</td>
                
                <td style={tdStyle}>
                  <div style={{fontWeight: "bold"}}>{reserva.usuario?.nombre || "Cliente"}</div>
                  <div style={{fontSize: "0.8rem", color: "#666"}}>{reserva.usuario?.pais || "Ecuador"}</div>
                </td>

                <td style={tdStyle}>
                  {reserva.tour?.nombre || `Tour #${reserva.tour_id}`}
                </td>

                <td style={tdStyle}>
                  {new Date(reserva.created_at || Date.now()).toLocaleDateString()}
                </td>

                <td style={{...tdStyle, textAlign: "center"}}>
                  {reserva.numero_personas}
                </td>

                {/* Estado Reserva (Colores Específicos de la imagen) */}
                <td style={tdStyle}>
                  <span style={getReservaStatusStyle(reserva.estado_reserva)}>
                    {reserva.estado_reserva?.replace("_", " ")}
                  </span>
                </td>

                {/* Estado Pago */}
                <td style={tdStyle}>
                  <span style={getPagoStatusStyle(reserva.estado_pago)}>
                    {reserva.estado_pago === 'pagado' ? 'Activo' : 'Pendiente'}
                  </span>
                </td>

                <td style={{ ...tdStyle, display: "flex", gap: "8px" }}>
                  {/* Ver/Editar */}
                  <Link href={`/admin/reservas/${reserva.id}`} style={iconBtnStyle("green")}>
                    👁️
                  </Link>
                  <Link href={`/admin/reservas/${reserva.id}`} style={iconBtnStyle("orange")}>
                    ✏️
                  </Link>
                  
                  {/* Confirmar Pago Rápido (Solo si pendiente) */}
                  {reserva.estado_pago === 'pendiente' && (
                    <button onClick={() => handleConfirmarPago(reserva)} style={iconBtnStyle("blue")} title="Confirmar Pago">
                      $$
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Paginación (Visual) */}
      <div style={{ display: "flex", justifyContent: "center", gap: "10px", marginTop: "20px" }}>
        <button style={pageBtnStyle}>Anterior</button>
        <button style={{...pageBtnStyle, background: "#C1A919", color: "white"}}>1</button>
        <button style={pageBtnStyle}>2</button>
        <button style={pageBtnStyle}>Siguiente</button>
      </div>
    </div>
  );
}

// --- ESTILOS ---
const thStyle = { padding: "12px 15px", fontWeight: "bold", whiteSpace: "nowrap" };
const tdStyle = { padding: "12px 15px", color: "#444", verticalAlign: "middle" };

const selectStyle = {
  padding: "10px 15px", borderRadius: "5px", border: "1px solid #ddd", 
  background: "white", fontSize: "0.9rem", color: "#555"
};

// Estilos de botones de estado (según imagen)
const getReservaStatusStyle = (estado) => {
  const base = { padding: "5px 15px", borderRadius: "20px", color: "white", fontSize: "0.75rem", fontWeight: "bold", display: "inline-block", textAlign: "center", minWidth: "100px" };
  switch(estado) {
    case 'confirmada': return { ...base, background: "#4CAF50" }; // Verde
    case 'pre_reserva': return { ...base, background: "#D97706" }; // Naranja oscuro (Pre-reserva)
    case 'cancelada_cliente': return { ...base, background: "#E91E63" }; // Rojo/Rosa
    case 'cancelada_operador': return { ...base, background: "#9C27B0" }; // Morado
    default: return { ...base, background: "#999" };
  }
};

const getPagoStatusStyle = (estado) => {
  const base = { padding: "5px 15px", borderRadius: "20px", color: "white", fontSize: "0.75rem", fontWeight: "bold", display: "inline-block" };
  if (estado === 'pagado') return { ...base, background: "#4CAF50" }; // Activo/Pagado
  return { ...base, background: "#F44336" }; // Inactivo/Pendiente
};

const iconBtnStyle = (color) => ({
  width: "32px", height: "32px", borderRadius: "50%", border: "none", cursor: "pointer",
  display: "flex", alignItems: "center", justifyContent: "center",
  background: color === 'green' ? '#4CAF50' : color === 'orange' ? '#D97706' : '#2196F3',
  color: "white", fontSize: "0.9rem", textDecoration: "none"
});

const pageBtnStyle = {
  padding: "8px 15px", border: "1px solid #C1A919", background: "white", 
  color: "#C1A919", borderRadius: "5px", cursor: "pointer", fontWeight: "bold"
};