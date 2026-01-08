"use client";
import { useState } from "react";
import { adminCreateIncluye, adminUpdateIncluye, adminDeleteIncluye } from "@/app/services/services";
import Swal from "sweetalert2";

export default function TourIncluyeManager({ tourId, incluye = [], token, onUpdate }) {
  const [formData, setFormData] = useState({ tipo: "incluye", descripcion: "" });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({ tipo: "", descripcion: "" });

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

  const handleEdit = (item) => {
    setEditingItem(item.id);
    setEditForm({ tipo: item.tipo, descripcion: item.descripcion });
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    setEditForm({ tipo: "", descripcion: "" });
  };

  const handleSaveEdit = async (itemId) => {
    if (saving) return;

    setSaving(true);
    try {
      await adminUpdateIncluye(itemId, editForm, token);
      setEditingItem(null);
      setEditForm({ tipo: "", descripcion: "" });
      onUpdate();
      Swal.fire("Guardado", "Item actualizado correctamente", "success");
    } catch (error) {
      Swal.fire("Error", "No se pudo actualizar", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (deletingId) return;

    const result = await Swal.fire({
      title: "¿Eliminar este item?",
      text: "Esta acción no se puede deshacer",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar"
    });

    if (!result.isConfirmed) return;

    setDeletingId(id);
    try {
      await adminDeleteIncluye(id, token);
      onUpdate();
      Swal.fire("Eliminado", "Item eliminado correctamente", "success");
    } catch (error) {
      Swal.fire("Error", "No se pudo eliminar", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const renderItem = (item) => {
    if (editingItem === item.id) {
      return (
        <li key={item.id} style={editItemStyle}>
          <select
            value={editForm.tipo}
            onChange={(e) => setEditForm({ ...editForm, tipo: e.target.value })}
            style={inputStyle}
          >
            <option value="incluye">Incluye</option>
            <option value="no_incluye">No Incluye</option>
          </select>
          <input
            value={editForm.descripcion}
            onChange={(e) => setEditForm({ ...editForm, descripcion: e.target.value })}
            style={{ ...inputStyle, flex: 1 }}
          />
          <button
            onClick={() => handleSaveEdit(item.id)}
            disabled={saving}
            style={saveBtnStyle}
          >
            {saving ? "⏳" : "💾"}
          </button>
          <button onClick={handleCancelEdit} style={cancelBtnStyle}>
            ✕
          </button>
        </li>
      );
    }

    return (
      <li key={item.id} style={itemStyle}>
        <span style={{ flex: 1 }}>{item.descripcion}</span>
        <button
          onClick={() => handleEdit(item)}
          style={editBtn}
          title="Editar"
        >
          ✏️
        </button>
        <button
          onClick={() => handleDelete(item.id)}
          disabled={deletingId !== null}
          style={{
            ...delBtn,
            opacity: deletingId === item.id ? 0.6 : 1,
            cursor: deletingId ? "not-allowed" : "pointer"
          }}
          title="Eliminar"
        >
          {deletingId === item.id ? "⏳" : "🗑️"}
        </button>
      </li>
    );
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
          <ul style={listStyle}>
            {incluye.filter(i => i.tipo === 'incluye').map(item => renderItem(item))}
            {incluye.filter(i => i.tipo === 'incluye').length === 0 && (
              <li style={{ color: "#888", fontStyle: "italic" }}>No hay items agregados</li>
            )}
          </ul>
        </div>

        <div>
          <h5 style={{ color: "red" }}>❌ NO INCLUYE</h5>
          <ul style={listStyle}>
            {incluye.filter(i => i.tipo === 'no_incluye').map(item => renderItem(item))}
            {incluye.filter(i => i.tipo === 'no_incluye').length === 0 && (
              <li style={{ color: "#888", fontStyle: "italic" }}>No hay items agregados</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

const inputStyle = { padding: "10px", borderRadius: "5px", border: "1px solid #ccc" };
const btnStyle = { background: "#007bff", color: "white", border: "none", padding: "0 20px", borderRadius: "5px", cursor: "pointer", fontWeight: "bold" };
const listStyle = { paddingLeft: "0", listStyle: "none" };
const itemStyle = { display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px", padding: "10px", background: "#f9f9f9", borderRadius: "5px" };
const editItemStyle = { display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px", padding: "10px", background: "#fff3cd", borderRadius: "5px" };
const editBtn = { background: "none", border: "none", cursor: "pointer", fontSize: "1rem", padding: "5px" };
const delBtn = { background: "none", border: "none", cursor: "pointer", fontSize: "1rem", padding: "5px" };
const saveBtnStyle = { background: "#28a745", color: "white", border: "none", padding: "5px 10px", borderRadius: "5px", cursor: "pointer" };
const cancelBtnStyle = { background: "#dc3545", color: "white", border: "none", padding: "5px 10px", borderRadius: "5px", cursor: "pointer" };