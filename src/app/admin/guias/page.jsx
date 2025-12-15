"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { 
  adminListGuias, adminCreateGuia, adminDeleteGuia, 
  adminUpdateGuia, uploadFile 
} from "@/app/services/services";
import Swal from "sweetalert2";

export default function AdminGuiasPage() {
  const { data: session } = useSession();
  const token = session?.accessToken || session?.user?.accessToken;

  const [guias, setGuias] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Estado para el formulario
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [formData, setFormData] = useState({
    nombre: "",
    especialidad: "",
    idiomas: "",
    pais_base: "Ecuador",
    bio: "",
    foto_url: ""
  });
  const [file, setFile] = useState(null); 

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  // --- CARGAR DATOS ---
  const loadGuias = () => {
    if(!token) return;
    adminListGuias(token)
      .then(res => { setGuias(res); setLoading(false); })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    if (token) loadGuias();
  }, [token]);

  // --- MANEJO DEL FORMULARIO ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) return;

    try {
      let finalFotoUrl = formData.foto_url;

      if (file) {
        const uploadRes = await uploadFile(file, "guias", token);
        finalFotoUrl = uploadRes.url;
      }

      const payload = { ...formData, foto_url: finalFotoUrl };

      if (isEditing) {
        await adminUpdateGuia(currentId, payload, token);
        Swal.fire("Actualizado", "Guía editado correctamente", "success");
      } else {
        await adminCreateGuia(payload, token);
        Swal.fire("Creado", "Guía creado exitosamente", "success");
      }

      resetForm();
      loadGuias();

    } catch (error) {
      console.error(error);
      Swal.fire("Error", "No se pudo guardar", "error");
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: '¿Eliminar Guía?',
      text: "Se borrará permanentemente",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Sí, borrar'
    });

    if (result.isConfirmed) {
      await adminDeleteGuia(id, token);
      loadGuias();
      Swal.fire('Borrado', '', 'success');
    }
  };

  const handleEdit = (guia) => {
    setIsEditing(true);
    setCurrentId(guia.id);
    setFormData({
      nombre: guia.nombre,
      especialidad: guia.especialidad || "",
      idiomas: guia.idiomas || "",
      pais_base: guia.pais_base || "",
      bio: guia.bio || "",
      foto_url: guia.foto_url || ""
    });
    setFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setIsEditing(false);
    setCurrentId(null);
    setFormData({ nombre: "", especialidad: "", idiomas: "", pais_base: "Ecuador", bio: "", foto_url: "" });
    setFile(null);
  };

  if (!session) return <div style={{padding:"40px"}}>Cargando sesión...</div>;

  return (
    <div>
      <h1 style={{ fontSize: "2.5rem", color: "#C1A919", fontFamily: "serif", marginBottom: "30px" }}>
        Gestión de guías
      </h1>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: "40px" }}>
        
        {/* === COLUMNA IZQUIERDA: FORMULARIO === */}
        <div style={{ 
          background: "#fffaf0", // Fondo crema
          padding: "30px", 
          borderRadius: "15px", 
          boxShadow: "0 4px 15px rgba(0,0,0,0.05)", 
          height: "fit-content",
          border: "1px solid #C1A919" // Borde dorado fino
        }}>
          <h2 style={{ marginBottom: "20px", color: "#C1A919", fontFamily: "serif", fontSize: "1.8rem", borderBottom: "1px solid #e0e0e0", paddingBottom: "10px" }}>
            {isEditing ? "✏️ Editar Guía" : "🤠 Nuevo Guía"}
          </h2>
          
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            
            <div>
              <label style={labelStyle}>Nombre Completo *</label>
              <input 
                required style={inputStyle} value={formData.nombre}
                onChange={(e) => setFormData({...formData, nombre: e.target.value})}
              />
            </div>

            <div style={{ display: "flex", gap: "15px" }}>
              <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Especialidad</label>
                  <input 
                    placeholder="Ej: Aves, Flora..." style={inputStyle} value={formData.especialidad}
                    onChange={(e) => setFormData({...formData, especialidad: e.target.value})}
                  />
              </div>
              <div style={{ flex: 1 }}>
                  <label style={labelStyle}>País Base</label>
                  <input 
                    style={inputStyle} value={formData.pais_base}
                    onChange={(e) => setFormData({...formData, pais_base: e.target.value})}
                  />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Idiomas</label>
              <input 
                placeholder="Ej: Español, Inglés, Alemán" style={inputStyle} value={formData.idiomas}
                onChange={(e) => setFormData({...formData, idiomas: e.target.value})}
              />
            </div>

            <div>
              <label style={labelStyle}>Biografía Corta</label>
              <textarea 
                rows="4" style={{...inputStyle, height: "100px"}} value={formData.bio}
                onChange={(e) => setFormData({...formData, bio: e.target.value})}
              />
            </div>

            {/* INPUT DE FOTO PERSONALIZADO */}
            <div>
              <label style={labelStyle}>Foto de Perfil</label>
              <div style={{ position: "relative", overflow: "hidden", display: "inline-block" }}>
                <button type="button" style={uploadBtnStyle}>📂 Seleccionar foto</button>
                <input 
                  type="file" accept="image/*" 
                  onChange={(e) => setFile(e.target.files[0])}
                  style={{ position: "absolute", left: 0, top: 0, opacity: 0, width: "100%", height: "100%", cursor: "pointer" }}
                />
              </div>
              <div style={{ fontSize: "0.85rem", color: "#666", marginTop: "5px", fontStyle: "italic" }}>
                {file ? `Archivo: ${file.name}` : formData.foto_url ? "✓ Foto actual guardada" : "Sin foto seleccionada"}
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
              <button type="submit" style={saveBtnStyle}>
                {isEditing ? "Actualizar" : "Crear Guía"}
              </button>
              {isEditing && (
                <button type="button" onClick={resetForm} style={cancelBtnStyle}>
                  Cancelar
                </button>
              )}
            </div>

          </form>
        </div>

        {/* === COLUMNA DERECHA: LISTA === */}
        <div>
          <h2 style={{ marginBottom: "20px", color: "#333", fontSize: "1.5rem" }}>
            Equipo actual <span style={{color: "#999", fontSize: "1rem"}}>({guias.length})</span>
          </h2>
          
          {loading ? <p>Cargando...</p> : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "25px" }}>
              {guias.map(guia => (
                <div key={guia.id} style={cardStyle}>
                  
                  {/* FOTO */}
                  <div style={{ height: "220px", overflow: "hidden", background: "#f0f0f0", position: "relative" }}>
                    <img 
                      src={guia.foto_url ? `${API_URL}${guia.foto_url}` : "/avatar-placeholder.png"} 
                      alt={guia.nombre} 
                      style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.3s" }}
                    />
                    {/* Badge País */}
                    <span style={{ position: "absolute", bottom: "10px", left: "10px", background: "rgba(0,0,0,0.6)", color: "white", padding: "4px 10px", borderRadius: "20px", fontSize: "0.75rem" }}>
                      📍 {guia.pais_base}
                    </span>
                  </div>
                  
                  {/* INFO */}
                  <div style={{ padding: "20px" }}>
                    <h3 style={{ margin: "0 0 5px 0", fontSize: "1.2rem", color: "#333" }}>{guia.nombre}</h3>
                    <p style={{ margin: 0, fontSize: "0.9rem", color: "#C1A919", fontWeight: "bold", textTransform: "uppercase" }}>
                      {guia.especialidad}
                    </p>
                    
                    <p style={{ fontSize: "0.85rem", color: "#666", marginTop: "12px", lineHeight: "1.4", height: "42px", overflow: "hidden" }}>
                      {guia.bio ? guia.bio.substring(0, 70) + "..." : "Sin biografía disponible."}
                    </p>
                    
                    {/* ACCIONES */}
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "20px", paddingTop: "15px", borderTop: "1px solid #eee" }}>
                      <button onClick={() => handleEdit(guia)} style={iconBtnStyle("orange")} title="Editar">
                        ✏️
                      </button>
                      <button onClick={() => handleDelete(guia.id)} style={iconBtnStyle("red")} title="Eliminar">
                        🗑️
                      </button>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

// --- ESTILOS PREMIUM ---
const labelStyle = { display: "block", marginBottom: "8px", fontWeight: "bold", fontSize: "0.95rem", color: "#6d5e2e" };
const inputStyle = { width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #C1A919", fontSize: "1rem", outline: "none", background: "white" };

const saveBtnStyle = { flex: 1, background: "#C1A919", color: "white", border: "none", padding: "12px", borderRadius: "25px", cursor: "pointer", fontWeight: "bold", fontSize: "1rem", boxShadow: "0 4px 10px rgba(193, 169, 25, 0.3)" };
const cancelBtnStyle = { background: "#eee", color: "#555", border: "none", padding: "12px 25px", borderRadius: "25px", cursor: "pointer", fontWeight: "bold" };
const uploadBtnStyle = { background: "#C1A919", color: "white", border: "none", padding: "8px 15px", borderRadius: "8px", cursor: "pointer", fontWeight: "bold", fontSize: "0.9rem" };

const cardStyle = { background: "white", borderRadius: "15px", overflow: "hidden", boxShadow: "0 5px 20px rgba(0,0,0,0.08)", border: "1px solid #eee", transition: "transform 0.2s" };

const iconBtnStyle = (color) => ({
  width: "35px", height: "35px", borderRadius: "50%", border: "none", cursor: "pointer",
  display: "flex", alignItems: "center", justifyContent: "center",
  background: color === 'orange' ? '#fff3cd' : '#ffebee', // Fondo suave
  color: color === 'orange' ? '#D97706' : '#D32F2F', // Icono fuerte
  fontSize: "1rem", transition: "background 0.2s"
});