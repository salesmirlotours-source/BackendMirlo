"use client";
import { useState } from "react";
import { adminCreateItinerario, adminDeleteItinerario } from "@/app/services/services";
import Swal from "sweetalert2";

export default function TourItineraryManager({ tourId, itinerarios = [], token, onUpdate }) {
  const [formData, setFormData] = useState({ orden_dia: "", titulo_dia: "", descripcion_dia: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await adminCreateItinerario(tourId, formData, token);
      Swal.fire("Agregado", "Día agregado al itinerario", "success");
      setFormData({ orden_dia: "", titulo_dia: "", descripcion_dia: "" }); // Limpiar
      onUpdate(); // Recargar datos en el padre
    } catch (error) {
      Swal.fire("Error", "No se pudo agregar", "error");
    }
  };

  const handleDelete = async (itemId) => {
    if (confirm("¿Borrar este día?")) {
      await adminDeleteItinerario(itemId, token);
      onUpdate();
    }
  };

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px" }}>
        
        {/* FORMULARIO AGREGAR */}
        <div style={{ background: "#f9f9f9", padding: "20px", borderRadius: "10px", height: "fit-content" }}>
          <h4 style={{marginBottom: "15px"}}>➕ Agregar Día</h4>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <input 
              type="number" placeholder="Día N° (Ej: 1)" required 
              value={formData.orden_dia}
              onChange={(e) => setFormData({...formData, orden_dia: e.target.value})}
              style={inputStyle}
            />
            <input 
              placeholder="Título (Ej: Llegada a Quito)" required 
              value={formData.titulo_dia}
              onChange={(e) => setFormData({...formData, titulo_dia: e.target.value})}
              style={inputStyle}
            />
            <textarea 
              placeholder="Descripción de actividades..." required rows="4"
              value={formData.descripcion_dia}
              onChange={(e) => setFormData({...formData, descripcion_dia: e.target.value})}
              style={inputStyle}
            />
            <button type="submit" style={btnStyle}>Agregar al Itinerario</button>
          </form>
        </div>

        {/* LISTA ACTUAL */}
        <div>
          <h4 style={{marginBottom: "15px"}}>📅 Itinerario Actual</h4>
          {itinerarios.sort((a,b) => a.orden_dia - b.orden_dia).map((dia) => (
            <div key={dia.id} style={itemStyle}>
              <div style={{ flex: 1 }}>
                <strong>Día {dia.orden_dia}: {dia.titulo_dia}</strong>
                <p style={{ fontSize: "0.9rem", color: "#666", margin: "5px 0" }}>{dia.descripcion_dia}</p>
              </div>
              <button onClick={() => handleDelete(dia.id)} style={deleteBtn}>🗑️</button>
            </div>
          ))}
          {itinerarios.length === 0 && <p>No hay días registrados.</p>}
        </div>
      </div>
    </div>
  );
}

const inputStyle = { padding: "10px", borderRadius: "5px", border: "1px solid #ccc" };
const btnStyle = { background: "#C1A919", color: "white", border: "none", padding: "10px", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" };
const itemStyle = { display: "flex", justifyContent: "space-between", background: "white", padding: "10px", border: "1px solid #eee", marginBottom: "10px", borderRadius: "5px" };
const deleteBtn = { background: "none", border: "none", cursor: "pointer" };