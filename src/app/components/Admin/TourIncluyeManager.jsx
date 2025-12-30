"use client";
import { useState } from "react";
import { adminCreateIncluye, adminDeleteIncluye } from "@/app/services/services";
import Swal from "sweetalert2";

export default function TourIncluyeManager({ tourId, incluye = [], token, onUpdate }) {
  const [formData, setFormData] = useState({ tipo: "incluye", descripcion: "" });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    setSaving(true);
    try {
      await adminCreateIncluye(tourId, formData, token);
      setFormData({ ...formData, descripcion: "" });
      onUpdate();
    } catch (error) {
      Swal.fire("Error", "No se pudo agregar", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (deletingId) return;

    setDeletingId(id);
    try {
      await adminDeleteIncluye(id, token);
      onUpdate();
    } catch (error) {
      Swal.fire("Error", "No se pudo eliminar", "error");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px" }}>
      
      {/* FORMULARIO */}
      <div style={{ background: "#eef", padding: "20px", borderRadius: "8px", height: "fit-content" }}>
        <h4>✅ Agregar Item</h4>
        <form onSubmit={handleSubmit} style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
          <select 
            style={inputStyle}
            value={formData.tipo}
            onChange={(e) => setFormData({...formData, tipo: e.target.value})}
          >
            <option value="incluye">✅ Incluye</option>
            <option value="no_incluye">❌ No Incluye</option>
          </select>
          <input 
            placeholder="Descripción (Ej: Desayuno buffet)" required style={{...inputStyle, flex: 1}}
            value={formData.descripcion}
            onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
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
            {saving ? "⏳" : "+"}
          </button>
        </form>
      </div>

      {/* LISTA */}
      <div>
        <div style={{ marginBottom: "20px" }}>
          <h5 style={{ color: "green" }}>✅ INCLUYE</h5>
          <ul style={{ paddingLeft: "20px" }}>
            {incluye.filter(i => i.tipo === 'incluye').map(item => (
              <li key={item.id} style={{ marginBottom: "5px" }}>
                {item.descripcion}
                <button
                  onClick={() => handleDelete(item.id)}
                  disabled={deletingId !== null}
                  style={{
                    ...delBtn,
                    opacity: deletingId === item.id ? 0.6 : 1,
                    cursor: deletingId ? "not-allowed" : "pointer"
                  }}
                >
                  {deletingId === item.id ? "⏳" : "x"}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h5 style={{ color: "red" }}>❌ NO INCLUYE</h5>
          <ul style={{ paddingLeft: "20px" }}>
            {incluye.filter(i => i.tipo === 'no_incluye').map(item => (
              <li key={item.id} style={{ marginBottom: "5px" }}>
                {item.descripcion}
                <button
                  onClick={() => handleDelete(item.id)}
                  disabled={deletingId !== null}
                  style={{
                    ...delBtn,
                    opacity: deletingId === item.id ? 0.6 : 1,
                    cursor: deletingId ? "not-allowed" : "pointer"
                  }}
                >
                  {deletingId === item.id ? "⏳" : "x"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

const inputStyle = { padding: "10px", borderRadius: "5px", border: "1px solid #ccc" };
const btnStyle = { background: "#007bff", color: "white", border: "none", padding: "0 20px", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" };
const delBtn = { marginLeft: "10px", color: "red", border: "none", background: "none", cursor: "pointer", fontWeight: "bold" };