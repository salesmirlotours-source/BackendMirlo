"use client";
import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import Swal from "sweetalert2";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function AdminTourBanners({ tourId, tourNombre }) {
  const { data: session } = useSession();
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [draggedItem, setDraggedItem] = useState(null);
  const fileInputRef = useRef(null);

  const token = session?.accessToken || session?.user?.accessToken;

  // Cargar banners
  const loadBanners = async () => {
    if (!token || !tourId) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/admin/tours/${tourId}/banners`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Error al cargar banners");
      const data = await res.json();
      setBanners(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBanners();
  }, [token, tourId]);

  // Subir archivo
  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);

    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);
      
      // Detectar tipo
      const ext = file.name.split(".").pop().toLowerCase();
      const videoExts = ["mp4", "webm", "mov", "avi"];
      const tipo = videoExts.includes(ext) ? "video" : "imagen";
      formData.append("tipo", tipo);
      formData.append("orden", banners.length);

      try {
        const res = await fetch(`${API_URL}/admin/tours/${tourId}/banners`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message);
        }

        Swal.fire({
          icon: "success",
          title: "Banner subido",
          toast: true,
          position: "top-end",
          timer: 2000,
          showConfirmButton: false
        });
      } catch (err) {
        Swal.fire("Error", err.message, "error");
      }
    }

    setUploading(false);
    loadBanners();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Eliminar banner
  const deleteBanner = async (bannerId) => {
    const result = await Swal.fire({
      title: "¿Eliminar banner?",
      text: "Esta acción no se puede deshacer",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Sí, eliminar"
    });

    if (result.isConfirmed) {
      try {
        await fetch(`${API_URL}/admin/banners/${bannerId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        });
        Swal.fire("Eliminado", "", "success");
        loadBanners();
      } catch (err) {
        Swal.fire("Error", "No se pudo eliminar", "error");
      }
    }
  };

  // Toggle activo
  const toggleBanner = async (bannerId) => {
    try {
      await fetch(`${API_URL}/admin/banners/${bannerId}/toggle`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      loadBanners();
    } catch (err) {
      console.error(err);
    }
  };

  // Establecer como principal
  const setPrincipal = async (bannerId) => {
    try {
      await fetch(`${API_URL}/admin/banners/${bannerId}/set-principal`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      loadBanners();
    } catch (err) {
      console.error(err);
    }
  };

  // Editar banner
  const editBanner = async (banner) => {
    const { value: formValues } = await Swal.fire({
      title: "Editar Banner",
      html: `
        <div style="text-align: left;">
          <label style="display: block; margin-bottom: 5px; font-weight: bold;">Título (opcional):</label>
          <input id="swal-titulo" class="swal2-input" value="${banner.titulo || ''}" placeholder="Título sobre el banner">
          
          <label style="display: block; margin: 15px 0 5px; font-weight: bold;">Subtítulo (opcional):</label>
          <input id="swal-subtitulo" class="swal2-input" value="${banner.subtitulo || ''}" placeholder="Subtítulo">
          
          <label style="display: block; margin: 15px 0 5px; font-weight: bold;">Texto del botón:</label>
          <input id="swal-boton" class="swal2-input" value="${banner.texto_boton || ''}" placeholder="Ej: Reserva ahora">
          
          <label style="display: block; margin: 15px 0 5px; font-weight: bold;">Opacidad del overlay:</label>
          <input id="swal-opacity" type="range" min="0" max="100" value="${(banner.overlay_opacity || 0.35) * 100}" style="width: 100%;">
          <span id="opacity-value">${Math.round((banner.overlay_opacity || 0.35) * 100)}%</span>
          
          <label style="display: block; margin: 15px 0 5px; font-weight: bold;">Posición vertical:</label>
          <select id="swal-posicion" class="swal2-input">
            <option value="top" ${banner.posicion_vertical === 'top' ? 'selected' : ''}>Arriba</option>
            <option value="center" ${banner.posicion_vertical === 'center' ? 'selected' : ''}>Centro</option>
            <option value="bottom" ${banner.posicion_vertical === 'bottom' ? 'selected' : ''}>Abajo</option>
          </select>
        </div>
      `,
      didOpen: () => {
        const slider = document.getElementById('swal-opacity');
        const valueSpan = document.getElementById('opacity-value');
        slider.addEventListener('input', () => {
          valueSpan.textContent = slider.value + '%';
        });
      },
      showCancelButton: true,
      confirmButtonText: "Guardar",
      preConfirm: () => ({
        titulo: document.getElementById('swal-titulo').value,
        subtitulo: document.getElementById('swal-subtitulo').value,
        texto_boton: document.getElementById('swal-boton').value,
        overlay_opacity: document.getElementById('swal-opacity').value / 100,
        posicion_vertical: document.getElementById('swal-posicion').value
      })
    });

    if (formValues) {
      try {
        await fetch(`${API_URL}/admin/banners/${banner.id}`, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify(formValues)
        });
        Swal.fire("Guardado", "", "success");
        loadBanners();
      } catch (err) {
        Swal.fire("Error", "No se pudo guardar", "error");
      }
    }
  };

  // Drag & Drop para reordenar
  const handleDragStart = (e, index) => {
    setDraggedItem(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedItem === null || draggedItem === index) return;

    const newBanners = [...banners];
    const draggedBanner = newBanners[draggedItem];
    newBanners.splice(draggedItem, 1);
    newBanners.splice(index, 0, draggedBanner);
    setBanners(newBanners);
    setDraggedItem(index);
  };

  const handleDragEnd = async () => {
    setDraggedItem(null);
    // Guardar nuevo orden
    try {
      await fetch(`${API_URL}/admin/banners/reorder`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ orden: banners.map(b => b.id) })
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div>
          <h3 style={{ margin: 0, color: "#C1A919" }}>🖼️ Banners de Portada</h3>
          <p style={{ margin: "5px 0 0", color: "#666", fontSize: "0.9rem" }}>
            {tourNombre} - Arrastra para reordenar
          </p>
        </div>
        
        <label style={uploadBtnStyle}>
          {uploading ? "⏳ Subiendo..." : "➕ Agregar Banner"}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleFileUpload}
            style={{ display: "none" }}
            disabled={uploading}
          />
        </label>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "40px" }}>⏳ Cargando...</div>
      ) : banners.length === 0 ? (
        <div style={emptyStateStyle}>
          <div style={{ fontSize: "3rem", marginBottom: "15px" }}>🖼️</div>
          <p>No hay banners configurados</p>
          <p style={{ fontSize: "0.85rem", color: "#888" }}>
            Se usará el banner_url por defecto
          </p>
        </div>
      ) : (
        <div style={gridStyle}>
          {banners.map((banner, index) => (
            <div
              key={banner.id}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              style={{
                ...cardStyle,
                opacity: banner.activo ? 1 : 0.5,
                border: banner.es_principal ? "3px solid #C1A919" : "1px solid #ddd",
                cursor: "grab"
              }}
            >
              {/* Preview */}
              <div style={previewStyle}>
                {banner.tipo === "video" ? (
                  <video
                    src={`${API_URL}${banner.media_url}`}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    muted
                  />
                ) : (
                  <img
                    src={`${API_URL}${banner.media_url}`}
                    alt=""
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                )}
                
                {/* Badges */}
                <div style={badgeContainerStyle}>
                  <span style={typeBadgeStyle(banner.tipo)}>
                    {banner.tipo === "video" ? "🎬 Video" : "📷 Imagen"}
                  </span>
                  {banner.es_principal && (
                    <span style={principalBadgeStyle}>⭐ Principal</span>
                  )}
                </div>

                {/* Orden */}
                <div style={ordenBadgeStyle}>{index + 1}</div>
              </div>

              {/* Info */}
              <div style={infoStyle}>
                {banner.titulo && (
                  <div style={{ fontWeight: "bold", marginBottom: "5px" }}>{banner.titulo}</div>
                )}
                {banner.subtitulo && (
                  <div style={{ fontSize: "0.85rem", color: "#666" }}>{banner.subtitulo}</div>
                )}
              </div>

              {/* Acciones */}
              <div style={actionsStyle}>
                <button onClick={() => editBanner(banner)} style={actionBtnStyle("#2196F3")} title="Editar">
                  ✏️
                </button>
                <button onClick={() => toggleBanner(banner.id)} style={actionBtnStyle(banner.activo ? "#FF9800" : "#4CAF50")} title={banner.activo ? "Desactivar" : "Activar"}>
                  {banner.activo ? "👁️" : "👁️‍🗨️"}
                </button>
                {!banner.es_principal && (
                  <button onClick={() => setPrincipal(banner.id)} style={actionBtnStyle("#9C27B0")} title="Hacer principal">
                    ⭐
                  </button>
                )}
                <button onClick={() => deleteBanner(banner.id)} style={actionBtnStyle("#F44336")} title="Eliminar">
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tip */}
      <div style={tipStyle}>
        💡 <strong>Tip:</strong> Puedes subir imágenes (JPG, PNG, WebP) y videos (MP4, WebM). 
        El banner marcado como "Principal" se mostrará primero.
      </div>
    </div>
  );
}

// Estilos
const containerStyle = {
  background: "white",
  borderRadius: "15px",
  padding: "25px",
  marginTop: "30px",
  boxShadow: "0 2px 15px rgba(0,0,0,0.05)"
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "20px",
  flexWrap: "wrap",
  gap: "15px"
};

const uploadBtnStyle = {
  background: "linear-gradient(135deg, #C1A919 0%, #a08915 100%)",
  color: "white",
  padding: "12px 25px",
  borderRadius: "30px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "0.95rem"
};

const emptyStateStyle = {
  textAlign: "center",
  padding: "50px",
  background: "#f9f9f9",
  borderRadius: "10px",
  color: "#666"
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
  gap: "20px"
};

const cardStyle = {
  background: "white",
  borderRadius: "12px",
  overflow: "hidden",
  boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
  transition: "transform 0.2s, box-shadow 0.2s"
};

const previewStyle = {
  position: "relative",
  height: "150px",
  background: "#f0f0f0"
};

const badgeContainerStyle = {
  position: "absolute",
  top: "10px",
  left: "10px",
  display: "flex",
  gap: "5px",
  flexWrap: "wrap"
};

const typeBadgeStyle = (tipo) => ({
  background: tipo === "video" ? "#9C27B0" : "#2196F3",
  color: "white",
  padding: "4px 10px",
  borderRadius: "15px",
  fontSize: "0.7rem",
  fontWeight: "bold"
});

const principalBadgeStyle = {
  background: "#C1A919",
  color: "white",
  padding: "4px 10px",
  borderRadius: "15px",
  fontSize: "0.7rem",
  fontWeight: "bold"
};

const ordenBadgeStyle = {
  position: "absolute",
  bottom: "10px",
  right: "10px",
  background: "rgba(0,0,0,0.7)",
  color: "white",
  width: "30px",
  height: "30px",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: "bold"
};

const infoStyle = {
  padding: "15px",
  minHeight: "50px"
};

const actionsStyle = {
  display: "flex",
  justifyContent: "center",
  gap: "8px",
  padding: "10px",
  borderTop: "1px solid #eee"
};

const actionBtnStyle = (color) => ({
  width: "36px",
  height: "36px",
  borderRadius: "50%",
  border: "none",
  background: color,
  cursor: "pointer",
  fontSize: "0.9rem",
  display: "flex",
  alignItems: "center",
  justifyContent: "center"
});

const tipStyle = {
  marginTop: "20px",
  padding: "15px",
  background: "#fffaf0",
  borderRadius: "10px",
  fontSize: "0.85rem",
  color: "#666",
  borderLeft: "4px solid #C1A919"
};