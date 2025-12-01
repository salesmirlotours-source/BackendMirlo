"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./RegisterPage.module.css";

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    let isValid = true;
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.name.trim()) {
      errors.name = "El nombre es obligatorio.";
      isValid = false;
    }

    if (!formData.email) {
      errors.email = "El email es obligatorio.";
      isValid = false;
    } else if (!emailRegex.test(formData.email)) {
      errors.email = "Formato inválido.";
      isValid = false;
    }

    if (!formData.password || formData.password.length < 6) {
      errors.password = "Mínimo 6 caracteres.";
      isValid = false;
    }

    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = "Las contraseñas no coinciden.";
      isValid = false;
    }

    setFieldErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGlobalError("");

    if (!validateForm()) return;

    setLoading(true);

    try {
      // Llamamos a NUESTRA API de Next.js
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name, // Aquí enviamos 'name'
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Error al registrarse");
      }

      // Registro exitoso -> Login
      router.push("/content/login?registered=true");

    } catch (error) {
      setGlobalError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Crear Cuenta</h1>
        <p className={styles.subtitle}>Únete a nosotros</p>

        {globalError && (
          <div className={styles.globalError}>⚠️ {globalError}</div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className={styles.formGroup}>
            <label className={styles.label}>Nombre completo</label>
            <input
              name="name"
              type="text"
              placeholder="Juan Pérez"
              className={`${styles.input} ${fieldErrors.name ? styles.inputError : ""}`}
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
            />
            {fieldErrors.name && <span className={styles.errorText}>{fieldErrors.name}</span>}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Correo Electrónico</label>
            <input
              name="email"
              type="email"
              placeholder="ejemplo@correo.com"
              className={`${styles.input} ${fieldErrors.email ? styles.inputError : ""}`}
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
            />
            {fieldErrors.email && <span className={styles.errorText}>{fieldErrors.email}</span>}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Contraseña</label>
            <input
              name="password"
              type="password"
              placeholder="******"
              className={`${styles.input} ${fieldErrors.password ? styles.inputError : ""}`}
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
            />
            {fieldErrors.password && <span className={styles.errorText}>{fieldErrors.password}</span>}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Confirmar Contraseña</label>
            <input
              name="confirmPassword"
              type="password"
              placeholder="******"
              className={`${styles.input} ${fieldErrors.confirmPassword ? styles.inputError : ""}`}
              value={formData.confirmPassword}
              onChange={handleChange}
              disabled={loading}
            />
            {fieldErrors.confirmPassword && <span className={styles.errorText}>{fieldErrors.confirmPassword}</span>}
          </div>

          <button type="submit" disabled={loading} className={styles.button}>
            {loading ? "Cargando..." : "Registrarse"}
          </button>

          <div className={styles.footer}>
            ¿Ya tienes cuenta?
            <Link href="/content/login" className={styles.link}>Inicia sesión</Link>
          </div>
        </form>
      </div>
    </div>
  );
}