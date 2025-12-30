"use client";
import { useState } from "react";
import { adminCreateSeccion, adminDeleteSeccion } from "@/app/services/services";
import Swal from "sweetalert2";

export default function TourSeccionesManager({ tourId, secciones = [], token, onUpdate }) {
  const [formData, setFormData] = useState({ tipo: "que_llevar", titulo: "", contenido: "" });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    setSaving(true);
    try {
      await adminCreateSeccion(tourId, formData, token);
      Swal.fire("Creado", "Sección agregada", "success");
      setFormData({ ...formData, titulo: "", contenido: "" });
      onUpdate();
    } catch (error) {
      Swal.fire("Error", "Fallo al crear sección", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (deletingId) return;

    const result = await Swal.fire({
      title: '¿Eliminar esta sección?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      setDeletingId(id);
      try {
        await adminDeleteSeccion(id, token);
        onUpdate();
      } catch (error) {
        Swal.fire("Error", "No se pudo eliminar", "error");
      } finally {
        setDeletingId(null);
      }
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px" }}>
      
      {/* FORMULARIO */}
      <div style={{ background: "#f4f4f4", padding: "20px", borderRadius: "8px", height: "fit-content" }}>
        <h4>ℹ️ Nueva Sección Informativa</h4>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "15px" }}>
          <select 
            style={inputStyle} 
            value={formData.tipo}
            onChange={(e) => setFormData({...formData, tipo: e.target.value})}
          >
            <option value="que_llevar">🎒 Qué llevar</option>
            <option value="clima">🌤️ Clima</option>
            <option value="vestimenta">👕 Vestimenta</option>
            <option value="consejos_generales">💡 Consejos</option>
            <option value="politicas_cancelacion">📜 Políticas Cancelación</option>
          </select>
          
          <input 
            placeholder="Título (Ej: Ropa recomendada)" required style={inputStyle}
            value={formData.titulo}
            onChange={(e) => setFormData({...formData, titulo: e.target.value})}
          />
          
          <textarea 
            placeholder="Contenido..." required rows="5" style={inputStyle}
            value={formData.contenido}
            onChange={(e) => setFormData({...formData, contenido: e.target.value})}
          />
          
          <button
              type="submit"
              disabled={saving}
              style={{
                ...btnStyle,
                opacity: saving ? 0.7 : 1,
                cursor: saving ? "not-allowed" : "pointer"
              }}
            >
              {saving ? "⏳ Guardando..." : "Agregar Sección"}
            </button>
        </form>
      </div>

      {/* LISTA */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {secciones.map(sec => (
          <div key={sec.id} style={{ border: "1px solid #ddd", padding: "15px", borderRadius: "8px", background: "white" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: "0.8rem", textTransform: "uppercase", color: "#C1A919", fontWeight: "bold" }}>{sec.tipo}</span>
              <button
                  onClick={() => handleDelete(sec.id)}
                  disabled={deletingId !== null}
                  style={{
                    color: "red",
                    border: "none",
                    background: "none",
                    cursor: deletingId ? "not-allowed" : "pointer",
                    opacity: deletingId === sec.id ? 0.6 : 1
                  }}
                >
                  {deletingId === sec.id ? "⏳" : "🗑️"}
                </button>
            </div>
            <h4 style={{ margin: "5px 0" }}>{sec.titulo}</h4>
            <p style={{ fontSize: "0.9rem", whiteSpace: "pre-line", color: "#555" }}>{sec.contenido}</p>
          </div>
        ))}
        {secciones.length === 0 && <p>No hay información extra.</p>}
      </div>
    </div>
  );
}

const inputStyle = { padding: "10px", borderRadius: "5px", border: "1px solid #ccc" };
const btnStyle = { background: "#C1A919", color: "white", padding: "10px", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" };