"use client";
import { useState } from "react";
import { adminCreateFecha, adminDeleteFecha } from "@/app/services/services";
import Swal from "sweetalert2";

export default function TourDatesManager({ tourId, fechas = [], token, onUpdate }) {
  const [formData, setFormData] = useState({ 
    fecha_inicio: "", fecha_fin: "", cupos_totales: 10, estado: "abierta" 
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await adminCreateFecha(tourId, formData, token);
      Swal.fire("Éxito", "Fecha de salida creada", "success");
      onUpdate();
    } catch (error) {
      Swal.fire("Error", "No se pudo crear la fecha", "error");
    }
  };

  const handleDelete = async (id) => {
    if (confirm("¿Eliminar esta fecha?")) {
      await adminDeleteFecha(id, token);
      onUpdate();
    }
  };

  return (
    <div>
      <div style={{ marginBottom: "20px", background: "#f9f9f9", padding: "15px", borderRadius: "8px" }}>
        <h4>➕ Nueva Salida</h4>
        <form onSubmit={handleSubmit} style={{ display: "flex", gap: "10px", alignItems: "flex-end", flexWrap: "wrap" }}>
          <div>
            <label style={labelStyle}>Inicio</label>
            <input type="date" required style={inputStyle} 
              onChange={(e) => setFormData({...formData, fecha_inicio: e.target.value})} />
          </div>
          <div>
            <label style={labelStyle}>Fin</label>
            <input type="date" required style={inputStyle} 
              onChange={(e) => setFormData({...formData, fecha_fin: e.target.value})} />
          </div>
          <div>
            <label style={labelStyle}>Cupos</label>
            <input type="number" required style={{...inputStyle, width: "80px"}} defaultValue={10}
              onChange={(e) => setFormData({...formData, cupos_totales: e.target.value})} />
          </div>
          <div>
            <label style={labelStyle}>Estado</label>
            <select style={inputStyle} onChange={(e) => setFormData({...formData, estado: e.target.value})}>
              <option value="abierta">Abierta</option>
              <option value="cerrada">Cerrada</option>
              <option value="llena">Llena</option>
            </select>
          </div>
          <button type="submit" style={btnStyle}>Crear</button>
        </form>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "#eee", textAlign: "left" }}>
            <th style={{padding: "8px"}}>Inicio</th>
            <th style={{padding: "8px"}}>Fin</th>
            <th style={{padding: "8px"}}>Cupos</th>
            <th style={{padding: "8px"}}>Estado</th>
            <th style={{padding: "8px"}}>Acción</th>
          </tr>
        </thead>
        <tbody>
          {fechas.map(f => (
            <tr key={f.id} style={{ borderBottom: "1px solid #ddd" }}>
              <td style={{padding: "8px"}}>{f.fecha_inicio}</td>
              <td style={{padding: "8px"}}>{f.fecha_fin}</td>
              <td style={{padding: "8px"}}>{f.cupos_ocupados} / {f.cupos_totales}</td>
              <td style={{padding: "8px"}}>{f.estado}</td>
              <td style={{padding: "8px"}}>
                <button onClick={() => handleDelete(f.id)} style={{ color: "red", border: "none", background: "none", cursor: "pointer" }}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const inputStyle = { padding: "8px", borderRadius: "4px", border: "1px solid #ccc" };
const labelStyle = { display: "block", fontSize: "0.8rem", marginBottom: "4px" };
const btnStyle = { background: "#28a745", color: "white", border: "none", padding: "10px 20px", borderRadius: "4px", cursor: "pointer" };