"use client";
import { useState, useEffect } from "react";
import { adminListGuias, adminAddGuiaToTour, adminRemoveGuiaFromTour } from "@/app/services/services";
import Swal from "sweetalert2";

export default function TourGuidesManager({ tourId, tourData, token, onUpdate }) {
  const [allGuias, setAllGuias] = useState([]);
  const [selectedGuia, setSelectedGuia] = useState("");
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  // URL para las fotos
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  // Cargar lista de todos los guías disponibles para el Select
  useEffect(() => {
    if (token) {
      adminListGuias(token).then(setAllGuias).catch(console.error);
    }
  }, [token]);

  const handleAdd = async () => {
    if (!selectedGuia) return Swal.fire("Aviso", "Selecciona un guía primero", "warning");
    if (adding) return;

    // Validar si ya está en el equipo para no duplicar visualmente antes de enviar
    const yaExiste = tourData.guias_equipo?.some(g => g.guia_id === parseInt(selectedGuia));
    if (yaExiste) return Swal.fire("Aviso", "Este guía ya está en el equipo", "warning");

    setAdding(true);
    try {
      await adminAddGuiaToTour(tourId, selectedGuia, token);
      Swal.fire("Asignado", "Guía agregado al equipo", "success");
      setSelectedGuia(""); // Limpiar select
      onUpdate(); // Recargar datos
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "No se pudo asignar", "error");
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (guiaId) => {
    if (removingId) return;

    const result = await Swal.fire({
      title: '¿Quitar a este guía del tour?',
      text: 'Se eliminará del equipo de este tour',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Sí, quitar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      setRemovingId(guiaId);
      try {
        await adminRemoveGuiaFromTour(tourId, guiaId, token);
        onUpdate();
      } catch (error) {
        Swal.fire("Error", "No se pudo eliminar", "error");
      } finally {
        setRemovingId(null);
      }
    }
  };

  // Obtenemos la lista que configuramos en Python (models.py)
  const equipo = tourData.guias_equipo || [];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px" }}>
      
      {/* COLUMNA 1: AGREGAR */}
      <div style={{ background: "#f9f9f9", padding: "20px", borderRadius: "8px", height: "fit-content" }}>
        <h4 style={{marginBottom: "15px"}}>🤠 Asignar Guía al Equipo</h4>
        
        <div style={{ display: "flex", gap: "10px" }}>
          <select 
            style={{ padding: "10px", flex: 1, borderRadius: "5px", border: "1px solid #ddd" }}
            onChange={(e) => setSelectedGuia(e.target.value)}
            value={selectedGuia}
          >
            <option value="">-- Seleccionar Guía --</option>
            {allGuias.map(g => (
              <option key={g.id} value={g.id}>
                {g.nombre} ({g.especialidad})
              </option>
            ))}
          </select>
          <button
            onClick={handleAdd}
            disabled={adding}
            style={{
              ...btnAddStyle,
              opacity: adding ? 0.7 : 1,
              cursor: adding ? "not-allowed" : "pointer"
            }}
          >
            {adding ? "⏳ Agregando..." : "Agregar"}
          </button>
        </div>

        <p style={{fontSize: "0.85rem", color: "#666", marginTop: "15px", lineHeight: "1.4"}}>
          * Estos son guías de apoyo o especialistas adicionales. <br/>
          * El <strong>Guía Líder</strong> se define en la pestaña "General".
        </p>
      </div>

      {/* COLUMNA 2: LISTA DE EQUIPO */}
      <div>
        <h4 style={{marginBottom: "15px"}}>Equipo Actual ({equipo.length})</h4>
        
        {equipo.length === 0 ? (
          <div style={{ padding: "20px", border: "1px dashed #ccc", borderRadius: "8px", color: "#888", textAlign: "center" }}>
            No hay guías adicionales asignados.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {equipo.map((miembro) => (
              <div key={miembro.guia_id} style={itemStyle}>
                {/* Foto */}
                <img 
                  src={miembro.foto ? `${API_URL}${miembro.foto}` : "https://via.placeholder.com/40"} 
                  alt={miembro.nombre}
                  style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover" }}
                />
                
                {/* Info */}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: "bold" }}>{miembro.nombre}</div>
                  <div style={{ fontSize: "0.8rem", color: "#666" }}>{miembro.especialidad}</div>
                </div>

                {/* Botón Borrar */}
                <button
                  onClick={() => handleRemove(miembro.guia_id)}
                  disabled={removingId !== null}
                  style={{
                    ...btnDeleteStyle,
                    opacity: removingId === miembro.guia_id ? 0.6 : 1,
                    cursor: removingId ? "not-allowed" : "pointer"
                  }}
                  title="Quitar del equipo"
                >
                  {removingId === miembro.guia_id ? "⏳" : "✕"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Estilos
const btnAddStyle = { background: "#28a745", color: "white", border: "none", padding: "0 20px", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" };
const itemStyle = { display: "flex", alignItems: "center", gap: "15px", background: "white", padding: "10px", borderRadius: "8px", border: "1px solid #eee", boxShadow: "0 2px 5px rgba(0,0,0,0.03)" };
const btnDeleteStyle = { background: "#ffecec", color: "red", border: "none", width: "30px", height: "30px", borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" };