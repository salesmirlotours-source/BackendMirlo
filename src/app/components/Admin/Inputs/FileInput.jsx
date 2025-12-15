"use client";
import { useRef, useState } from "react";

export default function FileInput({ label, onChange, currentUrl }) {
  const fileInputRef = useRef(null);
  const [fileName, setFileName] = useState("Ningún archivo seleccionado");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFileName(file.name);
      onChange(e); // Propagar evento al padre
    }
  };

  return (
    <div style={{ marginBottom: "20px" }}>
      <label style={labelStyle}>{label}</label>
      
      <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
        {/* Input invisible real */}
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: "none" }}
          accept="image/*"
        />

        {/* Botón Personalizado */}
        <button 
          type="button" 
          onClick={() => fileInputRef.current.click()}
          style={uploadBtnStyle}
        >
          📂 Subir archivo
        </button>

        {/* Texto del nombre del archivo */}
        <span style={{ fontSize: "0.9rem", color: "#666", fontStyle: "italic" }}>
          {fileName}
        </span>
      </div>

      {/* Previsualización si existe URL actual */}
      {currentUrl && (
        <div style={{ marginTop: "10px", fontSize: "0.85rem", color: "#C1A919" }}>
          ✓ Imagen actual guardada
        </div>
      )}
    </div>
  );
}

const labelStyle = { display: "block", marginBottom: "8px", fontWeight: "bold", color: "#6d5e2e" };
const uploadBtnStyle = {
  background: "#C1A919",
  color: "white",
  border: "none",
  padding: "10px 20px",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "0.9rem",
  boxShadow: "0 2px 5px rgba(0,0,0,0.1)"
};