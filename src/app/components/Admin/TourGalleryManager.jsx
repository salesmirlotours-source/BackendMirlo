"use client";
import { useState } from "react";
import { uploadFile, adminCreateGaleria, adminDeleteGaleria } from "@/app/services/services";
import Swal from "sweetalert2";

export default function TourGalleryManager({ tourId, galeria = [], token, onUpdate }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert("Selecciona una foto");
    
    setUploading(true);
    try {
      // 1. Subir archivo al servidor
      const uploadRes = await uploadFile(file, `tours/${tourId}`, token);
      const fotoUrl = uploadRes.url; // Recibimos la URL del backend

      // 2. Crear registro en base de datos
      await adminCreateGaleria(tourId, { foto_url: fotoUrl }, token);
      
      Swal.fire("Foto subida", "", "success");
      setFile(null);
      onUpdate(); // Refrescar
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Fallo al subir imagen", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm("¿Borrar foto?")) {
      await adminDeleteGaleria(id, token);
      onUpdate();
    }
  };

  // URL del backend para previsualizar
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  return (
    <div>
      <div style={{ marginBottom: "30px", background: "#f0f8ff", padding: "20px", borderRadius: "10px" }}>
        <h4>📷 Subir Nueva Foto</h4>
        <form onSubmit={handleUpload} style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <input 
            type="file" accept="image/*" 
            onChange={(e) => setFile(e.target.files[0])} 
          />
          <button type="submit" disabled={uploading} style={btnStyle}>
            {uploading ? "Subiendo..." : "Subir Foto"}
          </button>
        </form>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "15px" }}>
        {galeria.map(img => (
          <div key={img.id} style={{ position: "relative", border: "1px solid #ddd", borderRadius: "8px", overflow: "hidden" }}>
            <img 
              src={`${API_URL}${img.foto_url}`} 
              alt="Galeria" 
              style={{ width: "100%", height: "120px", objectFit: "cover" }} 
            />
            <button 
              onClick={() => handleDelete(img.id)}
              style={{ position: "absolute", top: "5px", right: "5px", background: "red", color: "white", border: "none", borderRadius: "50%", width: "25px", height: "25px", cursor: "pointer" }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

const btnStyle = { background: "#007bff", color: "white", border: "none", padding: "8px 15px", borderRadius: "5px", cursor: "pointer" };