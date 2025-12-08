"use client";
import React from "react";

// --- 1. DEFINICIÓN DE ICONOS ---
const IconConsejos = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
);
const IconQueLlevar = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
);
const IconVestimenta = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"></path></svg>
);
const IconClima = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
);
// Icono por defecto (una estrella) por si creas una sección nueva en el futuro
const IconDefault = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
);

export default function TourAdditionalInfo({ secciones }) {
  // Si no hay secciones cargadas en el backend, no mostramos nada
  if (!secciones || secciones.length === 0) return null;

  // --- 2. FUNCIÓN PARA ELEGIR ICONO SEGÚN EL TÍTULO ---
  // Esto detecta palabras clave en el título que pongas en la base de datos
  const getIcon = (titulo) => {
    const t = titulo.toLowerCase();
    if (t.includes("consejo") || t.includes("tips") || t.includes("general")) return <IconConsejos />;
    if (t.includes("llevar") || t.includes("equipo") || t.includes("mochila")) return <IconQueLlevar />;
    if (t.includes("vestimenta") || t.includes("ropa") || t.includes("calzado")) return <IconVestimenta />;
    if (t.includes("clima") || t.includes("tiempo") || t.includes("temperatura")) return <IconClima />;
    return <IconDefault />;
  };

  return (
    <section style={{ padding: "80px 20px", backgroundColor: "#fff" }}>
      <style jsx>{`
        .info-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 40px;
          max-width: 1400px;
          margin: 0 auto;
        }
        
        .info-col {
          padding: 0 20px;
          position: relative;
        }

        /* Diseño Desktop: 4 columnas con líneas doradas */
        @media (min-width: 1024px) {
          .info-grid {
            /* Se ajusta automáticamente al número de secciones que tengas (idealmente 4) */
            grid-template-columns: repeat(${secciones.length}, 1fr);
            gap: 0; 
          }
          
          .info-col:not(:last-child) {
            border-right: 2px solid #d4a045; 
          }
        }
      `}</style>

      <div className="info-grid">
        {secciones.map((sec) => {
            
          // 3. LOGICA PARA CONVERTIR TEXTO DE LA BD EN LISTA
          // Si en la base de datos escribiste todo seguido con puntos (.), aquí lo separamos.
          // Si usaste guiones (-) o saltos de línea (\n), también intentamos separarlo.
          let listaItems = [];
          if (sec.contenido) {
            // Intenta separar por saltos de linea o puntos seguido de espacio
            listaItems = sec.contenido.split(/\r\n|\n|•/).filter(item => item.trim().length > 0);
            
            // Si después de intentar separar solo queda 1 elemento muy largo, intentamos separar por puntos "."
            if (listaItems.length === 1 && listaItems[0].length > 50) {
                 listaItems = sec.contenido.split('.').filter(item => item.trim().length > 0);
            }
          }

          return (
            <div key={sec.id} className="info-col">
              
              {/* Icono (Dinámico según título) */}
              <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
                <div style={{
                  width: "70px", height: "70px",
                  backgroundColor: "#ffc107",
                  borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
                }}>
                  {getIcon(sec.titulo)}
                </div>
              </div>

              {/* Título (Desde Backend) */}
              <h3 style={{
                textAlign: "center", fontFamily: "Georgia, serif", color: "#c59d5f",
                fontSize: "1.8rem", marginBottom: "30px", fontWeight: "bold"
              }}>
                {sec.titulo}
              </h3>

              {/* Lista (Procesada desde Backend) */}
              <ul style={{ paddingLeft: "20px", listStyle: "none" }}>
                {listaItems.map((texto, i) => (
                  <li key={i} style={{ 
                    marginBottom: "15px", color: "#333", fontSize: "0.95rem", lineHeight: "1.6",
                    position: "relative", paddingLeft: "15px"
                  }}>
                    <span style={{ position: "absolute", left: 0, top: "8px", width: "5px", height: "5px", borderRadius: "50%", backgroundColor: "#333" }}></span>
                    {texto.trim()}
                  </li>
                ))}
              </ul>

            </div>
          );
        })}
      </div>
    </section>
  );
}