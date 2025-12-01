"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import styles from "./HomePage.module.css";

export default function HomePage() {
  const { data: session, status } = useSession();

  // 1. Estado de Carga
  if (status === "loading") {
    return (
      <div className={styles.container}>
        <div className={styles.loader}></div>
        <p style={{ color: "#666", marginTop: "1rem" }}>Cargando sesión...</p>
      </div>
    );
  }

  // 2. Estado No Autenticado (Landing Page)
  if (status === "unauthenticated") {
    return (
      <div className={styles.container}>
        <div className={styles.landingCard}>
          <h1 className={styles.heroTitle}>Bienvenido</h1>
          <p className={styles.heroSubtitle}>
            Accede a tu panel de control para gestionar tus servicios.
          </p>
          
          <div className={styles.buttonGroup}>
            <Link href="/content/login" className={styles.primaryButton}>
              Iniciar Sesión
            </Link>
            <Link href="/content/register" className={styles.secondaryButton}>
              Registrarse
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Estado Autenticado (Dashboard)
  return (
    <div className={styles.container}>
      <div className={styles.dashboardCard}>
        
        {/* Header: Saludo Personalizado */}
        <div className={styles.header}>
          <div className={styles.welcomeText}>
            {/* AQUÍ ESTÁ EL CAMBIO: Usamos .nombre */}
            <h2>Hola, {session?.user?.nombre} 👋</h2> 
            <p>{session?.user?.email}</p>
          </div>
          <button onClick={() => signOut()} className={styles.logoutButton}>
            Cerrar Sesión
          </button>
        </div>

        {/* Contenido Principal */}
        <div className={styles.content}>
          
          <h3 className={styles.sectionTitle}>Tu Perfil</h3>
          
          <div className={styles.infoGrid}>
            {/* ID */}
            <div className={styles.infoItem}>
              <label>ID Usuario</label>
              <p>#{session?.user?.id}</p> 
            </div>

            {/* Rol */}
            <div className={styles.infoItem}>
              <label>Rol</label>
              <p style={{ textTransform: 'capitalize' }}>
                {session?.user?.rol}
              </p>
            </div>

            {/* Estado (usando el booleano activo) */}
            <div className={styles.infoItem}>
              <label>Estado</label>
              <span className={session?.user?.activo ? styles.badgeActive : styles.badgeInactive}>
                {session?.user?.activo ? "Activo" : "Inactivo"}
              </span>
            </div>
            
            {/* País (si es null, mostramos guión) */}
            <div className={styles.infoItem}>
              <label>País</label>
              <p>{session?.user?.pais || "-"}</p>
            </div>
          </div>

          <h3 className={styles.sectionTitle}>Token de Acceso</h3>
          <p className={styles.tokenDescription}>
            Este es tu JWT generado por Flask. Úsalo en el Header <code>Authorization: Bearer ...</code> para tus peticiones.
          </p>
          
          {/* Mostramos el accessToken que está en la raíz de la session */}
          <div className={styles.tokenBox}>
            {session?.accessToken}
          </div>

        </div>
      </div>
    </div>
  );
}