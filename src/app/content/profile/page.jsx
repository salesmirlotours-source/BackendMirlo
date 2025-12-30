// src/app/profile/page.jsx
"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import styles from "./ProfilePage.module.css";
import { fetchMisEstadisticas } from "@/app/services/services";

export default function ProfilePage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const user = session?.user;
  const token = session?.accessToken || session?.user?.accessToken;

  // Construimos el nombre completo a partir de nombre + apellido
  const fullName =
    user
      ? `${user.nombre ?? ""}${user.apellido ? ` ${user.apellido}` : ""}`.trim()
      : "";

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [formData, setFormData] = useState({
    // estos vienen de la sesión real
    name: fullName || "",
    email: user?.email || "",
    phone: user?.telefono || "",
    bio: user?.bio || "", // si en el futuro agregas "bio" al user, se rellenará
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  // 🔒 PROTEGER LA RUTA (sin usar router.push en el render)
  useEffect(() => {
    if (status === "loading") return; // todavía cargando la sesión
    if (status === "unauthenticated" || !session) {
      router.replace("/content/login"); // ajusta si tu ruta de login es otra
    }
  }, [status, session, router]);

  // Cargar estadísticas del usuario
  useEffect(() => {
    if (!token) return;

    const loadStats = async () => {
      try {
        const data = await fetchMisEstadisticas(token);
        setStats(data);
      } catch (error) {
        console.error("Error cargando estadísticas:", error);
      } finally {
        setLoadingStats(false);
      }
    };

    loadStats();
  }, [token]);

  // Mientras carga la sesión mostramos algo
  if (status === "loading") {
    return (
      <div className={styles.container}>
        <div className={styles.content}>
          <p>Cargando perfil...</p>
        </div>
      </div>
    );
  }

  // Si no hay sesión, no renderizamos nada (ya se redirige en useEffect)
  if (!session || !user) return null;

  const getInitials = (name) => {
    if (!name) return "U";
    const names = name.trim().split(" ");
    if (names.length >= 2) {
      return (names[0][0] + names[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/user/update-profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData), // aquí le mandas name, email, phone, bio
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Error al actualizar");
      }

      // 🔄 Actualizar la sesión con los nuevos datos
      await update({
        ...session,
        user: {
          ...session.user,
          // ojo: aquí mapeamos lo que muestra el front a lo que guarda la sesión
          nombre: formData.name, // guardamos el nombre completo en "nombre"
          telefono: formData.phone,
          bio: formData.bio,
          email: formData.email,
        },
      });

      Swal.fire({
        icon: "success",
        title: "¡Perfil actualizado!",
        text: "Tus datos se guardaron correctamente",
        confirmButtonColor: "#C1A919",
      });

      setIsEditing(false);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message,
        confirmButtonColor: "#C1A919",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Las contraseñas no coinciden",
        confirmButtonColor: "#C1A919",
      });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "La contraseña debe tener al menos 6 caracteres",
        confirmButtonColor: "#C1A919",
      });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/user/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Error al cambiar contraseña");
      }

      Swal.fire({
        icon: "success",
        title: "¡Contraseña actualizada!",
        text: "Tu contraseña se cambió correctamente",
        confirmButtonColor: "#C1A919",
      });

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setShowPasswordForm(false);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message,
        confirmButtonColor: "#C1A919",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.pageTitle}>Mi Perfil</h1>

        <div className={styles.profileCard}>
          {/* Header del perfil */}
          <div className={styles.profileHeader}>
            <div className={styles.avatarLarge}>
              {getInitials(fullName || user.email)}
            </div>
            <div className={styles.headerInfo}>
              <h2 className={styles.userName}>{fullName || user.email}</h2>
              <p className={styles.userEmail}>{user.email}</p>
              <span className={styles.userRole}>
                {user.rol === "admin"
                  ? "Administrador"
                  : user.rol === "super_admin"
                  ? "Super Administrador"
                  : user.rol === "cliente"
                  ? "Cliente"
                  : "Usuario"}
              </span>
            </div>
          </div>

          {/* Información del perfil */}
          <div className={styles.profileBody}>
            <div className={styles.sectionHeader}>
              <h3 className={styles.sectionTitle}>Información Personal</h3>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className={styles.editButton}
                >
                  ✏️ Editar
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Nombre completo</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={styles.input}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Correo electrónico</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={styles.input}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Teléfono</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={styles.input}
                    placeholder="Ej: +593 99 123 4567"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Biografía</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className={styles.textarea}
                    rows={3}
                    placeholder="Cuéntanos algo sobre ti..."
                  />
                </div>
              </div>

              {isEditing && (
                <div className={styles.formActions}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setFormData({
                        name: fullName || "",
                        email: user.email || "",
                        phone: user.telefono || "",
                        bio: user.bio || "",
                      });
                    }}
                    className={styles.cancelButton}
                    disabled={loading}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className={styles.saveButton}
                    disabled={loading}
                  >
                    {loading ? "Guardando..." : "Guardar cambios"}
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Cambiar contraseña */}
          <div className={styles.passwordSection}>
            <button
              onClick={() => setShowPasswordForm(!showPasswordForm)}
              className={styles.passwordToggle}
            >
              🔒 {showPasswordForm ? "Ocultar" : "Cambiar contraseña"}
            </button>

            {showPasswordForm && (
              <form
                onSubmit={handlePasswordSubmit}
                className={styles.passwordForm}
              >
                <div className={styles.formGroup}>
                  <label className={styles.label}>Contraseña actual</label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    className={styles.input}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Nueva contraseña</label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    className={styles.input}
                    required
                    minLength={6}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Confirmar nueva contraseña
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    className={styles.input}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className={styles.saveButton}
                  disabled={loading}
                >
                  {loading ? "Cambiando..." : "Cambiar contraseña"}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Estadísticas */}
        <h3 className={styles.sectionTitle} style={{ marginBottom: "1.5rem" }}>
          Mis Estadísticas
        </h3>

        {loadingStats ? (
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statInfo}>
                <p className={styles.statLabel}>Cargando estadísticas...</p>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Primera fila de estadísticas */}
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>📅</div>
                <div className={styles.statInfo}>
                  <h4 className={styles.statValue}>
                    {stats?.reservas?.total || 0}
                  </h4>
                  <p className={styles.statLabel}>Total Reservas</p>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIcon}>✅</div>
                <div className={styles.statInfo}>
                  <h4 className={styles.statValue}>
                    {stats?.reservas?.por_estado?.completada || 0}
                  </h4>
                  <p className={styles.statLabel}>Tours Completados</p>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIcon}>⭐</div>
                <div className={styles.statInfo}>
                  <h4 className={styles.statValue}>
                    {stats?.comentarios?.total || 0}
                  </h4>
                  <p className={styles.statLabel}>Reseñas Dadas</p>
                </div>
              </div>
            </div>

            {/* Segunda fila de estadísticas */}
            <div className={styles.statsGrid} style={{ marginTop: "1.5rem" }}>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>🎯</div>
                <div className={styles.statInfo}>
                  <h4 className={styles.statValue}>
                    {stats?.reservas?.tours_diferentes || 0}
                  </h4>
                  <p className={styles.statLabel}>Tours Diferentes</p>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIcon}>💰</div>
                <div className={styles.statInfo}>
                  <h4 className={styles.statValue}>
                    ${stats?.reservas?.gasto_total?.toFixed(2) || "0.00"}
                  </h4>
                  <p className={styles.statLabel}>Gasto Total</p>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIcon}>🌟</div>
                <div className={styles.statInfo}>
                  <h4 className={styles.statValue}>
                    {stats?.comentarios?.promedio_calificacion?.toFixed(1) || "0.0"}/5
                  </h4>
                  <p className={styles.statLabel}>Calificación Promedio</p>
                </div>
              </div>
            </div>

            {/* Detalle de reservas por estado */}
            {stats?.reservas?.por_estado && (
              <div className={styles.statsGrid} style={{ marginTop: "1.5rem" }}>
                <div className={styles.statCard}>
                  <div className={styles.statIcon}>⏳</div>
                  <div className={styles.statInfo}>
                    <h4 className={styles.statValue}>
                      {stats.reservas.por_estado.pendiente || 0}
                    </h4>
                    <p className={styles.statLabel}>Pendientes</p>
                  </div>
                </div>

                <div className={styles.statCard}>
                  <div className={styles.statIcon}>✔️</div>
                  <div className={styles.statInfo}>
                    <h4 className={styles.statValue}>
                      {stats.reservas.por_estado.confirmada || 0}
                    </h4>
                    <p className={styles.statLabel}>Confirmadas</p>
                  </div>
                </div>

                <div className={styles.statCard}>
                  <div className={styles.statIcon}>❌</div>
                  <div className={styles.statInfo}>
                    <h4 className={styles.statValue}>
                      {stats.reservas.por_estado.cancelada || 0}
                    </h4>
                    <p className={styles.statLabel}>Canceladas</p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
