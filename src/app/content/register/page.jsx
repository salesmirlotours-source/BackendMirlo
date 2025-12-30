"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Swal from "sweetalert2";
import styles from "./RegisterPage.module.css";
import { useTheme } from "@/app/providers";

export default function RegisterPage() {
  const router = useRouter();
  const { theme } = useTheme();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
      errors.name = "El nombre es obligatorio";
      isValid = false;
    } else if (formData.name.trim().length < 3) {
      errors.name = "Mínimo 3 caracteres";
      isValid = false;
    }

    if (!formData.email) {
      errors.email = "El correo es obligatorio";
      isValid = false;
    } else if (!emailRegex.test(formData.email)) {
      errors.email = "Formato de correo inválido";
      isValid = false;
    }

    if (!formData.password) {
      errors.password = "La contraseña es obligatoria";
      isValid = false;
    } else if (formData.password.length < 6) {
      errors.password = "Mínimo 6 caracteres";
      isValid = false;
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = "Confirma tu contraseña";
      isValid = false;
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = "Las contraseñas no coinciden";
      isValid = false;
    }

    setFieldErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Error al registrarse");
      }

      // Registro exitoso
      await Swal.fire({
        icon: "success",
        title: "¡Registro exitoso!",
        text: "Tu cuenta ha sido creada correctamente",
        confirmButtonColor: "#C1A919",
        confirmButtonText: "Ir a iniciar sesión",
      });

      router.push("/content/login?registered=true");

    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error en el registro",
        text: error.message || "No se pudo completar el registro",
        confirmButtonColor: "#C1A919",
        confirmButtonText: "Intentar de nuevo",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.leftSection}>
          <h1 className={styles.title}>Crear Cuenta</h1>
          
          <form onSubmit={handleSubmit} noValidate>
            <div className={styles.formGroup}>
              <label htmlFor="name" className={styles.label}>
                Nombre completo:
              </label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Juan Pérez"
                className={`${styles.input} ${fieldErrors.name ? styles.inputError : ""}`}
                value={formData.name}
                onChange={handleChange}
                disabled={loading}
                autoComplete="name"
              />
              {fieldErrors.name && (
                <span className={styles.errorText}>{fieldErrors.name}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="email" className={styles.label}>
                Correo:
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="ejemplo@correo.com"
                className={`${styles.input} ${fieldErrors.email ? styles.inputError : ""}`}
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
                autoComplete="email"
              />
              {fieldErrors.email && (
                <span className={styles.errorText}>{fieldErrors.email}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password" className={styles.label}>
                Contraseña:
              </label>
              <div className={styles.passwordWrapper}>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Mínimo 6 caracteres"
                  className={`${styles.input} ${fieldErrors.password ? styles.inputError : ""}`}
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className={styles.togglePassword}
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
              {fieldErrors.password && (
                <span className={styles.errorText}>{fieldErrors.password}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="confirmPassword" className={styles.label}>
                Confirmar contraseña:
              </label>
              <div className={styles.passwordWrapper}>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Repite tu contraseña"
                  className={`${styles.input} ${fieldErrors.confirmPassword ? styles.inputError : ""}`}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  disabled={loading}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className={styles.togglePassword}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  tabIndex={-1}
                >
                  {showConfirmPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <span className={styles.errorText}>{fieldErrors.confirmPassword}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className={styles.button}
            >
              {loading ? (
                <span className={styles.loadingBtn}>
                  <span className={styles.btnSpinner}></span>
                  Creando cuenta...
                </span>
              ) : (
                "Registrarse"
              )}
            </button>

            <div className={styles.footer}>
              ¿Ya tienes cuenta?{" "}
              <Link href="/content/login" className={styles.link}>
                Inicia sesión
              </Link>
            </div>
          </form>
        </div>

        <div className={styles.rightSection}>
          <img
            src={theme === "dark" ? "/mirloNegro.png" : "/logoVertical.png"}
            alt="MIRLO TOURS"
            className={styles.logo}
          />
        </div>
      </div>
    </div>
  );
}