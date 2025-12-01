"use client";

import { useState, useEffect } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./LoginPage.module.css"; // Importamos los estilos

export default function LoginPage() {
  const router = useRouter();
  const { status } = useSession();

  // Estados del formulario
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // Estados de UI
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({
    email: "",
    password: "",
  });

  // Redireccionar si ya está autenticado
  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/");
    }
  }, [status, router]);

  // Manejar cambios en los inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Limpiar errores específicos al escribir
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    // Limpiar error global al intentar de nuevo
    if (globalError) setGlobalError("");

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Validaciones del Frontend
  const validateForm = () => {
    let isValid = true;
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.email) {
      errors.email = "El email es obligatorio.";
      isValid = false;
    } else if (!emailRegex.test(formData.email)) {
      errors.email = "Ingresa un formato de email válido.";
      isValid = false;
    }

    if (!formData.password) {
      errors.password = "La contraseña es obligatoria.";
      isValid = false;
    } else if (formData.password.length < 4) {
      errors.password = "La contraseña debe tener al menos 4 caracteres.";
      isValid = false;
    }

    setFieldErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGlobalError("");
    
    // 1. Validar antes de enviar
    if (!validateForm()) return;

    setLoading(true);

    // 2. Intentar login
    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: formData.email,
        password: formData.password,
      });

      setLoading(false);

      if (!res || res.error) {
        if (res?.error === "CredentialsSignin") {
          setGlobalError("Credenciales incorrectas. Verifica tus datos.");
        } else {
          setGlobalError(res?.error || "Ocurrió un error inesperado.");
        }
        return;
      }

      // 3. Éxito
      router.replace("/");
      router.refresh(); // Asegura que la UI se actualice con la sesión
      
    } catch (error) {
      setLoading(false);
      setGlobalError("Error de conexión. Intenta más tarde.");
    }
  };

  if (status === "loading") {
    // Opcional: Un pequeño spinner o pantalla de carga limpia
    return <div className={styles.container}>Cargando...</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>¡Hola de nuevo!</h1>
        <p className={styles.subtitle}>Ingresa tus credenciales para continuar</p>

        {globalError && (
          <div className={styles.globalError}>
            ⚠️ {globalError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Input Email */}
          <div className={styles.formGroup}>
            <label htmlFor="email" className={styles.label}>
              Correo Electrónico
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

          {/* Input Password */}
          <div className={styles.formGroup}>
            <label htmlFor="password" className={styles.label}>
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              className={`${styles.input} ${fieldErrors.password ? styles.inputError : ""}`}
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
              autoComplete="current-password"
            />
            {fieldErrors.password && (
              <span className={styles.errorText}>{fieldErrors.password}</span>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className={styles.button}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                Ingresando...
              </span>
            ) : (
              "Iniciar Sesión"
            )}
          </button>

          <div className={styles.footer}>
            ¿No tienes cuenta?
            <Link href="/content/register" className={styles.link}>
              Regístrate aquí
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}