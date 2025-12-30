"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { adminListReservas, adminConfirmarReserva, adminListTours } from "@/app/services/services";
import Swal from "sweetalert2";

export default function AdminReservasPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  // Estado
  const [reservas, setReservas] = useState([]);
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtros
  const [filtros, setFiltros] = useState({
    estado_reserva: "",
    estado_pago: "",
    tour_id: "",
    fecha_desde: "",
    fecha_hasta: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [mostrarFiltrosAvanzados, setMostrarFiltrosAvanzados] = useState(false);

  const token = session?.accessToken || session?.user?.accessToken;

  // Cargar Reservas
  const loadReservas = async () => {
    if (!token) return;
    setLoading(true);
    
    try {
      // Construir filtros para el backend
      const params = {};
      if (filtros.estado_reserva) params.estado_reserva = filtros.estado_reserva;
      if (filtros.estado_pago) params.estado_pago = filtros.estado_pago;
      if (filtros.tour_id) params.tour_id = filtros.tour_id;

      const data = await adminListReservas(params, token);
      setReservas(data.reservas || data || []);
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "No se pudieron cargar las reservas", "error");
    } finally {
      setLoading(false);
    }
  };

  // Cargar Tours para el filtro
  const loadTours = async () => {
    if (!token) return;
    try {
      const data = await adminListTours(token);
      setTours(data || []);
    } catch (err) {
      console.error("Error cargando tours:", err);
    }
  };

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated" || !session) {
      router.push("/content/login");
      return;
    }
    if (token) {
      loadReservas();
      loadTours();
    }
  }, [token, status, router]);

  // Recargar cuando cambian filtros del backend
  useEffect(() => {
    if (token) loadReservas();
  }, [filtros.estado_reserva, filtros.estado_pago, filtros.tour_id]);

  // Filtrado LOCAL (búsqueda + fechas)
  const filteredReservas = reservas.filter(r => {
    // Filtro por búsqueda de texto
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      const clienteNombre = (r.usuario?.nombre || r.cliente_nombre || "").toLowerCase();
      const clienteEmail = (r.usuario?.email || r.cliente_email || "").toLowerCase();
      const tourNombre = (r.tour?.nombre || r.tour_nombre || "").toLowerCase();
      const reservaId = r.id.toString();
      
      const coincide = 
        clienteNombre.includes(search) ||
        clienteEmail.includes(search) ||
        tourNombre.includes(search) ||
        reservaId.includes(search);
      
      if (!coincide) return false;
    }

    // Filtro por fecha desde
    if (filtros.fecha_desde && r.created_at) {
      const fechaReserva = new Date(r.created_at);
      const fechaDesde = new Date(filtros.fecha_desde);
      if (fechaReserva < fechaDesde) return false;
    }

    // Filtro por fecha hasta
    if (filtros.fecha_hasta && r.created_at) {
      const fechaReserva = new Date(r.created_at);
      const fechaHasta = new Date(filtros.fecha_hasta);
      fechaHasta.setHours(23, 59, 59);
      if (fechaReserva > fechaHasta) return false;
    }

    return true;
  });

  // Stats
  const stats = {
    total: reservas.length,
    confirmadas: reservas.filter(r => r.estado_reserva === 'confirmada').length,
    preReservas: reservas.filter(r => r.estado_reserva === 'pre_reserva').length,
    canceladas: reservas.filter(r => r.estado_reserva?.includes('cancelada')).length,
    pendientesPago: reservas.filter(r => r.estado_pago === 'pendiente').length,
    pagadas: reservas.filter(r => r.estado_pago === 'pagado').length,
  };

  const handleConfirmarPago = async (reserva) => {
    const { value: formValues } = await Swal.fire({
      title: `💰 Confirmar Pago - Reserva #${reserva.id}`,
      html: `
        <div style="text-align: left;">
          <p><strong>Cliente:</strong> ${reserva.usuario?.nombre || reserva.cliente_nombre || 'N/A'}</p>
          <p><strong>Tour:</strong> ${reserva.tour?.nombre || reserva.tour_nombre || 'N/A'}</p>
          <p><strong>Monto:</strong> $${reserva.monto_total || 0} ${reserva.moneda || 'USD'}</p>
          <hr style="margin: 15px 0;">
          <label style="display: block; margin-bottom: 5px; font-weight: bold;">Método de pago:</label>
          <select id="swal-metodo" class="swal2-input" style="width: 100%; margin-bottom: 10px;">
            <option value="transferencia">Transferencia Bancaria</option>
            <option value="efectivo">Efectivo</option>
            <option value="tarjeta">Tarjeta de Crédito</option>
            <option value="paypal">PayPal</option>
            <option value="otro">Otro</option>
          </select>
          <label style="display: block; margin-bottom: 5px; font-weight: bold;">Referencia / Comprobante:</label>
          <input id="swal-referencia" class="swal2-input" placeholder="Ej: TRF-123456" style="width: 100%;">
        </div>
      `,
      showCancelButton: true,
      confirmButtonColor: '#4CAF50',
      cancelButtonColor: '#6c757d',
      confirmButtonText: '✅ Confirmar Pago',
      cancelButtonText: 'Cancelar',
      preConfirm: () => {
        return {
          metodo: document.getElementById('swal-metodo').value,
          referencia: document.getElementById('swal-referencia').value
        };
      }
    });

    if (formValues) {
      try {
        await adminConfirmarReserva(reserva.id, {
          metodo_pago_externo: formValues.metodo,
          referencia_pago: formValues.referencia,
          fecha_pago: new Date().toISOString().split('T')[0]
        }, token);
        
        Swal.fire({
          title: "¡Pago Registrado!",
          text: `Reserva #${reserva.id} confirmada exitosamente`,
          icon: "success",
          timer: 2000
        });
        loadReservas();
      } catch (error) {
        Swal.fire("Error", error.message || "No se pudo actualizar", "error");
      }
    }
  };

  const limpiarFiltros = () => {
    setFiltros({
      estado_reserva: "",
      estado_pago: "",
      tour_id: "",
      fecha_desde: "",
      fecha_hasta: "",
    });
    setSearchTerm("");
  };

  const hayFiltrosActivos = 
    filtros.estado_reserva || 
    filtros.estado_pago || 
    filtros.tour_id || 
    filtros.fecha_desde || 
    filtros.fecha_hasta ||
    searchTerm;

  if (status === "loading") return <div style={{padding:"40px", textAlign:"center"}}>⏳ Cargando panel...</div>;

  return (
    <div style={{ padding: "20px" }}>
      {/* HEADER */}
      <div style={headerStyle}>
        <div>
          <h1 style={titleStyle}>📋 Gestión de Reservas</h1>
          <p style={{ margin: "5px 0 0", color: "#666" }}>
            Administra todas las reservas del sistema
          </p>
        </div>
        <Link href="/admin/reservas/new" style={newBtnStyle}>
          ➕ Nueva Reserva
        </Link>
      </div>

      {/* STATS CARDS */}
      <div style={statsContainerStyle}>
        <div style={statCardStyle("#4CAF50")} onClick={() => setFiltros({...filtros, estado_reserva: "confirmada"})}>
          <span style={statNumberStyle}>{stats.confirmadas}</span>
          <span style={statLabelStyle}>✅ Confirmadas</span>
        </div>
        <div style={statCardStyle("#D97706")} onClick={() => setFiltros({...filtros, estado_reserva: "pre_reserva"})}>
          <span style={statNumberStyle}>{stats.preReservas}</span>
          <span style={statLabelStyle}>⏳ Pre-reservas</span>
        </div>
        <div style={statCardStyle("#F44336")} onClick={() => setFiltros({...filtros, estado_pago: "pendiente"})}>
          <span style={statNumberStyle}>{stats.pendientesPago}</span>
          <span style={statLabelStyle}>💳 Pago Pendiente</span>
        </div>
        <div style={statCardStyle("#2196F3")} onClick={() => limpiarFiltros()}>
          <span style={statNumberStyle}>{stats.total}</span>
          <span style={statLabelStyle}>📊 Total</span>
        </div>
      </div>

      {/* FILTROS */}
      <div style={filtersContainerStyle}>
        <div style={filtersRowStyle}>
          {/* Búsqueda */}
          <div style={filterGroupStyle}>
            <input 
              type="text" 
              placeholder="🔍 Buscar por cliente, tour o ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={searchInputStyle}
            />
          </div>

          {/* Estado Reserva */}
          <div style={filterGroupStyle}>
            <select 
              value={filtros.estado_reserva}
              onChange={(e) => setFiltros({...filtros, estado_reserva: e.target.value})}
              style={selectStyle}
            >
              <option value="">📌 Estado reserva</option>
              <option value="pre_reserva">⏳ Pre-reserva</option>
              <option value="confirmada">✅ Confirmada</option>
              <option value="cancelada_cliente">❌ Cancelada (Cliente)</option>
              <option value="cancelada_operador">🚫 Cancelada (Operador)</option>
            </select>
          </div>

          {/* Estado Pago */}
          <div style={filterGroupStyle}>
            <select 
              value={filtros.estado_pago}
              onChange={(e) => setFiltros({...filtros, estado_pago: e.target.value})}
              style={selectStyle}
            >
              <option value="">💳 Estado pago</option>
              <option value="pendiente">🕒 Pendiente</option>
              <option value="pagado">💰 Pagado</option>
              <option value="reembolso_parcial">↩️ Reembolso Parcial</option>
              <option value="reembolso_total">↩️ Reembolso Total</option>
            </select>
          </div>

          {/* Botón filtros avanzados */}
          <button 
            onClick={() => setMostrarFiltrosAvanzados(!mostrarFiltrosAvanzados)}
            style={toggleFiltersBtn}
          >
            {mostrarFiltrosAvanzados ? "🔼 Menos filtros" : "🔽 Más filtros"}
          </button>

          {/* Limpiar */}
          {hayFiltrosActivos && (
            <button onClick={limpiarFiltros} style={clearFiltersBtn}>
              🗑️ Limpiar
            </button>
          )}
        </div>

        {/* Filtros avanzados */}
        {mostrarFiltrosAvanzados && (
          <div style={{...filtersRowStyle, marginTop: "15px", paddingTop: "15px", borderTop: "1px dashed #ddd"}}>
            {/* Por Tour */}
            <div style={filterGroupStyle}>
              <label style={filterLabelStyle}>🏔️ Tour:</label>
              <select 
                value={filtros.tour_id}
                onChange={(e) => setFiltros({...filtros, tour_id: e.target.value})}
                style={selectStyle}
              >
                <option value="">Todos los tours</option>
                {tours.map(t => (
                  <option key={t.id} value={t.id}>{t.nombre}</option>
                ))}
              </select>
            </div>

            {/* Fecha desde */}
            <div style={filterGroupStyle}>
              <label style={filterLabelStyle}>📅 Desde:</label>
              <input 
                type="date"
                value={filtros.fecha_desde}
                onChange={(e) => setFiltros({...filtros, fecha_desde: e.target.value})}
                style={dateInputStyle}
              />
            </div>

            {/* Fecha hasta */}
            <div style={filterGroupStyle}>
              <label style={filterLabelStyle}>📅 Hasta:</label>
              <input 
                type="date"
                value={filtros.fecha_hasta}
                onChange={(e) => setFiltros({...filtros, fecha_hasta: e.target.value})}
                style={dateInputStyle}
              />
            </div>
          </div>
        )}
      </div>

      {/* Indicador de filtros activos */}
      {hayFiltrosActivos && (
        <div style={activeFiltersStyle}>
          <span>🔍 Filtros activos: </span>
          {searchTerm && <span style={filterTagStyle}>Búsqueda: "{searchTerm}"</span>}
          {filtros.estado_reserva && <span style={filterTagStyle}>Estado: {filtros.estado_reserva}</span>}
          {filtros.estado_pago && <span style={filterTagStyle}>Pago: {filtros.estado_pago}</span>}
          {filtros.tour_id && <span style={filterTagStyle}>Tour: #{filtros.tour_id}</span>}
          {filtros.fecha_desde && <span style={filterTagStyle}>Desde: {filtros.fecha_desde}</span>}
          {filtros.fecha_hasta && <span style={filterTagStyle}>Hasta: {filtros.fecha_hasta}</span>}
          <span style={{ marginLeft: "10px", color: "#666" }}>
            ({filteredReservas.length} resultado{filteredReservas.length !== 1 ? 's' : ''})
          </span>
        </div>
      )}

      {/* TABLA */}
      <div style={tableContainerStyle}>
        <table style={tableStyle}>
          <thead>
            <tr style={theadRowStyle}>
              <th style={thStyle}>#</th>
              <th style={thStyle}>ID</th>
              <th style={thStyle}>Cliente</th>
              <th style={thStyle}>Tour</th>
              <th style={thStyle}>Fecha Salida</th>
              <th style={thStyle}>Personas</th>
              <th style={thStyle}>Monto</th>
              <th style={thStyle}>Estado</th>
              <th style={thStyle}>Pago</th>
              <th style={thStyle}>Creada</th>
              <th style={thStyle}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="11" style={emptyStateStyle}>
                  <div style={{fontSize: "2rem", marginBottom: "10px"}}>⏳</div>
                  Cargando reservas...
                </td>
              </tr>
            ) : filteredReservas.length === 0 ? (
              <tr>
                <td colSpan="11" style={emptyStateStyle}>
                  <div style={{fontSize: "3rem", marginBottom: "10px"}}>📭</div>
                  <p style={{color: "#666", margin: "0 0 15px"}}>
                    {hayFiltrosActivos 
                      ? "No hay reservas que coincidan con los filtros" 
                      : "No hay reservas registradas"}
                  </p>
                  {hayFiltrosActivos ? (
                    <button onClick={limpiarFiltros} style={clearFiltersBtn}>
                      🗑️ Limpiar filtros
                    </button>
                  ) : (
                    <Link href="/admin/reservas/new" style={{...newBtnStyle, display: "inline-flex"}}>
                      ➕ Crear primera reserva
                    </Link>
                  )}
                </td>
              </tr>
            ) : filteredReservas.map((reserva, index) => (
              <tr key={reserva.id} style={rowStyle(index)}>
                <td style={tdStyle}>{index + 1}</td>
                
                <td style={{...tdStyle, fontWeight: "bold"}}>
                  <span style={idBadgeStyle}>R-{String(reserva.id).padStart(3, '0')}</span>
                </td>
                
                {/* CLIENTE - Mejorado */}
                <td style={tdStyle}>
                  <div style={{fontWeight: "600", color: "#333"}}>
                    {reserva.usuario?.nombre || reserva.cliente_nombre || "Sin nombre"}
                  </div>
                  <div style={{fontSize: "0.75rem", color: "#888"}}>
                    {reserva.usuario?.email || reserva.cliente_email || ""}
                  </div>
                  {(reserva.usuario?.telefono || reserva.cliente_telefono) && (
                    <div style={{fontSize: "0.75rem", color: "#888"}}>
                      📱 {reserva.usuario?.telefono || reserva.cliente_telefono}
                    </div>
                  )}
                </td>

                {/* TOUR */}
                <td style={tdStyle}>
                  <div style={{fontWeight: "500", color: "#333"}}>
                    {reserva.tour?.nombre || reserva.tour_nombre || `Tour #${reserva.tour_id}`}
                  </div>
                </td>

                {/* FECHA SALIDA */}
                <td style={tdStyle}>
                  {reserva.fecha_inicio ? (
                    <div>
                      <div style={{fontWeight: "500"}}>
                        {new Date(reserva.fecha_inicio).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: 'short'
                        })}
                      </div>
                      <div style={{fontSize: "0.75rem", color: "#888"}}>
                        → {reserva.fecha_fin ? new Date(reserva.fecha_fin).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: 'short'
                        }) : ''}
                      </div>
                    </div>
                  ) : (
                    <span style={{color: "#999"}}>-</span>
                  )}
                </td>

                {/* PERSONAS */}
                <td style={{...tdStyle, textAlign: "center"}}>
                  <span style={personasBadgeStyle}>
                    {reserva.numero_personas} 👥
                  </span>
                </td>

                {/* MONTO */}
                <td style={tdStyle}>
                  <div style={{fontWeight: "bold", color: "#C1A919"}}>
                    ${reserva.monto_total || 0}
                  </div>
                  <div style={{fontSize: "0.7rem", color: "#888"}}>
                    {reserva.moneda || "USD"}
                  </div>
                </td>

                {/* ESTADO RESERVA */}
                <td style={tdStyle}>
                  <span style={getReservaStatusStyle(reserva.estado_reserva)}>
                    {getReservaStatusLabel(reserva.estado_reserva)}
                  </span>
                </td>

                {/* ESTADO PAGO */}
                <td style={tdStyle}>
                  <span style={getPagoStatusStyle(reserva.estado_pago)}>
                    {getPagoStatusLabel(reserva.estado_pago)}
                  </span>
                </td>

                {/* FECHA CREACIÓN */}
                <td style={tdStyle}>
                  <div style={{fontSize: "0.85rem"}}>
                    {new Date(reserva.created_at || Date.now()).toLocaleDateString('es-ES', {
                      day: '2-digit',
                      month: 'short',
                      year: '2-digit'
                    })}
                  </div>
                  <div style={{fontSize: "0.7rem", color: "#888"}}>
                    {new Date(reserva.created_at || Date.now()).toLocaleTimeString('es-ES', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </td>

                {/* ACCIONES */}
                <td style={tdStyle}>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <Link href={`/admin/reservas/${reserva.id}`} style={iconBtnStyle("view")} title="Ver detalles">
                      👁️
                    </Link>
                    <Link href={`/admin/reservas/${reserva.id}`} style={iconBtnStyle("edit")} title="Editar">
                      ✏️
                    </Link>
                    
                    {reserva.estado_pago === 'pendiente' && (
                      <button 
                        onClick={() => handleConfirmarPago(reserva)} 
                        style={iconBtnStyle("pay")} 
                        title="Confirmar Pago"
                      >
                        💰
                      </button>
                    )}

                    {/* WhatsApp */}
                    {(reserva.usuario?.telefono || reserva.cliente_telefono) && (
                      <a 
                        href={`https://wa.me/${(reserva.usuario?.telefono || reserva.cliente_telefono).replace(/\D/g, '')}?text=Hola! Te contactamos por tu reserva %23${reserva.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={iconBtnStyle("whatsapp")}
                        title="WhatsApp"
                      >
                        📱
                      </a>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* RESUMEN INFERIOR */}
      {filteredReservas.length > 0 && (
        <div style={summaryStyle}>
          <div>
            Mostrando <strong>{filteredReservas.length}</strong> de <strong>{reservas.length}</strong> reservas
          </div>
          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
            <span>
              💰 Pagadas: <strong style={{color: "#4CAF50"}}>
                ${reservas.filter(r => r.estado_pago === 'pagado').reduce((sum, r) => sum + (r.monto_total || 0), 0).toLocaleString()} USD
              </strong>
            </span>
            <span>
              ⏳ Pendiente: <strong style={{color: "#D97706"}}>
                ${reservas.filter(r => r.estado_pago === 'pendiente').reduce((sum, r) => sum + (r.monto_total || 0), 0).toLocaleString()} USD
              </strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// --- HELPERS ---
const getReservaStatusLabel = (estado) => {
  const labels = {
    'confirmada': '✅ Confirmada',
    'pre_reserva': '⏳ Pre-reserva',
    'cancelada_cliente': '❌ Cancelada',
    'cancelada_operador': '🚫 Cancel. Op.'
  };
  return labels[estado] || estado || '-';
};

const getPagoStatusLabel = (estado) => {
  const labels = {
    'pagado': '💰 Pagado',
    'pendiente': '🕒 Pendiente',
    'reembolso_parcial': '↩️ Reembolso',
    'reembolso_total': '↩️ Reembolsado'
  };
  return labels[estado] || estado || '-';
};

// --- ESTILOS ---
const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "25px",
  flexWrap: "wrap",
  gap: "15px"
};

const titleStyle = {
  fontSize: "1.8rem",
  color: "#C1A919",
  fontFamily: "serif",
  margin: 0
};

const newBtnStyle = {
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white",
  padding: "12px 25px",
  borderRadius: "30px",
  textDecoration: "none",
  fontWeight: "bold",
  fontSize: "0.95rem",
  boxShadow: "0 4px 15px rgba(193, 169, 25, 0.3)",
  display: "flex",
  alignItems: "center",
  gap: "8px"
};

const statsContainerStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
  gap: "15px",
  marginBottom: "25px"
};

const statCardStyle = (color) => ({
  background: "white",
  borderRadius: "12px",
  padding: "20px",
  textAlign: "center",
  boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  borderLeft: `4px solid ${color}`,
  cursor: "pointer",
  transition: "transform 0.2s, box-shadow 0.2s"
});

const statNumberStyle = {
  display: "block",
  fontSize: "2rem",
  fontWeight: "bold",
  color: "#333"
};

const statLabelStyle = {
  display: "block",
  fontSize: "0.85rem",
  color: "#666",
  marginTop: "5px"
};

const filtersContainerStyle = {
  background: "white",
  padding: "20px",
  borderRadius: "12px",
  marginBottom: "20px",
  boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  border: "1px solid #f0f0f0"
};

const filtersRowStyle = {
  display: "flex",
  gap: "15px",
  flexWrap: "wrap",
  alignItems: "flex-end"
};

const filterGroupStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "5px"
};

const filterLabelStyle = {
  fontSize: "0.8rem",
  color: "#666",
  fontWeight: "500"
};

const searchInputStyle = {
  padding: "10px 15px",
  borderRadius: "8px",
  border: "1px solid #ddd",
  fontSize: "0.9rem",
  minWidth: "280px"
};

const selectStyle = {
  padding: "10px 15px",
  borderRadius: "8px",
  border: "1px solid #ddd",
  fontSize: "0.9rem",
  minWidth: "180px",
  cursor: "pointer",
  background: "white"
};

const dateInputStyle = {
  padding: "10px 12px",
  borderRadius: "8px",
  border: "1px solid #ddd",
  fontSize: "0.9rem"
};

const toggleFiltersBtn = {
  padding: "10px 15px",
  borderRadius: "8px",
  border: "1px solid #C1A919",
  background: "white",
  color: "#C1A919",
  fontSize: "0.85rem",
  cursor: "pointer",
  fontWeight: "500"
};

const clearFiltersBtn = {
  padding: "10px 15px",
  borderRadius: "8px",
  border: "none",
  background: "#f44336",
  color: "white",
  fontSize: "0.85rem",
  cursor: "pointer",
  fontWeight: "500"
};

const activeFiltersStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  flexWrap: "wrap",
  padding: "10px 15px",
  background: "#fffaf0",
  borderRadius: "8px",
  marginBottom: "15px",
  fontSize: "0.85rem"
};

const filterTagStyle = {
  background: "#C1A919",
  color: "white",
  padding: "4px 10px",
  borderRadius: "15px",
  fontSize: "0.75rem"
};

const tableContainerStyle = {
  overflowX: "auto",
  borderRadius: "12px",
  border: "1px solid #e0e0e0",
  background: "white",
  boxShadow: "0 2px 10px rgba(0,0,0,0.05)"
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  minWidth: "1200px"
};

const theadRowStyle = {
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white"
};

const thStyle = {
  padding: "14px 12px",
  fontWeight: "600",
  fontSize: "0.8rem",
  textTransform: "uppercase",
  whiteSpace: "nowrap",
  textAlign: "left"
};

const tdStyle = {
  padding: "12px",
  verticalAlign: "middle",
  borderBottom: "1px solid #f0f0f0"
};

const rowStyle = (index) => ({
  background: index % 2 === 0 ? "white" : "#fafafa",
  transition: "background 0.2s"
});

const emptyStateStyle = {
  padding: "60px",
  textAlign: "center"
};

const idBadgeStyle = {
  background: "#fffaf0",
  color: "#C1A919",
  padding: "4px 10px",
  borderRadius: "6px",
  fontSize: "0.85rem"
};

const personasBadgeStyle = {
  background: "#f0f0f0",
  padding: "4px 12px",
  borderRadius: "15px",
  fontWeight: "bold",
  fontSize: "0.85rem"
};

const getReservaStatusStyle = (estado) => ({
  padding: "5px 10px",
  borderRadius: "15px",
  color: "white",
  fontSize: "0.7rem",
  fontWeight: "bold",
  display: "inline-block",
  background: {
    'confirmada': "#4CAF50",
    'pre_reserva': "#D97706",
    'cancelada_cliente': "#E91E63",
    'cancelada_operador': "#9C27B0"
  }[estado] || "#999"
});

const getPagoStatusStyle = (estado) => ({
  padding: "5px 10px",
  borderRadius: "15px",
  color: "white",
  fontSize: "0.7rem",
  fontWeight: "bold",
  display: "inline-block",
  background: {
    'pagado': "#4CAF50",
    'pendiente': "#F44336",
    'reembolso_parcial': "#2196F3",
    'reembolso_total': "#607D8B"
  }[estado] || "#999"
});

const iconBtnStyle = (type) => ({
  width: "32px",
  height: "32px",
  borderRadius: "50%",
  border: "none",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "0.85rem",
  textDecoration: "none",
  background: {
    'view': '#4CAF50',
    'edit': '#D97706',
    'pay': '#2196F3',
    'whatsapp': '#25D366',
    'delete': '#E91E63'
  }[type] || '#999'
});

const summaryStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginTop: "20px",
  padding: "15px 20px",
  background: "#f9f9f9",
  borderRadius: "10px",
  fontSize: "0.9rem",
  color: "#555",
  flexWrap: "wrap",
  gap: "15px"
};