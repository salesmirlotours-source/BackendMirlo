"use client";

import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import {
  adminListUbicaciones,
  adminCreateUbicacion,
  adminUpdateUbicacion,
  adminDeleteUbicacion,
} from "@/app/services/services";

const tipoOptions = [
  { value: "origen", label: "Origen (punto de partida)", color: "#22c55e" },
  { value: "destino", label: "Destino", color: "#3b82f6" },
  { value: "parada", label: "Parada", color: "#f59e0b" },
  { value: "punto_interes", label: "Punto de interés", color: "#8b5cf6" },
];

// Coordenadas comunes de Ecuador
const lugaresComunes = [
  { nombre: "Quito (Centro)", latitud: -0.180653, longitud: -78.467838 },
  { nombre: "Guayaquil", latitud: -2.189444, longitud: -79.889167 },
  { nombre: "Cuenca", latitud: -2.900556, longitud: -79.005556 },
  { nombre: "Cotopaxi", latitud: -0.683333, longitud: -78.433333 },
  { nombre: "Baños", latitud: -1.396667, longitud: -78.424722 },
  { nombre: "Otavalo", latitud: 0.234167, longitud: -78.261944 },
  { nombre: "Mindo", latitud: -0.050000, longitud: -78.783333 },
  { nombre: "Galápagos (Santa Cruz)", latitud: -0.741667, longitud: -90.303611 },
  { nombre: "Montañita", latitud: -1.833333, longitud: -80.750000 },
  { nombre: "Riobamba", latitud: -1.666667, longitud: -78.650000 },
  { nombre: "Quilotoa", latitud: -0.858611, longitud: -78.903056 },
  { nombre: "Papallacta", latitud: -0.366667, longitud: -78.133333 },
];

const emptyForm = {
  nombre: "",
  pais: "",
  provincia: "",
  ciudad: "",
  descripcion: "",
  latitud: "",
  longitud: "",
  orden: 1,
  dia_inicio: "",
  dia_fin: "",
  tipo_ubicacion: "destino",
};

export default function TourUbicacionesManager({ tourId, token, onUpdate }) {
  const [ubicaciones, setUbicaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Cargar ubicaciones
  useEffect(() => {
    loadUbicaciones();
  }, [tourId, token]);

  const loadUbicaciones = async () => {
    try {
      setLoading(true);
      const data = await adminListUbicaciones(tourId, token);
      setUbicaciones(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error cargando ubicaciones:", error);
      setUbicaciones([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleQuickFill = (lugar) => {
    setFormData((prev) => ({
      ...prev,
      nombre: lugar.nombre.split(" (")[0],
      latitud: lugar.latitud,
      longitud: lugar.longitud,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nombre.trim()) {
      Swal.fire("Error", "El nombre es obligatorio", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...formData,
        latitud: formData.latitud ? parseFloat(formData.latitud) : null,
        longitud: formData.longitud ? parseFloat(formData.longitud) : null,
        orden: parseInt(formData.orden) || 1,
        dia_inicio: formData.dia_inicio ? parseInt(formData.dia_inicio) : null,
        dia_fin: formData.dia_fin ? parseInt(formData.dia_fin) : null,
      };

      if (editingId) {
        await adminUpdateUbicacion(editingId, payload, token);
        Swal.fire("Actualizado", "Ubicación actualizada", "success");
      } else {
        await adminCreateUbicacion(tourId, payload, token);
        Swal.fire("Creado", "Ubicación agregada", "success");
      }

      setFormData(emptyForm);
      setShowForm(false);
      setEditingId(null);
      loadUbicaciones();
      onUpdate?.();
    } catch (error) {
      Swal.fire("Error", error.message || "No se pudo guardar", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (ubicacion) => {
    setFormData({
      nombre: ubicacion.nombre || "",
      pais: ubicacion.pais || "",
      provincia: ubicacion.provincia || "",
      ciudad: ubicacion.ciudad || "",
      descripcion: ubicacion.descripcion || "",
      latitud: ubicacion.latitud || "",
      longitud: ubicacion.longitud || "",
      orden: ubicacion.orden || 1,
      dia_inicio: ubicacion.dia_inicio || "",
      dia_fin: ubicacion.dia_fin || "",
      tipo_ubicacion: ubicacion.tipo_ubicacion || "destino",
    });
    setEditingId(ubicacion.id);
    setShowForm(true);
  };

  const handleDelete = async (ubicacionId) => {
    if (deletingId) return;

    const result = await Swal.fire({
      title: "¿Eliminar ubicación?",
      text: "Esta acción no se puede deshacer",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      setDeletingId(ubicacionId);
      try {
        await adminDeleteUbicacion(ubicacionId, token);
        Swal.fire("Eliminado", "Ubicación eliminada", "success");
        loadUbicaciones();
        onUpdate?.();
      } catch (error) {
        Swal.fire("Error", error.message || "No se pudo eliminar", "error");
      } finally {
        setDeletingId(null);
      }
    }
  };

  const cancelForm = () => {
    setFormData(emptyForm);
    setShowForm(false);
    setEditingId(null);
  };

  if (loading) {
    return <div style={styles.loading}>Cargando ubicaciones...</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>🗺️ Ubicaciones del Tour</h3>
        {!showForm && (
          <button
            onClick={() => {
              setFormData({ ...emptyForm, orden: ubicaciones.length + 1 });
              setShowForm(true);
            }}
            style={styles.addBtn}
          >
            + Agregar Ubicación
          </button>
        )}
      </div>

      <p style={styles.description}>
        Define las ubicaciones que conforman la ruta del tour. Estas se mostrarán en un mapa interactivo.
      </p>

      {/* Info box */}
      <div style={styles.infoBox}>
        <h4 style={{ margin: "0 0 10px 0", color: "#C1A919" }}>💡 Tips</h4>
        <ul style={{ margin: 0, paddingLeft: "20px", color: "#555", fontSize: "0.9rem" }}>
          <li>Busca coordenadas en Google Maps: clic derecho → Copiar coordenadas</li>
          <li>Usa los botones de "Lugares comunes" para autocompletar coordenadas</li>
          <li>El orden determina cómo se dibuja la ruta en el mapa</li>
        </ul>
      </div>

      {/* Formulario */}
      {showForm && (
        <form onSubmit={handleSubmit} style={styles.form}>
          <h4 style={styles.formTitle}>
            {editingId ? "✏️ Editar Ubicación" : "➕ Nueva Ubicación"}
          </h4>

          {/* Lugares comunes */}
          <div style={styles.quickFillSection}>
            <label style={styles.label}>Lugares comunes (clic para autocompletar):</label>
            <div style={styles.quickFillGrid}>
              {lugaresComunes.map((lugar) => (
                <button
                  key={lugar.nombre}
                  type="button"
                  onClick={() => handleQuickFill(lugar)}
                  style={styles.quickFillBtn}
                >
                  {lugar.nombre}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.formGrid}>
            {/* Nombre */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Nombre del lugar *</label>
              <input
                name="nombre"
                value={formData.nombre}
                onChange={handleInputChange}
                placeholder="Ej: Quito, Cotopaxi..."
                style={styles.input}
                required
              />
            </div>

            {/* Tipo */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Tipo de ubicación</label>
              <select
                name="tipo_ubicacion"
                value={formData.tipo_ubicacion}
                onChange={handleInputChange}
                style={styles.input}
              >
                {tipoOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* País */}
            <div style={styles.formGroup}>
              <label style={styles.label}>País</label>
              <input
                name="pais"
                value={formData.pais}
                onChange={handleInputChange}
                placeholder="Ej: Ecuador"
                style={styles.input}
              />
            </div>

            {/* Provincia */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Provincia/Estado</label>
              <input
                name="provincia"
                value={formData.provincia}
                onChange={handleInputChange}
                placeholder="Ej: Pichincha"
                style={styles.input}
              />
            </div>

            {/* Ciudad */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Ciudad</label>
              <input
                name="ciudad"
                value={formData.ciudad}
                onChange={handleInputChange}
                placeholder="Ej: Quito"
                style={styles.input}
              />
            </div>

            {/* Orden */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Orden de visita</label>
              <input
                name="orden"
                type="number"
                min="1"
                value={formData.orden}
                onChange={handleInputChange}
                style={styles.input}
              />
            </div>

            {/* Latitud */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Latitud</label>
              <input
                name="latitud"
                type="number"
                step="any"
                value={formData.latitud}
                onChange={handleInputChange}
                placeholder="Ej: -0.180653"
                style={styles.input}
              />
            </div>

            {/* Longitud */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Longitud</label>
              <input
                name="longitud"
                type="number"
                step="any"
                value={formData.longitud}
                onChange={handleInputChange}
                placeholder="Ej: -78.467838"
                style={styles.input}
              />
            </div>

            {/* Día inicio */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Día de llegada</label>
              <input
                name="dia_inicio"
                type="number"
                min="1"
                value={formData.dia_inicio}
                onChange={handleInputChange}
                placeholder="Ej: 1"
                style={styles.input}
              />
            </div>

            {/* Día fin */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Día de salida</label>
              <input
                name="dia_fin"
                type="number"
                min="1"
                value={formData.dia_fin}
                onChange={handleInputChange}
                placeholder="Ej: 2"
                style={styles.input}
              />
            </div>

            {/* Descripción */}
            <div style={{ ...styles.formGroup, gridColumn: "1 / -1" }}>
              <label style={styles.label}>Descripción</label>
              <textarea
                name="descripcion"
                value={formData.descripcion}
                onChange={handleInputChange}
                placeholder="Breve descripción del lugar..."
                style={{ ...styles.input, minHeight: "80px", resize: "vertical" }}
              />
            </div>
          </div>

          <div style={styles.formActions}>
            <button type="button" onClick={cancelForm} style={styles.cancelBtn}>
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                ...styles.saveBtn,
                opacity: saving ? 0.7 : 1,
                cursor: saving ? "not-allowed" : "pointer"
              }}
            >
              {saving ? "⏳ Guardando..." : editingId ? "Actualizar" : "Agregar"}
            </button>
          </div>
        </form>
      )}

      {/* Lista de ubicaciones */}
      {ubicaciones.length === 0 ? (
        <div style={styles.emptyState}>
          <span style={{ fontSize: "3rem" }}>🗺️</span>
          <p>No hay ubicaciones definidas para este tour</p>
          <p style={{ color: "#888", fontSize: "0.9rem" }}>
            Agrega ubicaciones para mostrar un mapa interactivo con la ruta
          </p>
        </div>
      ) : (
        <div style={styles.ubicacionesList}>
          {ubicaciones
            .sort((a, b) => a.orden - b.orden)
            .map((ubicacion) => {
              const tipoInfo = tipoOptions.find((t) => t.value === ubicacion.tipo_ubicacion) || tipoOptions[1];
              return (
                <div key={ubicacion.id} style={styles.ubicacionCard}>
                  <div
                    style={{
                      ...styles.ordenBadge,
                      backgroundColor: tipoInfo.color,
                    }}
                  >
                    {ubicacion.orden}
                  </div>
                  <div style={styles.ubicacionInfo}>
                    <h4 style={styles.ubicacionNombre}>{ubicacion.nombre}</h4>
                    <p style={styles.ubicacionMeta}>
                      {ubicacion.provincia && `${ubicacion.provincia}, `}
                      {ubicacion.pais || "Ecuador"}
                      {ubicacion.dia_inicio && (
                        <span style={styles.diaBadge}>
                          Día {ubicacion.dia_inicio}
                          {ubicacion.dia_fin && ubicacion.dia_fin !== ubicacion.dia_inicio
                            ? `-${ubicacion.dia_fin}`
                            : ""}
                        </span>
                      )}
                    </p>
                    <span
                      style={{
                        ...styles.tipoBadge,
                        backgroundColor: `${tipoInfo.color}20`,
                        color: tipoInfo.color,
                      }}
                    >
                      {tipoInfo.label}
                    </span>
                    {ubicacion.latitud && ubicacion.longitud && (
                      <p style={styles.coordenadas}>
                        📍 {ubicacion.latitud.toFixed(4)}, {ubicacion.longitud.toFixed(4)}
                      </p>
                    )}
                  </div>
                  <div style={styles.ubicacionActions}>
                    <button onClick={() => handleEdit(ubicacion)} style={styles.editBtn}>
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(ubicacion.id)}
                      disabled={deletingId !== null}
                      style={{
                        ...styles.deleteBtn,
                        opacity: deletingId === ubicacion.id ? 0.6 : 1,
                        cursor: deletingId ? "not-allowed" : "pointer"
                      }}
                    >
                      {deletingId === ubicacion.id ? "⏳" : "🗑️"}
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: "20px 0",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px",
  },
  title: {
    color: "#C1A919",
    margin: 0,
    fontSize: "1.5rem",
  },
  description: {
    color: "#666",
    marginBottom: "20px",
  },
  addBtn: {
    background: "#C1A919",
    color: "white",
    border: "none",
    padding: "10px 20px",
    borderRadius: "25px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  loading: {
    textAlign: "center",
    padding: "40px",
    color: "#888",
  },
  infoBox: {
    background: "white",
    border: "1px solid #C1A919",
    borderRadius: "12px",
    padding: "15px 20px",
    marginBottom: "25px",
  },
  form: {
    background: "white",
    border: "1px solid #C1A919",
    borderRadius: "12px",
    padding: "25px",
    marginBottom: "25px",
  },
  formTitle: {
    color: "#C1A919",
    margin: "0 0 20px 0",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "15px",
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
  },
  label: {
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "#6d5e2e",
    marginBottom: "5px",
  },
  input: {
    padding: "10px 12px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "0.95rem",
    outline: "none",
    transition: "border-color 0.2s",
  },
  quickFillSection: {
    marginBottom: "20px",
    paddingBottom: "15px",
    borderBottom: "1px solid #eee",
  },
  quickFillGrid: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    marginTop: "10px",
  },
  quickFillBtn: {
    background: "#f5f5f5",
    border: "1px solid #ddd",
    padding: "5px 12px",
    borderRadius: "15px",
    fontSize: "0.8rem",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  formActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "20px",
  },
  cancelBtn: {
    background: "#f5f5f5",
    color: "#666",
    border: "1px solid #ddd",
    padding: "10px 25px",
    borderRadius: "25px",
    cursor: "pointer",
    fontWeight: "500",
  },
  saveBtn: {
    background: "#C1A919",
    color: "white",
    border: "none",
    padding: "10px 30px",
    borderRadius: "25px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  emptyState: {
    textAlign: "center",
    padding: "50px 20px",
    background: "white",
    borderRadius: "12px",
    border: "1px dashed #ddd",
  },
  ubicacionesList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  ubicacionCard: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    background: "white",
    padding: "15px 20px",
    borderRadius: "12px",
    border: "1px solid #eee",
    transition: "box-shadow 0.2s",
  },
  ordenBadge: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontWeight: "bold",
    fontSize: "1rem",
    flexShrink: 0,
  },
  ubicacionInfo: {
    flex: 1,
    minWidth: 0,
  },
  ubicacionNombre: {
    margin: "0 0 4px 0",
    fontSize: "1.05rem",
    color: "#333",
  },
  ubicacionMeta: {
    margin: "0 0 6px 0",
    fontSize: "0.85rem",
    color: "#888",
  },
  diaBadge: {
    marginLeft: "10px",
    background: "#f0f0f0",
    padding: "2px 8px",
    borderRadius: "4px",
    fontSize: "0.8rem",
  },
  tipoBadge: {
    display: "inline-block",
    padding: "3px 10px",
    borderRadius: "12px",
    fontSize: "0.75rem",
    fontWeight: "600",
  },
  coordenadas: {
    margin: "6px 0 0 0",
    fontSize: "0.8rem",
    color: "#aaa",
  },
  ubicacionActions: {
    display: "flex",
    gap: "8px",
  },
  editBtn: {
    background: "#fff3cd",
    border: "none",
    padding: "8px 12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "1rem",
  },
  deleteBtn: {
    background: "#ffe5e5",
    border: "none",
    padding: "8px 12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "1rem",
  },
};
