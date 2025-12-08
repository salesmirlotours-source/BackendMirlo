"use client";
import React from "react";

// Iconos SVG
const IconCupos = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
);
const IconFecha = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
);
const IconGrupo = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
);

export default function TourOverview({ tour }) {
  if (!tour) return null;

  const rutaLista = tour.ruta_resumida 
    ? tour.ruta_resumida.split(/[-–]/).filter(t => t.trim().length > 0)
    : [];
  const proximasFechas = tour.fechas ? tour.fechas.slice(0, 3) : [];
  const cupos = tour.fechas && tour.fechas.length > 0 ? tour.fechas[0].cupos_totales : 10;
  
  const goldColor = "#c59d5f"; 

  return (
    <section style={{ fontFamily: "'Helvetica Neue', sans-serif", color: "#333", marginBottom: "60px" }}>
      
      {/* --- PARTE SUPERIOR --- */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "1fr 1fr", 
        gap: "50px", 
        alignItems: "center", 
        marginBottom: "60px" 
      }}>
        
        {/* Texto Izquierda */}
        <div>
          <h2 style={{ 
            color: goldColor, 
            fontSize: "3rem", 
            marginBottom: "25px", 
            fontFamily: "Georgia, serif", 
            fontWeight: "normal"
          }}>
            Sobre el tour
          </h2>
          
          <h3 style={{ fontSize: "1.3rem", fontWeight: "bold", marginBottom: "15px" }}>Descripción:</h3>
          <p style={{ lineHeight: "1.7", color: "#444", marginBottom: "30px", fontSize: "1.05rem" }}>
            {tour.descripcion_larga || tour.descripcion_corta}
          </p>

          <h3 style={{ fontSize: "1.3rem", fontWeight: "bold", marginBottom: "15px" }}>Ruta resumida:</h3>
          <ul style={{ paddingLeft: "20px", color: "#444", lineHeight: "1.7", fontSize: "1.05rem" }}>
             {rutaLista.length > 0 ? (
                rutaLista.map((item, i) => <li key={i} style={{marginBottom: "8px"}}>• {item.trim()}</li>)
             ) : (
                <li>{tour.ruta_resumida}</li>
             )}
          </ul>
        </div>

        {/* Imagen Derecha */}
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
            <img 
              src="/mirlo1.png" 
              alt="Mirlo Tours" 
              style={{ width: "100%", height: "auto", maxWidth: "500px" }} 
            />
        </div>
      </div>

      {/* --- PARTE INFERIOR: TARJETAS CREMA --- */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "30px" }}>
        
        {/* Tarjeta 1 */}
        <div style={cardStyle}>
            <div style={iconCircleStyle}><IconCupos /></div>
            <h4 style={cardTitleStyle}>Cupos disponibles</h4>
            <p style={cardTextStyle}>{cupos} por salida</p>
        </div>

        {/* Tarjeta 2 */}
        <div style={cardStyle}>
            <div style={iconCircleStyle}><IconFecha /></div>
            <h4 style={cardTitleStyle}>Próximas fechas</h4>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, ...cardTextStyle }}>
                {proximasFechas.map(f => (
                    <li key={f.id} style={{marginBottom: "4px"}}>• {f.fecha_inicio}</li>
                ))}
            </ul>
        </div>

        {/* Tarjeta 3 */}
        <div style={cardStyle}>
            <div style={iconCircleStyle}><IconGrupo /></div>
            <h4 style={cardTitleStyle}>Personas por grupo</h4>
            <p style={cardTextStyle}>{cupos} personas por grupo</p>
        </div>

      </div>
    </section>
  );
}

// --- ESTILOS ---

const cardStyle = {
  backgroundColor: "#F9F6EF", // <--- COLOR CREMA CORRECTO
  padding: "40px 25px",
  borderRadius: "12px",
  textAlign: "center",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "15px",
  boxShadow: "0 4px 15px rgba(0,0,0,0.03)"
};

const iconCircleStyle = {
  backgroundColor: "#ffc107", 
  width: "70px", 
  height: "70px", 
  borderRadius: "50%", 
  display: "flex", 
  alignItems: "center", 
  justifyContent: "center",
  color: "white",
  marginBottom: "10px"
};

const cardTitleStyle = {
  fontSize: "1.2rem",
  fontWeight: "bold",
  margin: "0",
  color: "#000"
};

const cardTextStyle = {
  fontSize: "1rem",
  color: "#555",
  margin: 0
};