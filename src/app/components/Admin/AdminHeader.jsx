"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logoutUser } from "@/app/services/services";

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logoutUser();
    router.push("/content/login");
  };

  // Definimos los items del menú para mapearlos limpiamente
  const menuItems = [
    { name: "Dashboard", path: "/admin", icon: <GridIcon /> },
    { name: "Tours", path: "/admin/tours", icon: <BagIcon /> },
    { name: "Categorías", path: "/admin/categorias", icon: <CategoryIcon /> },
    { name: "Reservas", path: "/admin/reservas", icon: <CalendarIcon /> },
    { name: "Usuarios", path: "/admin/usuarios", icon: <UsersIcon /> },
    { name: "Comentarios", path: "/admin/comentarios", icon: <ChatIcon /> },
    { name: "Guías", path: "/admin/guias", icon: <GroupIcon /> },
  ];

  return (
    <aside style={styles.sidebar}>
      
      {/* LOGO */}
      <div style={styles.logoContainer}>
        <img 
          src="/logoVertical.png" 
          alt="Mirlo Tours" 
          style={styles.logo} 
        />
      </div>

      {/* MENÚ DE NAVEGACIÓN */}
      <nav style={styles.nav}>
        {menuItems.map((item) => {
          // Detectar si el link está activo (ej: si estamos en /admin/tours/new, que siga activo Tours)
          const isActive = item.path === "/admin" 
            ? pathname === "/admin" 
            : pathname.startsWith(item.path);

          return (
            <Link 
              key={item.name} 
              href={item.path} 
              style={isActive ? styles.activeLink : styles.link}
            >
              <span style={styles.icon}>{item.icon}</span>
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* BOTÓN CERRAR SESIÓN (Abajo) */}
      <div style={styles.footer}>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          <LogoutIcon />
          <span style={{ marginLeft: "10px" }}>Cerrar sesión</span>
        </button>
      </div>

    </aside>
  );
}

// --- ESTILOS CSS-IN-JS ---
const styles = {
  sidebar: {
    width: "280px",
    height: "100vh",
    backgroundColor: "#ffffff",
    display: "flex",
    flexDirection: "column",
    borderRight: "1px solid #eee",
    position: "fixed", // Fijo a la izquierda
    top: 0,
    left: 0,
    padding: "2rem",
    boxShadow: "2px 0 10px rgba(0,0,0,0.03)",
    zIndex: 100,
  },
  logoContainer: {
    display: "flex",
    justifyContent: "center",
    marginBottom: "3rem",
  },
  logo: {
    maxWidth: "100%",
    maxHeight: "120px", // Ajusta según tu imagen
    objectFit: "contain",
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    flex: 1, // Empuja el footer hacia abajo
  },
  link: {
    display: "flex",
    alignItems: "center",
    padding: "12px 20px",
    textDecoration: "none",
    color: "#C1A919", // Dorado para texto inactivo
    fontSize: "1.1rem",
    fontWeight: "bold",
    borderRadius: "8px",
    transition: "all 0.2s",
  },
  activeLink: {
    display: "flex",
    alignItems: "center",
    padding: "12px 20px",
    textDecoration: "none",
    backgroundColor: "#C1A919", // Fondo Dorado activo
    color: "#ffffff", // Texto Blanco
    fontSize: "1.1rem",
    fontWeight: "bold",
    borderRadius: "8px",
    boxShadow: "0 4px 6px rgba(193, 169, 25, 0.3)",
  },
  icon: {
    display: "flex",
    marginRight: "15px",
    fontSize: "1.2rem",
  },
  footer: {
    marginTop: "auto",
    paddingTop: "20px",
  },
  logoutBtn: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "12px",
    backgroundColor: "#C1A919",
    color: "white",
    border: "none",
    borderRadius: "30px", // Redondo como en la foto
    fontWeight: "bold",
    fontSize: "1rem",
    cursor: "pointer",
    transition: "background 0.3s",
  }
};

// --- ICONOS SVG (Simples y ligeros) ---
const GridIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"></rect>
    <rect x="14" y="3" width="7" height="7"></rect>
    <rect x="14" y="14" width="7" height="7"></rect>
    <rect x="3" y="14" width="7" height="7"></rect>
  </svg>
);

const BagIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
  </svg>
);

const CalendarIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </svg>
);

const UsersIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
    <circle cx="9" cy="7" r="4"></circle>
    <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
  </svg>
);

const ChatIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
  </svg>
);

const GroupIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
    <circle cx="9" cy="7" r="4"></circle>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
  </svg>
);

const CategoryIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v3m0 3v-3m0 0h-3m3 0h3"></path>
  </svg>
);

const LogoutIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
    <polyline points="16 17 21 12 16 7"></polyline>
    <line x1="21" y1="12" x2="9" y2="12"></line>
  </svg>
);