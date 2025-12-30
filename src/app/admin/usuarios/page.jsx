"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Swal from "sweetalert2";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AdminUsuariosPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [usuarios, setUsuarios] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [usuarioDetalle, setUsuarioDetalle] = useState(null);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mostrarModalCrear, setMostrarModalCrear] = useState(false);
  
  // Filtros
  const [filtros, setFiltros] = useState({
    rol: "",
    activo: "",
    busqueda: "",
  });

  const token = session?.accessToken || session?.user?.accessToken;

  // Cargar usuarios
  const loadUsuarios = async () => {
    if (!token) return;
    setLoading(true);
    
    try {
      const params = new URLSearchParams();
      if (filtros.rol) params.append("rol", filtros.rol);
      if (filtros.activo) params.append("activo", filtros.activo);
      if (filtros.busqueda) params.append("busqueda", filtros.busqueda);

      const res = await fetch(`${API_URL}/admin/usuarios/completo?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!res.ok) throw new Error("Error al cargar usuarios");
      
      const data = await res.json();
      setUsuarios(data.usuarios || []);
      setStats(data.stats || {});
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "No se pudieron cargar los usuarios", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated" || !session) {
      router.push("/content/login");
      return;
    }
    if (token) loadUsuarios();
  }, [token, status, router]);

  // Recargar al cambiar filtros
  useEffect(() => {
    if (token) loadUsuarios();
  }, [filtros.rol, filtros.activo]);

  // Búsqueda con debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (token) loadUsuarios();
    }, 500);
    return () => clearTimeout(timer);
  }, [filtros.busqueda]);

  // Ver detalle de usuario
  const verDetalleUsuario = async (usuarioId) => {
    try {
      const res = await fetch(`${API_URL}/admin/usuarios/${usuarioId}/detalle`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!res.ok) throw new Error("Error al cargar detalle");
      
      const data = await res.json();
      setUsuarioDetalle(data);
      setMostrarModal(true);
    } catch (err) {
      Swal.fire("Error", "No se pudo cargar el detalle", "error");
    }
  };

  // Toggle activo
  const toggleActivo = async (usuario) => {
    const accion = usuario.activo ? "desactivar" : "activar";
    
    const result = await Swal.fire({
      title: `¿${accion.charAt(0).toUpperCase() + accion.slice(1)} usuario?`,
      text: `${usuario.nombre} (${usuario.email})`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: usuario.activo ? "#F44336" : "#4CAF50",
      confirmButtonText: `Sí, ${accion}`,
      cancelButtonText: "Cancelar"
    });

    if (result.isConfirmed) {
      try {
        const res = await fetch(`${API_URL}/admin/usuarios/${usuario.id}/toggle-activo`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message);
        }
        
        Swal.fire("Listo", `Usuario ${accion}do`, "success");
        loadUsuarios();
      } catch (err) {
        Swal.fire("Error", err.message, "error");
      }
    }
  };

  // Cambiar rol
  const cambiarRol = async (usuario) => {
    const { value: nuevoRol } = await Swal.fire({
      title: "Cambiar Rol",
      text: `Usuario: ${usuario.nombre}`,
      input: "select",
      inputOptions: {
        cliente: "👤 Cliente",
        admin: "🔧 Administrador",
        super_admin: "👑 Super Admin"
      },
      inputValue: usuario.rol,
      showCancelButton: true,
      confirmButtonText: "Cambiar",
      cancelButtonText: "Cancelar"
    });

    if (nuevoRol && nuevoRol !== usuario.rol) {
      try {
        const res = await fetch(`${API_URL}/admin/usuarios/${usuario.id}/cambiar-rol`, {
          method: "PATCH",
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ rol: nuevoRol })
        });
        
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message);
        }
        
        Swal.fire("Listo", `Rol cambiado a ${nuevoRol}`, "success");
        loadUsuarios();
      } catch (err) {
        Swal.fire("Error", err.message, "error");
      }
    }
  };

  // Crear usuario
  const crearUsuario = async (e) => {
    e.preventDefault();
    const form = e.target;
    
    const data = {
      nombre: form.nombre.value,
      apellido: form.apellido.value,
      email: form.email.value,
      password: form.password.value,
      telefono: form.telefono.value,
      pais: form.pais.value,
      rol: form.rol.value,
    };

    try {
      const res = await fetch(`${API_URL}/admin/usuarios/crear`, {
        method: "POST",
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      });
      
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message);
      }
      
      Swal.fire("¡Usuario Creado!", "", "success");
      setMostrarModalCrear(false);
      loadUsuarios();
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    }
  };

  const limpiarFiltros = () => {
    setFiltros({ rol: "", activo: "", busqueda: "" });
  };

  if (status === "loading") return <div style={{padding:"40px", textAlign:"center"}}>⏳ Cargando...</div>;

  return (
    <div style={{ padding: "20px" }}>
      {/* HEADER */}
      <div style={headerStyle}>
        <div>
          <h1 style={titleStyle}>👥 Gestión de Usuarios y Clientes</h1>
          <p style={{ margin: "5px 0 0", color: "#666" }}>
            Administra usuarios, clientes y sus historiales
          </p>
        </div>
        <button onClick={() => setMostrarModalCrear(true)} style={newBtnStyle}>
          ➕ Nuevo Usuario
        </button>
      </div>

      {/* STATS CARDS */}
      <div style={statsContainerStyle}>
        <div style={statCardStyle("#2196F3")} onClick={() => setFiltros({...filtros, rol: ""})}>
          <span style={statNumberStyle}>{stats.total_usuarios || 0}</span>
          <span style={statLabelStyle}>📊 Total</span>
        </div>
        <div style={statCardStyle("#4CAF50")} onClick={() => setFiltros({...filtros, rol: "cliente"})}>
          <span style={statNumberStyle}>{stats.total_clientes || 0}</span>
          <span style={statLabelStyle}>👤 Clientes</span>
        </div>
        <div style={statCardStyle("#FF9800")} onClick={() => setFiltros({...filtros, rol: "admin"})}>
          <span style={statNumberStyle}>{stats.total_admins || 0}</span>
          <span style={statLabelStyle}>🔧 Admins</span>
        </div>
        <div style={statCardStyle("#9C27B0")} onClick={() => setFiltros({...filtros, activo: "true"})}>
          <span style={statNumberStyle}>{stats.usuarios_activos || 0}</span>
          <span style={statLabelStyle}>✅ Activos</span>
        </div>
      </div>

      {/* FILTROS */}
      <div style={filtersContainerStyle}>
        <input 
          type="text" 
          placeholder="🔍 Buscar por nombre o email..." 
          value={filtros.busqueda}
          onChange={(e) => setFiltros({...filtros, busqueda: e.target.value})}
          style={searchInputStyle}
        />

        <select 
          value={filtros.rol}
          onChange={(e) => setFiltros({...filtros, rol: e.target.value})}
          style={selectStyle}
        >
          <option value="">👥 Todos los roles</option>
          <option value="cliente">👤 Clientes</option>
          <option value="admin">🔧 Administradores</option>
          <option value="super_admin">👑 Super Admins</option>
        </select>

        <select 
          value={filtros.activo}
          onChange={(e) => setFiltros({...filtros, activo: e.target.value})}
          style={selectStyle}
        >
          <option value="">📌 Todos</option>
          <option value="true">✅ Activos</option>
          <option value="false">❌ Inactivos</option>
        </select>

        {(filtros.rol || filtros.activo || filtros.busqueda) && (
          <button onClick={limpiarFiltros} style={clearFiltersBtn}>
            🗑️ Limpiar
          </button>
        )}
      </div>

      {/* TABLA */}
      <div style={tableContainerStyle}>
        <table style={tableStyle}>
          <thead>
            <tr style={theadRowStyle}>
              <th style={thStyle}>#</th>
              <th style={thStyle}>Usuario</th>
              <th style={thStyle}>Contacto</th>
              <th style={thStyle}>Rol</th>
              <th style={thStyle}>Reservas</th>
              <th style={thStyle}>Total Gastado</th>
              <th style={thStyle}>Estado</th>
              <th style={thStyle}>Registro</th>
              <th style={thStyle}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="9" style={emptyStateStyle}>⏳ Cargando usuarios...</td>
              </tr>
            ) : usuarios.length === 0 ? (
              <tr>
                <td colSpan="9" style={emptyStateStyle}>
                  <div style={{fontSize: "3rem", marginBottom: "10px"}}>📭</div>
                  <p>No hay usuarios que mostrar</p>
                </td>
              </tr>
            ) : usuarios.map((usuario, index) => (
              <tr key={usuario.id} style={rowStyle(index)}>
                <td style={tdStyle}>{index + 1}</td>
                
                {/* Usuario */}
                <td style={tdStyle}>
                  <div style={{display: "flex", alignItems: "center", gap: "10px"}}>
                    <div style={avatarStyle(usuario.rol)}>
                      {usuario.nombre?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div>
                      <div style={{fontWeight: "600"}}>{usuario.nombre} {usuario.apellido || ""}</div>
                      <div style={{fontSize: "0.75rem", color: "#888"}}>{usuario.email}</div>
                    </div>
                  </div>
                </td>

                {/* Contacto */}
                <td style={tdStyle}>
                  <div style={{fontSize: "0.85rem"}}>
                    {usuario.telefono ? (
                      <div>📱 {usuario.telefono}</div>
                    ) : (
                      <span style={{color: "#ccc"}}>Sin teléfono</span>
                    )}
                    {usuario.pais && <div style={{color: "#888"}}>🌍 {usuario.pais}</div>}
                  </div>
                </td>

                {/* Rol */}
                <td style={tdStyle}>
                  <span style={getRolStyle(usuario.rol)}>
                    {getRolLabel(usuario.rol)}
                  </span>
                </td>

                {/* Reservas */}
                <td style={tdStyle}>
                  <div style={{textAlign: "center"}}>
                    <div style={{fontSize: "1.2rem", fontWeight: "bold", color: "#333"}}>
                      {usuario.stats?.total_reservas || 0}
                    </div>
                    <div style={{fontSize: "0.7rem", color: "#888"}}>
                      ✅ {usuario.stats?.reservas_confirmadas || 0} conf.
                    </div>
                  </div>
                </td>

                {/* Total Gastado */}
                <td style={tdStyle}>
                  <div style={{fontWeight: "bold", color: "#4CAF50"}}>
                    ${(usuario.stats?.monto_total_gastado || 0).toLocaleString()}
                  </div>
                  <div style={{fontSize: "0.7rem", color: "#888"}}>USD</div>
                </td>

                {/* Estado */}
                <td style={tdStyle}>
                  <span style={getEstadoStyle(usuario.activo)}>
                    {usuario.activo ? "✅ Activo" : "❌ Inactivo"}
                  </span>
                </td>

                {/* Fecha Registro */}
                <td style={tdStyle}>
                  <div style={{fontSize: "0.85rem"}}>
                    {usuario.created_at ? new Date(usuario.created_at).toLocaleDateString('es-ES', {
                      day: '2-digit',
                      month: 'short',
                      year: '2-digit'
                    }) : '-'}
                  </div>
                </td>

                {/* Acciones */}
                <td style={tdStyle}>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    <button onClick={() => verDetalleUsuario(usuario.id)} style={iconBtnStyle("view")} title="Ver historial">
                      👁️
                    </button>
                    <button onClick={() => cambiarRol(usuario)} style={iconBtnStyle("edit")} title="Cambiar rol">
                      🔧
                    </button>
                    <button onClick={() => toggleActivo(usuario)} style={iconBtnStyle(usuario.activo ? "delete" : "activate")} title={usuario.activo ? "Desactivar" : "Activar"}>
                      {usuario.activo ? "🚫" : "✅"}
                    </button>
                    {usuario.telefono && (
                      <a href={`https://wa.me/${usuario.telefono.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" style={iconBtnStyle("whatsapp")} title="WhatsApp">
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

      {/* Resumen */}
      <div style={summaryStyle}>
        Mostrando <strong>{usuarios.length}</strong> usuarios
        {filtros.rol && <span> | Filtro: <strong>{filtros.rol}</strong></span>}
      </div>

      {/* MODAL DETALLE USUARIO */}
      {mostrarModal && usuarioDetalle && (
        <div style={modalOverlayStyle} onClick={() => setMostrarModal(false)}>
          <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setMostrarModal(false)} style={modalCloseBtn}>✕</button>
            
            <div style={modalHeaderStyle}>
              <div style={{...avatarStyle(usuarioDetalle.usuario.rol), width: "60px", height: "60px", fontSize: "1.5rem"}}>
                {usuarioDetalle.usuario.nombre?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <h2 style={{margin: 0}}>{usuarioDetalle.usuario.nombre} {usuarioDetalle.usuario.apellido || ""}</h2>
                <p style={{margin: "5px 0 0", color: "#666"}}>{usuarioDetalle.usuario.email}</p>
                <span style={getRolStyle(usuarioDetalle.usuario.rol)}>{getRolLabel(usuarioDetalle.usuario.rol)}</span>
              </div>
            </div>

            {/* Stats del usuario */}
            <div style={modalStatsStyle}>
              <div style={modalStatItem}>
                <span style={{fontSize: "1.5rem", fontWeight: "bold"}}>{usuarioDetalle.stats.total_reservas}</span>
                <span style={{color: "#666", fontSize: "0.8rem"}}>Reservas</span>
              </div>
              <div style={modalStatItem}>
                <span style={{fontSize: "1.5rem", fontWeight: "bold", color: "#4CAF50"}}>${usuarioDetalle.stats.monto_total_gastado.toLocaleString()}</span>
                <span style={{color: "#666", fontSize: "0.8rem"}}>Total Gastado</span>
              </div>
              <div style={modalStatItem}>
                <span style={{fontSize: "1.5rem", fontWeight: "bold"}}>{usuarioDetalle.stats.total_comentarios}</span>
                <span style={{color: "#666", fontSize: "0.8rem"}}>Comentarios</span>
              </div>
              <div style={modalStatItem}>
                <span style={{fontSize: "1.5rem", fontWeight: "bold", color: "#FF9800"}}>⭐ {usuarioDetalle.stats.promedio_calificacion}</span>
                <span style={{color: "#666", fontSize: "0.8rem"}}>Prom. Calif.</span>
              </div>
            </div>

            {/* Historial de reservas */}
            <div style={{marginTop: "25px"}}>
              <h3 style={{borderBottom: "2px solid #C1A919", paddingBottom: "10px"}}>📋 Historial de Reservas</h3>
              {usuarioDetalle.historial_reservas.length === 0 ? (
                <p style={{color: "#888", textAlign: "center", padding: "20px"}}>Sin reservas</p>
              ) : (
                <div style={{maxHeight: "300px", overflowY: "auto"}}>
                  {usuarioDetalle.historial_reservas.map(r => (
                    <div key={r.id} style={historialItemStyle}>
                      <div style={{flex: 1}}>
                        <div style={{fontWeight: "bold"}}>{r.tour_nombre || `Tour #${r.tour_id}`}</div>
                        <div style={{fontSize: "0.8rem", color: "#888"}}>
                          {r.fecha_inicio} | {r.numero_personas} persona(s)
                        </div>
                      </div>
                      <div style={{textAlign: "right"}}>
                        <div style={{fontWeight: "bold", color: "#C1A919"}}>${r.monto_total}</div>
                        <span style={getReservaStatusStyle(r.estado_reserva)}>{r.estado_reserva}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Contacto info */}
            <div style={{marginTop: "20px", padding: "15px", background: "#f9f9f9", borderRadius: "10px"}}>
              <h4 style={{margin: "0 0 10px"}}>📞 Información de Contacto</h4>
              <p style={{margin: "5px 0"}}>📧 {usuarioDetalle.usuario.email}</p>
              <p style={{margin: "5px 0"}}>📱 {usuarioDetalle.usuario.telefono || "No registrado"}</p>
              <p style={{margin: "5px 0"}}>🌍 {usuarioDetalle.usuario.pais || "No registrado"}</p>
              <p style={{margin: "5px 0", fontSize: "0.85rem", color: "#888"}}>
                Registrado: {usuarioDetalle.usuario.created_at ? new Date(usuarioDetalle.usuario.created_at).toLocaleDateString('es-ES') : '-'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CREAR USUARIO */}
      {mostrarModalCrear && (
        <div style={modalOverlayStyle} onClick={() => setMostrarModalCrear(false)}>
          <div style={{...modalStyle, maxWidth: "500px"}} onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setMostrarModalCrear(false)} style={modalCloseBtn}>✕</button>
            
            <h2 style={{marginTop: 0, color: "#C1A919"}}>➕ Crear Usuario</h2>
            
            <form onSubmit={crearUsuario}>
              <div style={formGridStyle}>
                <div style={fieldStyle}>
                  <label style={labelStyle}>Nombre *</label>
                  <input name="nombre" type="text" required style={inputStyle} />
                </div>
                <div style={fieldStyle}>
                  <label style={labelStyle}>Apellido</label>
                  <input name="apellido" type="text" style={inputStyle} />
                </div>
              </div>
              
              <div style={fieldStyle}>
                <label style={labelStyle}>Email *</label>
                <input name="email" type="email" required style={inputStyle} />
              </div>
              
              <div style={fieldStyle}>
                <label style={labelStyle}>Contraseña *</label>
                <input name="password" type="password" required minLength={6} style={inputStyle} />
              </div>
              
              <div style={formGridStyle}>
                <div style={fieldStyle}>
                  <label style={labelStyle}>Teléfono</label>
                  <input name="telefono" type="tel" style={inputStyle} />
                </div>
                <div style={fieldStyle}>
                  <label style={labelStyle}>País</label>
                  <input name="pais" type="text" style={inputStyle} />
                </div>
              </div>
              
              <div style={fieldStyle}>
                <label style={labelStyle}>Rol</label>
                <select name="rol" style={inputStyle}>
                  <option value="cliente">👤 Cliente</option>
                  <option value="admin">🔧 Administrador</option>
                </select>
              </div>
              
              <div style={{display: "flex", gap: "15px", marginTop: "25px"}}>
                <button type="button" onClick={() => setMostrarModalCrear(false)} style={btnCancelarStyle}>
                  Cancelar
                </button>
                <button type="submit" style={btnSubmitStyle}>
                  ✅ Crear Usuario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// --- HELPERS ---
const getRolLabel = (rol) => {
  const labels = {
    'cliente': '👤 Cliente',
    'admin': '🔧 Admin',
    'super_admin': '👑 Super Admin'
  };
  return labels[rol] || rol;
};

const getRolStyle = (rol) => ({
  padding: "4px 12px",
  borderRadius: "15px",
  fontSize: "0.75rem",
  fontWeight: "bold",
  color: "white",
  background: {
    'cliente': '#2196F3',
    'admin': '#FF9800',
    'super_admin': '#9C27B0'
  }[rol] || '#999'
});

const getEstadoStyle = (activo) => ({
  padding: "4px 10px",
  borderRadius: "15px",
  fontSize: "0.75rem",
  fontWeight: "bold",
  color: "white",
  background: activo ? "#4CAF50" : "#F44336"
});

const getReservaStatusStyle = (estado) => ({
  padding: "2px 8px",
  borderRadius: "10px",
  fontSize: "0.65rem",
  color: "white",
  background: {
    'confirmada': "#4CAF50",
    'pre_reserva': "#FF9800",
    'cancelada_cliente': "#F44336",
    'cancelada_operador': "#9C27B0"
  }[estado] || '#999'
});

const avatarStyle = (rol) => ({
  width: "40px",
  height: "40px",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "white",
  fontWeight: "bold",
  fontSize: "1rem",
  background: {
    'cliente': '#2196F3',
    'admin': '#FF9800',
    'super_admin': '#9C27B0'
  }[rol] || '#999'
});

// --- ESTILOS ---
const headerStyle = { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "25px", flexWrap: "wrap", gap: "15px" };
const titleStyle = { fontSize: "1.8rem", color: "#C1A919", fontFamily: "serif", margin: 0 };
const newBtnStyle = { background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)", color: "white", padding: "12px 25px", borderRadius: "30px", border: "none", fontWeight: "bold", cursor: "pointer", fontSize: "0.95rem" };
const statsContainerStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "15px", marginBottom: "25px" };
const statCardStyle = (color) => ({ background: "white", borderRadius: "12px", padding: "20px", textAlign: "center", boxShadow: "0 2px 10px rgba(0,0,0,0.05)", borderLeft: `4px solid ${color}`, cursor: "pointer" });
const statNumberStyle = { display: "block", fontSize: "1.8rem", fontWeight: "bold", color: "#333" };
const statLabelStyle = { display: "block", fontSize: "0.85rem", color: "#666", marginTop: "5px" };
const filtersContainerStyle = { display: "flex", gap: "15px", flexWrap: "wrap", marginBottom: "20px", padding: "15px", background: "white", borderRadius: "12px", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" };
const searchInputStyle = { padding: "10px 15px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "0.9rem", minWidth: "280px", flex: 1 };
const selectStyle = { padding: "10px 15px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "0.9rem", minWidth: "150px", cursor: "pointer", background: "white" };
const clearFiltersBtn = { padding: "10px 15px", borderRadius: "8px", border: "none", background: "#f44336", color: "white", cursor: "pointer", fontWeight: "500" };
const tableContainerStyle = { overflowX: "auto", borderRadius: "12px", border: "1px solid #e0e0e0", background: "white", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" };
const tableStyle = { width: "100%", borderCollapse: "collapse", minWidth: "1000px" };
const theadRowStyle = { background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)", color: "white" };
const thStyle = { padding: "14px 12px", fontWeight: "600", fontSize: "0.8rem", textTransform: "uppercase", whiteSpace: "nowrap", textAlign: "left" };
const tdStyle = { padding: "12px", verticalAlign: "middle", borderBottom: "1px solid #f0f0f0" };
const rowStyle = (index) => ({ background: index % 2 === 0 ? "white" : "#fafafa" });
const emptyStateStyle = { padding: "60px", textAlign: "center" };
const summaryStyle = { marginTop: "20px", padding: "15px", background: "#f9f9f9", borderRadius: "10px", fontSize: "0.9rem", color: "#555" };

const iconBtnStyle = (type) => ({
  width: "32px", height: "32px", borderRadius: "50%", border: "none", cursor: "pointer",
  display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem",
  background: { 'view': '#4CAF50', 'edit': '#FF9800', 'delete': '#F44336', 'activate': '#4CAF50', 'whatsapp': '#25D366' }[type] || '#999'
});

// Modal styles
const modalOverlayStyle = { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" };
const modalStyle = { background: "white", borderRadius: "20px", padding: "30px", maxWidth: "700px", width: "100%", maxHeight: "90vh", overflowY: "auto", position: "relative" };
const modalCloseBtn = { position: "absolute", top: "15px", right: "15px", background: "none", border: "none", fontSize: "1.5rem", cursor: "pointer", color: "#999" };
const modalHeaderStyle = { display: "flex", alignItems: "center", gap: "20px", marginBottom: "25px", paddingBottom: "20px", borderBottom: "2px solid #f0f0f0" };
const modalStatsStyle = { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "15px", padding: "20px", background: "#fffaf0", borderRadius: "12px" };
const modalStatItem = { textAlign: "center", display: "flex", flexDirection: "column", gap: "5px" };
const historialItemStyle = { display: "flex", justifyContent: "space-between", padding: "12px", borderBottom: "1px solid #f0f0f0", alignItems: "center" };

// Form styles
const formGridStyle = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" };
const fieldStyle = { marginBottom: "15px" };
const labelStyle = { display: "block", marginBottom: "5px", fontWeight: "600", color: "#444", fontSize: "0.9rem" };
const inputStyle = { width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "0.95rem" };
const btnCancelarStyle = { flex: 1, padding: "12px", background: "#f5f5f5", color: "#666", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "500" };
const btnSubmitStyle = { flex: 1, padding: "12px", background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" };