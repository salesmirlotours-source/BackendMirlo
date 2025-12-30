"use client";
import React from "react";
import styles from "./TourOverview.module.css";

// Iconos SVG mejorados
const IconLocation = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

const IconCalendar = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </svg>
);

const IconUsers = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
    <circle cx="9" cy="7" r="4"></circle>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
  </svg>
);

const IconClock = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12 6 12 12 16 14"></polyline>
  </svg>
);

const IconActivity = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
  </svg>
);

const IconArrowRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"></line>
    <polyline points="12 5 19 12 12 19"></polyline>
  </svg>
);

export default function TourOverview({ tour }) {
  if (!tour) return null;

  const rutaLista = tour.ruta_resumida
    ? tour.ruta_resumida.split(/[-–]/).filter(t => t.trim().length > 0)
    : [];
  const proximasFechas = tour.fechas ? tour.fechas.filter(f => f.estado === "abierta").slice(0, 3) : [];
  const cupos = tour.fechas && tour.fechas.length > 0 ? tour.fechas[0].cupos_totales : 10;

  const formatFecha = (fechaStr) => {
    if (!fechaStr) return "";
    const fecha = new Date(fechaStr);
    return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  };

  return (
    <section className={styles.section}>
      {/* Badge decorativo */}
      <div className={styles.badge}>
        <span className={styles.badgeIcon}>✨</span>
        Experiencia única
      </div>

      {/* Título principal */}
      <h2 className={styles.mainTitle}>Sobre este tour</h2>

      {/* Descripción destacada */}
      <div className={styles.descriptionCard}>
        <div
          className={styles.description}
          dangerouslySetInnerHTML={{
            __html: tour.descripcion_larga || tour.descripcion_corta || ""
          }}
        />
      </div>

      {/* Stats rápidos */}
      <div className={styles.statsGrid}>
        <div className={styles.statItem}>
          <div className={styles.statIcon}>
            <IconClock />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statValue}>{tour.duracion_dias || 5} días</span>
            <span className={styles.statLabel}>Duración</span>
          </div>
        </div>

        <div className={styles.statItem}>
          <div className={styles.statIcon}>
            <IconUsers />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statValue}>{cupos} max</span>
            <span className={styles.statLabel}>Por grupo</span>
          </div>
        </div>

        <div className={styles.statItem}>
          <div className={styles.statIcon}>
            <IconActivity />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statValue}>{tour.nivel_actividad || "Moderado"}</span>
            <span className={styles.statLabel}>Nivel</span>
          </div>
        </div>

        <div className={styles.statItem}>
          <div className={styles.statIcon}>
            <IconLocation />
          </div>
          <div className={styles.statContent}>
            <span className={styles.statValue}>{tour.pais || "Ecuador"}</span>
            <span className={styles.statLabel}>Destino</span>
          </div>
        </div>
      </div>

      {/* Sección de ruta y fechas */}
      <div className={styles.infoGrid}>
        {/* Ruta del viaje */}
        <div className={styles.infoCard}>
          <div className={styles.infoCardHeader}>
            <IconLocation />
            <h3>Ruta del viaje</h3>
          </div>
          <div className={styles.rutaTimeline}>
            {rutaLista.length > 0 ? (
              rutaLista.map((item, i) => (
                <div key={i} className={styles.rutaItem}>
                  <div className={styles.rutaDot}></div>
                  <span className={styles.rutaText}>{item.trim()}</span>
                  {i < rutaLista.length - 1 && <div className={styles.rutaLine}></div>}
                </div>
              ))
            ) : (
              <p className={styles.rutaSimple}>{tour.ruta_resumida || "Ruta por definir"}</p>
            )}
          </div>
        </div>

        {/* Próximas fechas */}
        <div className={styles.infoCard}>
          <div className={styles.infoCardHeader}>
            <IconCalendar />
            <h3>Próximas salidas</h3>
          </div>
          <div className={styles.fechasList}>
            {proximasFechas.length > 0 ? (
              proximasFechas.map(f => (
                <div key={f.id} className={styles.fechaItem}>
                  <div className={styles.fechaDate}>
                    <span className={styles.fechaDay}>{new Date(f.fecha_inicio).getDate()}</span>
                    <span className={styles.fechaMonth}>
                      {new Date(f.fecha_inicio).toLocaleDateString('es-ES', { month: 'short' })}
                    </span>
                  </div>
                  <div className={styles.fechaDetails}>
                    <span className={styles.fechaRange}>
                      {formatFecha(f.fecha_inicio)} <IconArrowRight /> {formatFecha(f.fecha_fin)}
                    </span>
                    <span className={styles.fechaCupos}>
                      {f.cupos_totales - (f.cupos_ocupados || 0)} cupos disponibles
                    </span>
                  </div>
                  <div className={styles.fechaStatus}>Disponible</div>
                </div>
              ))
            ) : (
              <p className={styles.noFechas}>Próximamente nuevas fechas</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
