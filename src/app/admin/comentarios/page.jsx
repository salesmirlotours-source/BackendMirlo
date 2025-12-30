"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  adminListComentarios, adminAprobarComentario, adminRechazarComentario, adminDeleteComentario
} from "@/app/services/services";
import Swal from "sweetalert2";

export default function AdminComentariosPage() {
  const { data: session } = useSession();
  const token = session?.accessToken || session?.user?.accessToken;

  const [comentarios, setComentarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [estadoFilter, setEstadoFilter] = useState("pendiente"); // Por defecto vemos los nuevos

  // --- CARGAR COMENTARIOS ---
  const loadComentarios = () => {
    if (!token) return;
    setLoading(true);
    
    adminListComentarios(estadoFilter, token)
      .then(res => {
        // Ajuste por si el backend devuelve { comentarios: [...] }
        setComentarios(res.comentarios || res || []);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadComentarios();
  }, [token, estadoFilter]);

  // --- APROBAR ---
  const handleAprobar = async (id) => {
    try {
      await adminAprobarComentario(id, token);
      Swal.fire({
        icon: "success",
        title: "Aprobado",
        text: "El comentario ya es visible en la web",
        timer: 1500,
        showConfirmButton: false
      });
      loadComentarios();
    } catch (error) {
      Swal.fire("Error", "No se pudo aprobar", "error");
    }
  };

  // --- RECHAZAR ---
  const handleRechazar = async (id) => {
    // Pedimos motivo del rechazo (opcional)
    const { value: respuesta } = await Swal.fire({
      title: 'Rechazar Comentario',
      input: 'textarea',
      inputLabel: 'Motivo o Respuesta Interna',
      inputPlaceholder: 'Ej: Lenguaje inapropiado...',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Rechazar'
    });

    if (respuesta !== undefined) { // Si no dio a cancelar
      try {
        await adminRechazarComentario(id, respuesta || "Sin motivo", token);
        Swal.fire("Rechazado", "El comentario ha sido ocultado", "success");
        loadComentarios();
      } catch (error) {
        Swal.fire("Error", "No se pudo rechazar", "error");
      }
    }
  };

  // --- ELIMINAR PERMANENTEMENTE ---
  const handleEliminar = async (id) => {
    const result = await Swal.fire({
      title: '¿Eliminar permanentemente?',
      text: 'Esta acción no se puede deshacer. El comentario será eliminado de la base de datos.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        await adminDeleteComentario(id, token);
        Swal.fire({
          icon: "success",
          title: "Eliminado",
          text: "El comentario ha sido eliminado permanentemente",
          timer: 1500,
          showConfirmButton: false
        });
        loadComentarios();
      } catch (error) {
        Swal.fire("Error", "No se pudo eliminar el comentario", "error");
      }
    }
  };

  // Helper para estrellas
  const renderStars = (n) => "⭐".repeat(n);

  if (!session) return <div style={{padding:"40px"}}>Cargando sesión...</div>;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "2rem", color: "#333", margin: 0 }}>Moderación de Reseñas</h2>
        
        {/* FILTROS TIPO PESTAÑA */}
        <div style={{ display: "flex", background: "#ddd", borderRadius: "8px", padding: "4px" }}>
          {["pendiente", "aprobado", "rechazado"].map(estado => (
            <button
              key={estado}
              onClick={() => setEstadoFilter(estado)}
              style={{
                padding: "8px 20px",
                border: "none",
                borderRadius: "6px",
                background: estadoFilter === estado ? "white" : "transparent",
                color: estadoFilter === estado ? "#C1A919" : "#666",
                fontWeight: "bold",
                cursor: "pointer",
                textTransform: "capitalize",
                boxShadow: estadoFilter === estado ? "0 2px 5px rgba(0,0,0,0.1)" : "none"
              }}
            >
              {estado}s
            </button>
          ))}
        </div>
      </div>

      {loading ? <p>Cargando reseñas...</p> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
          
          {comentarios.map(c => (
            <div key={c.id} style={{ background: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 4px 10px rgba(0,0,0,0.05)", border: "1px solid #eee" }}>
              
              {/* Encabezado Card */}
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                <span style={{ fontWeight: "bold", color: "#333" }}>{c.usuario || "Anónimo"}</span>
                <span style={{ fontSize: "0.85rem", color: "#999" }}>
                  {c.created_at ? new Date(c.created_at).toLocaleDateString() : ""}
                </span>
              </div>

              {/* Estrellas y Tour */}
              <div style={{ marginBottom: "15px" }}>
                <div style={{ color: "#ffc107", fontSize: "1.1rem" }}>{renderStars(c.calificacion)}</div>
                <div style={{ fontSize: "0.8rem", color: "#C1A919", fontWeight: "bold", marginTop: "5px" }}>
                   Tour ID: {c.tour_id} {/* Si el backend manda el nombre del tour, mejor úsalo aquí */}
                </div>
              </div>

              {/* Comentario Texto */}
              <div style={{ background: "#f9f9f9", padding: "10px", borderRadius: "5px", fontSize: "0.95rem", color: "#555", fontStyle: "italic", marginBottom: "20px" }}>
                "{c.comentario}"
              </div>

              {/* Botones de Acción (Solo si está pendiente) */}
              {estadoFilter === 'pendiente' && (
                <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
                  <button
                    onClick={() => handleAprobar(c.id)}
                    style={{ flex: 1, background: "#d4edda", color: "#155724", border: "none", padding: "10px", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}
                  >
                    ✓ Aprobar
                  </button>
                  <button
                    onClick={() => handleRechazar(c.id)}
                    style={{ flex: 1, background: "#f8d7da", color: "#721c24", border: "none", padding: "10px", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" }}
                  >
                    ✕ Rechazar
                  </button>
                </div>
              )}

              {estadoFilter === 'rechazado' && c.respuesta_admin && (
                <div style={{ fontSize: "0.85rem", color: "red", borderTop: "1px solid #eee", paddingTop: "10px", marginBottom: "10px" }}>
                  <strong>Motivo rechazo:</strong> {c.respuesta_admin}
                </div>
              )}

              {/* Botón Eliminar (disponible en todos los estados) */}
              <button
                onClick={() => handleEliminar(c.id)}
                style={{
                  width: "100%",
                  background: "transparent",
                  color: "#dc3545",
                  border: "1px solid #dc3545",
                  padding: "8px",
                  borderRadius: "5px",
                  cursor: "pointer",
                  fontWeight: "bold",
                  fontSize: "0.85rem",
                  transition: "all 0.2s ease"
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "#dc3545";
                  e.target.style.color = "white";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "transparent";
                  e.target.style.color = "#dc3545";
                }}
              >
                🗑 Eliminar permanentemente
              </button>

            </div>
          ))}

          {comentarios.length === 0 && (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px", color: "#888" }}>
              No hay comentarios en esta sección.
            </div>
          )}

        </div>
      )}
    </div>
  );
}