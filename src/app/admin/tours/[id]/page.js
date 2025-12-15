"use client";
import { useEffect, useState, useCallback, useMemo } from "react"; // Agregamos useMemo
import dynamic from 'next/dynamic'; // Para cargar Quill sin SSR
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { adminGetTour, adminUpdateTour, adminCreateTour, adminListGuias } from "@/app/services/services";
import Swal from "sweetalert2";
// NUEVO (USAR ESTO)
import 'react-quill-new/dist/quill.snow.css'; 
const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false });

// Sub-componentes
import TourItineraryManager from "@/app/components/Admin/TourItineraryManager";
import TourDatesManager from "@/app/components/Admin/TourDatesManager";
import TourGalleryManager from "@/app/components/Admin/TourGalleryManager";
import TourSeccionesManager from "@/app/components/Admin/TourSeccionesManager";
import TourIncluyeManager from "@/app/components/Admin/TourIncluyeManager";
import TourGuidesManager from "@/app/components/Admin/TourGuidesManager";

export default function TourEditorPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const isNew = id === "new";

  const [tourData, setTourData] = useState(null);
  const [allGuias, setAllGuias] = useState([]);
  const [activeTab, setActiveTab] = useState("general");
  const [loading, setLoading] = useState(true);

  // Estados locales para los editores de texto rico
  const [descCorta, setDescCorta] = useState("");
  const [descLarga, setDescLarga] = useState("");

  const token = session?.accessToken || session?.user?.accessToken;

  // Configuración de la barra de herramientas de Quill
  const quillModules = useMemo(() => ({
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'], 
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'header': [1, 2, 3, false] }],
      ['clean']
    ],
  }), []);

  const refreshData = useCallback(() => {
    if (token && !isNew) {
      adminGetTour(id, token).then(res => {
        const data = res.tour || res;
        setTourData(data);
        // Sincronizar estados locales de texto
        setDescCorta(data.descripcion_corta || "");
        setDescLarga(data.descripcion_larga || "");
      });
    }
  }, [id, isNew, token]);

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated" || !session) {
      router.push("/auth/login");
      return;
    }

    if (token) adminListGuias(token).then(setAllGuias).catch(console.error);

    if (!isNew) {
      refreshData();
      setLoading(false);
    } else {
      setTourData({
        nombre: "", pais: "", precio_pp: "", duracion_dias: "", 
        nivel_actividad: "moderada", activo: true, guia_principal_id: ""
      });
      setLoading(false);
    }
  }, [id, isNew, status, session, router, refreshData, token]);

  const handleGeneralSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const payload = Object.fromEntries(formData.entries());

    // Inyectar el contenido HTML de los editores
    payload.descripcion_corta = descCorta;
    payload.descripcion_larga = descLarga;

    payload.precio_pp = parseFloat(payload.precio_pp);
    payload.duracion_dias = parseInt(payload.duracion_dias);
    payload.activo = formData.get("activo") === "on";
    payload.guia_principal_id = payload.guia_principal_id ? parseInt(payload.guia_principal_id) : null;

    try {
      if (isNew) {
        const res = await adminCreateTour(payload, token);
        await Swal.fire("Creado", "Tour creado correctamente", "success");
        router.push(`/admin/tours/${res.tour.id || res.id}`);
      } else {
        await adminUpdateTour(id, payload, token);
        await Swal.fire("Guardado", "Información actualizada", "success");
        refreshData();
      }
    } catch (err) {
      Swal.fire("Error", "Fallo al guardar", "error");
    }
  };

  if (loading || !tourData) return <div style={{padding: "40px"}}>Cargando...</div>;

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", fontFamily: "'Helvetica Neue', sans-serif" }}>
      
      {/* HEADER */}
      <div style={headerStyle}>
        <h2 style={{ margin: 0, fontSize: "1.8rem", color: "white" }}>
          {isNew ? "Crear Nuevo Tour" : `Editando: ${tourData.nombre}`}
        </h2>
        <button onClick={() => router.push("/admin/tours")} style={backBtnStyle}>← Volver</button>
      </div>

      {/* CONTENEDOR PRINCIPAL */}
      <div style={containerStyle}>

        {/* TABS */}
        <div style={tabsContainerStyle}>
          {[{ id: "general", label: "Información Básica" }, { id: "itinerario", label: "Itinerario" }, { id: "fechas", label: "Fechas" }, { id: "galeria", label: "Fotos" }, { id: "secciones", label: "Info Extra" }, { id: "incluye", label: "Incluye" }, { id: "guias", label: "Guías" }].map(tab => (
            <button
              key={tab.id}
              onClick={() => !isNew && setActiveTab(tab.id)}
              disabled={isNew && tab.id !== "general"}
              style={{
                ...tabStyle,
                background: activeTab === tab.id ? "#C1A919" : "white",
                color: activeTab === tab.id ? "white" : "#C1A919",
                opacity: isNew && tab.id !== "general" ? 0.5 : 1,
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* --- PESTAÑA GENERAL --- */}
        {activeTab === "general" && (
          <form onSubmit={handleGeneralSubmit}>
            <h3 style={sectionTitleStyle}>Información básica:</h3>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px" }}>
              
              {/* Inputs Simples */}
              <div><label style={labelStyle}>Nombre:</label><input name="nombre" defaultValue={tourData.nombre} required style={inputStyle} /></div>
              <div><label style={labelStyle}>Ubicación:</label><input name="pais" defaultValue={tourData.pais} required style={inputStyle} /></div>
              <div><label style={labelStyle}>Duración (días):</label><input name="duracion_dias" type="number" defaultValue={tourData.duracion_dias} style={inputStyle} /></div>
              <div>
                <label style={labelStyle}>Nivel de actividad:</label>
                <select name="nivel_actividad" defaultValue={tourData.nivel_actividad} style={inputStyle}>
                  <option value="baja">Baja</option><option value="moderada">Moderada</option><option value="alta">Alta</option><option value="extremo">Extremo</option>
                </select>
              </div>
              <div><label style={labelStyle}>Precio por persona:</label><input name="precio_pp" type="number" defaultValue={tourData.precio_pp} style={inputStyle} /></div>
              <div><label style={labelStyle}>Tipo de tour (Slug):</label><input name="slug" defaultValue={tourData.slug} required style={inputStyle} /></div>
              <div>
                <label style={labelStyle}>Guía Principal:</label>
                <select name="guia_principal_id" defaultValue={tourData.guia_principal_id || ""} style={inputStyle}>
                    <option value="">-- Sin asignar --</option>
                    {allGuias.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                </select>
              </div>
              <div style={{ paddingTop: "30px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "10px", fontWeight: "bold", color: "#C1A919", cursor: "pointer" }}>
                  <input type="checkbox" name="activo" defaultChecked={tourData.activo} style={{ width: "20px", height: "20px", accentColor: "#C1A919" }} />
                  Tour Activo
                </label>
              </div>

              {/* EDITORES DE TEXTO RICO (Estilo visual mejorado) */}
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={labelStyle}>Descripción Corta:</label>
                <div style={editorWrapperStyle}>
                  <ReactQuill theme="snow" value={descCorta} onChange={setDescCorta} modules={quillModules} />
                </div>
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label style={labelStyle}>Descripción Larga / Ruta resumida:</label>
                <div style={editorWrapperStyle}>
                  <ReactQuill theme="snow" value={descLarga} onChange={setDescLarga} modules={quillModules} style={{ height: "200px", marginBottom: "50px" }} />
                </div>
              </div>

            </div>

            <div style={{ textAlign: "center", marginTop: "40px" }}>
              <button type="submit" style={saveBtnStyle}>
                {isNew ? "Crear Tour" : "Guardar Cambios"}
              </button>
            </div>
          </form>
        )}

        {/* RESTO DE PESTAÑAS */}
        {activeTab === "itinerario" && <TourItineraryManager tourId={id} itinerarios={tourData.itinerarios} token={token} onUpdate={refreshData} />}
        {activeTab === "fechas" && <TourDatesManager tourId={id} fechas={tourData.fechas} token={token} onUpdate={refreshData} />}
        {activeTab === "galeria" && <TourGalleryManager tourId={id} galeria={tourData.galeria} token={token} onUpdate={refreshData} />}
        {activeTab === "secciones" && <TourSeccionesManager tourId={id} secciones={tourData.secciones} token={token} onUpdate={refreshData} />}
        {activeTab === "incluye" && <TourIncluyeManager tourId={id} incluye={tourData.incluye} token={token} onUpdate={refreshData} />}
        {activeTab === "guias" && <TourGuidesManager tourId={id} tourData={tourData} token={token} onUpdate={refreshData} />}

      </div>
    </div>
  );
}

// --- ESTILOS VISUALES PREMIUM ---
const headerStyle = { background: "#C1A919", padding: "20px 40px", borderRadius: "15px 15px 0 0", display: "flex", justifyContent: "space-between", alignItems: "center" };
const backBtnStyle = { background: "rgba(255,255,255,0.25)", color: "white", border: "none", padding: "10px 20px", borderRadius: "30px", cursor: "pointer", fontWeight: "bold" };
const containerStyle = { background: "#fffaf0", padding: "40px", border: "1px solid #C1A919", borderRadius: "0 0 15px 15px", boxShadow: "0 10px 30px rgba(0,0,0,0.05)" };
const tabsContainerStyle = { display: "flex", gap: "10px", marginBottom: "40px", flexWrap: "wrap", borderBottom: "2px solid #C1A919", paddingBottom: "10px" };
const tabStyle = { padding: "12px 25px", border: "1px solid #C1A919", borderRadius: "20px", cursor: "pointer", fontWeight: "bold", transition: "all 0.3s" };
const sectionTitleStyle = { color: "#C1A919", marginBottom: "25px", fontSize: "1.5rem", borderBottom: "1px solid #e0e0e0", paddingBottom: "10px" };
const labelStyle = { display: "block", marginBottom: "8px", fontWeight: "bold", fontSize: "1rem", color: "#6d5e2e" };
const inputStyle = { width: "100%", padding: "12px 15px", borderRadius: "10px", border: "1px solid #C1A919", fontSize: "1rem", outline: "none", background: "white" };
const saveBtnStyle = { background: "#C1A919", color: "white", border: "none", padding: "15px 80px", borderRadius: "30px", cursor: "pointer", fontWeight: "bold", fontSize: "1.3rem", boxShadow: "0 5px 15px rgba(193, 169, 25, 0.4)", transition: "transform 0.2s" };
const editorWrapperStyle = { background: "white", borderRadius: "10px", overflow: "hidden", border: "1px solid #C1A919" }; // Contenedor blanco para el editor