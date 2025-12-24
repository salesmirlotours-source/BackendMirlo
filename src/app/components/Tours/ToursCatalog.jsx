"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { fetchTours } from "@/app/services/services";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect fill='%23f0f0f0' width='400' height='300'/%3E%3Ctext fill='%23999' font-family='Arial' font-size='18' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3E🏞️ Sin imagen%3C/text%3E%3C/svg%3E";

export default function ToursCatalog({ filters }) {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTours() {
      try {
        const data = await fetchTours();
        const list = data?.tours || data || [];
        setTours(Array.isArray(list) ? list : []);
      } catch (error) {
        console.error("Error cargando tours:", error);
        setTours([]);
      } finally {
        setLoading(false);
      }
    }
    loadTours();
  }, []);

  const filteredTours = useMemo(() => {
    if (!filters) return tours;

    return tours.filter((tour) => {
      const nombre = tour.nombre || "";
      const matchesQuery = nombre.toLowerCase().includes((filters.query || "").toLowerCase());
      const matchesCountry = filters.country ? tour.pais === filters.country : true;
      const matchesCategory = filters.category ? tour.categoria === filters.category : true;
      const duracion = tour.duracion_dias || 0;
      const matchesDuration = filters.duration ? duracion >= parseInt(filters.duration) : true;
      const precio = tour.precio_pp || 0;
      const matchesPrice = filters.price ? precio <= parseInt(filters.price) : true;

      return matchesQuery && matchesCountry && matchesCategory && matchesDuration && matchesPrice;
    });
  }, [tours, filters]);

  const getImageUrl = (tour) => {
    const imageUrl = tour.foto_portada || tour.banner_url;
    if (!imageUrl) return FALLBACK_IMAGE;
    if (imageUrl.startsWith('http')) return imageUrl;
    return `${API_URL}${imageUrl}`;
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "60px 20px", color: "#888" }}>
        <div style={{ fontSize: "2rem", marginBottom: "10px" }}>⏳</div>
        Cargando tours...
      </div>
    );
  }

  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
      gap: "35px",
    }}>
      {filteredTours.length > 0 ? (
        filteredTours.map((tour) => (
          <div 
            key={tour.id || tour.slug} 
            style={{
              backgroundColor: "#fff",
              borderRadius: "16px",
              overflow: "hidden",
              boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
              border: "1px solid #eee",
              transition: "all 0.3s ease",
              display: "flex",
              flexDirection: "column",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = "translateY(-8px)";
              e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.1)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 4px 15px rgba(0,0,0,0.06)";
            }}
          >
            {/* Imagen */}
            <div style={{ position: "relative", height: "220px" }}>
              <img 
                src={getImageUrl(tour)} 
                alt={tour.nombre}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
                onError={(e) => {
                  if (e.target.src !== FALLBACK_IMAGE) {
                    e.target.src = FALLBACK_IMAGE;
                  }
                }}
              />
              {tour.pais && (
                <span style={{
                  position: "absolute",
                  top: "15px",
                  left: "15px",
                  backgroundColor: "rgba(255,255,255,0.95)",
                  padding: "6px 14px",
                  borderRadius: "25px",
                  fontSize: "0.8rem",
                  fontWeight: "700",
                  color: "#333",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}>
                  📍 {tour.pais}
                </span>
              )}
            </div>
            
            {/* Contenido */}
            <div style={{
              padding: "25px",
              textAlign: "center",
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}>
              <div>
                <h3 style={{
                  fontFamily: "Georgia, serif",
                  fontSize: "1.35rem",
                  margin: "0 0 12px 0",
                  color: "#1a1a1a",
                  fontWeight: "700",
                  lineHeight: "1.3",
                }}>
                  {tour.nombre}
                </h3>
                
                <div style={{
                  display: "flex",
                  justifyContent: "center",
                  gap: "15px",
                  fontSize: "0.9rem",
                  color: "#666",
                  marginBottom: "20px",
                  flexWrap: "wrap",
                }}>
                  <span>📅 {tour.duracion_dias} días</span>
                  {tour.nivel_actividad && (
                    <span style={{
                      backgroundColor: "#f5f5f5",
                      padding: "3px 12px",
                      borderRadius: "15px",
                      fontSize: "0.8rem",
                      fontWeight: "600",
                    }}>
                      {tour.nivel_actividad}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <div style={{
                  marginBottom: "20px",
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "center",
                  gap: "5px",
                }}>
                  <span style={{ color: "#888", fontSize: "0.9rem" }}>Desde</span>
                  <span style={{
                    fontSize: "2rem",
                    fontWeight: "800",
                    color: "#c59d5f",
                  }}>
                    ${tour.precio_pp || 0}
                  </span>
                  <span style={{ color: "#aaa", fontSize: "0.8rem", fontWeight: "600" }}>USD</span>
                </div>

                <Link 
                  href={`/content/tours/${tour.slug}`}
                  style={{
                    display: "block",
                    width: "100%",
                    backgroundColor: "#c59d5f",
                    color: "white",
                    textDecoration: "none",
                    padding: "14px 0",
                    borderRadius: "50px",
                    fontWeight: "700",
                    fontSize: "1rem",
                    transition: "all 0.3s ease",
                    boxShadow: "0 4px 15px rgba(197, 157, 95, 0.3)",
                  }}
                  onMouseOver={(e) => {
                    e.target.style.backgroundColor = "#b08a4a";
                    e.target.style.transform = "translateY(-2px)";
                  }}
                  onMouseOut={(e) => {
                    e.target.style.backgroundColor = "#c59d5f";
                    e.target.style.transform = "translateY(0)";
                  }}
                >
                  Ver detalles →
                </Link>
              </div>
            </div>
          </div>
        ))
      ) : (
        <div style={{
          gridColumn: "1 / -1",
          textAlign: "center",
          padding: "60px 20px",
          backgroundColor: "#f9f9f9",
          borderRadius: "16px",
          color: "#666",
        }}>
          <div style={{ fontSize: "3rem", marginBottom: "15px" }}>🔍</div>
          <p style={{ fontSize: "1.1rem", marginBottom: "10px" }}>No se encontraron tours con esos criterios.</p>
          <p style={{ fontSize: "0.9rem", color: "#999" }}>Intenta ajustar los filtros</p>
        </div>
      )}
    </div>
  );
}