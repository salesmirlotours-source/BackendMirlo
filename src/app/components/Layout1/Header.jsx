"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import styles from "./Header.module.css";
import LanguageSwitcher from "../LanguageSwitcher";
// 1. IMPORTAR EL COMPONENTE DEL SELECTOR DE IDIOMAS

export default function Header() {
  const { data: session } = useSession();
  const user = session?.user;
  const pathname = usePathname();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef(null);

  const isActive = (path) => pathname === path;

  // Cerrar menú al hacer click afuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Obtener iniciales del usuario
  const getInitials = (name) => {
    if (!name) return "U";
    const names = name.trim().split(" ");
    if (names.length >= 2) {
      return (names[0][0] + names[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* Logo con texto */}
        <Link href="/content/Home" className={styles.logoLink}>
          <div className={styles.logoContainer}>
            <Image
              src="/logoVertical.png"
              alt="Mirlo"
              width={50}
              height={50}
              className={styles.logoImage}
              priority
            />
            <div className={styles.logoText}>
              <span className={styles.logoMirlo}>MIRLO</span>
              <span className={styles.logoTours}>TOURS</span>
            </div>
          </div>
        </Link>

        {/* Navigation */}
        <nav className={styles.nav}>
          <Link 
            href="/" 
            className={`${styles.navLink} ${isActive('/') ? styles.active : ''}`}
          >
            Inicio
          </Link>
          
          <Link 
            href="/content/tours" 
            className={`${styles.navLink} ${isActive('/tours') ? styles.active : ''}`}
          >
            Tours
          </Link>
          
          <Link 
            href="/nosotros" 
            className={`${styles.navLink} ${isActive('/nosotros') ? styles.active : ''}`}
          >
            Sobre nosotros
          </Link>
          
          <Link 
            href="/contactanos" 
            className={`${styles.navLink} ${isActive('/contactanos') ? styles.active : ''}`}
          >
            Contáctanos
          </Link>

          {/* Admin Panel (solo para admin/super_admin) */}
          {(user?.role === "admin" || user?.role === "super_admin") && (
            <Link 
              href="/admin" 
              className={`${styles.navLink} ${styles.adminLink}`}
            >
              Panel Admin
            </Link>
          )}
        </nav>

        {/* Auth Section */}
        {/* 2. ENVOLVER authSection para alinear el selector y los botones/avatar */}
        <div className={styles.authSection} style={{ display: 'flex', alignItems: 'center' }}>
          
          {/* 3. COLOCAR EL SELECTOR DE IDIOMA AQUÍ */}
          <LanguageSwitcher />

          {!session ? (
            <Link href="/content/login" className={styles.loginButton}>
              Inicia Sesión
            </Link>
          ) : (
            <div className={styles.userMenuWrapper} ref={menuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className={styles.userAvatar}
                aria-label="Menú de usuario"
              >
                <span className={styles.avatarInitials}>
                  {getInitials(user?.name)}
                </span>
              </button>

              {/* Dropdown Menu */}
              {showUserMenu && (
                <div className={styles.dropdown}>
                  <div className={styles.dropdownHeader}>
                    <div className={styles.dropdownAvatar}>
                      {getInitials(user?.name)}
                    </div>
                    <div className={styles.dropdownInfo}>
                      <p className={styles.dropdownName}>{user?.name}</p>
                      <p className={styles.dropdownEmail}>{user?.email}</p>
                    </div>
                  </div>
                  
                  <div className={styles.dropdownDivider}></div>
                  
                  <Link 
                    href="/profile" 
                    className={styles.dropdownItem}
                    onClick={() => setShowUserMenu(false)}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    Mi Perfil
                  </Link>

                  <Link 
                    href="/my-bookings" 
                    className={styles.dropdownItem}
                    onClick={() => setShowUserMenu(false)}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    Mis Reservas
                  </Link>

                  <div className={styles.dropdownDivider}></div>

                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      signOut({ callbackUrl: "/" });
                    }}
                    className={styles.dropdownItem}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}