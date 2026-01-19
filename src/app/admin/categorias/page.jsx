"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  adminListCategorias,
  adminCreateCategoria,
  adminUpdateCategoria,
  adminDeleteCategoria,
  adminUploadFile
} from "@/app/services/services";
import Swal from "sweetalert2";
import Image from "next/image";

const ICONOS_DISPONIBLES = [
  { value: "flag", label: "Bandera", emoji: "🏳️" },
  { value: "turtle", label: "Tortuga", emoji: "🐢" },
  { value: "bird", label: "Ave", emoji: "🦜" },
  { value: "camera", label: "Cámara", emoji: "📷" },
  { value: "mountain", label: "Montaña", emoji: "🏔️" },
  { value: "tree", label: "Árbol", emoji: "🌳" },
  { value: "beach", label: "Playa", emoji: "🏖️" },
  { value: "jungle", label: "Selva", emoji: "🌴" },
  { value: "star", label: "Estrella", emoji: "⭐" },
];

export default function CategoriasAdminPage() {
  const { data: session } = useSession();
  const token = session?.accessToken || session?.user?.accessToken;

  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategoria, setEditingCategoria] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [formData, setFormData] = useState({
    nombre: "",
    slug: "",
    descripcion: "",
    imagen_url: "",
    icono: "flag",
    orden: 0,
  });

  useEffect(() => {
    if (token) {
      loadCategorias();
    }
  }, [token]);

  const loadCategorias = async () => {
    setLoading(true);
    try {
      const data = await adminListCategorias(token);
      setCategorias(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error cargando categorías:", error);
      Swal.fire("Error", "No se pudieron cargar las categorías", "error");
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = (nombre) => {
    return nombre
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  const handleNombreChange = (e) => {
    const nombre = e.target.value;
    setFormData({
      ...formData,
      nombre,
      slug: editingCategoria ? formData.slug : generateSlug(nombre),
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const result = await adminUploadFile(file, "categorias", token);
      setFormData({ ...formData, imagen_url: result.url });
      Swal.fire("Imagen subida", "La imagen se subió correctamente", "success");
    } catch (error) {
      Swal.fire("Error", "No se pudo subir la imagen", "error");
    } finally {
      setUploadingImage(false);
    }
  };

  const openCreateModal = () => {
    setEditingCategoria(null);
    setFormData({
      nombre: "",
      slug: "",
      descripcion: "",
      imagen_url: "",
      icono: "flag",
      orden: categorias.length,
    });
    setShowModal(true);
  };

  const openEditModal = (categoria) => {
    setEditingCategoria(categoria);
    setFormData({
      nombre: categoria.nombre || "",
      slug: categoria.slug || "",
      descripcion: categoria.descripcion || "",
      imagen_url: categoria.imagen_url || "",
      icono: categoria.icono || "flag",
      orden: categoria.orden || 0,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    if (!formData.nombre.trim()) {
      Swal.fire("Error", "El nombre es requerido", "error");
      return;
    }

    setSaving(true);
    try {
      if (editingCategoria) {
        await adminUpdateCategoria(editingCategoria.id, formData, token);
        Swal.fire("Guardado", "Categoría actualizada correctamente", "success");
      } else {
        await adminCreateCategoria(formData, token);
        Swal.fire("Creada", "Categoría creada correctamente", "success");
      }
      setShowModal(false);
      loadCategorias();
    } catch (error) {
      Swal.fire("Error", error.message || "No se pudo guardar", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, nombre) => {
    const result = await Swal.fire({
      title: "¿Eliminar categoría?",
      text: `Se eliminará "${nombre}". Los tours asociados quedarán sin categoría.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (!result.isConfirmed) return;

    try {
      await adminDeleteCategoria(id, token);
      Swal.fire("Eliminada", "Categoría eliminada correctamente", "success");
      loadCategorias();
    } catch (error) {
      Swal.fire("Error", "No se pudo eliminar la categoría", "error");
    }
  };

  const getIconEmoji = (icono) => {
    const found = ICONOS_DISPONIBLES.find((i) => i.value === icono);
    return found ? found.emoji : "🌎";
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>Cargando categorías...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Categorías de Tours</h1>
          <p style={styles.subtitle}>
            Gestiona las categorías que aparecen en el menú de navegación
          </p>
        </div>
        <button onClick={openCreateModal} style={styles.addButton}>
          + Nueva Categoría
        </button>
      </div>

      {categorias.length === 0 ? (
        <div style={styles.emptyState}>
          <p>No hay categorías creadas</p>
          <button onClick={openCreateModal} style={styles.addButton}>
            Crear primera categoría
          </button>
        </div>
      ) : (
        <div style={styles.grid}>
          {categorias.map((cat) => (
            <div key={cat.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <span style={styles.cardIcon}>{getIconEmoji(cat.icono)}</span>
                <div style={styles.cardInfo}>
                  <h3 style={styles.cardTitle}>{cat.nombre}</h3>
                  <span style={styles.cardSlug}>/{cat.slug}</span>
                </div>
                <span style={styles.toursBadge}>
                  {cat.total_tours || 0} tours
                </span>
              </div>

              {cat.imagen_url && (
                <div style={styles.imageContainer}>
                  <Image
                    src={cat.imagen_url}
                    alt={cat.nombre}
                    width={300}
                    height={150}
                    style={styles.cardImage}
                    unoptimized
                  />
                </div>
              )}

              {cat.descripcion && (
                <p style={styles.cardDescription}>{cat.descripcion}</p>
              )}

              <div style={styles.cardFooter}>
                <span style={styles.orderBadge}>Orden: {cat.orden}</span>
                <div style={styles.cardActions}>
                  <button
                    onClick={() => openEditModal(cat)}
                    style={styles.editButton}
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(cat.id, cat.nombre)}
                    style={styles.deleteButton}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2>{editingCategoria ? "Editar Categoría" : "Nueva Categoría"}</h2>
              <button
                onClick={() => setShowModal(false)}
                style={styles.closeButton}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Nombre *</label>
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={handleNombreChange}
                  style={styles.input}
                  placeholder="Ej: Ecuador, Galápagos, Aviturismo"
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Slug (URL)</label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({ ...formData, slug: e.target.value })
                  }
                  style={styles.input}
                  placeholder="ecuador"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Descripción</label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) =>
                    setFormData({ ...formData, descripcion: e.target.value })
                  }
                  style={styles.textarea}
                  placeholder="Descripción breve de la categoría"
                  rows={3}
                />
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Icono</label>
                  <select
                    value={formData.icono}
                    onChange={(e) =>
                      setFormData({ ...formData, icono: e.target.value })
                    }
                    style={styles.select}
                  >
                    {ICONOS_DISPONIBLES.map((icon) => (
                      <option key={icon.value} value={icon.value}>
                        {icon.emoji} {icon.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Orden</label>
                  <input
                    type="number"
                    value={formData.orden}
                    onChange={(e) =>
                      setFormData({ ...formData, orden: parseInt(e.target.value) || 0 })
                    }
                    style={styles.input}
                    min={0}
                  />
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Imagen</label>
                <div style={styles.imageUploadArea}>
                  {formData.imagen_url ? (
                    <div style={styles.imagePreview}>
                      <Image
                        src={formData.imagen_url}
                        alt="Preview"
                        width={200}
                        height={100}
                        style={{ objectFit: "cover", borderRadius: "8px" }}
                        unoptimized
                      />
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, imagen_url: "" })}
                        style={styles.removeImageButton}
                      >
                        Quitar
                      </button>
                    </div>
                  ) : (
                    <label style={styles.uploadLabel}>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        style={{ display: "none" }}
                        disabled={uploadingImage}
                      />
                      {uploadingImage ? "Subiendo..." : "Subir imagen"}
                    </label>
                  )}
                </div>
              </div>

              <div style={styles.modalFooter}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={styles.cancelButton}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    ...styles.saveButton,
                    opacity: saving ? 0.7 : 1,
                  }}
                >
                  {saving ? "Guardando..." : "Guardar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: "30px",
    maxWidth: "1200px",
    margin: "0 auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px",
    flexWrap: "wrap",
    gap: "20px",
  },
  title: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#1a1a1a",
    margin: "0 0 8px 0",
  },
  subtitle: {
    color: "#666",
    margin: 0,
  },
  addButton: {
    background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
    color: "#000",
    border: "none",
    padding: "12px 24px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "15px",
  },
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "300px",
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "3px solid #e0e0e0",
    borderTopColor: "#C1A919",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  emptyState: {
    textAlign: "center",
    padding: "60px 20px",
    background: "#f9f9f9",
    borderRadius: "16px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
    gap: "24px",
  },
  card: {
    background: "#fff",
    borderRadius: "16px",
    padding: "20px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
    border: "1px solid #eee",
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "15px",
  },
  cardIcon: {
    fontSize: "2rem",
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "600",
  },
  cardSlug: {
    fontSize: "13px",
    color: "#888",
  },
  toursBadge: {
    background: "rgba(193, 169, 25, 0.15)",
    color: "#C1A919",
    padding: "4px 10px",
    borderRadius: "20px",
    fontSize: "13px",
    fontWeight: "600",
  },
  imageContainer: {
    marginBottom: "15px",
    borderRadius: "10px",
    overflow: "hidden",
  },
  cardImage: {
    width: "100%",
    height: "150px",
    objectFit: "cover",
  },
  cardDescription: {
    color: "#666",
    fontSize: "14px",
    lineHeight: "1.5",
    marginBottom: "15px",
  },
  cardFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderTop: "1px solid #eee",
    paddingTop: "15px",
  },
  orderBadge: {
    fontSize: "12px",
    color: "#888",
  },
  cardActions: {
    display: "flex",
    gap: "10px",
  },
  editButton: {
    background: "#007bff",
    color: "#fff",
    border: "none",
    padding: "8px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px",
  },
  deleteButton: {
    background: "#dc3545",
    color: "#fff",
    border: "none",
    padding: "8px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px",
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "20px",
  },
  modal: {
    background: "#fff",
    borderRadius: "16px",
    width: "100%",
    maxWidth: "500px",
    maxHeight: "90vh",
    overflow: "auto",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px",
    borderBottom: "1px solid #eee",
  },
  closeButton: {
    background: "none",
    border: "none",
    fontSize: "28px",
    cursor: "pointer",
    color: "#666",
  },
  form: {
    padding: "20px",
  },
  formGroup: {
    marginBottom: "20px",
  },
  formRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
  },
  label: {
    display: "block",
    marginBottom: "8px",
    fontWeight: "600",
    fontSize: "14px",
    color: "#333",
  },
  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px",
    boxSizing: "border-box",
  },
  select: {
    width: "100%",
    padding: "12px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px",
    boxSizing: "border-box",
  },
  textarea: {
    width: "100%",
    padding: "12px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px",
    resize: "vertical",
    boxSizing: "border-box",
  },
  imageUploadArea: {
    border: "2px dashed #ddd",
    borderRadius: "10px",
    padding: "20px",
    textAlign: "center",
  },
  uploadLabel: {
    cursor: "pointer",
    color: "#C1A919",
    fontWeight: "600",
  },
  imagePreview: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "10px",
  },
  removeImageButton: {
    background: "none",
    border: "none",
    color: "#dc3545",
    cursor: "pointer",
    fontSize: "14px",
  },
  modalFooter: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    paddingTop: "20px",
    borderTop: "1px solid #eee",
  },
  cancelButton: {
    background: "#e0e0e0",
    color: "#333",
    border: "none",
    padding: "12px 24px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
  saveButton: {
    background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
    color: "#000",
    border: "none",
    padding: "12px 24px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },
};
