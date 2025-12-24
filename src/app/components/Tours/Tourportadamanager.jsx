"use client";
import { useState, useRef } from "react";
import { adminUpdateTour } from "@/app/services/services";
import Swal from "sweetalert2";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function TourPortadaManager({ tourId, currentPortada, token, onUpdate }) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  // Construir URL completa de la portada actual
  const portadaUrl = currentPortada 
    ? (currentPortada.startsWith('http') ? currentPortada : `${API_URL}${currentPortada}`)
    : null;

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo
    if (!file.type.startsWith('image/')) {
      Swal.fire("Error", "Solo se permiten imágenes", "error");
      return;
    }

    // Crear preview
    const previewUrl = URL.createObjectURL(file);
    setPreview({ file, url: previewUrl });
  };

  const handleUpload = async () => {
    if (!preview?.file) return;

    setUploading(true);
    try {
      // Subir usando el endpoint de portada
      const formData = new FormData();
      formData.append("file", preview.file);

      const response = await fetch(`${API_URL}/admin/tours/${tourId}/portada`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error("Error al subir la imagen");
      }

      const data = await response.json();
      
      Swal.fire("¡Listo!", "Foto de portada actualizada", "success");
      setPreview(null);
      onUpdate(); // Refrescar datos del tour
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "No se pudo subir la imagen", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleCancel = () => {
    if (preview?.url) {
      URL.revokeObjectURL(preview.url);
    }
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div style={containerStyle}>
      <h4 style={titleStyle}>📸 Foto de Portada</h4>
      <p style={subtitleStyle}>
        Esta imagen se mostrará en el catálogo de tours y como imagen principal.
      </p>

      <div style={contentStyle}>
        {/* PREVIEW / IMAGEN ACTUAL */}
        <div style={imageContainerStyle}>
          {preview ? (
            // Mostrando preview de nueva imagen
            <div style={{ position: "relative" }}>
              <img 
                src={preview.url} 
                alt="Preview" 
                style={imageStyle}
              />
              <span style={badgeStyle}>Nueva imagen</span>
            </div>
          ) : portadaUrl ? (
            // Mostrando imagen actual
            <img 
              src={portadaUrl} 
              alt="Portada actual" 
              style={imageStyle}
              onError={(e) => {
                e.target.src = "/fallback-tour.jpg";
              }}
            />
          ) : (
            // Sin imagen
            <div style={placeholderStyle}>
              <span style={{ fontSize: "3rem" }}>🏞️</span>
              <p>Sin foto de portada</p>
            </div>
          )}
        </div>

        {/* CONTROLES */}
        <div style={controlsStyle}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            style={{ display: "none" }}
          />

          {!preview ? (
            <button
              onClick={() => fileInputRef.current?.click()}
              style={btnSelectStyle}
            >
              📁 {portadaUrl ? "Cambiar imagen" : "Seleccionar imagen"}
            </button>
          ) : (
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={handleUpload}
                disabled={uploading}
                style={btnUploadStyle}
              >
                {uploading ? "⏳ Subiendo..." : "✅ Guardar"}
              </button>
              <button
                onClick={handleCancel}
                disabled={uploading}
                style={btnCancelStyle}
              >
                ✕ Cancelar
              </button>
            </div>
          )}

          <p style={hintStyle}>
            Recomendado: 1200x800px, formato JPG o PNG
          </p>
        </div>
      </div>
    </div>
  );
}

// ========================
// ESTILOS
// ========================
const containerStyle = {
  background: "#f9f9f9",
  borderRadius: "12px",
  padding: "25px",
  marginBottom: "30px",
  border: "1px solid #e0e0e0",
};

const titleStyle = {
  margin: "0 0 5px 0",
  color: "#333",
  fontSize: "1.2rem",
};

const subtitleStyle = {
  margin: "0 0 20px 0",
  color: "#666",
  fontSize: "0.9rem",
};

const contentStyle = {
  display: "flex",
  gap: "25px",
  alignItems: "flex-start",
  flexWrap: "wrap",
};

const imageContainerStyle = {
  position: "relative",
  width: "300px",
  flexShrink: 0,
};

const imageStyle = {
  width: "100%",
  height: "200px",
  objectFit: "cover",
  borderRadius: "10px",
  boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
};

const badgeStyle = {
  position: "absolute",
  top: "10px",
  left: "10px",
  background: "#C1A919",
  color: "white",
  padding: "4px 12px",
  borderRadius: "20px",
  fontSize: "0.75rem",
  fontWeight: "bold",
};

const placeholderStyle = {
  width: "100%",
  height: "200px",
  background: "#e9e9e9",
  borderRadius: "10px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  color: "#999",
};

const controlsStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "15px",
};

const btnSelectStyle = {
  background: "#C1A919",
  color: "white",
  border: "none",
  padding: "12px 25px",
  borderRadius: "25px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "0.95rem",
  boxShadow: "0 3px 10px rgba(193, 169, 25, 0.3)",
};

const btnUploadStyle = {
  background: "#28a745",
  color: "white",
  border: "none",
  padding: "12px 25px",
  borderRadius: "25px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "0.95rem",
};

const btnCancelStyle = {
  background: "white",
  color: "#666",
  border: "1px solid #ddd",
  padding: "12px 20px",
  borderRadius: "25px",
  cursor: "pointer",
  fontWeight: "500",
};

const hintStyle = {
  margin: 0,
  fontSize: "0.8rem",
  color: "#999",
};