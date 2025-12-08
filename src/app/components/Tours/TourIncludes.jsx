"use client";
import React from "react";

export default function TourIncludes({ incluye, precio }) {
  // Filtramos la lista: unos van a la izquierda (Incluye) y otros a la derecha (No incluye)
  // Asegúrate que en tu backend el tipo sea "INCLUYE" o "no_incluye" (o ajusta aquí si es diferente)
  const includedItems = incluye ? incluye.filter(i => i.tipo === 'INCLUYE' || i.tipo === 'incluye') : [];
  const notIncludedItems = incluye ? incluye.filter(i => i.tipo === 'no_incluye' || i.tipo === 'NO_INCLUYE') : [];

  return (
    <section style={{ 
      display: "flex", 
      flexWrap: "wrap", // Esto hace que en celular se ponga uno debajo del otro
      minHeight: "550px", // Altura mínima para que se vea imponente
      marginTop: "0"      // Pegado a la sección anterior (o ponle margen si prefieres)
    }}>
      
      {/* --- COLUMNA IZQUIERDA: LISTAS (Fondo Beige) --- */}
      <div style={{ 
        flex: "1 1 500px", // Ocupa mitad, pero si es pantalla chica ocupa todo
        backgroundColor: "#EAE8DC", // <--- Color beige elegante de tu imagen
        padding: "80px 50px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        color: "#1a1a1a"
      }}>
        
        {/* Bloque INCLUYE */}
        <div style={{ marginBottom: "50px" }}>
           <h3 style={{ 
             fontFamily: "Georgia, serif", 
             fontSize: "2.8rem", 
             marginBottom: "25px", 
             fontWeight: "bold" 
           }}>
             Incluye:
           </h3>
           <ul style={{ listStyle: "none", padding: 0 }}>
             {includedItems.length > 0 ? includedItems.map(item => (
               <li key={item.id} style={{ marginBottom: "12px", fontSize: "1.1rem", display: "flex", alignItems: "flex-start", lineHeight: "1.5" }}>
                 <span style={{ marginRight: "12px", fontSize: "1.5rem", lineHeight: "1" }}>•</span> 
                 {item.descripcion}
               </li>
             )) : (
               <li>No hay información disponible.</li>
             )}
           </ul>
        </div>

        {/* Bloque NO INCLUYE */}
        <div>
           <h3 style={{ 
             fontFamily: "Georgia, serif", 
             fontSize: "2.8rem", 
             marginBottom: "25px", 
             fontWeight: "bold" 
           }}>
             No incluye:
           </h3>
           <ul style={{ listStyle: "none", padding: 0 }}>
             {notIncludedItems.length > 0 ? notIncludedItems.map(item => (
               <li key={item.id} style={{ marginBottom: "12px", fontSize: "1.1rem", display: "flex", alignItems: "flex-start", lineHeight: "1.5" }}>
                 <span style={{ marginRight: "12px", fontSize: "1.5rem", lineHeight: "1" }}>•</span> 
                 {item.descripcion}
               </li>
             )) : (
               <li>Todo incluido.</li>
             )}
           </ul>
        </div>
      </div>

      {/* --- COLUMNA DERECHA: IMAGEN Y PRECIO --- */}
      <div style={{
          flex: "1 1 500px",
          backgroundImage: "url('/fondo2.png')", // <--- TU IMAGEN DE FONDO
          backgroundSize: "cover",
          backgroundPosition: "center",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          minHeight: "400px" // Altura mínima para asegurar que se vea la imagen en móviles
      }}>
         {/* Capa oscura suave para que el texto blanco resalte sobre las hojas */}
         <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.3)" }}></div>
         
         <div style={{ position: "relative", zIndex: 1, textAlign: "center", color: "white", padding: "20px" }}>
            <h2 style={{ 
              fontFamily: "Georgia, serif", 
              fontSize: "4rem", 
              lineHeight: "1.1", 
              textShadow: "0 4px 15px rgba(0,0,0,0.6)",
              margin: 0
            }}>
              Por tan solo<br />
              {/* Precio grande */}
              <span style={{ fontSize: "6rem", fontWeight: "bold", display: "block", margin: "10px 0" }}>
                {precio}$
              </span>
              por persona
            </h2>
         </div>
      </div>

    </section>
  );
}