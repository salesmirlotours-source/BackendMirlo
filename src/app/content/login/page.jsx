"use client";

import { useState, useEffect, Suspense } from "react";
import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Swal from "sweetalert2";
import styles from "./LoginPage.module.css";
import { useTheme } from "@/app/providers";
import WelcomeAnimation from "@/app/components/Home/WelcomeAnimation";

// Componente interno que usa useSearchParams
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const { theme } = useTheme();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  // Estado para la animación de bienvenida
  const [showWelcome, setShowWelcome] = useState(false);
  const [welcomeName, setWelcomeName] = useState("");
  const [pendingRedirect, setPendingRedirect] = useState(null);

  // Obtener URL de redirección (si viene de una página protegida)
  const callbackUrl = searchParams.get("callbackUrl") || searchParams.get("redirect");

  // Si ya está autenticado, redirigir (solo si no estamos mostrando la animación)
  useEffect(() => {
    if (status === "authenticated" && session && !showWelcome) {
      // Si la animación ya pasó o es un refresh, redirigir normalmente
      const hasSeenWelcome = sessionStorage.getItem('mirlo-welcome-seen');

      if (hasSeenWelcome) {
        if (callbackUrl && callbackUrl.startsWith("/admin")) {
          const userRol = session.user?.rol;
          if (userRol === "admin" || userRol === "super_admin") {
            router.replace(callbackUrl);
            return;
          }
        }

        if (callbackUrl && !callbackUrl.startsWith("/admin")) {
          router.replace(callbackUrl);
          return;
        }

        router.replace("/content/Home");
      }
    }
  }, [status, session, router, callbackUrl, showWelcome]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    let isValid = true;
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.email) {
      errors.email = "El correo es obligatorio";
      isValid = false;
    } else if (!emailRegex.test(formData.email)) {
      errors.email = "Ingresa un formato de correo válido";
      isValid = false;
    }

    if (!formData.password) {
      errors.password = "La contraseña es obligatoria";
      isValid = false;
    } else if (formData.password.length < 4) {
      errors.password = "Mínimo 4 caracteres";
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
      const res = await signIn("credentials", {
        redirect: false,
        email: formData.email,
        password: formData.password,
      });

      setLoading(false);

      if (!res || res.error) {
        Swal.fire({
          icon: "error",
          title: "Error de acceso",
          text: res?.error === "CredentialsSignin"
            ? "Credenciales incorrectas. Verifica tus datos."
            : "Ocurrió un error inesperado.",
          confirmButtonColor: "#C1A919",
          confirmButtonText: "Intentar de nuevo",
        });
        return;
      }

      // Login exitoso - Determinar la URL de redirección
      let redirectUrl = "/content/Home";

      if (callbackUrl && !callbackUrl.startsWith("/admin")) {
        redirectUrl = callbackUrl;
      }

      // Guardar la redirección pendiente
      setPendingRedirect(redirectUrl);

      // Extraer nombre del email (antes del @) como fallback
      const emailName = formData.email.split("@")[0];
      const displayName = emailName.charAt(0).toUpperCase() + emailName.slice(1);

      setWelcomeName(displayName);
      setShowWelcome(true);

    } catch (error) {
      setLoading(false);
      Swal.fire({
        icon: "error",
        title: "Error de conexión",
        text: "No se pudo conectar con el servidor. Intenta más tarde.",
        confirmButtonColor: "#C1A919",
      });
    }
  };

  // Callback cuando termina la animación de bienvenida
  const handleWelcomeComplete = () => {
    sessionStorage.setItem('mirlo-welcome-seen', 'true');
    setShowWelcome(false);

    // Redirigir después de la animación
    if (pendingRedirect) {
      router.push(pendingRedirect);
    } else {
      router.push("/content/Home");
    }
  };

  // Mostrar animación de bienvenida
  if (showWelcome) {
    return <WelcomeAnimation userName={welcomeName} onComplete={handleWelcomeComplete} />;
  }

  if (status === "loading") {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
      </div>
    );
  }

  if (status === "authenticated") {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p style={{ marginTop: "20px", color: "#666" }}>Redirigiendo...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.leftSection}>
          <h1 className={styles.title}>Iniciar Sesión</h1>

          <form onSubmit={handleSubmit} noValidate>
            <div className={styles.formGroup}>
              <label htmlFor="email" className={styles.label}>
                Correo:
              </label>
              <input
                id="email"
                name="email"
                type="email"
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
                  className={`${styles.input} ${fieldErrors.password ? styles.inputError : ""}`}
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                  autoComplete="current-password"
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

       

            <button
              type="submit"
              disabled={loading}
              className={styles.button}
            >
              {loading ? (
                <span className={styles.loadingBtn}>
                  <span className={styles.btnSpinner}></span>
                  Iniciando...
                </span>
              ) : (
                "Iniciar sesión"
              )}
            </button>

            <div className={styles.footer}>
              ¿Aún no tienes cuenta?{" "}
              <Link href="/content/register" className={styles.link}>
                Regístrate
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

// Componente principal envuelto en Suspense
export default function LoginPage() {
  return (
    <Suspense fallback={
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh"
      }}>
        <div>Cargando...</div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
