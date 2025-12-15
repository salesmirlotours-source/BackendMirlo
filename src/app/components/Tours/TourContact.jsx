"use client";

import React, { useState } from 'react';
import styles from './TourContact.module.css';
import { createConsulta } from '@/app/services/services'; // Verifica que la ruta de importación sea correcta para tu proyecto

const TourContact = ({ slug }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    mensaje: ''
  });

  const [status, setStatus] = useState(null); // 'enviando', 'exito', 'error'

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('enviando');

    try {
      // Concatenamos nombre y apellido para enviarlo al backend
      const payload = {
        nombre: `${formData.nombre} ${formData.apellido}`.trim(),
        email: formData.email,
        telefono: formData.telefono,
        mensaje: formData.mensaje
      };

      await createConsulta(slug, payload);
      
      setStatus('exito');
      setFormData({ nombre: '', apellido: '', email: '', telefono: '', mensaje: '' });
      alert("¡Consulta enviada con éxito!");

    } catch (error) {
      console.error(error);
      setStatus('error');
      alert("Error al enviar. Por favor intenta nuevamente.");
    }
  };

  return (
    <section className={styles.sectionFullWidth}>
      
      {/* --- IZQUIERDA: LOGO VERTICAL --- */}
      <div className={styles.leftSide}>
        <img 
            src="/logoVertical.png" 
            alt="Mirlo Tours Logo" 
            className={styles.logoImage} 
        />
      </div>

      {/* --- DERECHA: FORMULARIO --- */}
      <div className={styles.rightSide}>
        <h2 className={styles.formTitle}>¿Necesitas más información?</h2>
        
        <form className={styles.form} onSubmit={handleSubmit}>
          
          <div className={styles.row}>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Nombre:</label>
              <input 
                type="text" name="nombre" required 
                className={styles.input} 
                value={formData.nombre} onChange={handleChange}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Apellido:</label>
              <input 
                type="text" name="apellido" required 
                className={styles.input}
                value={formData.apellido} onChange={handleChange}
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Correo electrónico:</label>
              <input 
                type="email" name="email" required 
                className={styles.input}
                value={formData.email} onChange={handleChange}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>Teléfono:</label>
              <input 
                type="tel" name="telefono" required 
                className={styles.input}
                value={formData.telefono} onChange={handleChange}
              />
            </div>
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label}>Mensaje:</label>
            <textarea 
                name="mensaje" required 
                className={styles.textarea}
                value={formData.mensaje} onChange={handleChange}
            ></textarea>
          </div>

          <button 
            type="submit" 
            className={styles.submitButton}
            disabled={status === 'enviando'}
          >
            {status === 'enviando' ? 'Enviando...' : 'Enviar consulta'}
          </button>

        </form>
      </div>

    </section>
  );
};

export default TourContact;