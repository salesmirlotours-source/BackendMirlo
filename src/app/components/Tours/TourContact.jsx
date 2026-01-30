"use client";

import React, { useState } from 'react';
import styles from './TourContact.module.css';
import { createConsulta } from '@/app/services/services';
import Swal from 'sweetalert2';
import { useTheme } from "@/app/providers";

const TourContact = ({ slug, tourNombre }) => {
  const { theme } = useTheme();
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    mensaje: ''
  });

  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // 'enviando', 'exito', 'error'

  // Validaciones
  const validateField = (name, value) => {
    let error = '';
    
    switch (name) {
      case 'nombre':
        if (!value.trim()) {
          error = 'El nombre es obligatorio';
        } else if (value.trim().length < 2) {
          error = 'Mínimo 2 caracteres';
        } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(value)) {
          error = 'Solo letras permitidas';
        }
        break;
        
      case 'apellido':
        if (!value.trim()) {
          error = 'El apellido es obligatorio';
        } else if (value.trim().length < 2) {
          error = 'Mínimo 2 caracteres';
        } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(value)) {
          error = 'Solo letras permitidas';
        }
        break;
        
      case 'email':
        if (!value.trim()) {
          error = 'El email es obligatorio';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          error = 'Ingresa un email válido';
        }
        break;
        
      case 'telefono':
        if (!value.trim()) {
          error = 'El teléfono es obligatorio';
        } else if (!/^[\d\s\+\-\(\)]{7,20}$/.test(value)) {
          error = 'Ingresa un teléfono válido';
        }
        break;
        
      case 'mensaje':
        if (!value.trim()) {
          error = 'El mensaje es obligatorio';
        } else if (value.trim().length < 10) {
          error = 'Mínimo 10 caracteres';
        } else if (value.trim().length > 1000) {
          error = 'Máximo 1000 caracteres';
        }
        break;
        
      default:
        break;
    }
    
    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Limpiar error al escribir
    if (errors[name]) {
      const error = validateField(name, value);
      setErrors({ ...errors, [name]: error });
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    setErrors({ ...errors, [name]: error });
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar todo el formulario
    if (!validateForm()) {
      Swal.fire({
        icon: 'warning',
        title: 'Formulario incompleto',
        text: 'Por favor corrige los errores antes de enviar',
        confirmButtonColor: '#C1A919'
      });
      return;
    }

    setStatus('enviando');

    try {
      const payload = {
        nombre: `${formData.nombre} ${formData.apellido}`.trim(),
        email: formData.email,
        telefono: formData.telefono,
        mensaje: formData.mensaje,
        tour_slug: slug,
        tour_nombre: tourNombre || slug
      };

      await createConsulta(slug, payload);
      
      setStatus('exito');
      setFormData({ nombre: '', apellido: '', email: '', telefono: '', mensaje: '' });
      setErrors({});
      
      Swal.fire({
        icon: 'success',
        title: '¡Mensaje enviado!',
        html: `
          <p>Gracias por contactarnos.</p>
          <p style="color: #666; font-size: 0.9rem;">Te responderemos a <strong>${payload.email}</strong> lo antes posible.</p>
        `,
        confirmButtonColor: '#C1A919',
        confirmButtonText: '¡Genial!'
      });

    } catch (error) {
      console.error(error);
      setStatus('error');
      
      Swal.fire({
        icon: 'error',
        title: 'Error al enviar',
        text: error.message || 'Por favor intenta nuevamente o contáctanos por WhatsApp.',
        confirmButtonColor: '#C1A919',
        showCancelButton: true,
        cancelButtonText: 'Cerrar',
        confirmButtonText: '📱 WhatsApp',
      }).then((result) => {
        if (result.isConfirmed) {
          window.open('https://wa.me/593985676029?text=Hola! Tuve problemas con el formulario de contacto.', '_blank');
        }
      });
    }
  };

  // Estilo para inputs con error
  const getInputClass = (fieldName) => {
    let classes = styles.input;
    if (errors[fieldName]) {
      classes += ' ' + styles.inputError;
    }
    return classes;
  };

  return (
    <section className={styles.sectionFullWidth}>
      
      {/* --- IZQUIERDA: LOGO VERTICAL --- */}
      <div className={styles.leftSide}>
        <img
          src={theme === "dark" ? "/mirloNegro.png" : "/logoVertical.png"}
          alt="Mirlo Tours Logo"
          className={styles.logoImage}
        />
        
        {/* Info de contacto adicional */}
        <div className={styles.contactInfo}>
          <p>📧 Salesmirlotours@gmail.com</p>
          <p>📱 +593 98 567 6029</p>
          <p>📍 Quito, Ecuador</p>
        </div>
      </div>

      {/* --- DERECHA: FORMULARIO --- */}
      <div className={styles.rightSide}>
        <h2 className={styles.formTitle}>¿Necesitas más información?</h2>
        <p className={styles.formSubtitle}>
          Completa el formulario y te responderemos en menos de 24 horas
        </p>
        
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          
          <div className={styles.row}>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>
                Nombre: <span className={styles.required}>*</span>
              </label>
              <input 
                type="text" 
                name="nombre" 
                className={getInputClass('nombre')} 
                value={formData.nombre} 
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Tu nombre"
                disabled={status === 'enviando'}
              />
              {errors.nombre && <span className={styles.errorText}>{errors.nombre}</span>}
            </div>
            
            <div className={styles.fieldGroup}>
              <label className={styles.label}>
                Apellido: <span className={styles.required}>*</span>
              </label>
              <input 
                type="text" 
                name="apellido" 
                className={getInputClass('apellido')}
                value={formData.apellido} 
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Tu apellido"
                disabled={status === 'enviando'}
              />
              {errors.apellido && <span className={styles.errorText}>{errors.apellido}</span>}
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.fieldGroup}>
              <label className={styles.label}>
                Correo electrónico: <span className={styles.required}>*</span>
              </label>
              <input 
                type="email" 
                name="email" 
                className={getInputClass('email')}
                value={formData.email} 
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="correo@ejemplo.com"
                disabled={status === 'enviando'}
              />
              {errors.email && <span className={styles.errorText}>{errors.email}</span>}
            </div>
            
            <div className={styles.fieldGroup}>
              <label className={styles.label}>
                Teléfono: <span className={styles.required}>*</span>
              </label>
              <input 
                type="tel" 
                name="telefono" 
                className={getInputClass('telefono')}
                value={formData.telefono} 
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="+593 99 999 9999"
                disabled={status === 'enviando'}
              />
              {errors.telefono && <span className={styles.errorText}>{errors.telefono}</span>}
            </div>
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label}>
              Mensaje: <span className={styles.required}>*</span>
            </label>
            <textarea 
              name="mensaje" 
              className={errors.mensaje ? `${styles.textarea} ${styles.inputError}` : styles.textarea}
              value={formData.mensaje} 
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Cuéntanos en qué podemos ayudarte..."
              rows={5}
              disabled={status === 'enviando'}
            />
            <div className={styles.charCount}>
              {formData.mensaje.length}/1000 caracteres
            </div>
            {errors.mensaje && <span className={styles.errorText}>{errors.mensaje}</span>}
          </div>

          <button 
            type="submit" 
            className={styles.submitButton}
            disabled={status === 'enviando'}
          >
            {status === 'enviando' ? (
              <>
                <span className={styles.spinner}></span>
                Enviando...
              </>
            ) : (
              <>
                ✉️ Enviar consulta
              </>
            )}
          </button>

          <p className={styles.privacyNote}>
            🔒 Tus datos están seguros. No compartimos tu información con terceros.
          </p>

        </form>
      </div>

    </section>
  );
};

export default TourContact;