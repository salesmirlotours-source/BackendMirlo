"use client";

import { useEffect, useState, useRef } from "react";
import styles from "./TourMap.module.css";
import { fetchTourUbicaciones } from "@/app/services/services";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Colores para los tipos de ubicación
const tipoColores = {
  origen: "#22c55e",
  destino: "#3b82f6",
  parada: "#f59e0b",
  punto_interes: "#8b5cf6"
};

const tipoLabels = {
  origen: "Punto de partida",
  destino: "Destino",
  parada: "Parada",
  punto_interes: "Punto de interés"
};

export default function TourMap({ slug }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUbicacion, setSelectedUbicacion] = useState(null);
  const [mapReady, setMapReady] = useState(false);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);

  // Cargar ubicaciones
  useEffect(() => {
    const loadUbicaciones = async () => {
      try {
        setLoading(true);
        const response = await fetchTourUbicaciones(slug);
        setData(response);
      } catch (err) {
        console.error("Error cargando ubicaciones:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      loadUbicaciones();
    }
  }, [slug]);

  // Inicializar mapa cuando los datos estén listos
  useEffect(() => {
    if (!data || !data.ubicaciones || data.ubicaciones.length === 0) return;
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return; // Ya inicializado

    // Importar Leaflet dinámicamente
    const initMap = async () => {
      const L = (await import("leaflet")).default;

      // Fix iconos de Leaflet
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
      });

      const centro = data.centro || { lat: -1.8312, lng: -78.1834 };
      const zoom = data.zoom_sugerido || 7;

      // Crear mapa
      const map = L.map(mapContainerRef.current, {
        scrollWheelZoom: false
      }).setView([centro.lat, centro.lng], zoom);

      mapInstanceRef.current = map;

      // Capa base
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(map);

      // Ordenar ubicaciones
      const ubicacionesOrdenadas = [...data.ubicaciones]
        .filter(u => u.latitud && u.longitud)
        .sort((a, b) => a.orden - b.orden);

      // Línea de ruta
      if (ubicacionesOrdenadas.length > 1) {
        const rutaCoordenadas = ubicacionesOrdenadas.map(u => [u.latitud, u.longitud]);
        L.polyline(rutaCoordenadas, {
          color: "#C1A919",
          weight: 3,
          opacity: 0.8,
          dashArray: "10, 10"
        }).addTo(map);
      }

      // Marcadores
      ubicacionesOrdenadas.forEach((ubicacion) => {
        const color = tipoColores[ubicacion.tipo_ubicacion] || tipoColores.destino;

        // Icono personalizado
        const customIcon = L.divIcon({
          className: styles.customMarker,
          html: `
            <div style="
              width: 30px;
              height: 30px;
              background-color: ${color};
              border-radius: 50% 50% 50% 0;
              transform: rotate(-45deg);
              display: flex;
              align-items: center;
              justify-content: center;
              box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            ">
              <span style="
                transform: rotate(45deg);
                color: white;
                font-weight: bold;
                font-size: 12px;
              ">${ubicacion.orden}</span>
            </div>
          `,
          iconSize: [30, 42],
          iconAnchor: [15, 42],
          popupAnchor: [0, -42],
        });

        const marker = L.marker([ubicacion.latitud, ubicacion.longitud], { icon: customIcon })
          .addTo(map);

        // Popup
        const popupContent = `
          <div style="max-width: 250px;">
            <h4 style="margin: 0 0 8px; font-size: 14px; font-weight: 700; color: #1a1a1a;">
              ${ubicacion.orden}. ${ubicacion.nombre}
            </h4>
            ${ubicacion.provincia ? `
              <p style="margin: 4px 0; font-size: 12px; color: #666;">
                📍 ${ubicacion.provincia}, ${ubicacion.pais || 'Ecuador'}
              </p>
            ` : ''}
            ${ubicacion.dia_inicio ? `
              <p style="margin: 4px 0; font-size: 12px; color: #666;">
                📅 Día ${ubicacion.dia_inicio}${ubicacion.dia_fin && ubicacion.dia_fin !== ubicacion.dia_inicio ? ` - ${ubicacion.dia_fin}` : ''}
              </p>
            ` : ''}
            <span style="
              display: inline-block;
              font-size: 11px;
              color: white;
              background-color: ${color};
              padding: 2px 8px;
              border-radius: 4px;
              margin: 6px 0;
            ">${tipoLabels[ubicacion.tipo_ubicacion] || 'Destino'}</span>
            ${ubicacion.descripcion ? `
              <p style="margin: 8px 0 0; font-size: 12px; color: #444; line-height: 1.4;">
                ${ubicacion.descripcion}
              </p>
            ` : ''}
            ${ubicacion.imagen_url ? `
              <img
                src="${ubicacion.imagen_url.startsWith('http') ? ubicacion.imagen_url : API_URL + ubicacion.imagen_url}"
                alt="${ubicacion.nombre}"
                style="width: 100%; border-radius: 6px; margin-top: 8px;"
              />
            ` : ''}
          </div>
        `;

        marker.bindPopup(popupContent);
        markersRef.current.push(marker);
      });

      setMapReady(true);
    };

    initMap();

    // Cleanup
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      markersRef.current = [];
    };
  }, [data]);

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Cargando mapa...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <p>No se pudo cargar el mapa</p>
      </div>
    );
  }

  if (!data || !data.ubicaciones || data.ubicaciones.length === 0) {
    return null;
  }

  return (
    <section className={styles.mapSection}>
      <div className={styles.sectionHeader}>
        <span className={styles.sectionIcon}>🗺️</span>
        <h2 className={styles.sectionTitle}>Ruta del Tour</h2>
      </div>

      <div className={styles.mapWrapper}>
        {/* Lista de ubicaciones */}
        <div className={styles.ubicacionesList}>
          <h3 className={styles.listTitle}>Itinerario de viaje</h3>
          {data.ubicaciones
            .sort((a, b) => a.orden - b.orden)
            .map((ubicacion) => (
              <div
                key={ubicacion.id}
                className={`${styles.ubicacionItem} ${
                  selectedUbicacion?.id === ubicacion.id ? styles.active : ""
                }`}
                onClick={() => {
                  setSelectedUbicacion(ubicacion);
                  // Centrar mapa en ubicación
                  if (mapInstanceRef.current && ubicacion.latitud && ubicacion.longitud) {
                    mapInstanceRef.current.setView([ubicacion.latitud, ubicacion.longitud], 10);
                    // Abrir popup del marcador
                    const markerIndex = data.ubicaciones
                      .filter(u => u.latitud && u.longitud)
                      .sort((a, b) => a.orden - b.orden)
                      .findIndex(u => u.id === ubicacion.id);
                    if (markersRef.current[markerIndex]) {
                      markersRef.current[markerIndex].openPopup();
                    }
                  }
                }}
              >
                <div
                  className={styles.ubicacionOrden}
                  style={{
                    backgroundColor: tipoColores[ubicacion.tipo_ubicacion] || tipoColores.destino,
                  }}
                >
                  {ubicacion.orden}
                </div>
                <div className={styles.ubicacionInfo}>
                  <h4 className={styles.ubicacionNombre}>{ubicacion.nombre}</h4>
                  {ubicacion.provincia && (
                    <p className={styles.ubicacionProvincia}>
                      {ubicacion.provincia}, {ubicacion.pais || 'Ecuador'}
                    </p>
                  )}
                  {ubicacion.dia_inicio && (
                    <span className={styles.ubicacionDia}>
                      Día {ubicacion.dia_inicio}
                      {ubicacion.dia_fin && ubicacion.dia_fin !== ubicacion.dia_inicio
                        ? ` - ${ubicacion.dia_fin}`
                        : ""}
                    </span>
                  )}
                </div>
              </div>
            ))}

          {/* Leyenda */}
          <div className={styles.legend}>
            <h4 className={styles.legendTitle}>Leyenda</h4>
            {Object.entries(tipoColores).map(([tipo, color]) => (
              <div key={tipo} className={styles.legendItem}>
                <span
                  className={styles.legendDot}
                  style={{ backgroundColor: color }}
                ></span>
                <span className={styles.legendLabel}>{tipoLabels[tipo]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Contenedor del mapa */}
        <div className={styles.mapContainer}>
          <div ref={mapContainerRef} style={{ height: "100%", width: "100%" }}></div>
        </div>
      </div>
    </section>
  );
}
