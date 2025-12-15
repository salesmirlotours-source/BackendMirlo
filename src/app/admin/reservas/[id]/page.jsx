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

  // Formulario
  const [formData, setFormData] = useState({
    usuario_id: "",
    tour_id: "",
    fecha_tour_id: "",
    numero_personas: 1,
    monto_total: 0,
    estado_reserva: "confirmada",
    estado_pago: "pendiente",
    metodo_pago_externo: "",
    referencia_pago: ""
  });

  // 1. CARGAR DATOS
  useEffect(() => {
    if (!token) return;

    const loadInitialData = async () => {
      try {
        const [usersData, toursData] = await Promise.all([
          adminListUsers(token),
          adminListTours(token)
        ]);
        
        setUsers(usersData.usuarios || usersData || []);
        setTours(toursData.tours || toursData || []);

        if (!isNew) {
          const res = await adminGetReserva(id, token);
          const r = res.reserva;
          const raw = res.raw_ids;

          // Cargar fechas del tour
          if (raw.tour_id) {
             const tourRes = await adminGetTour(raw.tour_id, token);
             setFechasDisponibles(tourRes.tour?.fechas || tourRes.fechas || []);
          }

          setFormData({
            usuario_id: raw.usuario_id,
            tour_id: raw.tour_id,
            fecha_tour_id: raw.fecha_tour_id,
            numero_personas: r.numero_personas,
            monto_total: r.monto_total,
            estado_reserva: r.estado_reserva,
            estado_pago: r.estado_pago,
            metodo_pago_externo: r.metodo_pago_externo || "",
            referencia_pago: r.referencia_pago || ""
          });
        }
      } catch (error) {
        console.error(error);
        Swal.fire("Error", "No se pudieron cargar los datos", "error");
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [token, id, isNew]);

  // 2. CAMBIO DE TOUR
  const handleTourChange = async (e) => {
    const tourId = e.target.value;
    setFormData({ ...formData, tour_id: tourId, fecha_tour_id: "" });
    
    if (!tourId) {
      setFechasDisponibles([]);
      return;
    }

    try {
      const data = await adminGetTour(tourId, token);
      const tour = data.tour || data;
      setFechasDisponibles(tour.fechas || []);
      
      if (isNew) {
         setFormData(prev => ({
            ...prev,
            tour_id: tourId,
            monto_total: (parseFloat(tour.precio_pp) || 0) * prev.numero_personas
         }));
      }
    } catch (error) {
      console.error(error);
    }
  };

  // 3. CAMBIO DE PASAJEROS (Recalcular total si es nueva)
  const handlePaxChange = (e) => {
    const pax = parseInt(e.target.value) || 1;
    setFormData(prev => ({ ...prev, numero_personas: pax }));
    // Opcional: podrías recalcular el precio aquí si tienes el precio base guardado
  };

  // 4. GUARDAR
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) return;

    try {
      if (isNew) {
        await adminCreateReserva(formData, token);
        await Swal.fire("Creado", "Reserva creada exitosamente", "success");
      } else {
        await adminUpdateReserva(id, formData, token);
        await Swal.fire("Actualizado", "Reserva modificada correctamente", "success");
      }
      router.push("/admin/reservas");
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "No se pudo guardar la reserva", "error");
    }
  };

  if (status === "loading" || loading) return <div style={{padding:"40px"}}>Cargando...</div>;

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
      
      {/* HEADER DORADO */}
      <div style={headerStyle}>
        <h2 style={{ margin: 0, fontSize: "1.8rem", color: "white", fontFamily: "serif" }}>
          {isNew ? "📝 Nueva Reserva" : `✏️ Editando Reserva #${id}`}
        </h2>
        <button onClick={() => router.push("/admin/reservas")} style={backBtnStyle}>
          ← Cancelar
        </button>
      </div>

      {/* CONTENEDOR CREMA */}
      <div style={containerStyle}>
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "30px" }}>
          
          {/* SECCIÓN 1: DATOS BÁSICOS */}
          <div>
            <h3 style={sectionTitleStyle}>Detalles del viaje</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              <div>
                <label style={labelStyle}>Cliente *</label>
                <select 
                  style={inputStyle} required
                  value={formData.usuario_id}
                  onChange={(e) => setFormData({...formData, usuario_id: e.target.value})}
                  disabled={!isNew}
                >
                  <option value="">-- Seleccionar Cliente --</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.nombre} {u.apellido} ({u.email})</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Tour *</label>
                <select 
                  style={inputStyle} required
                  value={formData.tour_id}
                  onChange={handleTourChange}
                >
                  <option value="">-- Seleccionar Tour --</option>
                  {tours.map(t => (
                    <option key={t.id} value={t.id}>{t.nombre}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginTop: "20px" }}>
              <div>
                <label style={labelStyle}>Fecha de Salida *</label>
                <select 
                  style={inputStyle} required
                  value={formData.fecha_tour_id}
                  onChange={(e) => setFormData({...formData, fecha_tour_id: e.target.value})}
                >
                  <option value="">-- Seleccionar Fecha --</option>
                  {fechasDisponibles.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.fecha_inicio} - {f.fecha_fin} ({f.cupos_ocupados}/{f.cupos_totales})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>N° Pasajeros</label>
                <input 
                  type="number" min="1" required style={inputStyle}
                  value={formData.numero_personas}
                  onChange={handlePaxChange}
                />
              </div>
            </div>
          </div>

          {/* SECCIÓN 2: ESTADO Y PAGO */}
          <div>
            <h3 style={sectionTitleStyle}>Estado y Finanzas</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px" }}>
              <div>
                <label style={labelStyle}>Monto Total (USD)</label>
                <input 
                  type="number" step="0.01" required 
                  style={{...inputStyle, fontWeight:"bold", color:"#C1A919", fontSize: "1.1rem"}}
                  value={formData.monto_total}
                  onChange={(e) => setFormData({...formData, monto_total: e.target.value})}
                />
              </div>
              <div>
                <label style={labelStyle}>Estado Reserva</label>
                <select 
                  style={inputStyle}
                  value={formData.estado_reserva}
                  onChange={(e) => setFormData({...formData, estado_reserva: e.target.value})}
                >
                  <option value="pre_reserva">⏳ Pre-reserva</option>
                  <option value="confirmada">✅ Confirmada</option>
                  <option value="cancelada_cliente">🚫 Cancelada (Cliente)</option>
                  <option value="cancelada_operador">🚫 Cancelada (Operador)</option>
                </select>
              </div>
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
                    placeholder="Transferencia, Efectivo..." style={inputStyle}
                    value={formData.metodo_pago_externo}
                    onChange={(e) => setFormData({...formData, metodo_pago_externo: e.target.value})}
                  />
               </div>
               <div>
                  <label style={labelStyle}>Referencia / Comprobante</label>
                  <input 
                    placeholder="#123456" style={inputStyle}
                    value={formData.referencia_pago}
                    onChange={(e) => setFormData({...formData, referencia_pago: e.target.value})}
                  />
               </div>
            </div>
          </div>

          <div style={{textAlign: "center", marginTop: "20px"}}>
            <button type="submit" style={saveBtnStyle}>
              {isNew ? "Crear Reserva" : "Guardar Cambios"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

// --- ESTILOS VISUALES PREMIUM ---
const headerStyle = { background: "#C1A919", padding: "20px 40px", borderRadius: "15px 15px 0 0", display: "flex", justifyContent: "space-between", alignItems: "center" };
const backBtnStyle = { background: "rgba(255,255,255,0.25)", color: "white", border: "none", padding: "10px 20px", borderRadius: "30px", cursor: "pointer", fontWeight: "bold" };
const containerStyle = { background: "#fffaf0", padding: "40px", border: "1px solid #C1A919", borderRadius: "0 0 15px 15px", boxShadow: "0 10px 30px rgba(0,0,0,0.05)" };
const sectionTitleStyle = { color: "#C1A919", marginBottom: "20px", fontSize: "1.4rem", borderBottom: "1px solid #e0e0e0", paddingBottom: "10px", fontFamily: "serif" };
const labelStyle = { display: "block", marginBottom: "8px", fontWeight: "bold", fontSize: "0.95rem", color: "#6d5e2e" };
const inputStyle = { width: "100%", padding: "12px 15px", borderRadius: "10px", border: "1px solid #C1A919", fontSize: "1rem", outline: "none", background: "white" };
const saveBtnStyle = { background: "#C1A919", color: "white", border: "none", padding: "15px 80px", borderRadius: "30px", cursor: "pointer", fontWeight: "bold", fontSize: "1.2rem", boxShadow: "0 5px 15px rgba(193, 169, 25, 0.4)", transition: "transform 0.2s" };