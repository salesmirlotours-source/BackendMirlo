"use client";

import React from 'react';
import styles from './TourPolicies.module.css';

const TourPolicies = ({ secciones }) => {
  // 1. Si no hay secciones, no hacemos nada
  if (!secciones) return null;

  // 2. FILTRO: Solo queremos las secciones de políticas
  // Buscamos tipos como "politicas_cancelacion", "politicas_generales", etc.
  const politicas = secciones.filter(seccion => 
    seccion.tipo && seccion.tipo.includes('politicas')
  );

  // 3. Si después de filtrar no queda nada, nos ocultamos
  if (politicas.length === 0) return null;

  return (
    <section className={styles.container}>
      <h2 className={styles.title}>Políticas y cancelación</h2>

      <div className={styles.contentWrapper}>
        
        {/* TEXTOS (Izquierda) */}
        <div className={styles.textColumn}>
          {politicas.map((pol) => (
            <div key={pol.id} className={styles.policyItem}>
              <h3 className={styles.policyTitle}>
                {pol.titulo}
              </h3>
              <div className={styles.policyContent}>
                {pol.contenido}
              </div>
            </div>
          ))}
          
          {/* Nota estática pequeña si quieres agregarla siempre */}
          <p style={{ fontSize: '0.85rem', color: '#666', marginTop: '20px', fontStyle: 'italic' }}>
            * Al realizar una reserva, el viajero acepta los términos detallados anteriormente.
          </p>
        </div>

        {/* IMAGEN (Derecha) */}
        <div className={styles.imageColumn}>
          {/* Usamos una foto de viajeros con maletas similar a tu referencia */}
          <img 
            src="https://images.unsplash.com/photo-1504609773096-104ff2c73ba4?auto=format&fit=crop&w=600&q=80" 
            alt="Viajeros con maletas" 
            className={styles.policyImage} 
          />
        </div>

      </div>
    </section>
  );
};

export default TourPolicies;