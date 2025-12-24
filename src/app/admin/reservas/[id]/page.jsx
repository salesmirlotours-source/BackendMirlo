"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { 
  adminListTours, adminListUsers, adminCreateReserva, adminUpdateReserva, adminGetReserva, adminGetTour 
} from "@/app/services/services";
import Swal from "sweetalert2";

export default function ReservaEditorPage() {
  const router = useRouter();
  const { id } = useParams(); 
  const { data: session, status } = useSession();
  const token = session?.accessToken || session?.user?.accessToken;
  
  const isNew = id === "new";

  // Estados de datos
  const [users, setUsers] = useState([]);
  const [tours, setTours] = useState([]);
  const [fechasDisponibles, setFechasDisponibles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [precioBase, setPrecioBase] = useState(0); // Para recalcular

  // Formulario
  const [formData, setFormData] = useState({
    usuario_id: "",
    tour_id: "",
    fecha_tour_id: "",
    numero_personas: 1,
    monto_total: 0,
    estado_reserva: "pre_reserva",
    estado_pago: "pendiente",
    metodo_pago_externo: "",
    referencia_pago: ""
  });

  // 1. CARGAR DATOS INICIALES
  useEffect(() => {
    if (!token) return;

    const loadInitialData = async () => {
      try {
        const [usersData, toursData] = await Promise.all([
          adminListUsers(token),
          adminListTours(token)
        ]);
        
        const usersList = usersData.usuarios || usersData || [];
        const toursList = toursData.tours || toursData || [];
        
        setUsers(usersList);
        setTours(toursList);

        // Si es edición, cargar datos de la reserva
        if (!isNew && id) {
          const res = await adminGetReserva(id, token);
          const r = res.reserva;
          const raw = res.raw_ids;

          // Cargar fechas del tour
          if (raw.tour_id) {
            const tourRes = await adminGetTour(raw.tour_id, token);
            const tourData = tourRes.tour || tourRes;
            setFechasDisponibles(tourData.fechas || []);
            setPrecioBase(parseFloat(tourData.precio_pp) || 0);
          }

          setFormData({
            usuario_id: String(raw.usuario_id),
            tour_id: String(raw.tour_id),
            fecha_tour_id: String(raw.fecha_tour_id),
            numero_personas: r.numero_personas || 1,
            monto_total: r.monto_total || 0,
            estado_reserva: r.estado_reserva || "pre_reserva",
            estado_pago: r.estado_pago || "pendiente",
            metodo_pago_externo: r.metodo_pago_externo || "",
            referencia_pago: r.referencia_pago || ""
          });
        }
      } catch (error) {
        console.error("Error cargando datos:", error);
        Swal.fire("Error", "No se pudieron cargar los datos: " + error.message, "error");
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [token, id, isNew]);

  // 2. CAMBIO DE TOUR - Cargar fechas y precio
  const handleTourChange = async (e) => {
    const tourId = e.target.value;
    setFormData(prev => ({ ...prev, tour_id: tourId, fecha_tour_id: "" }));
    
    if (!tourId) {
      setFechasDisponibles([]);
      setPrecioBase(0);
      return;
    }

    try {
      const data = await adminGetTour(tourId, token);
      const tour = data.tour || data;
      setFechasDisponibles(tour.fechas || []);
      
      const precio = parseFloat(tour.precio_pp) || 0;
      setPrecioBase(precio);
      
      // Recalcular monto total
      setFormData(prev => ({
        ...prev,
        tour_id: tourId,
        monto_total: precio * prev.numero_personas
      }));
    } catch (error) {
      console.error("Error cargando tour:", error);
      Swal.fire("Error", "No se pudo cargar la información del tour", "error");
    }
  };

  // 3. CAMBIO DE PASAJEROS - Recalcular total
  const handlePaxChange = (e) => {
    const pax = parseInt(e.target.value) || 1;
    setFormData(prev => ({ 
      ...prev, 
      numero_personas: pax,
      monto_total: precioBase * pax
    }));
  };

  // 4. VALIDAR FORMULARIO
  const validateForm = () => {
    if (!formData.usuario_id) {
      Swal.fire("Error", "Debes seleccionar un cliente", "warning");
      return false;
    }
    if (!formData.tour_id) {
      Swal.fire("Error", "Debes seleccionar un tour", "warning");
      return false;
    }
    if (!formData.fecha_tour_id) {
      Swal.fire("Error", "Debes seleccionar una fecha de salida", "warning");
      return false;
    }
    if (formData.numero_personas < 1) {
      Swal.fire("Error", "El número de pasajeros debe ser al menos 1", "warning");
      return false;
    }
    return true;
  };

  // 5. GUARDAR
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!token) {
      Swal.fire("Error", "No hay sesión activa", "error");
      return;
    }

    if (!validateForm()) return;

    setSaving(true);

    // Preparar payload con tipos correctos
    const payload = {
      usuario_id: parseInt(formData.usuario_id),
      tour_id: parseInt(formData.tour_id),
      fecha_tour_id: parseInt(formData.fecha_tour_id),
      numero_personas: parseInt(formData.numero_personas),
      monto_total: parseFloat(formData.monto_total) || 0,
      estado_reserva: formData.estado_reserva,
      estado_pago: formData.estado_pago,
      metodo_pago_externo: formData.metodo_pago_externo || null,
      referencia_pago: formData.referencia_pago || null
    };

    console.log("Enviando payload:", payload); // Debug

    try {
      if (isNew) {
        await adminCreateReserva(payload, token);
        await Swal.fire("¡Creado!", "Reserva creada exitosamente", "success");
      } else {
        await adminUpdateReserva(id, payload, token);
        await Swal.fire("¡Actualizado!", "Reserva modificada correctamente", "success");
      }
      router.push("/admin/reservas");
    } catch (error) {
      console.error("Error guardando:", error);
      Swal.fire("Error", `No se pudo guardar la reserva: ${error.message}`, "error");
    } finally {
      setSaving(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div style={{ padding: "60px", textAlign: "center" }}>
        <div style={{ fontSize: "2rem", marginBottom: "10px" }}>⏳</div>
        <p>Cargando datos...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
      
      {/* HEADER DORADO */}
      <div style={headerStyle}>
        <h2 style={{ margin: 0, fontSize: "1.8rem", color: "white", fontFamily: "serif" }}>
          {isNew ? "📝 Nueva Reserva" : `✏️ Editando Reserva #${id}`}
        </h2>
        <button onClick={() => router.push("/admin/reservas")} style={backBtnStyle}>
          ← Volver
        </button>
      </div>

      {/* CONTENEDOR CREMA */}
      <div style={containerStyle}>
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "30px" }}>
          
          {/* SECCIÓN 1: DATOS BÁSICOS */}
          <div>
            <h3 style={sectionTitleStyle}>👤 Detalles del Cliente y Tour</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              
              {/* CLIENTE - AHORA SIEMPRE EDITABLE */}
              <div>
                <label style={labelStyle}>Cliente *</label>
                <select 
                  style={inputStyle} 
                  required
                  value={formData.usuario_id}
                  onChange={(e) => setFormData({...formData, usuario_id: e.target.value})}
                >
                  <option value="">-- Seleccionar Cliente --</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.nombre} {u.apellido || ""} ({u.email})
                    </option>
                  ))}
                </select>
                {users.length === 0 && (
                  <small style={{ color: "#999" }}>No hay clientes registrados</small>
                )}
              </div>

              {/* TOUR */}
              <div>
                <label style={labelStyle}>Tour *</label>
                <select 
                  style={inputStyle} 
                  required
                  value={formData.tour_id}
                  onChange={handleTourChange}
                >
                  <option value="">-- Seleccionar Tour --</option>
                  {tours.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.nombre} - ${t.precio_pp || 0} USD
                    </option>
                  ))}
                </select>
                {tours.length === 0 && (
                  <small style={{ color: "#999" }}>No hay tours activos</small>
                )}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginTop: "20px" }}>
              
              {/* FECHA DE SALIDA */}
              <div>
                <label style={labelStyle}>Fecha de Salida *</label>
                <select 
                  style={inputStyle} 
                  required
                  value={formData.fecha_tour_id}
                  onChange={(e) => setFormData({...formData, fecha_tour_id: e.target.value})}
                  disabled={!formData.tour_id}
                >
                  <option value="">-- Seleccionar Fecha --</option>
                  {fechasDisponibles.map(f => {
                    const cuposLibres = f.cupos_totales - f.cupos_ocupados;
                    return (
                      <option key={f.id} value={f.id} disabled={cuposLibres <= 0}>
                        {f.fecha_inicio} → {f.fecha_fin} | {cuposLibres} cupos libres
                      </option>
                    );
                  })}
                </select>
                {formData.tour_id && fechasDisponibles.length === 0 && (
                  <small style={{ color: "#dc3545" }}>⚠️ Este tour no tiene fechas disponibles</small>
                )}
              </div>

              {/* N° PASAJEROS */}
              <div>
                <label style={labelStyle}>N° Pasajeros *</label>
                <input 
                  type="number" 
                  min="1" 
                  max="50"
                  required 
                  style={inputStyle}
                  value={formData.numero_personas}
                  onChange={handlePaxChange}
                />
                {precioBase > 0 && (
                  <small style={{ color: "#666" }}>
                    Precio unitario: ${precioBase} USD
                  </small>
                )}
              </div>
            </div>
          </div>

          {/* SECCIÓN 2: ESTADO Y PAGO */}
          <div>
            <h3 style={sectionTitleStyle}>💰 Estado y Finanzas</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px" }}>
              
              {/* MONTO TOTAL */}
              <div>
                <label style={labelStyle}>Monto Total (USD)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  min="0"
                  required 
                  style={{...inputStyle, fontWeight: "bold", color: "#C1A919", fontSize: "1.2rem", background: "#fffef5"}}
                  value={formData.monto_total}
                  onChange={(e) => setFormData({...formData, monto_total: e.target.value})}
                />
              </div>
              
              {/* ESTADO RESERVA */}
              <div>
                <label style={labelStyle}>Estado Reserva</label>
                <select 
                  style={inputStyle}
                  value={formData.estado_reserva}
                  onChange={(e) => setFormData({...formData, estado_reserva: e.target.value})}
                >
                  <option value="pre_reserva">⏳ Pre-reserva</option>
                  <option value="confirmada">✅ Confirmada</option>
                  <option value="cancelada_cliente">❌ Cancelada (Cliente)</option>
                  <option value="cancelada_operador">🚫 Cancelada (Operador)</option>
                </select>
              </div>
              
              {/* ESTADO PAGO */}
              <div>
                <label style={labelStyle}>Estado Pago</label>
                <select 
                  style={inputStyle}
                  value={formData.estado_pago}
                  onChange={(e) => setFormData({...formData, estado_pago: e.target.value})}
                >
                  <option value="pendiente">🕒 Pendiente</option>
                  <option value="pagado">💰 Pagado</option>
                  <option value="reembolso_parcial">↩️ Reembolso Parcial</option>
                  <option value="reembolso_total">↩️ Reembolso Total</option>
                </select>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginTop: "20px" }}>
              <div>
                <label style={labelStyle}>Método de Pago</label>
                <input 
                  placeholder="Ej: Transferencia, PayPal, Efectivo..." 
                  style={inputStyle}
                  value={formData.metodo_pago_externo}
                  onChange={(e) => setFormData({...formData, metodo_pago_externo: e.target.value})}
                />
              </div>
              <div>
                <label style={labelStyle}>Referencia / Comprobante</label>
                <input 
                  placeholder="Ej: #TRF-123456" 
                  style={inputStyle}
                  value={formData.referencia_pago}
                  onChange={(e) => setFormData({...formData, referencia_pago: e.target.value})}
                />
              </div>
            </div>
          </div>

          {/* RESUMEN */}
          <div style={summaryBoxStyle}>
            <h4 style={{ margin: "0 0 15px 0", color: "#333" }}>📋 Resumen de la Reserva</h4>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "15px" }}>
              <div>
                <span style={{ color: "#666", fontSize: "0.85rem" }}>Cliente:</span>
                <p style={{ margin: "5px 0 0", fontWeight: "bold" }}>
                  {users.find(u => String(u.id) === formData.usuario_id)?.nombre || "No seleccionado"}
                </p>
              </div>
              <div>
                <span style={{ color: "#666", fontSize: "0.85rem" }}>Tour:</span>
                <p style={{ margin: "5px 0 0", fontWeight: "bold" }}>
                  {tours.find(t => String(t.id) === formData.tour_id)?.nombre || "No seleccionado"}
                </p>
              </div>
              <div>
                <span style={{ color: "#666", fontSize: "0.85rem" }}>Total:</span>
                <p style={{ margin: "5px 0 0", fontWeight: "bold", color: "#C1A919", fontSize: "1.3rem" }}>
                  ${formData.monto_total} USD
                </p>
              </div>
            </div>
          </div>

          {/* BOTONES */}
          <div style={{ display: "flex", justifyContent: "center", gap: "15px", marginTop: "20px" }}>
            <button 
              type="button" 
              onClick={() => router.push("/admin/reservas")} 
              style={cancelBtnStyle}
              disabled={saving}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              style={saveBtnStyle}
              disabled={saving}
            >
              {saving ? "⏳ Guardando..." : (isNew ? "🚀 Crear Reserva" : "💾 Guardar Cambios")}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

// --- ESTILOS VISUALES PREMIUM ---
const headerStyle = { 
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)", 
  padding: "20px 40px", 
  borderRadius: "15px 15px 0 0", 
  display: "flex", 
  justifyContent: "space-between", 
  alignItems: "center",
  boxShadow: "0 4px 15px rgba(193, 169, 25, 0.3)"
};

const backBtnStyle = { 
  background: "rgba(255,255,255,0.25)", 
  color: "white", 
  border: "none", 
  padding: "10px 20px", 
  borderRadius: "30px", 
  cursor: "pointer", 
  fontWeight: "bold",
  transition: "background 0.2s"
};

const containerStyle = { 
  background: "#fffaf0", 
  padding: "40px", 
  border: "1px solid #C1A919", 
  borderRadius: "0 0 15px 15px", 
  boxShadow: "0 10px 30px rgba(0,0,0,0.05)" 
};

const sectionTitleStyle = { 
  color: "#C1A919", 
  marginBottom: "20px", 
  fontSize: "1.3rem", 
  borderBottom: "2px solid #f0e6c8", 
  paddingBottom: "10px", 
  fontFamily: "serif" 
};

const labelStyle = { 
  display: "block", 
  marginBottom: "8px", 
  fontWeight: "bold", 
  fontSize: "0.9rem", 
  color: "#6d5e2e" 
};

const inputStyle = { 
  width: "100%", 
  padding: "12px 15px", 
  borderRadius: "10px", 
  border: "1px solid #C1A919", 
  fontSize: "1rem", 
  outline: "none", 
  background: "white",
  transition: "border-color 0.2s, box-shadow 0.2s"
};

const summaryBoxStyle = {
  background: "white",
  padding: "20px",
  borderRadius: "12px",
  border: "2px dashed #C1A919"
};

const saveBtnStyle = { 
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)", 
  color: "white", 
  border: "none", 
  padding: "15px 50px", 
  borderRadius: "30px", 
  cursor: "pointer", 
  fontWeight: "bold", 
  fontSize: "1.1rem", 
  boxShadow: "0 5px 15px rgba(193, 169, 25, 0.4)", 
  transition: "transform 0.2s, box-shadow 0.2s"
};

const cancelBtnStyle = {
  background: "white",
  color: "#666",
  border: "1px solid #ddd",
  padding: "15px 40px",
  borderRadius: "30px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "1rem"
};